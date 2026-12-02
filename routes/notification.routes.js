
const express = require("express");

const router = express.Router();

const {

    authenticate

} = require("../middleware/auth.middleware");

const controller =
    require("../controllers/notification.controller");

// Protect notification routes

router.use(authenticate);

// Get notifications

router.get(

    "/",

    controller.getNotifications

);

// Mark all as read

router.patch(

    "/read-all",

    controller.markAllAsRead

);

// Mark single notification as read

router.patch(

    "/:id/read",

    controller.markAsRead

);

module.exports = router;
