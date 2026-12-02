
const cache = new Map();

const CACHE_TTL = 24 * 60 * 60 * 1000;

const MAX_CACHE_SIZE = 200;

let lastRequestTime = 0;

let requestInProgress = false;

function apiError(message, status) {

    const error = new Error(message);

    error.status = status;

    return error;

}

async function searchLocation(query) {

    const key = query.trim().toLowerCase();

    const cached = cache.get(key);

    if (
        cached &&
        Date.now() - cached.createdAt < CACHE_TTL
    ) {

        return cached.results;

    }

    // Global upstream request protection

    if (
        requestInProgress ||
        Date.now() - lastRequestTime < 1100
    ) {

        throw apiError(
            "Location service is busy. Try again shortly.",
            429
        );

    }

    requestInProgress = true;

    lastRequestTime = Date.now();

    try {

        const url = new URL(

            process.env.GEOCODING_URL ||
            "https://nominatim.openstreetmap.org/search"

        );

        url.searchParams.set("q", query);

        url.searchParams.set("format", "jsonv2");

        url.searchParams.set("limit", "5");

        url.searchParams.set("countrycodes", "in");

        const response = await fetch(url, {

            headers: {

                "User-Agent":

                    process.env.GEOCODING_USER_AGENT ||
                    "LocalServe-Internship/1.0",

                "Accept": "application/json"

            },

            signal: AbortSignal.timeout(8000)

        });

        if (response.status === 429) {

            throw apiError(
                "Location provider rate limit reached.",
                503
            );

        }

        if (!response.ok) {

            throw apiError(
                "Location provider is unavailable.",
                502
            );

        }

        const data = await response.json();

        if (!Array.isArray(data)) {

            throw apiError(
                "Invalid location provider response.",
                502
            );

        }

        const results = data.map(item => ({

            name: item.display_name,

            latitude: Number(item.lat),

            longitude: Number(item.lon)

        }));

        // Limit cache memory usage

        if (cache.size >= MAX_CACHE_SIZE) {

            cache.delete(
                cache.keys().next().value
            );

        }

        cache.set(key, {

            createdAt: Date.now(),

            results

        });

        return results;

    } catch (error) {

        if (error.status) {

            throw error;

        }

        if (

            error.name === "TimeoutError" ||

            error.name === "AbortError"

        ) {

            throw apiError(
                "Location service request timed out.",
                504
            );

        }

        throw apiError(
            "Unable to contact location service.",
            502
        );

    } finally {

        requestInProgress = false;

    }

}

module.exports = {

    searchLocation

};
