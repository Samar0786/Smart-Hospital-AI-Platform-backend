const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    patient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    disease: {
      type: String,
      enum: ["heart", "liver", "diabetes"],
      required: true,
    },
    input: {
      type: Object,
      required: true,
    },
    prediction: {
      type: Number,
      required: true,
    },
    probability: {
      type: Number,
      min: 0,
      max: 1,
      required: true,
    },
    risk: {
      type: String,
      enum: ["LOW RISK", "MEDIUM RISK", "HIGH RISK"],
      required: true,
    },
    doctor_notes: {
      type: String,
      default: "",
    },
    prescription: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

reportSchema.index({ patient_id: 1 });
reportSchema.index({ doctor_id: 1 });
reportSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Report", reportSchema);