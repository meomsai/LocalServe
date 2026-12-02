
const { Queue } = require("bullmq");

const Redis = require("ioredis");

const connection = new Redis(

    process.env.REDIS_URL ||
    "redis://127.0.0.1:6379",

    {

        maxRetriesPerRequest: 1,

        enableOfflineQueue: false

    }

);

connection.on("error", error => {

    console.error(
        "Queue Redis error:",
        error.message
    );

});

// Create notification queue

const notificationQueue = new Queue(

    "localserve-task8-notifications",

    {

        connection,

        defaultJobOptions: {

            attempts: 3,

            backoff: {

                type: "exponential",

                delay: 2000

            },

            removeOnComplete: {

                age: 86400,

                count: 1000

            },

            removeOnFail: {

                age: 604800,

                count: 1000

            }

        }

    }

);

notificationQueue.on("error", error => {

    console.error(
        "Notification queue error:",
        error.message
    );

});

// Add booking confirmation job

async function enqueueBookingNotification(booking) {

    const bookingId = booking._id.toString();

    const job = await notificationQueue.add(

        "booking-created",

        {

            bookingId

        },

        {

            jobId: `booking-created-${bookingId}`

        }

    );

    console.log(
        "Notification job queued:",
        job.id
    );

    return job;
}

module.exports = {

    notificationQueue,

    enqueueBookingNotification

};
