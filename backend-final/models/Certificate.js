const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    course_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      default: null,
      index: true,
    },
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 150 },
    instructor: { type: String, default: "EduLearn", trim: true, maxlength: 120 },
    issued_on: { type: String, default: null },
    certificate_id: { type: String, default: "", trim: true, maxlength: 40 },
  },
  { timestamps: true }
);

certificateSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.user_id;
    delete ret.course_id;
    return ret;
  },
});

module.exports = mongoose.model("Certificate", certificateSchema);
