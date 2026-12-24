const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 120 },
    instructor: { type: String, default: "", trim: true, maxlength: 120 },
    category: { type: String, default: "General", trim: true, maxlength: 60 },
    duration_weeks: { type: Number, default: 8, min: 1, max: 200 },
    lessons: { type: Number, default: 20, min: 1, max: 500 },
    progress: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

courseSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.user_id;
    return ret;
  },
});

module.exports = mongoose.model("Course", courseSchema);
