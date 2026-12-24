const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 150 },
    course_title: { type: String, default: "", trim: true, maxlength: 150 },
    status: {
      type: String,
      enum: ["Pending", "Submitted", "Overdue"],
      default: "Pending",
    },
    due_date: {
      type: String,
      default: null,
      match: [/^\d{4}-\d{2}-\d{2}$/, "Due date must be in YYYY-MM-DD format"],
    },
    marks: { type: Number, default: 0, min: 0, max: 1000 },
  },
  { timestamps: true }
);

assignmentSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.user_id;
    return ret;
  },
});

module.exports = mongoose.model("Assignment", assignmentSchema);
