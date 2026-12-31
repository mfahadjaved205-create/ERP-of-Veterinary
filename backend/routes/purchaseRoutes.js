
const express = require("express");
const router = express.Router();

const {
  createPurchase,
  getAllPurchases,
  getPurchaseById,
  updatePurchase,
  deletePurchase
} = require("../controllers/purchaseController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createPurchaseSchema,
  updatePurchaseSchema
} = require("../validators/purchaseValidator");

// Get all purchases
router.get("/", protect, getAllPurchases);

// Create purchase
router.post(
  "/",
  protect,
  validate(createPurchaseSchema),
  createPurchase
);

// Get single purchase
router.get("/:id", protect, getPurchaseById);

// Update purchase
router.put(
  "/:id",
  protect,
  validate(updatePurchaseSchema),
  updatePurchase
);

// Delete purchase
router.delete("/:id", protect, deletePurchase);

module.exports = router;
