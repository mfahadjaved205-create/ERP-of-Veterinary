const express = require("express");
const router = express.Router();

const {
  createVisit,
  getAllVisits,
  getVisitById,
  updateVisit,
  deleteVisit
} = require("../controllers/visitController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createVisitSchema,
  updateVisitSchema
} = require("../validators/visitValidator");

router.get("/", protect, getAllVisits);

router.post(
  "/",
  protect,
  validate(createVisitSchema),
  createVisit
);

router.put(
  "/:id",
  protect,
  validate(updateVisitSchema),
  updateVisit
);

router.get("/:id", protect, getVisitById);

router.delete("/:id", protect, deleteVisit);

module.exports = router;