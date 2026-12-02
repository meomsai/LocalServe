
require("dotenv").config();

const express = require("express");

const path = require("path");

const cookieParser = require("cookie-parser");

const helmet = require("helmet");

const mongoose = require("mongoose");

const connectDB = require("./config/db");

const {

    connectRedis,

    redis

} = require("./config/redis");

const User = require("./models/user.model");

const Notification =
    require("./models/notification.model");

const authRoutes = require("./routes/auth.routes");

const bookingRoutes = require("./routes/booking.routes");

const serviceRoutes = require("./routes/service.routes");

const googleRoutes = require("./routes/google.routes");

const locationRoutes = require("./routes/location.routes");

const notificationRoutes =
    require("./routes/notification.routes");

const errorHandler =
    require("./middleware/errorHandler");

const {

    requestId,

    requestLogger

} = require("./middleware/requestLogger");

const {

    authenticate,

    authorize

} = require("./middleware/auth.middleware");

const {

    apiLimiter,

    authLimiter

} = require("./middleware/rateLimiter");

const {

    notificationQueue

} = require("./queues/notification.queue");

const app = express();

const PORT = Number(process.env.PORT) || 3008;

// =====================================
// TASK 8: ADVANCED MIDDLEWARE
// =====================================

app.use(requestId);

app.use(requestLogger);

// Security headers

app.use(helmet({

    contentSecurityPolicy: {

        directives: {

            "upgrade-insecure-requests": null

        }

    },

    strictTransportSecurity: false

}));

// Body parsing middleware

app.use(express.json({

    limit: "100kb"

}));

app.use(express.urlencoded({

    extended: false,

    limit: "100kb"

}));

app.use(cookieParser());

// General API rate limiting

app.use("/api", apiLimiter);

// API origin protection

app.use("/api", (req, res, next) => {

    res.setHeader(

        "Cache-Control",

        "no-store"

    );

    const modifying = [

        "POST",

        "PUT",

        "PATCH",

        "DELETE"

    ].includes(req.method);

    const allowedOrigins = [

        `http://localhost:${PORT}`,

        `http://127.0.0.1:${PORT}`

    ];

    if (

        modifying &&

        req.headers.origin &&

        !allowedOrigins.includes(req.headers.origin)

    ) {

        return res.status(403).json({

            errors: [

                "Request origin not allowed."

            ]

        });

    }

    next();

});

// Authentication protection

app.use("/api/auth/login", authLimiter);

app.use("/api/auth/register", authLimiter);

// =====================================
// APPLICATION API ROUTES
// =====================================

app.use("/api/auth", authRoutes);

app.use("/api/bookings", bookingRoutes);

app.use("/api/services", serviceRoutes);

app.use("/api/oauth", googleRoutes);

app.use("/api/location", locationRoutes);

// TASK 8: Notifications API

app.use(

    "/api/notifications",

    notificationRoutes

);

// TASK 8: Administrator queue monitoring

app.get(

    "/api/admin/jobs",

    authenticate,

    authorize("admin"),

    async (req, res) => {

        const counts =
            await notificationQueue.getJobCounts(

                "waiting",

                "active",

                "completed",

                "failed",

                "delayed"

            );

        res.json({

            success: true,

            queue: "notifications",

            counts

        });

    }

);

// =====================================
// SYSTEM HEALTH API
// =====================================

app.get("/api/health", async (req, res) => {

    let redisConnected = false;

    try {

        redisConnected =
            (await redis.ping()) === "PONG";

    } catch (error) {

        redisConnected = false;

    }

    const mongoConnected =

        mongoose.connection.readyState === 1;

    const healthy =

        mongoConnected && redisConnected;

    res.status(healthy ? 200 : 503).json({

        success: healthy,

        application: "LocalServe",

        task: 8,

        mongodb: mongoConnected

            ? "Connected"

            : "Disconnected",

        redis: redisConnected

            ? "Connected"

            : "Disconnected",

        googleConfigured: Boolean(

            process.env.GOOGLE_CLIENT_ID &&

            process.env.GOOGLE_CLIENT_SECRET &&

            process.env.GOOGLE_REDIRECT_URI

        )

    });

});

// Unknown API endpoint

app.use("/api", (req, res) => {

    res.status(404).json({

        errors: ["API endpoint not found."],

        requestId: req.requestId

    });

});

// =====================================
// FRONTEND STATIC FILES
// =====================================

app.use(express.static(

    path.join(__dirname, "public")

));

app.use("/bootstrap", express.static(

    path.join(

        __dirname,

        "node_modules/bootstrap/dist"

    )

));

app.use("/bootstrap-icons", express.static(

    path.join(

        __dirname,

        "node_modules/bootstrap-icons/font"

    )

));

// Error handling

app.use(errorHandler);

// =====================================
// APPLICATION STARTUP
// =====================================

let server;

async function startServer() {

    try {

        if (

            !process.env.JWT_SECRET ||

            process.env.JWT_SECRET.length < 32 ||

            !process.env.MONGO_URI

        ) {

            throw new Error(

                "Configure JWT_SECRET and MONGO_URI."

            );

        }

        await connectDB();

        await User.init();

        await Notification.init();

        await connectRedis();

        await notificationQueue.waitUntilReady();

        server = app.listen(

            PORT,

            "127.0.0.1",

            () => {

                console.log(

                    `LocalServe Task 8 running at http://localhost:${PORT}`

                );

            }

        );

    } catch (error) {

        console.error(

            "Server startup failed:",

            error.message

        );

        process.exit(1);

    }
}

// =====================================
// GRACEFUL SHUTDOWN
// =====================================

let shuttingDown = false;

async function shutdown() {

    if (shuttingDown) return;

    shuttingDown = true;

    console.log("Stopping LocalServe API.");

    try {

        if (server) {

            await new Promise(resolve => {

                server.close(resolve);

            });

        }

        await notificationQueue.close();

        await redis.quit();

        await mongoose.disconnect();

        process.exit(0);

    } catch (error) {

        console.error(error.message);

        process.exit(1);

    }
}

process.on("SIGINT", shutdown);

process.on("SIGTERM", shutdown);

startServer();
