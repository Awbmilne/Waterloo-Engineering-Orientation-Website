var fs = require("fs");
var { isDevelopment } = require("../utils/deployStatus")

const samlConfig = {
  saml: {
    identityProviderUrl: process.env.AUTH_ADDRESS,
    entryPoint: process.env.AUTH_ADDRESS,
    logoutUrl: process.env.AUTH_ADDRESS,
    issuer: process.env.AUTH_SERVICE_ID,
    callbackUrl: process.env.AUTH_CALLBACK_URL,
    options: {
      failureFlash: true,
      failureRedirect: "/",
    },
    cert:        fs.readFileSync(process.env.AUTH_ADFS_CERT, "utf-8"),
    privateKey:  fs.readFileSync(process.env.AUTH_SAML_PRIV, "utf-8"),
    privateCert: fs.readFileSync(process.env.AUTH_SAML_CERT, "utf-8"),
    identifierFormat: null,
    signatureAlgorithm: 'sha256',
    digestAlgorithm: 'sha`256',
  },
  server: {
    port: process.env.HTTPS_PORT,
  },
  session: {
    saveUninitialized: true,
    resave: false,
    secret: process.env.SESSION_SECRET,
  },
  user_info: {
    watiam_field: "http://schemas.microsoft.com/ws/2008/06/identity/claims/windowsaccountname",
  }
};

// if (isDevelopment){
//   console.log("SAML Auth config:")
//   console.log(samlConfig)
// }

module.exports = samlConfig;
