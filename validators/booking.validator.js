
const services = require("../models/service.model");

function validateBooking(body) {

    body = body || {};

    const fields = [

        "name",
        "email",
        "mobile",
        "service",
        "address",
        "date",
        "priority"

    ];

    const data = {};

    const errors = [];

    fields.forEach(field => {

        data[field] =
            typeof body[field] === "string"
                ? body[field].trim()
                : "";

    });

    const quantity = Number(body.quantity);

    // Customer name

    if (data.name.length < 3 ||
        data.name.length > 80) {

        errors.push(
            "Name must contain 3 to 80 characters."
        );

    }

    // Email

    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
        || data.email.length > 254
    ) {

        errors.push("Enter a valid email address.");

    }

    // Mobile

    if (!/^[6-9]\d{9}$/.test(data.mobile)) {

        errors.push("Enter a valid mobile number.");

    }

    // Service

    if (!Object.hasOwn(services, data.service)) {

        errors.push("Select a valid service.");

    }

    // Address

    if (data.address.length < 10 ||
        data.address.length > 300) {

        errors.push(
            "Address must contain 10 to 300 characters."
        );

    }

    // Quantity

    if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 10
    ) {

        errors.push(
            "Quantity must be between 1 and 10."
        );

    }

    // Priority

    if (!["standard", "urgent"].includes(data.priority)) {

        errors.push("Invalid service priority.");

    }

    // Date validation

    const parts = new Intl.DateTimeFormat("en-CA", {

        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"

    }).formatToParts(new Date());

    const part = type =>
        parts.find(item => item.type === type).value;

    const today =
        `${part("year")}-${part("month")}-${part("day")}`;

    const parsedDate =
        new Date(data.date + "T00:00:00Z");

    const validDate =
        /^\d{4}-\d{2}-\d{2}$/.test(data.date) &&
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === data.date;

    if (!validDate || data.date < today) {

        errors.push(
            "Select a valid date that is today or later."
        );

    }

    data.quantity = quantity;

    // Calculate price on the server

    if (errors.length === 0) {

        data.total =
            services[data.service] * quantity +
            (data.priority === "urgent" ? 199 : 0);

    }

    return { data, errors };

}

module.exports = validateBooking;
