
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test API
app.get("/", (req, res) => {
  res.json({
    message: "EduLearn LMS Backend is Running!"
  });
});

// MongoDB Connection and Server Start
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`EduLearn Server Running on Port ${PORT}`);
    });

  } catch (error) {
    console.log("MongoDB Connection Error:", error.message);
  }
};

startServer();


const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);