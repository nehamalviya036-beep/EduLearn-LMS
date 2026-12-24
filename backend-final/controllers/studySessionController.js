const StudySession = require("../models/StudySession");
const createResourceController = require("./resourceController");

module.exports = createResourceController({
  model: StudySession,
  name: "Study session",
  fields: ["day", "subject", "time_slot", "completed"],
  sortFields: { created_at: "createdAt", day: "day", subject: "subject" },
  defaultSort: { createdAt: -1 },
});
