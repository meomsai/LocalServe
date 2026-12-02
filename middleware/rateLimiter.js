
const { rateLimit } = require("express-rate-limit");

function createLimiter(windowMs, limit, message) {

    return rateLimit({

        windowMs,

        limit,

        standardHeaders: "draft-8",

        legacyHeaders: false,

        message: {

            success: false,

            errors: [message]

        }

    });

}

// General API protection

const apiLimiter = createLimiter(

    15 * 60 * 1000,

    100,

    "Too many API requests. Please try again later."

);

// Login and registration protection

const authLimiter = createLimiter(

    15 * 60 * 1000,

    10,

    "Too many authentication attempts."

);

// OAuth protection

const oauthLimiter = createLimiter(

    15 * 60 * 1000,

    20,

    "Too many OAuth requests."

);

// Location search protection

const locationLimiter = createLimiter(

    60 * 1000,

    10,

    "Too many location searches."

);

module.exports = {

    apiLimiter,

    authLimiter,

    oauthLimiter,

    locationLimiter

};
