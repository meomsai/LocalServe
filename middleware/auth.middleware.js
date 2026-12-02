
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../models/user.model");

async function authenticate(req, res, next) {

    const token = req.cookies.localserve_token;

    if (!token) {

        return res.status(401).json({
            errors: ["Please log in first."]
        });

    }

    let decoded;

    try {

        decoded = jwt.verify(

            token,

            process.env.JWT_SECRET,

            {
                algorithms: ["HS256"]
            }

        );

    } catch (error) {

        return res.status(401).json({
            errors: ["Invalid or expired session."]
        });

    }

    if (!mongoose.isValidObjectId(decoded.sub)) {

        return res.status(401).json({
            errors: ["Invalid session."]
        });

    }

    const user = await User.findById(decoded.sub);

    if (!user) {

        return res.status(401).json({
            errors: ["User account not found."]
        });

    }

    req.user = user;

    next();

}

function authorize(...roles) {

    return function(req, res, next) {

        if (!req.user || !roles.includes(req.user.role)) {

            return res.status(403).json({
                errors: ["Access denied."]
            });

        }

        next();

    };

}

module.exports = {
    authenticate,
    authorize
};
