const mongoose = require("mongoose");

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const studySessionSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    day: { type: String, enum: DAYS, default: "Monday" },
    subject: { type: String, required: [true, "Subject is required"], trim: true, maxlength: 120 },
    time_slot: { type: String, default: "", trim: true, maxlength: 60 },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

studySessionSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.user_id;
    return ret;
  },
});

module.exports = mongoose.model("StudySession", studySessionSchema);
