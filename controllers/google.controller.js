
const crypto = require("crypto");

const jwt = require("jsonwebtoken");

const User = require("../models/user.model");

const {

    getGoogleClient,

    isGoogleConfigured,

    verifyGoogleIdentity

} = require("../services/google.service");

const cookieOptions = {

    httpOnly: true,

    sameSite: "lax",

    secure: process.env.NODE_ENV === "production",

    path: "/api/oauth/google"

};

function randomToken() {

    return crypto.randomBytes(32)
        .toString("base64url");

}

// Redirect user to Google

function startGoogleLogin(req, res) {

    if (!isGoogleConfigured()) {

        return res.status(503).json({

            errors: [

                "Google Sign-In is not configured."

            ]

        });

    }

    const client = getGoogleClient();

    const state = randomToken();

    const nonce = randomToken();

    const codeVerifier = randomToken();

    const codeChallenge = crypto

        .createHash("sha256")

        .update(codeVerifier)

        .digest("base64url");

    const transaction = jwt.sign({

        state,

        nonce,

        codeVerifier

    },

        process.env.JWT_SECRET,

        {

            algorithm: "HS256",

            audience: "google-oauth-transaction",

            expiresIn: "5m"

        }

    );

    res.cookie("oauth_transaction", transaction, {

        ...cookieOptions,

        maxAge: 5 * 60 * 1000

    });

    const authorizationUrl = client.generateAuthUrl({

        scope: ["openid", "email", "profile"],

        state,

        nonce,

        code_challenge: codeChallenge,

        code_challenge_method: "S256",

        prompt: "select_account"

    });

    res.redirect(authorizationUrl);

}

// Handle Google callback

async function googleCallback(req, res) {

    const transaction = req.cookies.oauth_transaction;

    res.clearCookie(

        "oauth_transaction",

        cookieOptions

    );

    try {

        if (

            !transaction ||

            typeof req.query.code !== "string" ||

            typeof req.query.state !== "string"

        ) {

            throw new Error("Invalid OAuth callback.");

        }

        const decoded = jwt.verify(

            transaction,

            process.env.JWT_SECRET,

            {

                algorithms: ["HS256"],

                audience: "google-oauth-transaction"

            }

        );

        if (decoded.state !== req.query.state) {

            throw new Error("OAuth state mismatch.");

        }

        const profile = await verifyGoogleIdentity(

            req.query.code,

            decoded.codeVerifier,

            decoded.nonce

        );

        let user = await User.findOne({

            googleId: profile.googleId

        });

        if (!user) {

            const existing = await User.findOne({

                email: profile.email

            });

            if (existing) {

                // Do not automatically link existing accounts

                return res.redirect(

                    "/?authError=account_exists#login"

                );

            }

            user = await User.create({

                googleId: profile.googleId,

                email: profile.email,

                name: profile.name.length >= 3
                    ? profile.name
                    : "Google User",

                role: "customer"

            });

        }

        const token = jwt.sign({

            sub: user._id.toString()

        },

            process.env.JWT_SECRET,

            {

                algorithm: "HS256",

                expiresIn: "1h"

            }

        );

        res.cookie("localserve_token", token, {

            httpOnly: true,

            sameSite: "strict",

            secure: process.env.NODE_ENV === "production",

            path: "/",

            maxAge: 60 * 60 * 1000

        });

        res.redirect("/#bookings");

    } catch (error) {

        console.error("Google authentication failed.");

        res.redirect("/?authError=oauth_failed#login");

    }

}

module.exports = {

    startGoogleLogin,

    googleCallback

};
