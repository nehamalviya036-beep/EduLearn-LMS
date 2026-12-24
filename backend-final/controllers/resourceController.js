const mongoose = require("mongoose");
const ApiError = require("../utils/apiError");
const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

function createResourceController({
  model,
  name = "Resource",
  fields,
  sortFields = {},
  defaultSort = { createdAt: -1 },
  hooks = {},
}) {
  const RESOURCE_NAME = name;

  const pickFields = (body) => {
    const values = {};
    for (const field of fields) {
      if (body && body[field] !== undefined) {
        values[field] = body[field];
      }
    }
    return values;
  };

  const resolveSort = (query) => {
    const field = sortFields[query.sort];
    if (!field) return defaultSort;
    const direction = query.order === "asc" ? 1 : query.order === "desc" ? -1 : 1;
    return { [field]: direction };
  };

  const assertId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
      throw ApiError.notFound(`${RESOURCE_NAME} not found`);
    }
  };

  const list = asyncHandler(async (req, res) => {
    const items = await model
      .find({ user_id: req.user._id })
      .sort(resolveSort(req.query));
    res.json(ApiResponse.success(items));
  });

  const create = asyncHandler(async (req, res) => {
    const values = pickFields(req.body);
    if (hooks.beforeWrite) await hooks.beforeWrite(values, req);

    const doc = await model.create({ ...values, user_id: req.user._id });

    if (hooks.afterWrite) await hooks.afterWrite(doc, req);

    res.status(201).json(ApiResponse.created(doc, `${RESOURCE_NAME} created`));
  });

  const update = asyncHandler(async (req, res) => {
    const { id } = req.params;
    assertId(id);

    const values = pickFields(req.body);
    if (Object.keys(values).length === 0) {
      throw ApiError.badRequest("No valid fields to update");
    }

    if (hooks.beforeWrite) await hooks.beforeWrite(values, req);

    const doc = await model.findOneAndUpdate(
      { _id: id, user_id: req.user._id },
      { $set: values },
      { new: true, runValidators: true }
    );

    if (!doc) {
      throw ApiError.notFound(`${RESOURCE_NAME} not found`);
    }

    if (hooks.afterWrite) await hooks.afterWrite(doc, req);

    res.json(ApiResponse.success(doc, `${RESOURCE_NAME} updated`));
  });

  const remove = asyncHandler(async (req, res) => {
    const { id } = req.params;
    assertId(id);

    const doc = await model.findOneAndDelete({ _id: id, user_id: req.user._id });
    if (!doc) {
      throw ApiError.notFound(`${RESOURCE_NAME} not found`);
    }

    res.json(ApiResponse.success(null, `${RESOURCE_NAME} deleted`));
  });

  return { list, create, update, remove };
}

module.exports = createResourceController;
