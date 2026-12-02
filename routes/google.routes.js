
const express = require("express");

const router = express.Router();

const {

    startGoogleLogin,

    googleCallback

} = require("../controllers/google.controller");

const {

    oauthLimiter

} = require("../middleware/rateLimiter");

router.get(

    "/google",

    oauthLimiter,

    startGoogleLogin

);

router.get(

    "/google/callback",

    oauthLimiter,

    googleCallback

);

module.exports = router;
