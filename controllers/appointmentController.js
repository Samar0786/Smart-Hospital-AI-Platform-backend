const Slot = require("../models/Slot");
const Appointment = require("../models/Appointment");

exports.createSlots = async (req, res) => {
  try {
    const { doctor_id, date, start, end } = req.body;

    if (req.user.role !== "doctor" && req.user.role !== "admin") {
      return res.status(403).json({
        message: "Only doctor or admin can create slots",
      });
    }

    if (!doctor_id || !date || start === undefined || end === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const existing = await Slot.findOne({ doctor_id, date });
    if (existing) {
      return res.status(400).json({
        message: "Slots already exist for this doctor and date",
      });
    }

    const slots = [];
    for (let i = start; i < end; i++) {
      slots.push({
        time: `${i}:00`,
        booked: 0,
        max_capacity: 4,
      });
    }

    const data = await Slot.create({ doctor_id, date, slots });

    return res.status(201).json({
      message: "Slots created successfully",
      data,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

exports.bookAppointment = async (req, res) => {
  try {
    const { doctor_id, date, time } = req.body;
    const patient_id = req.user.id;

    if (!doctor_id || !date || !time) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const slotDoc = await Slot.findOne({ doctor_id, date });

    if (!slotDoc) {
      return res.status(404).json({
        message: "No slots found for this doctor and date",
      });
    }

    const slot = slotDoc.slots.find((s) => s.time === time);

    if (!slot) {
      return res.status(400).json({ message: "Slot not found" });
    }

    if (slot.booked >= slot.max_capacity) {
      return res.status(400).json({ message: "Slot is full" });
    }

    const existingAppointment = await Appointment.findOne({
      patient_id,
      doctor_id,
      date,
      time,
    });

    if (existingAppointment) {
      return res.status(400).json({
        message: "Appointment already booked",
      });
    }

    slot.booked += 1;
    await slotDoc.save();

    const appt = await Appointment.create({
      patient_id,
      doctor_id,
      date,
      time,
    });

    return res.status(201).json({
      message: "Appointment booked successfully",
      appointment: appt,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Patient sees own appointments, doctor sees own appointments, admin sees all
exports.getMyAppointments = async (req, res) => {
  try {
    const { id, role } = req.user;

    let appointments = [];

    if (role === "patient") {
      appointments = await Appointment.find({ patient_id: id })
        .populate("doctor_id", "name email role")
        .sort({ createdAt: -1 });
    } else if (role === "doctor") {
      appointments = await Appointment.find({ doctor_id: id })
        .populate("patient_id", "name email role")
        .sort({ createdAt: -1 });
    } else if (role === "admin") {
      appointments = await Appointment.find()
        .populate("doctor_id", "name email role")
        .populate("patient_id", "name email role")
        .sort({ createdAt: -1 });
    } else {
      return res.status(403).json({ message: "Access denied" });
    }

    return res.json({ appointments });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Doctor/admin can see appointments for a particular patient
exports.getPatientAppointments = async (req, res) => {
  try {
    const { patientId } = req.params;

    const appointments = await Appointment.find({ patient_id: patientId })
      .populate("doctor_id", "name email role")
      .sort({ createdAt: -1 });

    return res.json({ appointments });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Get available slots for a doctor on a specific date
exports.getSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.params;

    const slotDoc = await Slot.findOne({ doctor_id: doctorId, date });

    if (!slotDoc) {
      return res.json({ slots: [] });
    }

    return res.json({ slots: slotDoc.slots, doctor_id: slotDoc.doctor_id, date: slotDoc.date });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};