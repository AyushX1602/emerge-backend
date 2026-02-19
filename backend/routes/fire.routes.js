const express = require("express");
const router = express.Router();
const fireController = require("../controllers/fire.controller");

// AI fire detection callback
router.post("/fire-callback", fireController.handleFireDetection);

// Get all fire alerts
router.get("/", fireController.getAllFireAlerts);

// Get fire alert by ID
router.get("/:id", fireController.getFireAlertById);

module.exports = router;
