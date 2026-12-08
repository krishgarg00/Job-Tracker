const mongoose = require("mongoose");

const resumeAnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sourceType: {
      type: String,
      enum: ["upload", "saved_resume"],
      default: "upload",
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },
    filename: {
      type: String,
      required: true,
      trim: true,
    },
    blobName: {
      type: String,
      default: "",
    },
    jobDescription: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      default: "gpt-4.1-mini",
    },
    atsScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    jobMatch: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    skills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    strengths: {
      type: [String],
      default: [],
    },
    weaknesses: {
      type: [String],
      default: [],
    },
    improvements: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ResumeAnalysis", resumeAnalysisSchema);
