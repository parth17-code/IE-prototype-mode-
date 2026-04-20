const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: 120,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: 60,
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    difficulty: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true,
    },
    estimatedTime: {
      type: Number, // in hours
      required: [true, 'Estimated time is required'],
      min: 0.5,
      max: 24,
    },
    status: {
      type: String,
      enum: ['pending', 'inprogress', 'completed'],
      default: 'pending',
    },
    // ── Energy slot assigned via backend logic ────────────────────────────────
    // Populated when suggestion logic runs
    energySlot: {
      type: String,
      enum: ['morning', 'afternoon', 'night', null],
      default: null,
    },
  },
  { timestamps: true }
);

// ─── Compound index for efficient user+status queries ─────────────────────────
TaskSchema.index({ userId: 1, status: 1 });
TaskSchema.index({ userId: 1, deadline: 1 });

module.exports = mongoose.model('Task', TaskSchema);
