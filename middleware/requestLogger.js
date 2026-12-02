
const crypto = require("crypto");

const morgan = require("morgan");

// Generate unique request ID

function requestId(req, res, next) {

    req.requestId = crypto.randomUUID();

    res.setHeader(
        "X-Request-ID",
        req.requestId
    );

    next();
}

// Custom logging tokens

morgan.token("request-id", req => {

    return req.requestId;

});

morgan.token("safe-path", req => {

    return req.originalUrl.split("?")[0];

});

// Request logger

const requestLogger = morgan(

    "[:date[iso]] " +

    "ID=:request-id " +

    ":method :safe-path " +

    ":status " +

    ":response-time ms"

);

module.exports = {

    requestId,

    requestLogger

};
