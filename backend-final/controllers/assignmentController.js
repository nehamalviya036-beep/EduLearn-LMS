const Assignment = require("../models/Assignment");
const createResourceController = require("./resourceController");

module.exports = createResourceController({
  model: Assignment,
  name: "Assignment",
  fields: ["title", "course_title", "status", "due_date", "marks"],
  sortFields: { created_at: "createdAt", due_date: "due_date", title: "title" },
  defaultSort: { createdAt: -1 },
});
