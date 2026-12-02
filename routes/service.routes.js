
const express = require("express");

const router = express.Router();

const services = require("../models/service.model");

const {

    getCache,

    setCache

} = require("../services/cache.service");

// GET all available services

router.get("/", async (req, res) => {

    const cacheKey = "services";

    // Check Redis

    const cached = await getCache(cacheKey);

    if (cached !== null) {

        console.log("Services cache: HIT");

        res.setHeader("X-Cache", "HIT");

        return res.json(cached);

    }

    // Cache miss: use original service data

    console.log("Services cache: MISS");

    await setCache(cacheKey, services);

    res.setHeader("X-Cache", "MISS");

    res.status(200).json(services);

});

module.exports = router;
