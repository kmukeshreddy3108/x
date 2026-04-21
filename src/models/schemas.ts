import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  name: { type: String },
  role: { type: String, enum: ["student", "recruiter"], default: "student" },
  resumeData: { type: Object }, // Stores result of parseResume
  skills: [String],
  targetRole: String,
  roadmap: Object,
  createdAt: { type: Date, default: Date.now },
});

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  postedBy: { type: String, required: true }, // Recruiter UID
  skillsRequired: [String],
  createdAt: { type: Date, default: Date.now },
  status: { type: String, default: "active" },
});

const ApplicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  studentId: { type: String, required: true }, // Student UID
  matchScore: Number,
  missingSkills: [String],
  status: { type: String, default: "pending" },
  appliedAt: { type: Date, default: Date.now },
});

export const User = mongoose.model("User", UserSchema);
export const Job = mongoose.model("Job", JobSchema);
export const Application = mongoose.model("Application", ApplicationSchema);
