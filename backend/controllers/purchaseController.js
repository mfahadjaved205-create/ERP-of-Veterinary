
const Purchase = require("../models/Purchase");
const Medicine = require("../models/Medicine");
const Counter = require("../models/Counter");

// Create Purchase
const createPurchase = async (req, res) => {
  try {
    const {
      supplierName,
      supplierPhone,
      supplierAddress,
      invoiceNumber,
      purchaseDate,
      items,
      amountPaid,
      notes
    } = req.body;

    if (!supplierName || !supplierName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Supplier name is required"
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one medicine is required"
      });
    }

    const paid = Number(amountPaid || 0);

    if (!Number.isFinite(paid) || paid < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount paid"
      });
    }

    const preparedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);
      const purchasePrice = Number(item.purchasePrice);

      if (
        !item.medicine ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !Number.isFinite(purchasePrice) ||
        purchasePrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid medicine, quantity or purchase price"
        });
      }

      const medicine = await Medicine.findById(item.medicine);

      if (!medicine) {
        return res.status(404).json({
          success: false,
          message: `Medicine not found: ${item.medicine}`
        });
      }

      const totalPrice = quantity * purchasePrice;
      totalAmount += totalPrice;

      preparedItems.push({
        medicine: medicine._id,
        quantity,
        purchasePrice,
        totalPrice
      });
    }

    if (paid > totalAmount) {
      return res.status(400).json({
        success: false,
        message: "Amount paid cannot exceed total amount"
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "purchaseId" },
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

    const purchase = await Purchase.create({
      purchaseId: counter.sequence,
      supplierName: supplierName.trim(),
      supplierPhone,
      supplierAddress,
      invoiceNumber,
      purchaseDate,
      items: preparedItems,
      totalAmount,
      amountPaid: paid,
      paymentStatus,
      notes
    });

    for (const item of preparedItems) {
      await Medicine.findByIdAndUpdate(
        item.medicine,
        { $inc: { stockQuantity: item.quantity } }
      );
    }

    const result = await Purchase.findById(purchase._id)
      .populate("items.medicine");

    res.status(201).json({
      success: true,
      message: "Purchase created and medicine stock updated successfully",
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Purchases
const getAllPurchases = async (req, res) => {
  try {
    const purchases = await Purchase.find()
      .populate("items.medicine")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: purchases.length,
      data: purchases
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Purchase By ID
const getPurchaseById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid purchase ID"
      });
    }

    const purchase = await Purchase.findOne({
      purchaseId: id
    }).populate("items.medicine");

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase not found"
      });
    }

    res.status(200).json({
      success: true,
      data: purchase
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update Purchase

const updatePurchase = async (req, res) => {
  const session = await Purchase.startSession();

  try {
    let updatedPurchase;

    await session.withTransaction(async () => {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id < 1) {
        throw new Error("Invalid purchase ID");
      }

      const purchase = await Purchase.findOne({
        purchaseId: id
      }).session(session);

      if (!purchase) {
        throw new Error("Purchase not found");
      }

      const {
        supplierName,
        supplierPhone,
        supplierAddress,
        invoiceNumber,
        purchaseDate,
        items,
        amountPaid,
        notes
      } = req.body;

      const newItems = items === undefined
        ? purchase.items
        : items;

      if (!Array.isArray(newItems) || newItems.length === 0) {
        throw new Error("At least one medicine is required");
      }

      const oldStock = {};
      const newStock = {};
      const preparedItems = [];

      for (const item of purchase.items) {
        const medicineId = item.medicine.toString();

        oldStock[medicineId] =
          (oldStock[medicineId] || 0) + item.quantity;
      }

      let totalAmount = 0;

      for (const item of newItems) {
        const quantity = Number(item.quantity);
        const purchasePrice = Number(item.purchasePrice);
        const medicineId = item.medicine;

        if (
          !medicineId ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          !Number.isFinite(purchasePrice) ||
          purchasePrice < 0
        ) {
          throw new Error("Invalid medicine, quantity or price");
        }

        const medicine = await Medicine.findById(medicineId)
          .session(session);

        if (!medicine) {
          throw new Error("Medicine not found");
        }

        const key = medicine._id.toString();

        newStock[key] = (newStock[key] || 0) + quantity;

        const totalPrice = quantity * purchasePrice;
        totalAmount += totalPrice;

        preparedItems.push({
          medicine: medicine._id,
          quantity,
          purchasePrice,
          totalPrice
        });
      }

      const paid = amountPaid === undefined
        ? purchase.amountPaid
        : Number(amountPaid);

      if (!Number.isFinite(paid) || paid < 0 || paid > totalAmount) {
        throw new Error("Invalid amount paid");
      }

      const allMedicineIds = new Set([
        ...Object.keys(oldStock),
        ...Object.keys(newStock)
      ]);

      for (const medicineId of allMedicineIds) {
        const medicine = await Medicine.findById(medicineId)
          .session(session);

        if (!medicine) {
          throw new Error("Medicine not found");
        }

        const oldQuantity = oldStock[medicineId] || 0;
        const newQuantity = newStock[medicineId] || 0;

        const adjustedStock =
          medicine.stockQuantity - oldQuantity + newQuantity;

        if (adjustedStock < 0) {
          throw new Error(
            `Insufficient stock for ${medicine.medicineName}`
          );
        }

        medicine.stockQuantity = adjustedStock;
        await medicine.save({ session });
      }

      if (supplierName !== undefined) {
        if (!supplierName.trim()) {
          throw new Error("Supplier name is required");
        }
        purchase.supplierName = supplierName.trim();
      }

      if (supplierPhone !== undefined) {
        purchase.supplierPhone = supplierPhone;
      }

      if (supplierAddress !== undefined) {
        purchase.supplierAddress = supplierAddress;
      }

      if (invoiceNumber !== undefined) {
        purchase.invoiceNumber = invoiceNumber;
      }

      if (purchaseDate !== undefined) {
        const date = new Date(purchaseDate);

        if (isNaN(date.getTime())) {
          throw new Error("Invalid purchase date");
        }

        purchase.purchaseDate = date;
      }

      if (items !== undefined) {
        purchase.items = preparedItems;
      }

      purchase.totalAmount = totalAmount;
      purchase.amountPaid = paid;

      purchase.paymentStatus =
        paid === 0
          ? "Unpaid"
          : paid === totalAmount
            ? "Paid"
            : "Partially Paid";

      if (notes !== undefined) {
        purchase.notes = notes;
      }

      await purchase.save({ session });

      updatedPurchase = await Purchase.findById(purchase._id)
        .populate("items.medicine")
        .session(session);
    });

    res.status(200).json({
      success: true,
      message: "Purchase updated and stock adjusted successfully",
      data: updatedPurchase
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });

  } finally {
    await session.endSession();
  }
};


// Delete Purchase

const deletePurchase = async (req, res) => {
  const session = await Purchase.startSession();

  try {
    await session.withTransaction(async () => {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id < 1) {
        throw new Error("Invalid purchase ID");
      }

      const purchase = await Purchase.findOne({
        purchaseId: id
      }).session(session);

      if (!purchase) {
        throw new Error("Purchase not found");
      }

      const stockToRemove = {};

      for (const item of purchase.items) {
        const medicineId = item.medicine.toString();

        stockToRemove[medicineId] =
          (stockToRemove[medicineId] || 0) + item.quantity;
      }

      for (const medicineId of Object.keys(stockToRemove)) {
        const medicine = await Medicine.findById(medicineId)
          .session(session);

        if (!medicine) {
          throw new Error("Medicine not found");
        }

        const quantity = stockToRemove[medicineId];

        if (medicine.stockQuantity < quantity) {
          throw new Error(
            `Cannot delete purchase. Insufficient stock for ${medicine.medicineName}`
          );
        }

        medicine.stockQuantity -= quantity;

        await medicine.save({ session });
      }

      await Purchase.deleteOne({
        _id: purchase._id
      }).session(session);
    });

    res.status(200).json({
      success: true,
      message: "Purchase deleted and medicine stock adjusted successfully"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });

  } finally {
    await session.endSession();
  }
};


module.exports = {
  createPurchase,
  getAllPurchases,
  getPurchaseById,
  updatePurchase,
  deletePurchase
};
