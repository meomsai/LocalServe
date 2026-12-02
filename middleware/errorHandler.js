
function errorHandler(error, req, res, next) {

    if (res.headersSent) {

        return next(error);

    }

    let status = Number.isInteger(error.status)

        ? error.status

        : 500;

    let message = "Internal server error.";

    if (error.name === "ValidationError") {

        status = 400;

        message = "Database validation failed.";

    } else if (error.name === "CastError") {

        status = 400;

        message = "Invalid resource identifier.";

    } else if (error.code === 11000) {

        status = 409;

        message = "This resource already exists.";

    } else if (status === 400) {

        message = "Invalid request data.";

    } else if (status === 413) {

        message = "Request payload is too large.";

    } else if (status === 429) {

        message = "Too many requests.";

    } else if (status === 502) {

        message = "External API is unavailable.";

    } else if (status === 503) {

        message = "Service temporarily unavailable.";

    } else if (status === 504) {

        message = "External API request timed out.";

    }

    if (status < 400 || status > 599) {

        status = 500;

    }

    console.error({

        method: req.method,

        path: req.path,

        status,

        error: error.name

    });

    res.status(status).json({

        success: false,

        status,

        errors: [message]

    });

}

module.exports = errorHandler;
