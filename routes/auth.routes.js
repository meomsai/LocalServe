
const express = require("express");

const router = express.Router();

const auth = require("../controllers/auth.controller");

const {
    authenticate
} = require("../middleware/auth.middleware");

router.post("/register", auth.register);

router.post("/login", auth.login);

router.post("/logout", auth.logout);

router.get("/me", authenticate, auth.getCurrentUser);

module.exports = router;
