const Course = require("../models/Course");
const Certificate = require("../models/Certificate");
const createResourceController = require("./resourceController");
const logger = require("../utils/logger");

async function issueCertificateIfComplete(course) {
  if (!course || course.progress < 100) return;

  const existing = await Certificate.findOne({
    user_id: course.user_id,
    course_id: course._id,
  });
  if (existing) return;

  await Certificate.create({
    user_id: course.user_id,
    course_id: course._id,
    title: course.title,
    instructor: course.instructor || "EduLearn",
    issued_on: new Date().toISOString().slice(0, 10),
    certificate_id: `EDU-${Date.now().toString().slice(-6)}`,
  });

  logger.info(`Certificate issued for course ${course._id}`);
}

module.exports = createResourceController({
  model: Course,
  name: "Course",
  fields: ["title", "instructor", "category", "duration_weeks", "lessons", "progress"],
  sortFields: { created_at: "createdAt", title: "title", progress: "progress" },
  defaultSort: { createdAt: -1 },
  hooks: {
    afterWrite: issueCertificateIfComplete,
  },
});

module.exports.issueCertificateIfComplete = issueCertificateIfComplete;
