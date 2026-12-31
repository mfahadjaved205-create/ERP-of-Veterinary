
const Invoice = require("../models/Invoice");
const Owner = require("../models/Owner");
const Animal = require("../models/Animal");
const Visit = require("../models/Visit");
const Counter = require("../models/Counter");

// Create Invoice
const createInvoice = async (req, res) => {
  try {
    const {
      owner,
      animal,
      visit,
      invoiceDate,
      items,
      discount,
      tax,
      amountPaid,
      paymentMethod,
      notes
    } = req.body;

    if (!owner || !animal) {
      return res.status(400).json({
        success: false,
        message: "Owner and animal are required"
      });
    }

    const ownerRecord = await Owner.findOne({
      ownerId: Number(owner)
    });

    if (!ownerRecord) {
      return res.status(404).json({
        success: false,
        message: "Owner not found"
      });
    }

    const animalRecord = await Animal.findOne({
      animalId: Number(animal),
      owner: ownerRecord._id
    });

    if (!animalRecord) {
      return res.status(404).json({
        success: false,
        message: "Animal not found for this owner"
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one invoice item is required"
      });
    }

    if (visit) {
      const visitRecord = await Visit.findOne({
        visitId: Number(visit),
        owner: ownerRecord._id,
        animal: animalRecord._id
      });

      if (!visitRecord) {
        return res.status(404).json({
          success: false,
          message: "Visit not found for this owner and animal"
        });
      }
    }

    const preparedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);

      if (
        !item.description ||
        !item.description.trim() ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !Number.isFinite(unitPrice) ||
        unitPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid invoice item"
        });
      }

      const totalPrice = quantity * unitPrice;
      subtotal += totalPrice;

      preparedItems.push({
        description: item.description,
        category: item.category || "Other",
        quantity,
        unitPrice,
        totalPrice
      });
    }

    const discountAmount = Number(discount || 0);
    const taxAmount = Number(tax || 0);

    if (
      !Number.isFinite(discountAmount) ||
      discountAmount < 0 ||
      discountAmount > subtotal ||
      !Number.isFinite(taxAmount) ||
      taxAmount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount or tax"
      });
    }

    const totalAmount = subtotal - discountAmount + taxAmount;
    const paid = Number(amountPaid || 0);

    if (
      !Number.isFinite(paid) ||
      paid < 0 ||
      paid > totalAmount
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount paid"
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "invoiceId" },
      { $inc: { sequence: 1 } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    const paymentStatus =
      paid === 0
        ? "Unpaid"
        : paid === totalAmount
          ? "Paid"
          : "Partially Paid";

    const invoice = await Invoice.create({
      invoiceId: counter.sequence,
      owner: ownerRecord._id,
      animal: animalRecord._id,
      visit: visit || null,
      invoiceDate,
      items: preparedItems,
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      totalAmount,
      amountPaid: paid,
      paymentStatus,
      paymentMethod,
      notes
    });

    const result = await Invoice.findById(invoice._id)
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species")
      .populate("visit");

    res.status(201).json({
      success: true,
      message: "Invoice created successfully",
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Invoices
const getAllInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species")
      .populate("visit")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: invoices.length,
      data: invoices
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Invoice By ID
const getInvoiceById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice ID"
      });
    }

    const invoice = await Invoice.findOne({
      invoiceId: id
    })
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species")
      .populate("visit");

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found"
      });
    }

    res.status(200).json({
      success: true,
      data: invoice
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Invoice
const updateInvoice = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice ID"
      });
    }

    const invoice = await Invoice.findOne({ invoiceId: id });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found"
      });
    }

    const allowedFields = [
      "items",
      "invoiceDate",
      "discount",
      "tax",
      "amountPaid",
      "paymentMethod",
      "notes"
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update"
      });
    }

    if (updateData.items !== undefined) {
      if (
        !Array.isArray(updateData.items) ||
        updateData.items.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: "At least one invoice item is required"
        });
      }

      let subtotal = 0;
      const preparedItems = [];

      for (const item of updateData.items) {
        const quantity = Number(item.quantity);
        const unitPrice = Number(item.unitPrice);

        if (
          !item.description ||
          !item.description.trim() ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          !Number.isFinite(unitPrice) ||
          unitPrice < 0
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid invoice item"
          });
        }

        const totalPrice = quantity * unitPrice;
        subtotal += totalPrice;

        preparedItems.push({
          description: item.description,
          category: item.category || "Other",
          quantity,
          unitPrice,
          totalPrice
        });
      }

      updateData.items = preparedItems;
      updateData.subtotal = subtotal;
    }

    const newSubtotal =
      updateData.subtotal !== undefined
        ? updateData.subtotal
        : invoice.subtotal;

    const newDiscount =
      updateData.discount !== undefined
        ? Number(updateData.discount)
        : invoice.discount;

    const newTax =
      updateData.tax !== undefined
        ? Number(updateData.tax)
        : invoice.tax;

    if (
      !Number.isFinite(newDiscount) ||
      newDiscount < 0 ||
      newDiscount > newSubtotal ||
      !Number.isFinite(newTax) ||
      newTax < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount or tax"
      });
    }

    const totalAmount = newSubtotal - newDiscount + newTax;

    const paid =
      updateData.amountPaid !== undefined
        ? Number(updateData.amountPaid)
        : invoice.amountPaid;

    if (
      !Number.isFinite(paid) ||
      paid < 0 ||
      paid > totalAmount
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount paid"
      });
    }

    updateData.subtotal = newSubtotal;
    updateData.discount = newDiscount;
    updateData.tax = newTax;
    updateData.totalAmount = totalAmount;
    updateData.paymentStatus =
      paid === 0
        ? "Unpaid"
        : paid === totalAmount
          ? "Paid"
          : "Partially Paid";

    if (updateData.invoiceDate !== undefined) {
      const date = new Date(updateData.invoiceDate);

      if (isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid invoice date"
        });
      }

      updateData.invoiceDate = date;
    }

    const updatedInvoice = await Invoice.findOneAndUpdate(
      { invoiceId: id },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    )
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species")
      .populate("visit");

    res.status(200).json({
      success: true,
      message: "Invoice updated successfully",
      data: updatedInvoice
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Invoice
const deleteInvoice = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice ID"
      });
    }

    const invoice = await Invoice.findOneAndDelete({
      invoiceId: id
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Invoice deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createInvoice,
  getAllInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice
};
