
require("dotenv").config();

const { Worker } = require("bullmq");

const mongoose = require("mongoose");

const connectDB = require("../config/db");

const {

    createWorkerConnection

} = require("../config/redis");

const Booking = require("../models/booking.model");

const Notification =
    require("../models/notification.model");

let worker;

let connection;

// Process background notification jobs

async function processNotification(job) {

    console.log(
        "Processing job:",
        job.id
    );

    if (job.name !== "booking-created") {

        throw new Error(
            "Unsupported notification job."
        );

    }

    const { bookingId } = job.data;

    const booking =
        await Booking.findById(bookingId);

    // Booking may have been deleted

    if (!booking) {

        console.log(
            "Booking no longer exists:",
            bookingId
        );

        return {

            skipped: true

        };

    }

    const eventKey =
        `booking-created-${bookingId}`;

    // Create notification only once

    await Notification.updateOne(

        {

            eventKey

        },

        {

            $setOnInsert: {

                user: booking.user,

                booking: booking._id,

                eventKey,

                title: "Booking Confirmed",

                message:

                    `Your ${booking.service} booking ` +

                    `has been received successfully. ` +

                    `Total amount: ₹${booking.total}.`,

                type: "booking",

                isRead: false

            }

        },

        {

            upsert: true

        }

    );

    console.log(
        "Notification saved:",
        bookingId
    );

    return {

        success: true,

        bookingId

    };
}

// Start worker

async function startWorker() {

    try {

        await connectDB();

        await Notification.init();

        connection = createWorkerConnection();

        worker = new Worker(

            "localserve-task8-notifications",

            processNotification,

            {

                connection,

                concurrency: 2

            }

        );

        worker.on("completed", job => {

            console.log(
                "Job completed:",
                job.id
            );

        });

        worker.on("failed", (job, error) => {

            console.error(

                "Job failed:",

                job?.id,

                error.message

            );

        });

        worker.on("error", error => {

            console.error(
                "Worker error:",
                error.message
            );

        });

        await worker.waitUntilReady();

        console.log(
            "Notification worker is running."
        );

    } catch (error) {

        console.error(
            "Worker startup failed:",
            error.message
        );

        process.exit(1);

    }
}

// Graceful shutdown

let shuttingDown = false;

async function shutdown() {

    if (shuttingDown) return;

    shuttingDown = true;

    console.log("Stopping notification worker.");

    try {

        if (worker) {

            await worker.close();

        }

        if (connection) {

            await connection.quit();

        }

        await mongoose.disconnect();

        process.exit(0);

    } catch (error) {

        console.error(error.message);

        process.exit(1);

    }
}

process.on("SIGINT", shutdown);

process.on("SIGTERM", shutdown);

startWorker();
