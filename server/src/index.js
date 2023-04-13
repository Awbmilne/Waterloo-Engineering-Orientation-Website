require("dotenv").config();
const express = require("express");
const fs = require("fs");
const helmet = require("helmet");
var session = require("express-session");
const mysql = require("mysql2");
const jwt = require("jsonwebtoken");
var passport = require("passport");
const cookieParser = require("cookie-parser");

var samlConfig = require("./config/config");
var samlStrategy = require("./config/passport");

var validateUser = require("./middleware/validateUser");

const app = express();
const base_url = "https://" + process.env.HOST_ADDRESS;

// Basic environment flags
const isProduction = ["production", "staging"].includes(process.env.NODE_ENV);
const isStaging = process.env.NODE_ENV === "staging";
const isDevelopment = process.env.NODE_ENV === "development";

// User Data Query. Collects user info, team info, and qr_scan points
const UserQuery =
  "SELECT *, \
                   (SELECT SUM(scanned) \
                           FROM point_entries \
                           WHERE point_entries.watiam = students.watiam and point_entries.individual) as points, \
                   (SELECT REPLACE(GROUP_CONCAT(directorship), ',', ', ') \
                           FROM directors \
                           WHERE directors.watiam = students.watiam) as directorships \
                   FROM students \
                   JOIN teams on teams.colour = students.colour_team \
                   WHERE watiam = ?";

// Add mysql database connection
const db = mysql.createPool({
  host: process.env.MYSQL_HOST, // the host name
  user: process.env.MYSQL_USER, // database user
  password: process.env.MYSQL_PASSWORD, // database user password
  database: process.env.MYSQL_DATABASE, // database name
});

// Add helmet to the middleware chain. Handles dealing with various common
// security issues in HTTP requests
app.use(helmet());

// Set up rate limiter: maximum of 20 requests per minute
const RateLimit = require("express-rate-limit");
const limiter = RateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: isProduction ? 300 : isStaging ? 1500 : 10000000, // limit each IP to 20 requests per windowMs
});
// Apply rate limiter to all requests
app.use(limiter);

// add an express method to parse the POST
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: isProduction },
  })
);
app.use(passport.initialize());
app.use(passport.session());
// General rules API rules via headers
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", req.header("origin"));
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.header("Access-Control-Allow-Credentials", "true");

  if (req.method == "OPTIONS") {
    res.header("Access-Control-Allow-Methods", "PUT, POST, PATCH, DELETE, GET");
    return res.status(200).json({});
  }
  next();
});

// Endpoint to authenticate by SAML to UW ADFS using Passport
app.get(
  "/login",
  (req, res, next) => {
    res.cookie("foc-return", req.headers.referer || "/", { httpOnly: true });
    res.clearCookie(process.env.AUTH_COOKIE_NAME);
    res.clearCookie(process.env.USER_COOKIE_NAME);
    return next();
  },
  passport.authenticate("saml", samlConfig.saml.options)
);

// Endpoint called by ADFS using Passport */
app.post(
  "/login/callback",
  passport.authenticate("saml", samlConfig.saml.options),
  (req, res) => {
    const watiam = req.user[samlConfig.user_info.watiam_field];
    db.query(UserQuery, [watiam], (err, result) => {
      if (err) {
        console.log(err);
        //Redirect to home page, since referring page may requitre login
        return res.redirect("/");
      }
      if (result.length == 0) {
        return res.redirect("/frontend-error/401-no-user");
      }
      // Store User Data as a cookie for easy client-side access
      let userData = {
        watiam: result[0].watiam,
        fullname: result[0].fullname,
        colour_team: result[0].colour_team,
        colour_code: result[0].colour_code,
        team_name: result[0].team_name,
        department: result[0].department,
        position: result[0].position,
        webmaster: result[0].webmaster,
        visible: result[0].visible,
        points: result[0].points,
      };
      res.cookie(process.env.USER_COOKIE_NAME, userData, { httpOnly: false });
      // Store watiam, colour team, and JWT as a cookie for session-based server-side authentication
      const token = jwt.sign(
        {
          watiam: result[0].watiam,
          colour_team: result[0].colour_team,
          position: result[0].position,
        },
        process.env.SESSION_SECRET,
        { expiresIn: "24h" }
      );
      res.cookie(process.env.AUTH_COOKIE_NAME, token, { httpOnly: true });
      const returnTo = req.cookies["foc-return"] || "/";
      res.clearCookie("foc-return");
      return res.redirect(returnTo);
    });
  }
);

