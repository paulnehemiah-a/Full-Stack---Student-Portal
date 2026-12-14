import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import Student from "./models/Student.js";

dotenv.config();

const app = express();

// 1. Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug incoming requests
app.use((req, res, next) => {
  console.log("\nMethod:", req.method);
  console.log("URL:", req.url);
  console.log("Content-Type:", req.headers["content-type"]);
  console.log("Request Body:", req.body);
  next();
});

// 2. Test API
app.get("/", (req, res) => {
  res.send("Student Management Backend Running");
});

// 3. GET - Fetch all students
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find();
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. POST - Add a student
app.post("/api/students", async (req, res) => {
  try {
    const { name, email, course } = req.body || {};

    if (!name || !email || !course) {
      return res.status(400).json({
        message: "Name, email and course are required",
        receivedData: req.body,
      });
    }

    const student = await Student.create({
      name,
      email,
      course,
    });

    console.log("Student added:", student);

    res.status(201).json({
      message: "Student added successfully",
      student,
    });
  } catch (error) {
    console.error("POST Error:", error);

    res.status(400).json({
      message: error.message,
    });
  }
});

// 5. PUT - Update a student
app.put("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.status(200).json({
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 6. DELETE - Delete a student
app.delete("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.status(200).json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 7. Connect MongoDB and start server
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
}

startServer();
