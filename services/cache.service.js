
const { redis } = require("../config/redis");

const PREFIX = "localserve:task8:cache:";

const DEFAULT_TTL =
    Number(process.env.CACHE_TTL) || 300;

// Read cached value

async function getCache(key) {

    try {

        const value = await redis.get(
            PREFIX + key
        );

        return value === null
            ? null
            : JSON.parse(value);

    } catch (error) {

        console.error(
            "Cache read failed:",
            error.message
        );

        return null;
    }
}

// Store cached value

async function setCache(
    key,
    value,
    ttl = DEFAULT_TTL
) {

    try {

        await redis.set(

            PREFIX + key,

            JSON.stringify(value),

            "EX",

            ttl

        );

        return true;

    } catch (error) {

        console.error(
            "Cache write failed:",
            error.message
        );

        return false;
    }
}

// Remove cached value

async function deleteCache(key) {

    try {

        await redis.del(PREFIX + key);

        return true;

    } catch (error) {

        console.error(
            "Cache deletion failed:",
            error.message
        );

        return false;
    }
}

module.exports = {

    getCache,

    setCache,

    deleteCache

};
