
-- Students Table
CREATE TABLE IF NOT EXISTS students (
  watiam varchar(20) NOT NULL,
  fullname varchar(40) NOT NULL,
  department ENUM ('AE', 'BIOMEDE', 'CHE', 'CIVE', 'COMPE', 'ELE', 'ENVE', 'GEOE', 'MGTE', 'ME', 'MECTR', 'NE', 'SE', 'SYDE') NOT NULL, -- department ENUM ('arch', 'ae', 'bme', 'chem', 'civ', 'ece', 'env', 'geo', 'mgmt', 'mech', 'tron', 'nano', 'se', 'syde') NOT NULL,
  colour_team varchar(20) NOT NULL,
  position ENUM ('fy','big','huge', 'comhuge','edcom','comedcom','media', 'media-lead','prez','nld','foc') NOT NULL DEFAULT 'fy',
  webmaster BOOLEAN NOT NULL DEFAULT 0, -- Currently not used
  PRIMARY KEY (`watiam`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Directors Table
CREATE TABLE IF NOT EXISTS directors (
  watiam varchar(20) NOT NULL,
  directorship varchar(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Teams Table
CREATE TABLE IF NOT EXISTS teams (
  colour varchar(20) NOT NULL,
  team_name varchar(40) NOT NULL,
  visible BOOLEAN NOT NULL DEFAULT 1,
  hq_location varchar(40) NOT NULL,
  colour_code varchar(20) NOT NULL,
  social_link varchar(100) NOT NULL,
  PRIMARY KEY (`colour`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- QR Codes Table
CREATE TABLE IF NOT EXISTS qr_codes (
  qr_group varchar(20) NOT NULL,
  code varchar(10) NOT NULL,
  points float NOT NULL,
  multi_use BOOLEAN NOT NULL,
  individual BOOLEAN NOT NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- Point Entries Table
CREATE TABLE IF NOT EXISTS point_entries (
  point_group varchar(20) NOT NULL,
  code varchar(10),
  scanned float NOT NULL,
  watiam varchar(20),
  colour_team varchar(20) NOT NULL,
  individual BOOLEAN NOT NULL,
  date_of_scan float NOT NULL,
  ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (code, watiam)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
