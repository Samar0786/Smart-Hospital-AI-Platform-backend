const mongoose = require("mongoose");

const slotSchema = new mongoose.Schema(
  {
    doctor_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true },
    slots: [
      {
        time: { type: String, required: true },
        booked: { type: Number, default: 0 },
        max_capacity: { type: Number, default: 4 },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Slot", slotSchema);