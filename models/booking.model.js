
const mongoose = require("mongoose");
const services = require("./service.model");

const bookingSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true
    },

    mobile: {
        type: String,
        required: true
    },

    service: {
        type: String,
        enum: Object.keys(services),
        required: true
    },

    address: {
        type: String,
        required: true
    },

    date: {
        type: String,
        required: true
    },

    quantity: {
        type: Number,
        min: 1,
        max: 10,
        required: true
    },

    priority: {
        type: String,
        enum: ["standard", "urgent"],
        default: "standard"
    },

    total: {
        type: Number,
        required: true,
        min: 0
    },

    status: {
        type: String,
        enum: [
            "Received",
            "Scheduled",
            "Completed",
            "Cancelled"
        ],
        default: "Received"
    }

}, {
    timestamps: true
});

bookingSchema.set("toJSON", {
    transform(doc, result) {

        result.id = result._id.toString();

        delete result._id;
        delete result.__v;
        delete result.user;

        return result;

    }
});

module.exports = mongoose.model(
    "Booking",
    bookingSchema
);
