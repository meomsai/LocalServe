
const mongoose = require("mongoose");

// Notification database schema

const notificationSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
        required: true
    },

    eventKey: {
        type: String,
        unique: true,
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    message: {
        type: String,
        required: true
    },

    type: {
        type: String,
        enum: ["booking"],
        default: "booking"
    },

    isRead: {
        type: Boolean,
        default: false
    }

}, {

    timestamps: true

});

// Database index

notificationSchema.index({
    user: 1,
    createdAt: -1
});

// Create Mongoose model

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

// Export Mongoose model

module.exports = Notification;