// Endpoint to logout
app.get("/logout", (req, res) => {
  res.clearCookie(process.env.AUTH_COOKIE_NAME);
  res.clearCookie(process.env.USER_COOKIE_NAME);
  res.redirect("/");
});

// Backend error page handling
app.get("/api/backend-error/:error", (req, res) => {
  const error = req.params.error;
  const error_path = __dirname + "/pages/error/" + error + ".html";
  try {
    if (fs.existsSync(error_path)) {
      return res.sendFile(error_path);
    }
  } catch (err) {
    return res.redirect("/api/backend-error/404");
  }
});

// Get logged in user info
app.get("/api/user-info", validateUser, (req, res) => {
  const watiam = req.watiam;
  db.query(UserQuery, [watiam], (err, result) => {
    if (err) {
      console.log(err);
      return res
        .status(500)
        .send(JSON.stringify({ success: "Error", status: 500 }));
    }
    if (result > 1)
      console.log("Warning: Multiple users with same watiam - " + watiam);
    if (result.length == 0)
      return res
        .status(401)
        .send(JSON.stringify({ success: "Error", status: 401 }));
    return res.send(result[0]);
  });
});

// Get list of all teams
app.get("/api/team-list", (req, res) => {
  const teamsQuery =
    "\
    SELECT colour, team_name, colour_code FROM teams";
  db.query(teamsQuery, (err, result) => {
    if (err) {
      console.log(err);
      return res
        .status(500)
        .send(JSON.stringify({ success: "Error", status: 500 }));
    }
    return res.send(result);
  });
});

// Get team info and points
app.get("/api/team-points", (req, res) => {
  // Get Points for each colour team, along with their colour code and teamj name
  const teamsQuery =
    "\
    SELECT teams.colour, teams.team_name, teams.colour_code, teams.visible, SUM(point_entries.scanned) as points\
    FROM teams\
      left join point_entries on point_entries.colour_team = teams.colour\
      GROUP BY teams.colour";
  db.query(teamsQuery, (err, result) => {
    if (err) {
      console.log(err);
      return res
        .status(500)
        .send(JSON.stringify({ success: "Error", status: 500 }));
    }
    return res.send(result);
  });
});

// Get list of colour team leaders
app.get("/api/leader-list", validateUser, (req, res) => {
  // Grab Updated User Info
  const position = req.position;
  const colour_team = req.colour_team;

  // If the user is a first year, only return their own leaders
  if (position === "fy") {
    const LeaderQuery =
      "\
      SELECT fullname, department, position\
      FROM students\
      WHERE colour_team = ? AND position <> 'fy'\
      ORDER BY fullname";
    db.query(LeaderQuery, colour_team, (err, result) => {
      if (err) {
        console.log(err);
        return res
          .status(500)
          .send(JSON.stringify({ success: "Error", status: 500 }));
      }
      const leaderData = {
        [colour_team]: result.map((leader) => ({
          fullname: leader.fullname,
          position: leader.position,
          department: leader.department,
        })),
      };
      return res.send(leaderData);
    });
  }
  // If the user is not a first year, return all leaders, grouped under their colour teams
  else {
    // Query to get all leaders for each colour team, along with their position, department, and directorships
    const LeaderQuery =
      "\
      SELECT s.colour_team, \
        GROUP_CONCAT(CONCAT(s.fullname, '|', s.position, '|', s.department, '|', IFNULL(d.all_directorships, '')) SEPARATOR ';') AS leaders \
      FROM students s \
      LEFT JOIN ( \
        SELECT watiam, GROUP_CONCAT(directorship) AS all_directorships \
        FROM directors \
        GROUP BY watiam \
      ) d ON d.watiam = s.watiam \
      WHERE s.position <> 'fy' \
      GROUP BY s.colour_team \
      ORDER BY s.colour_team;";
    db.query(LeaderQuery, (err, result) => {
      if (err) {
        console.log(err);
        return res
          .status(500)
          .send(JSON.stringify({ success: "Error", status: 500 }));
      }
      // Create dictionary of leaders
      const leaderData = result.reduce(
        (data, row) => ({
          ...data,
          [row.colour_team]: row.leaders.split(";").map((leader) => ({
            fullname: leader.split("|")[0],
            position: leader.split("|")[1],
            department: leader.split("|")[2],
            directorships: leader.split("|")[3].split(",").join(", "),
          })),
        }),
        {}
      );
      // Return dictionary
      return res.send(leaderData);
    });
  }
});

