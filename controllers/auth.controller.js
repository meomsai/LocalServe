
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/user.model");

// Authentication cookie configuration

const cookieOptions = {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/"
};

// Return safe user information

function publicUser(user) {

    return {

        id: user._id.toString(),

        name: user.name,

        email: user.email,

        role: user.role

    };

}

// Generate JWT authentication cookie

function setAuthCookie(res, user) {

    const token = jwt.sign(

        {
            sub: user._id.toString()
        },

        process.env.JWT_SECRET,

        {
            algorithm: "HS256",
            expiresIn: "1h"
        }

    );

    res.cookie("localserve_token", token, {

        ...cookieOptions,

        maxAge: 60 * 60 * 1000

    });

}

// =====================================
// USER REGISTRATION
// =====================================

async function register(req, res) {

    const body = req.body || {};

    const name = typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email = typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password = typeof body.password === "string"
        ? body.password
        : "";

    const confirmPassword =
        typeof body.confirmPassword === "string"
            ? body.confirmPassword
            : "";

    const errors = [];

    // Validate name

    if (name.length < 3 || name.length > 80) {

        errors.push("Enter a valid name.");

    }

    // Validate email

    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.length > 254
    ) {

        errors.push("Enter a valid email.");

    }

    // Validate password strength

    const validPassword =

        password.length >= 8 &&

        Buffer.byteLength(password, "utf8") <= 72 &&

        /[A-Z]/.test(password) &&

        /[a-z]/.test(password) &&

        /\d/.test(password) &&

        /[^A-Za-z0-9\s]/.test(password);

    if (!validPassword) {

        errors.push(
            "Password must meet the strength requirements."
        );

    }

    // Confirm password

    if (password !== confirmPassword) {

        errors.push("Passwords do not match.");

    }

    // Return validation errors

    if (errors.length) {

        return res.status(400).json({

            success: false,

            errors

        });

    }

    // Check existing account

    const existing = await User.findOne({ email });

    if (existing) {

        return res.status(409).json({

            success: false,

            errors: ["Email is already registered."]

        });

    }

    // Hash password

    const passwordHash = await bcrypt.hash(
        password,
        12
    );

    let user;

    try {

        // Create user in MongoDB

        user = await User.create({

            name,

            email,

            passwordHash,

            role: "customer"

        });

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).json({

                success: false,

                errors: ["Email is already registered."]

            });

        }

        throw error;

    }

    // Create authentication session

    setAuthCookie(res, user);

    res.status(201).json({

        success: true,

        message: "Registration successful.",

        user: publicUser(user)

    });

}

// =====================================
// USER LOGIN
// =====================================

async function login(req, res) {

    const body = req.body || {};

    const email = typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password = typeof body.password === "string"
        ? body.password
        : "";

    // Validate credentials

    if (
        !email ||
        !password ||
        email.length > 254 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {

        return res.status(400).json({

            success: false,

            errors: ["Enter valid login details."]

        });

    }

    // Find user and retrieve password hash

    const user = await User.findOne({ email })
        .select("+passwordHash");

    // TASK 7:
    // Support both normal users and Google OAuth users

    if (

        !user ||

        !user.passwordHash ||

        !(await bcrypt.compare(

            password,

            user.passwordHash

        ))

    ) {

        return res.status(401).json({

            success: false,

            errors: ["Invalid email or password."]

        });

    }

    // Create authentication cookie

    setAuthCookie(res, user);

    res.status(200).json({

        success: true,

        message: "Login successful.",

        user: publicUser(user)

    });

}

// =====================================
// USER LOGOUT
// =====================================

function logout(req, res) {

    res.clearCookie(

        "localserve_token",

        cookieOptions

    );

    res.status(200).json({

        success: true,

        message: "Logged out successfully."

    });

}

// =====================================
// GET CURRENT AUTHENTICATED USER
// =====================================

function getCurrentUser(req, res) {

    res.status(200).json({

        success: true,

        user: publicUser(req.user)

    });

}

// =====================================
// EXPORT CONTROLLER FUNCTIONS
// =====================================

module.exports = {

    register,

    login,

    logout,

    getCurrentUser

};
