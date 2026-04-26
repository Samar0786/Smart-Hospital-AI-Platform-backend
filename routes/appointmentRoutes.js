const router = require("express").Router();
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const {
  createSlots,
  bookAppointment,
  getMyAppointments,
  getPatientAppointments,
  getSlots,
} = require("../controllers/appointmentController");

router.post("/slots", auth, role("doctor", "admin"), createSlots);
router.post("/book", auth, role("patient"), bookAppointment);
router.get("/my", auth, getMyAppointments);
router.get("/slots/:doctorId/:date", auth, getSlots);
router.get("/patient/:patientId", auth, role("doctor", "admin"), getPatientAppointments);

module.exports = router;