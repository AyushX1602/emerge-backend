const express = require("express");
const { handleDetection } = require("../controllers/ai.controller");
const { handleFireDetection } = require("../controllers/fire.controller");

const router = express.Router();

router.post("/ai-callback", handleDetection);
router.post("/fire-callback", handleFireDetection);

module.exports = router;
