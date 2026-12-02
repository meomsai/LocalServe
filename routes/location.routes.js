
const express = require("express");

const router = express.Router();

const {

    authenticate

} = require("../middleware/auth.middleware");

const {

    locationLimiter

} = require("../middleware/rateLimiter");

const {

    findLocation

} = require("../controllers/location.controller");

router.get(

    "/search",

    authenticate,

    locationLimiter,

    findLocation

);

module.exports = router;