// Request a list of first years by colour team
app.get("/api/fy-list", validateUser, (req, res) => {
  // Disallow first years from getting first year list
  if (req.position === "fy")
    return res
      .status(401)
      .send(JSON.stringify({ success: "Error", status: 401 }));

  // Only allow foc, comHuge, and headEdCom to request first year list for other colour teams
  if (
    !["foc", "comhuge", "headedcom"].includes(req.position) &&
    req.query.colour_team !== req.colour_team
  )
    return res
      .status(401)
      .send(JSON.stringify({ success: "Error", status: 401 }));

  const colour_team = req.query.colour_team;
  const firstYearsQuery =
    "\
    SELECT fullname, department, position FROM students \
    WHERE colour_team = ? AND position = 'fy' \
    ORDER BY fullname";
  db.query(firstYearsQuery, colour_team, (err, result) => {
    if (err) {
      console.log(err);
      return res
        .status(500)
        .send(JSON.stringify({ success: "Error", status: 500 }));
    }
    return res.send(result);
  });
});

// Get list of directors for each directorship
app.get("/api/director-list", validateUser, (req, res) => {
  const position = req.position;
  if (position === "fy")
    return res
      .status(401)
      .send(JSON.stringify({ success: "Error", status: 401 }));

  // Query to get all directors for each directorship, along with their position, department, and list of directorships
  const directorsQuery =
    "\
    SELECT directors.directorship, \
        GROUP_CONCAT(CONCAT(s.fullname, '|', s.position, '|', s.department, '|', IFNULL(dirs.all_directorships, '')) SEPARATOR ';') AS directors \
    FROM directors \
    JOIN students s ON directors.watiam = s.watiam \
    LEFT JOIN ( \
        SELECT watiam, GROUP_CONCAT(directorship) AS all_directorships \
        FROM directors \
        GROUP BY watiam \
    ) dirs ON dirs.watiam = s.watiam \
    GROUP BY directors.directorship;";
  db.query(directorsQuery, (err, result) => {
    if (err) {
      console.log(err);
      return res
        .status(500)
        .send(JSON.stringify({ success: "Error", status: 500 }));
    }
    // Create directorships dictionary
    const directorData = result.reduce(
      (data, row) => ({
        ...data,
        [row.directorship]: row.directors.split(";").map((director) => ({
          fullname: director.split("|")[0],
          position: director.split("|")[1],
          department: director.split("|")[2],
          directorships: director.split("|")[3].split(",").join(", "),
        })),
      }),
      {}
    );
    return res.send(directorData);
  });
});

