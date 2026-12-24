const express = require("express");
const { protect } = require("../middleware/auth");

module.exports = function resourceRouter(controller) {
  const router = express.Router();

  router.use(protect);

  router.route("/").get(controller.list).post(controller.create);
  router.route("/:id").put(controller.update).patch(controller.update).delete(controller.remove);

  return router;
};
