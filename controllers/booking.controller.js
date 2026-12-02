
const mongoose = require("mongoose");

const Booking = require("../models/booking.model");

const validateBooking =
    require("../validators/booking.validator");

const {

    enqueueBookingNotification

} = require("../queues/notification.queue");

// Restrict booking access

function bookingScope(req) {

    return req.user.role === "admin"

        ? {}

        : { user: req.user._id };

}

// Validate MongoDB ID

function validId(id) {

    return /^[a-fA-F0-9]{24}$/.test(id) &&

        mongoose.isValidObjectId(id);

}

// Booking not found response

function notFound(res) {

    return res.status(404).json({

        errors: ["Booking not found."]

    });

}

// READ ALL BOOKINGS

async function getAllBookings(req, res) {

    const bookings = await Booking.find(

        bookingScope(req)

    ).sort({

        createdAt: -1

    });

    res.status(200).json(bookings);

}

// READ SINGLE BOOKING

async function getBooking(req, res) {

    if (!validId(req.params.id)) {

        return notFound(res);

    }

    const booking = await Booking.findOne({

        _id: req.params.id,

        ...bookingScope(req)

    });

    if (!booking) {

        return notFound(res);

    }

    res.status(200).json({

        success: true,

        booking

    });

}

// CREATE BOOKING

async function createBooking(req, res) {

    const { data, errors } =

        validateBooking(req.body);

    if (errors.length) {

        return res.status(400).json({

            errors

        });

    }

    const booking = await Booking.create({

        ...data,

        user: req.user._id,

        status: "Received"

    });

    // TASK 8: Background notification job

    let notificationQueued = false;

    try {

        await enqueueBookingNotification(booking);

        notificationQueued = true;

    } catch (error) {

        console.error(

            "Booking saved but notification queue failed:",

            booking._id.toString(),

            error.message

        );

    }

    // Booking remains successful even if
    // notification queue is unavailable

    res.status(201).json({

        success: true,

        message: "Booking created successfully.",

        notificationQueued,

        booking

    });

}

// UPDATE BOOKING

async function updateBooking(req, res) {

    if (!validId(req.params.id)) {

        return notFound(res);

    }

    const filter = {

        _id: req.params.id,

        ...bookingScope(req)

    };

    const existing = await Booking.findOne(filter);

    if (!existing) {

        return notFound(res);

    }

    if (

        req.user.role !== "admin" &&

        existing.status !== "Received"

    ) {

        return res.status(403).json({

            errors: [

                "Only received bookings can be edited."

            ]

        });

    }

    const { data, errors } =

        validateBooking(req.body);

    const status =

        req.body?.status ?? existing.status;

    const allowedStatuses = [

        "Received",

        "Scheduled",

        "Completed",

        "Cancelled"

    ];

    if (!allowedStatuses.includes(status)) {

        errors.push("Invalid booking status.");

    }

    if (

        req.user.role !== "admin" &&

        status !== existing.status

    ) {

        return res.status(403).json({

            errors: [

                "Only administrators can change booking status."

            ]

        });

    }

    if (errors.length) {

        return res.status(400).json({

            errors

        });

    }

    if (req.user.role !== "admin") {

        filter.status = "Received";

    }

    const booking = await Booking.findOneAndUpdate(

        filter,

        {

            $set: {

                ...data,

                status

            }

        },

        {

            new: true,

            runValidators: true

        }

    );

    if (!booking) {

        return notFound(res);

    }

    res.status(200).json({

        success: true,

        message: "Booking updated successfully.",

        booking

    });

}

// DELETE BOOKING

async function deleteBooking(req, res) {

    if (!validId(req.params.id)) {

        return notFound(res);

    }

    const filter = {

        _id: req.params.id,

        ...bookingScope(req)

    };

    if (req.user.role !== "admin") {

        filter.status = "Received";

    }

    const booking = await Booking.findOneAndDelete(

        filter

    );

    if (!booking) {

        return notFound(res);

    }

    res.status(200).json({

        success: true,

        message: "Booking deleted successfully."

    });

}

module.exports = {

    getAllBookings,

    getBooking,

    createBooking,

    updateBooking,

    deleteBooking

};
