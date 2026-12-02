
const express = require("express");

const router = express.Router();

const controller = require(
    "../controllers/booking.controller"
);

const {
    authenticate,
    authorize
} = require("../middleware/auth.middleware");

// Protect all booking routes
router.use(authenticate);

// Administrator-only route
router.get(
    "/admin/overview",
    authorize("admin"),
    controller.getAllBookings
);

// CRUD endpoints
router.get("/", controller.getAllBookings);

router.get("/:id", controller.getBooking);

router.post("/", controller.createBooking);

router.put("/:id", controller.updateBooking);

router.delete("/:id", controller.deleteBooking);

module.exports = router;
