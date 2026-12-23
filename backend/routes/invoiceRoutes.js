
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

router.get("/", protect, getAllInvoices);
router.post("/", protect, createInvoice);
router.put("/:id", protect, updateInvoice);
router.get("/:id", protect, getInvoiceById);
router.delete("/:id", protect, deleteInvoice);

module.exports = router;
