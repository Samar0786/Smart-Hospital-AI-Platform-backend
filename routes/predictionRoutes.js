const router = require("express").Router();
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const {
  predict,
  getMyReports,
  getPatientReports,
} = require("../controllers/predictionController");

router.post("/", auth, role("doctor", "admin"), predict);
router.get("/my", auth, getMyReports);
router.get("/patient/:patientId", auth, role("doctor", "admin"), getPatientReports);

module.exports = router;