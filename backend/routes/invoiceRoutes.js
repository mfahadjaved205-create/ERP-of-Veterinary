
const express = require("express");
const router = express.Router();

const {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice
} = require("../controllers/invoiceController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createInvoiceSchema,
  updateInvoiceSchema
} = require("../validators/invoiceValidator");

router.get("/", protect, getAllInvoices);

router.post(
  "/",
  protect,
  validate(createInvoiceSchema),
  createInvoice
);

router.put(
  "/:id",
  protect,
  validate(updateInvoiceSchema),
  updateInvoice
);

router.get("/:id", protect, getInvoiceById);

router.delete("/:id", protect, deleteInvoice);

module.exports = router;
