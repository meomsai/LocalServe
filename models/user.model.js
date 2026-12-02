
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {

        type: String,

        required: true,

        trim: true,

        minlength: 3,

        maxlength: 80

    },

    email: {

        type: String,

        required: true,

        unique: true,

        lowercase: true,

        trim: true,

        maxlength: 254

    },

    passwordHash: {

        type: String,

        select: false,

        required: function() {

            return !this.googleId;

        }

    },

    googleId: {

        type: String,

        unique: true,

        sparse: true

    },

    role: {

        type: String,

        enum: ["customer", "admin"],

        default: "customer"

    }

}, {

    timestamps: true

});

module.exports = mongoose.model("User", userSchema);
