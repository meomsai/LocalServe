
const {

    searchLocation

} = require("../services/geocoding.service");

async function findLocation(req, res) {

    const query = typeof req.query.q === "string"

        ? req.query.q.trim()

        : "";

    if (query.length < 3 || query.length > 150) {

        return res.status(400).json({

            success: false,

            errors: [

                "Location must contain 3 to 150 characters."

            ]

        });

    }

    const results = await searchLocation(query);

    res.status(200).json({

        success: true,

        count: results.length,

        results,

        attribution: "© OpenStreetMap contributors"

    });

}

module.exports = {

    findLocation

};
