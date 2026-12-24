const Certificate = require("../models/Certificate");
const createResourceController = require("./resourceController");

module.exports = createResourceController({
  model: Certificate,
  name: "Certificate",
  fields: ["title", "instructor", "issued_on", "certificate_id"],
  sortFields: { created_at: "createdAt", issued_on: "issued_on", title: "title" },
  defaultSort: { createdAt: -1 },
});
