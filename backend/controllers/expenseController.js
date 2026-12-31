
const Expense = require("../models/Expense");

// Get all expenses for logged-in clinic
const getAllExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({
      clinicId: req.user.clinicId,
    }).sort({ expenseDate: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch expenses.",
    });
  }
};

// Create expense
const createExpense = async (req, res) => {
  try {
    const { expenseName, category, amount, expenseDate, notes } = req.body;

    const expense = await Expense.create({
      clinicId: req.user.clinicId,
      expenseName,
      category,
      amount,
      expenseDate,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Expense added successfully.",
      data: expense,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add expense.",
    });
  }
};

// Update expense
const updateExpense = async (req, res) => {
  try {
    const allowedFields = [
      "expenseName",
      "category",
      "amount",
      "expenseDate",
      "notes",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const expense = await Expense.findOneAndUpdate(
      {
        _id: req.params.id,
        clinicId: req.user.clinicId,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense updated successfully.",
      data: expense,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update expense.",
    });
  }
};

// Delete expense
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      clinicId: req.user.clinicId,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete expense.",
    });
  }
};

module.exports = {
  getAllExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
};
