require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database
connectDB();

// Routes
app.use("/auth", require("./routes/authRoutes"));
app.use("/appointment", require("./routes/appointmentRoutes"));
app.use("/predict", require("./routes/predictionRoutes"));

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Hospital backend is running 🚀" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.message);
  res.status(500).json({ message: "Internal Server Error" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));