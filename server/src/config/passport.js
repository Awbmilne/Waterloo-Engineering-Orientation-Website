var fs = require("fs");
var express = require("express");
var passport = require("passport");
var { Strategy } = require("passport-saml");
var samlConfig = require("./config");
var logging = require("./logging");

const users = [];

// Serialize user object
passport.serializeUser((user, done) => {
  done(null, user);
});

// Deserialize user object
passport.deserializeUser((user, done) => {
  done(null, user);
});

const samlStrategy = new Strategy(
  {
    ...samlConfig.saml,
  },
  (user, done) => {
    return done(null, user);
  }
)

passport.use(
  samlStrategy
);

module.exports = samlStrategy;
