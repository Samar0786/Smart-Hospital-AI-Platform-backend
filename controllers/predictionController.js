const axios = require("axios");
const Report = require("../models/Report");

const VALID_DISEASES = ["heart", "liver", "diabetes"];
const ML_API_BASE_URL =
  process.env.ML_API_URL ||
  "https://api-ml-model-for-disease-prediciton.onrender.com";

exports.predict = async (req, res) => {
  try {
    // Only doctor/admin can create prediction reports
    if (!["doctor", "admin"].includes(req.user.role)) {
      return res.status(403).json({
        message: "Only doctor or admin can create predictions",
      });
    }

    const {
      disease,
      data,
      patient_id,
      doctor_notes = "",
      prescription = "",
    } = req.body;

    if (!disease || !data || !patient_id) {
      return res.status(400).json({
        message: "Disease, patient_id, and data are required",
      });
    }

    if (!VALID_DISEASES.includes(disease)) {
      return res.status(400).json({
        message: "Invalid disease type",
      });
    }

    // doctor_id comes from logged-in doctor token
    const doctor_id = req.user.id;

    const response = await axios.post(
      `${ML_API_BASE_URL}/predict/${disease}`,
      data
    );

    const result = response.data;

    const report = await Report.create({
      patient_id,
      doctor_id,
      disease,
      input: data,
      prediction: result.prediction,
      probability: result.probability,
      risk: result.risk_level,
      doctor_notes,
      prescription,
    });

    return res.status(201).json({
      message: "Prediction saved successfully",
      report,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.response?.data?.detail || error.message,
    });
  }
};

// Patient sees own reports, doctor sees reports he created, admin sees all
exports.getMyReports = async (req, res) => {
  try {
    const { id, role } = req.user;

    let reports = [];

    if (role === "patient") {
      reports = await Report.find({ patient_id: id })
        .populate("doctor_id", "name email role")
        .sort({ createdAt: -1 });
    } else if (role === "doctor") {
      reports = await Report.find({ doctor_id: id })
        .populate("patient_id", "name email role")
        .sort({ createdAt: -1 });
    } else if (role === "admin") {
      reports = await Report.find()
        .populate("doctor_id", "name email role")
        .populate("patient_id", "name email role")
        .sort({ createdAt: -1 });
    } else {
      return res.status(403).json({ message: "Access denied" });
    }

    return res.json({ reports });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Doctor/admin can see reports of a particular patient
exports.getPatientReports = async (req, res) => {
  try {
    const { patientId } = req.params;

    const reports = await Report.find({ patient_id: patientId })
      .populate("doctor_id", "name email role")
      .sort({ createdAt: -1 });

    return res.json({ reports });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};