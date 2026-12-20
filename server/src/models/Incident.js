
import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Incident title is required"],
      trim: true,
      minlength: 5,
      maxlength: 120,
    },

    description: {
      type: String,
      required: [true, "Incident description is required"],
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    category: {
      type: String,
      enum: [
        "infrastructure",
        "network",
        "application",
        "database",
        "security",
        "other",
      ],
      required: true,
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },

    status: {
      type: String,
      enum: [
        "open",
        "acknowledged",
        "in_progress",
        "resolved",
        "closed",
      ],
      default: "open",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common dashboard filters
incidentSchema.index({ status: 1, priority: 1 });
incidentSchema.index({ createdAt: -1 });
incidentSchema.index({ assignedTo: 1 });
incidentSchema.index({ createdBy: 1, createdAt: -1 });

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;