// Scan a QR code
app.put("/api/scan-qr/:code", validateUser, (req, res) => {
  const code = req.params.code;
  const watiam = req.watiam;
  const colour_team = req.colour_team;

  // Variables needed to validate number of scans per day
  const currentDate = new Date().getDate(); // Day of the month
  const maxScansPerDay = 20;
  const checkScanLimitQuery = `SELECT COUNT(*) as scanned FROM point_entries WHERE colour_team = ? AND date_of_scan = ? AND code = ?`;
  db.query(
    "SELECT visible FROM teams WHERE colour = ?",
    [colour_team],
    (err, result) => {
      // Check if the user is of a visible colour team
      if (err) {
        console.log(err);
        return res.status(500).send(JSON.stringify({ success: "Error" }));
      }
      if (result.length === 0) {
        console.log(
          "Warning: Attempted to scan QR code with invalid colour team - " +
            colour_team
        );
        return res
          .status(400)
          .send(
            JSON.stringify({ success: "Error", error: "Invalid colour team" })
          );
      } else {
        if (result[0].visible === 0) {
          console.log(
            "Info: Attempted to scan QR code with hidden colour team - " +
              colour_team
          );
          return res.status(400).send(
            JSON.stringify({
              success: "Error",
              error:
                "Cannot scan QR for this team - " +
                colour_team +
                " colour team is hidden and cannot scan QR codes",
            })
          );
        } else {
          //Check if code exists in qr_codes table and get multi_use info
          db.query(
            "SELECT * FROM qr_codes WHERE code = ?",
            [code],
            (err, result) => {
              if (err) {
                console.log(err);
                return res
                  .status(500)
                  .send(JSON.stringify({ success: "Error" }));
              }
              if (result.length === 0) {
                return res.status(400).send(
                  JSON.stringify({
                    success: "Error",
                    error: "Invalid QR code",
                  })
                );
              } else if (result.length > 1) {
                console.log(
                  "Warning: Multiple QR codes with same code - " + code
                );
              }
              // Set the qrCode variable
              const qrCode = result[0];

              // Check if the team has exceeded the daily scan limit
              db.query(
                checkScanLimitQuery,
                [colour_team, currentDate, code],
                (err, result) => {
                  if (err) {
                    console.log(err);
                    return res
                      .status(500)
                      .send(JSON.stringify({ success: "Error" }));
                  }
                  const totalScans = result[0].scanned || 0;
                  if (totalScans >= maxScansPerDay) {
                    return res.status(400).send(
                      JSON.stringify({
                        success: "Error",
                        error: "Daily QR Code Scan limit reached for your team",
                      })
                    );
                  } else {
                    // have not reached the max scan limit for the team
                    if (qrCode.multi_use === 1) {
                      // Check if this user has already scanned this code
                      db.query(
                        "SELECT COUNT(*) as count FROM point_entries WHERE code = ? AND watiam = ?",
                        [qrCode.code, watiam],
                        (err, result) => {
                          if (err) {
                            console.log(err);
                            return res
                              .status(500)
                              .send(JSON.stringify({ success: "Error" }));
                          }
                          const scans = result[0].count;
                          // If they have already scanned it, return error
                          if (scans > 0) {
                            return res.status(400).send(
                              JSON.stringify({
                                success: "Error",
                                error: "You have already scanned this QR code",
                              })
                            );
                          }
                          // Otherwise, add to qr_scans and return success
                          else {
                            db.query(
                              "INSERT INTO point_entries (point_group, code, scanned, colour_team, watiam, individual, date_of_scan) VALUES (?,?,?,?,?,?,?)",
                              [
                                qrCode.qr_group,
                                qrCode.code,
                                qrCode.points, // assuming QR code points are always 1
                                colour_team,
                                watiam,
                                qrCode.individual,
                                new Date().getDate(),
                              ],
                              (err, result) => {
                                if (err) {
                                  console.log(err);
                                  return res.status(500).send(
                                    JSON.stringify({
                                      success: "Error",
                                      status: 500,
                                    })
                                  );
                                }
                                return res.send(
                                  JSON.stringify({
                                    success: true,
                                    status: 200,
                                    points: qrCode.points,
                                  })
                                );
                              }
                            );
                          }
                        }
                      );
                    } else {
                      //Check if this qr code has been scanned before
                      db.query(
                        "SELECT COUNT(*) as count FROM point_entries WHERE code = ?",
                        [qrCode.code],
                        (err, result) => {
                          if (err) {
                            console.log(err);
                            return res
                              .status(500)
                              .send(JSON.stringify({ success: "Error" }));
                          }
                          const scans = result[0].count;
                          if (scans > 0) {
                            return res.status(400).send(
                              JSON.stringify({
                                success: "Error",
                                error:
                                  "This is a single use QR Code, somebody has already scanned it.",
                              })
                            );
                          }
                          // Otherwise, add to qr_scans and return success
                          else {
                            db.query(
                              "INSERT INTO point_entries (point_group, code, scanned, colour_team, watiam, individual, date_of_scan) VALUES (?,?,?,?,?,?,?)",
                              [
                                qrCode.qr_group,
                                qrCode.code,
                                qrCode.points,
                                colour_team,
                                watiam,
                                qrCode.individual,
                                new Date().getDate(),
                              ],
                              (err, result) => {
                                if (err) {
                                  console.log(err);
                                  return res
                                    .status(500)
                                    .send(JSON.stringify({ success: "Error" }));
                                }
                                return res.send(
                                  JSON.stringify({
                                    success: true,
                                    status: 200,
                                    points: qrCode.points,
                                  })
                                );
                              }
                            );
                          }
                        }
                      );
                    }
                  }
                }
              );
            }
          );
        }
      }
    }
  );
});

app.listen(process.env.SERVER_PORT || "3001", () => {
  console.log(
    `Server is running on container port ` + process.env.PORT || "3001"
  );
});
