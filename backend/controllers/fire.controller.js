const prisma = require("../config/db");
const socket = require("../socket");

// Handle fire/smoke detection callback from AI service
exports.handleFireDetection = async (req, res) => {
  console.log("\n🔥 Received AI fire detection callback");
  console.log("   Request body:", JSON.stringify(req.body, null, 2));

  const {
    fire_detected,
    smoke_detected,
    alert_type,
    confidence,
    severity,
    latitude,
    longitude,
    camera_id,
  } = req.body;

  // Ignore if nothing detected
  if (!fire_detected && !smoke_detected) {
    console.log("⚠️  No fire/smoke detected, ignoring callback");
    return res.status(200).json({ message: "No fire/smoke detected" });
  }

  console.log(`🔥 Processing fire alert (type: ${alert_type}, confidence: ${confidence}, severity: ${severity})`);

  try {
    const fireAlert = await prisma.fireAlert.create({
      data: {
        type: alert_type || "FIRE",
        latitude: latitude || 0,
        longitude: longitude || 0,
        severity: severity || "HIGH",
        confidence: confidence || 0,
        detectedBy: "CAMERA",
        cameraId: camera_id || null,
      },
    });

    console.log(`✅ FireAlert created in DB: ID ${fireAlert.id}`);

    // Emit WebSocket event for real-time frontend updates
    socket.getIO().emit("FIRE_ALERT_DETECTED", {
      fireAlertId: fireAlert.id,
      type: alert_type,
      severity: severity,
      confidence: confidence,
      latitude: latitude,
      longitude: longitude,
      cameraId: camera_id,
    });
    console.log("📡 WebSocket event emitted: FIRE_ALERT_DETECTED");

    res.status(201).json({
      message: "Fire alert processed",
      fireAlert,
    });
  } catch (err) {
    console.error("❌ Error processing fire alert:", err.message);
    console.error(err.stack);
    res.status(500).json({ message: "Internal error", error: err.message });
  }
};

// Get all fire alerts
exports.getAllFireAlerts = async (req, res) => {
  try {
    const fireAlerts = await prisma.fireAlert.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, fireAlerts });
  } catch (error) {
    console.error("Error fetching fire alerts:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get fire alert by ID
exports.getFireAlertById = async (req, res) => {
  try {
    const { id } = req.params;
    const fireAlert = await prisma.fireAlert.findUnique({
      where: { id },
    });

    if (!fireAlert) {
      return res.status(404).json({ success: false, message: "Fire alert not found" });
    }

    res.json({ success: true, fireAlert });
  } catch (error) {
    console.error("Error fetching fire alert:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
