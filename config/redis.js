
const Redis = require("ioredis");

const redisUrl =
    process.env.REDIS_URL ||
    "redis://127.0.0.1:6379";

// API and cache connection

const redis = new Redis(redisUrl, {

    maxRetriesPerRequest: 1,

    enableOfflineQueue: false,

    connectTimeout: 5000,

    lazyConnect: true

});

redis.on("error", error => {

    console.error(
        "Redis connection error:",
        error.message
    );

});

// Create independent worker connection

function createWorkerConnection() {

    const connection = new Redis(redisUrl, {

        maxRetriesPerRequest: null

    });

    connection.on("error", error => {

        console.error(
            "Worker Redis error:",
            error.message
        );

    });

    return connection;
}

// Initialize Redis

async function connectRedis() {

    if (redis.status === "wait") {

        await redis.connect();

    }

    const response = await redis.ping();

    if (response !== "PONG") {

        throw new Error("Redis ping failed.");

    }

    console.log("Redis connected successfully.");
}

module.exports = {

    redis,

    connectRedis,

    createWorkerConnection

};
