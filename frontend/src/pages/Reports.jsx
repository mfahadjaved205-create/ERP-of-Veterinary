import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import {
  DollarSign,
  CalendarDays,
  PawPrint,
  Download,
  FileSpreadsheet,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  Receipt,
  Printer,
  RefreshCw,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  Wallet,
  CreditCard,
  Users,
  BarChart3,
  Filter,
  AlertCircle,
} from "lucide-react";

/* =========================
   HELPERS
========================= */

const money = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

const todayString = () => {
  const date = new Date();
  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );
  return localDate.toISOString().slice(0, 10);
};

const getDateRange = (type) => {
  const today = new Date();
  const start = new Date(today);

  if (type === "daily") {
    // Current day
  } else if (type === "weekly") {
    const day = start.getDay();
    start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
  } else if (type === "monthly") {
    start.setDate(1);
  } else {
    start.setMonth(0, 1);
  }

  const format = (date) => {
    const local = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );
    return local.toISOString().slice(0, 10);
  };

  return {
    startDate: format(start),
    endDate: format(today),
  };
};

const unwrap = (response) => {
  const body = response?.data;
  return body?.data ?? body ?? {};
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const expenseCategories = [
  "Rent",
  "Electricity",
  "Salaries",
  "Utilities",
  "Maintenance",
  "Supplies",
  "Other",
];

const emptyExpenseForm = {
  expenseName: "",
  amount: "",
  expenseDate: todayString(),
  category: "Other",
  notes: "",
};

/* =========================
   MAIN COMPONENT
========================= */

export default function Reports() {
  const initialRange = getDateRange("yearly");

  const [period, setPeriod] = useState("yearly");
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);

  const [revenueSummary, setRevenueSummary] = useState({});
  const [revenueData, setRevenueData] = useState([]);
  const [appointmentData, setAppointmentData] = useState({});
  const [patientData, setPatientData] = useState({});

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expenseLoading, setExpenseLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [expenseModal, setExpenseModal] = useState(false);
  const [viewExpense, setViewExpense] = useState(null);
  const [deleteExpenseTarget, setDeleteExpenseTarget] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const [expenseForm, setExpenseForm] = useState(emptyExpenseForm);

  /* =========================
     DATE FILTER
  ========================= */

  const changePeriod = (value) => {
    setPeriod(value);

    if (value !== "custom") {
      const range = getDateRange(value);
      setStartDate(range.startDate);
      setEndDate(range.endDate);
    }
  };

  const resetFilters = () => {
    const range = getDateRange("yearly");
    setPeriod("yearly");
    setStartDate(range.startDate);
    setEndDate(range.endDate);
  };

  const dateParams = useMemo(
    () => ({
      startDate,
      endDate,
    }),
    [startDate, endDate]
  );

  /* =========================
     LOAD REPORTS + EXPENSES
  ========================= */

  const loadReports = async () => {
    setLoading(true);
    setError("");

    try {
      const [revenueRes, appointmentsRes, patientsRes, expensesRes] =
        await Promise.all([
          api.get("/reports/revenue", { params: dateParams }),
          api.get("/reports/appointments", { params: dateParams }),
          api.get("/reports/patients", { params: dateParams }),
          api.get("/expenses", { params: dateParams }),
        ]);

      const revenue = unwrap(revenueRes);
      const appointments = unwrap(appointmentsRes);
      const patients = unwrap(patientsRes);
      const expenseResult = unwrap(expensesRes);

      setRevenueSummary(revenue.summary || {});
      setRevenueData(
        Array.isArray(revenue.monthly) ? revenue.monthly : []
      );

      setAppointmentData(appointments || {});
      setPatientData(patients || {});

      setExpenses(
        Array.isArray(expenseResult)
          ? expenseResult
          : Array.isArray(expenseResult.expenses)
            ? expenseResult.expenses
            : []
      );
    } catch (err) {
      console.error("Reports loading error:", err);
      setError(
        err.response?.data?.message ||
        "Reports load nahi ho sake. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateParams]);

  /* =========================
     CALCULATIONS
  ========================= */

  const totalBilled = Number(
    revenueSummary.totalBilled ??
    revenueSummary.totalRevenue ??
    0
  );

  const totalReceived = Number(
    revenueSummary.totalReceived ??
    revenueSummary.amountReceived ??
    0
  );

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const netCashPosition = totalReceived - totalExpenses;

  const totalAppointments = Number(appointmentData.total || 0);
  const scheduledAppointments = Number(appointmentData.Scheduled || 0);
  const completedAppointments = Number(appointmentData.Completed || 0);
  const cancelledAppointments = Number(appointmentData.Cancelled || 0);

  const totalPatients = Number(patientData.total || 0);

  const speciesData = Array.isArray(patientData.species)
    ? patientData.species
    : [];

  const completionRate = totalAppointments
    ? Math.round(
      (completedAppointments / totalAppointments) * 100
    )
    : 0;

  const maxRevenue = Math.max(
    1,
    ...revenueData.map((item) =>
      Math.max(
        Number(item.totalBilled || 0),
        Number(item.totalReceived || 0)
      )
    )
  );

  /* =========================
     EXPENSE CRUD
  ========================= */

  const openAddExpense = () => {
    setEditingExpense(null);
    setExpenseForm({
      ...emptyExpenseForm,
      expenseDate: todayString(),
    });
    setExpenseModal(true);
  };

  const openEditExpense = (expense) => {
    setEditingExpense(expense);
    setExpenseForm({
      expenseName: expense.expenseName || "",
      amount: expense.amount ?? "",
      expenseDate: expense.expenseDate
        ? new Date(expense.expenseDate).toISOString().slice(0, 10)
        : todayString(),
      category: expense.category || "Other",
      notes: expense.notes || "",
    });
    setExpenseModal(true);
  };

  const handleExpenseChange = (event) => {
    const { name, value } = event.target;
    setExpenseForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveExpense = async (event) => {
    event.preventDefault();

    if (
      !expenseForm.expenseName.trim() ||
      !expenseForm.amount ||
      Number(expenseForm.amount) <= 0 ||
      !expenseForm.expenseDate
    ) {
      setError("Please expense ki required details sahi enter karein.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      expenseName: expenseForm.expenseName.trim(),
      amount: Number(expenseForm.amount),
      expenseDate: expenseForm.expenseDate,
      category: expenseForm.category,
      notes: expenseForm.notes.trim(),
    };

    try {
      if (editingExpense) {
        await api.put(
          `/expenses/${editingExpense._id}`,
          payload
        );
      } else {
        await api.post("/expenses", payload);
      }

      setExpenseModal(false);
      setEditingExpense(null);
      setExpenseForm(emptyExpenseForm);
      await loadReports();
    } catch (err) {
      console.error("Expense save error:", err);
      setError(
        err.response?.data?.message ||
        "Expense save nahi ho saka. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteExpense = async (expense) => {
    setError("");

    try {
      await api.delete(`/expenses/${expense._id}`);
      await loadReports();
    } catch (err) {
      console.error("Expense delete error:", err);
      setError(
        err.response?.data?.message ||
        "Expense delete nahi ho saka."
      );
    }
  };

  /* =========================
     CSV EXPORT
  ========================= */

  const exportCSV = () => {
    const rows = [
      ["VETCARE PRO - REPORTS"],
      ["Report Period", period],
      ["Start Date", startDate],
      ["End Date", endDate],
      [],
      ["FINANCIAL SUMMARY"],
      ["Total Billed", totalBilled],
      ["Amount Received", totalReceived],
      ["Total Expenses", totalExpenses],
      ["Net Cash Position", netCashPosition],
      [],
      ["MONTHLY REVENUE"],
      ["Year", "Month", "Total Billed", "Total Received"],
      ...revenueData.map((item) => [
        item._id?.year || "",
        item._id?.month || "",
        item.totalBilled || 0,
        item.totalReceived || 0,
      ]),
      [],
      ["APPOINTMENT REPORT"],
      ["Total Appointments", totalAppointments],
      ["Scheduled", scheduledAppointments],
      ["Completed", completedAppointments],
      ["Cancelled", cancelledAppointments],
      ["Completion Rate", `${completionRate}%`],
      [],
      ["PATIENT REPORT"],
      ["Total Patients", totalPatients],
      ["Species", "Count"],
      ...speciesData.map((item) => [
        item._id || "Other",
        item.count || 0,
      ]),
      [],
      ["EXPENSE DETAILS"],
      ["Expense Name", "Category", "Amount", "Date", "Notes"],
      ...expenses.map((item) => [
        item.expenseName || "",
        item.category || "",
        item.amount || 0,
        item.expenseDate
          ? new Date(item.expenseDate).toLocaleDateString("en-PK")
          : "",
        item.notes || "",
      ]),
    ];

    const csvContent = rows
      .map((row) =>
        row
          .map((cell) => {
            const value = String(cell ?? "").replace(/"/g, '""');
            return `"${value}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `VetCare-Reports-${todayString()}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  /* =========================
     LOADING SCREEN
  ========================= */

  if (loading) {
    return (
      <div className="reports-loading">
        <RefreshCw size={25} className="reports-spin" />
        <p>Loading clinic reports...</p>

        <style>{styles}</style>
      </div>
    );
  }

  /* =========================
     UI
  ========================= */

  return (
    <div className="reports-page">
      <style>{styles}</style>

      {/* HEADER */}
      <div className="reports-header">
        <div>
          <div className="reports-eyebrow">
            <BarChart3 size={15} />
            CLINIC ANALYTICS
          </div>

          <h1>Reports & Analytics</h1>
          <p>
            Monitor your clinic's financial and operational
            performance.
          </p>
        </div>

        <div className="reports-header-actions">
          <button
            className="report-btn report-btn-light"
            onClick={handlePrint}
          >
            <Printer size={16} />
            Print
          </button>

          <button
            className="report-btn report-btn-primary"
            onClick={exportCSV}
          >
            <FileSpreadsheet size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* DATE FILTERS */}
      <div className="reports-filter">
        <div className="filter-heading">
          <Filter size={17} />
          <span>Report Period</span>
        </div>

        <div className="period-options">
          {["daily", "weekly", "monthly", "yearly", "custom"].map(
            (item) => (
              <button
                key={item}
                className={`period-btn ${period === item ? "active" : ""}`}
                onClick={() => changePeriod(item)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            )
          )}
        </div>

        <div className="date-inputs">
          <label>
            <span>From</span>
            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={(e) => {
                setPeriod("custom");
                setStartDate(e.target.value);
              }}
            />
          </label>

          <label>
            <span>To</span>
            <input
              type="date"
              value={endDate}
              min={startDate}
              max={todayString()}
              onChange={(e) => {
                setPeriod("custom");
                setEndDate(e.target.value);
              }}
            />
          </label>
        </div>

        <button
          className="filter-reset"
          onClick={resetFilters}
          title="Reset filters"
        >
          <RefreshCw size={15} />
          Reset
        </button>
      </div>

      {error && (
        <div className="reports-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* FINANCIAL SUMMARY */}
      <section className="report-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">FINANCIAL OVERVIEW</span>
            <h2>Revenue & Cash Position</h2>
          </div>
          <span className="section-date">
            <CalendarDays size={14} />
            {formatDate(startDate)} – {formatDate(endDate)}
          </span>
        </div>

        <div className="financial-grid">
          <div className="financial-card billed-card">
            <div className="financial-card-top">
              <span className="financial-icon">
                <DollarSign size={19} />
              </span>
              <span className="financial-label">Total Billed</span>
            </div>
            <strong>{money(totalBilled)}</strong>
            <small>Invoice amount generated</small>
          </div>

          <div className="financial-card received-card">
            <div className="financial-card-top">
              <span className="financial-icon">
                <Wallet size={19} />
              </span>
              <span className="financial-label">Amount Received</span>
            </div>
            <strong>{money(totalReceived)}</strong>
            <small>Payments collected</small>
          </div>

          <div className="financial-card expense-summary-card">
            <div className="financial-card-top">
              <span className="financial-icon">
                <Receipt size={19} />
              </span>
              <span className="financial-label">Total Expenses</span>
            </div>
            <strong>{money(totalExpenses)}</strong>
            <small>Recorded clinic expenses</small>
          </div>

          <div className="financial-card net-card">
            <div className="financial-card-top">
              <span className="financial-icon">
                <TrendingUp size={19} />
              </span>
              <span className="financial-label">
                Net Cash Position
              </span>
            </div>
            <strong>{money(netCashPosition)}</strong>
            <small>Received amount minus expenses</small>
          </div>
        </div>

        {/* REVENUE CHART */}
        <div className="report-panel revenue-panel">
          <div className="panel-heading">
            <div>
              <h3>Monthly Revenue Performance</h3>
              <p>Compare billed revenue with received payments.</p>
            </div>

            <div className="chart-legend">
              <span>
                <i className="legend-billed" />
                Billed
              </span>
              <span>
                <i className="legend-received" />
                Received
              </span>
            </div>
          </div>

          {revenueData.length === 0 ? (
            <div className="empty-chart">
              <BarChart3 size={30} />
              <strong>No revenue data available</strong>
              <span>Selected period mein revenue records nahi hain.</span>
            </div>
          ) : (
            <div className="revenue-chart">
              {revenueData.map((item, index) => {
                const billed = Number(item.totalBilled || 0);
                const received = Number(item.totalReceived || 0);

                const month = Number(item._id?.month || 1);
                const year = item._id?.year || "";

                const monthName = new Date(
                  Number(year) || new Date().getFullYear(),
                  month - 1
                ).toLocaleDateString("en", {
                  month: "short",
                });

                return (
                  <div className="chart-column" key={`${year}-${month}-${index}`}>
                    <div className="chart-bars">
                      <div
                        className="chart-bar billed-bar"
                        style={{
                          height: `${Math.max(2, (billed / maxRevenue) * 100)}%`,
                        }}
                        title={`Billed: ${money(billed)}`}
                      />
                      <div
                        className="chart-bar received-bar"
                        style={{
                          height: `${Math.max(2, (received / maxRevenue) * 100)}%`,
                        }}
                        title={`Received: ${money(received)}`}
                      />
                    </div>
                    <span className="chart-month">
                      {monthName}
                      <small>{year}</small>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* APPOINTMENTS + PATIENTS */}
      <div className="reports-two-columns">
        <section className="report-section">
          <div className="section-heading compact-heading">
            <div>
              <span className="section-kicker">CLINIC ACTIVITY</span>
              <h2>Appointments</h2>
            </div>
            <span className="heading-icon">
              <CalendarDays size={20} />
            </span>
          </div>

          <div className="report-panel">
            <div className="appointment-total">
              <div>
                <span>Total Appointments</span>
                <strong>{totalAppointments.toLocaleString("en-PK")}</strong>
              </div>
              <div className="completion-indicator">
                <strong>{completionRate}%</strong>
                <span>Completed</span>
              </div>
            </div>

            <div className="completion-track">
              <div
                className="completion-fill"
                style={{ width: `${completionRate}%` }}
              />
            </div>

            <div className="appointment-stats">
              <div>
                <span className="status-dot scheduled-dot" />
                <span>Scheduled</span>
                <strong>{scheduledAppointments}</strong>
              </div>

              <div>
                <span className="status-dot completed-dot" />
                <span>Completed</span>
                <strong>{completedAppointments}</strong>
              </div>

              <div>
                <span className="status-dot cancelled-dot" />
                <span>Cancelled</span>
                <strong>{cancelledAppointments}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="report-section">
          <div className="section-heading compact-heading">
            <div>
              <span className="section-kicker">PATIENT OVERVIEW</span>
              <h2>Registered Patients</h2>
            </div>
            <span className="heading-icon">
              <PawPrint size={20} />
            </span>
          </div>

          <div className="report-panel">
            <div className="patient-total">
              <div>
                <span>Total Patients</span>
                <strong>{totalPatients.toLocaleString("en-PK")}</strong>
              </div>
              <span className="patient-icon">
                <Users size={24} />
              </span>
            </div>

            <div className="species-list">
              {speciesData.length === 0 ? (
                <div className="empty-small">
                  No patient species data available.
                </div>
              ) : (
                speciesData.map((item, index) => (
                  <div className="species-row" key={`${item._id}-${index}`}>
                    <div>
                      <PawPrint size={15} />
                      <span>{item._id || "Other"}</span>
                    </div>
                    <strong>{Number(item.count || 0)}</strong>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {/* EXPENSE MANAGEMENT */}
      <section className="report-section expenses-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">COST MANAGEMENT</span>
            <h2>Clinic Expenses</h2>
            <p className="section-description">
              Manage and review your clinic's recorded expenses.
            </p>
          </div>

          <button
            type="button"
            className="report-btn report-btn-primary"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openAddExpense();
            }}
          >
            <Plus size={17} />
            Add Expense
          </button>
        </div>

        <div className="expense-overview">
          <div>
            <span>Total Recorded Expenses</span>
            <strong>{expenses.length}</strong>
          </div>
          <div>
            <span>Expense Amount</span>
            <strong>{money(totalExpenses)}</strong>
          </div>
          <div>
            <span>Net Cash Position</span>
            <strong className={netCashPosition < 0 ? "negative-value" : ""}>
              {money(netCashPosition)}
            </strong>
          </div>
        </div>

        <div className="report-panel expense-table-panel">
          <div className="expense-table-heading">
            <div>
              <h3>Expense Records</h3>
              <p>Expenses within the selected report period.</p>
            </div>
            <span className="record-count">
              {expenses.length} Records
            </span>
          </div>

          {expenses.length === 0 ? (
            <div className="empty-expenses">
              <span>
                <Receipt size={28} />
              </span>
              <strong>No expenses recorded</strong>
              <p>Is period ke liye abhi koi expense available nahi.</p>
              <button
                className="report-btn report-btn-outline"
                onClick={openAddExpense}
              >
                <Plus size={15} />
                Add First Expense
              </button>
            </div>
          ) : (
            <div className="expense-table-wrap">
              <table className="expense-table">
                <thead>
                  <tr>
                    <th>Expense Name</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {expenses.map((expense) => (
                    <tr key={expense._id}>
                      <td>
                        <div className="expense-name-cell">
                          <span className="expense-row-icon">
                            <Receipt size={16} />
                          </span>
                          <div>
                            <strong>{expense.expenseName}</strong>
                            {expense.notes && (
                              <small>{expense.notes}</small>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="category-chip">
                          {expense.category}
                        </span>
                      </td>

                      <td>{formatDate(expense.expenseDate)}</td>

                      <td className="expense-amount">
                        {money(expense.amount)}
                      </td>

                      <td className="expense-actions-cell">
                        <div className="expense-actions">
                          <button
                            type="button"
                            title="View expense"
                            onClick={() => setViewExpense(expense)}
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit expense"
                            onClick={() => openEditExpense(expense)}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete expense"
                            className="delete-action"
                            onClick={() => setDeleteExpenseTarget(expense)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <div className="reports-footer">
        <span>
          <CheckCircle2 size={15} />
          Reports are based on your clinic records.
        </span>
        <span>VetCare Pro · Clinic Analytics</span>
      </div>
      {/* DELETE EXPENSE CONFIRMATION */}
      {deleteExpenseTarget && (
        <div className="delete-confirm-overlay">
          <div className="delete-confirm-modal">
            <div className="delete-confirm-icon">
              <Trash2 size={25} />
            </div>

            <h2>Delete Expense?</h2>

            <p>
              Are you sure you want to delete
              <strong> {deleteExpenseTarget.expenseName}</strong>?
              This action cannot be undone.
            </p>

            <div className="delete-confirm-actions">
              <button
                type="button"
                className="delete-cancel-btn"
                onClick={() => setDeleteExpenseTarget(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-btn"
                onClick={async () => {
                  const expense = deleteExpenseTarget;
                  setDeleteExpenseTarget(null);
                  await deleteExpense(expense);
                }}
              >
                <Trash2 size={16} />
                Delete Expense
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ADD / EDIT EXPENSE MODAL */}
      {expenseModal && (
        <div
          className="report-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setExpenseModal(false);
            }
          }}
        >
          <div className="report-modal">
            <div className="modal-header">
              <div>
                <span className="section-kicker">
                  EXPENSE MANAGEMENT
                </span>
                <h2>
                  {editingExpense ? "Edit Expense" : "Add New Expense"}
                </h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setExpenseModal(false)}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveExpense}>
              <div className="expense-form-grid">
                <label className="form-full">
                  Expense Name *
                  <input
                    name="expenseName"
                    value={expenseForm.expenseName}
                    onChange={handleExpenseChange}
                    placeholder="e.g. Electricity Bill"
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Amount (Rs.) *
                  <input
                    type="number"
                    name="amount"
                    value={expenseForm.amount}
                    onChange={handleExpenseChange}
                    placeholder="Enter amount"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </label>

                <label>
                  Expense Date *
                  <input
                    type="date"
                    name="expenseDate"
                    value={expenseForm.expenseDate}
                    onChange={handleExpenseChange}
                    required
                  />
                </label>

                <label className="form-full">
                  Category *
                  <select
                    name="category"
                    value={expenseForm.category}
                    onChange={handleExpenseChange}
                    required
                  >
                    {expenseCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-full">
                  Notes
                  <textarea
                    name="notes"
                    value={expenseForm.notes}
                    onChange={handleExpenseChange}
                    placeholder="Optional expense details..."
                    rows={3}
                    maxLength={500}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="report-btn report-btn-light"
                  onClick={() => setExpenseModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="report-btn report-btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingExpense
                      ? "Update Expense"
                      : "Save Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW EXPENSE MODAL */}
      {viewExpense && (
        <div
          className="report-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setViewExpense(null);
            }
          }}
        >
          <div className="report-modal view-expense-modal">
            <div className="modal-header">
              <div>
                <span className="section-kicker">EXPENSE DETAILS</span>
                <h2>Expense Information</h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setViewExpense(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="expense-detail-amount">
              <span>Expense Amount</span>
              <strong>{money(viewExpense.amount)}</strong>
            </div>

            <div className="expense-detail-list">
              <div>
                <span>Expense Name</span>
                <strong>{viewExpense.expenseName}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>{viewExpense.category}</strong>
              </div>
              <div>
                <span>Expense Date</span>
                <strong>{formatDate(viewExpense.expenseDate)}</strong>
              </div>
              <div>
                <span>Notes</span>
                <strong>{viewExpense.notes || "No notes added"}</strong>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="report-btn report-btn-light"
                onClick={() => setViewExpense(null)}
              >
                Close
              </button>
              <button
                className="report-btn report-btn-primary"
                onClick={() => {
                  const selected = viewExpense;
                  setViewExpense(null);
                  openEditExpense(selected);
                }}
              >
                <Pencil size={15} />
                Edit Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================
   STYLES
========================= */

const styles = `
.reports-page {
    width: 100%;
    max-width: 100%;
    color: #20382b;
    padding: 4px 2px 28px;
    font-family: inherit;
}

.reports-loading {
    min-height: 55vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 12px;
    color: #52705d;
}

.reports-spin {
    animation: reportSpin 1s linear infinite;
}

@keyframes reportSpin {
    to { transform: rotate(360deg); }
}

.reports-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 23px;
}

.reports-eyebrow,
.section-kicker {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #64836e;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1.25px;
}

.reports-header h1 {
    margin: 7px 0 5px;
    color: #173d2d;
    font-size: clamp(24px, 3vw, 30px);
    font-weight: 800;
    letter-spacing: -0.8px;
}

.reports-header p,
.section-description {
    color: #7a8b7e;
    font-size: 13px;
    margin: 0;
}

.reports-header-actions {
    display: flex;
    gap: 9px;
}

.report-btn {
    min-height: 39px;
    padding: 0 14px;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: .2s ease;
    border: 1px solid transparent;
}

.report-btn:disabled {
    opacity: .6;
    cursor: not-allowed;
}

.report-btn-primary {
    background: #244b35;
    color: #fff;
    border-color: #244b35;
}

.report-btn-primary:hover:not(:disabled) {
    background: #173d2d;
}

.report-btn-light {
    color: #355642;
    background: #fff;
    border-color: #dce6dc;
}

.report-btn-light:hover:not(:disabled) {
    background: #f1f6f0;
}

.report-btn-outline {
    color: #244b35;
    background: #fff;
    border-color: #cbdccc;
}

.reports-filter {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
    padding: 13px 15px;
    margin-bottom: 25px;
    background: #fff;
    border: 1px solid #e4ebe2;
    border-radius: 12px;
    box-shadow: 0 3px 12px rgba(29, 63, 42, .035);
}

.filter-heading {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #365b43;
    font-size: 12px;
    font-weight: 750;
}

.period-options {
    display: flex;
    gap: 4px;
    padding: 3px;
    background: #f1f5ef;
    border-radius: 8px;
}

.period-btn {
    padding: 7px 10px;
    border: 0;
    border-radius: 6px;
    color: #708173;
    background: transparent;
    font-size: 11px;
    font-weight: 650;
    cursor: pointer;
}

.period-btn.active {
    color: #fff;
    background: #315d40;
    box-shadow: 0 2px 5px rgba(29, 63, 42, .12);
}

.date-inputs {
    display: flex;
    gap: 9px;
    margin-left: auto;
}

.date-inputs label {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #758578;
    font-size: 10px;
    font-weight: 700;
}

.date-inputs input {
    width: 128px;
    padding: 7px 8px;
    color: #38513f;
    background: #fbfcfa;
    border: 1px solid #e0e8df;
    border-radius: 6px;
    font-size: 11px;
    outline: none;
}

.date-inputs input:focus,
.report-modal input:focus,
.report-modal select:focus,
.report-modal textarea:focus {
    border-color: #6b9876;
    box-shadow: 0 0 0 3px rgba(73, 126, 85, .09);
}

.filter-reset {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 9px;
    border: 0;
    background: transparent;
    color: #66806b;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
}

.reports-error {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 11px 13px;
    margin-bottom: 18px;
    border: 1px solid #f0d4d0;
    border-radius: 9px;
    background: #fff7f5;
    color: #a3453b;
    font-size: 12px;
}

.reports-error span {
    flex: 1;
}

.reports-error button {
    display: flex;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
}

.report-section {
    min-width: 0;
    margin-bottom: 27px;
}

.section-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 13px;
}

.section-heading h2 {
    margin: 4px 0 0;
    color: #1c3e2b;
    font-size: 19px;
    font-weight: 800;
    letter-spacing: -.35px;
}

.section-date {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #788b7c;
    font-size: 11px;
    font-weight: 600;
}

.financial-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 13px;
    margin-bottom: 15px;
}

.financial-card {
    min-width: 0;
    padding: 16px 17px 15px;
    border: 1px solid #e3ebe1;
    border-radius: 12px;
    background: #fff;
    box-shadow: 0 3px 12px rgba(30, 65, 42, .035);
}

.financial-card-top {
    display: flex;
    align-items: center;
    gap: 9px;
    margin-bottom: 13px;
}

.financial-icon {
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    border-radius: 9px;
    background: #edf4eb;
    color: #356448;
}

.received-card .financial-icon {
    background: #e8f4ed;
    color: #31815a;
}

.expense-summary-card .financial-icon {
    background: #f7f0e5;
    color: #a77b3c;
}

.net-card .financial-icon {
    background: #edf0f7;
    color: #596d9a;
}

.financial-label {
    color: #748477;
    font-size: 11px;
    font-weight: 700;
}

.financial-card > strong {
    display: block;
    overflow-wrap: anywhere;
    color: #203d2b;
    font-size: clamp(17px, 1.8vw, 22px);
    font-weight: 800;
    letter-spacing: -.5px;
}

.financial-card > small {
    display: block;
    margin-top: 6px;
    color: #91a092;
    font-size: 10px;
}

.report-panel {
    min-width: 0;
    padding: 18px;
    border: 1px solid #e3ebe1;
    border-radius: 12px;
    background: #fff;
    box-shadow: 0 3px 12px rgba(30, 65, 42, .035);
}

.panel-heading,
.expense-table-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
}

.panel-heading h3,
.expense-table-heading h3 {
    margin: 0;
    color: #294b35;
    font-size: 14px;
    font-weight: 800;
}

.panel-heading p,
.expense-table-heading p {
    margin: 5px 0 0;
    color: #91a092;
    font-size: 11px;
}

.chart-legend {
    display: flex;
    align-items: center;
    gap: 14px;
    color: #718173;
    font-size: 10px;
    font-weight: 650;
}

.chart-legend span {
    display: flex;
    align-items: center;
    gap: 6px;
}

.chart-legend i {
    width: 8px;
    height: 8px;
    display: inline-block;
    border-radius: 3px;
}

.legend-billed {
    background: #b7cbb8;
}

.legend-received {
    background: #2f7950;
}

.revenue-chart {
    height: 220px;
    display: flex;
    align-items: stretch;
    gap: 12px;
    overflow-x: auto;
    padding: 17px 5px 0;
    margin-top: 12px;
    border-bottom: 1px solid #e9eee8;
}

.chart-column {
    min-width: 38px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    gap: 9px;
}

.chart-bars {
    width: 100%;
    height: 175px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 4px;
}

.chart-bar {
    width: min(17px, 40%);
    min-height: 2px;
    border-radius: 5px 5px 1px 1px;
    transition: height .25s ease;
}

.billed-bar {
    background: #b7cbb8;
}

.received-bar {
    background: #2f7950;
}

.chart-month {
    min-height: 30px;
    color: #687d6d;
    font-size: 10px;
    font-weight: 700;
    text-align: center;
}

.chart-month small {
    display: block;
    margin-top: 2px;
    color: #a1ada2;
    font-size: 9px;
    font-weight: 500;
}

.empty-chart,
.empty-expenses {
    min-height: 175px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 8px;
    color: #91a293;
    text-align: center;
}

.empty-chart strong,
.empty-expenses strong {
    color: #49644f;
    font-size: 13px;
}

.empty-chart span,
.empty-expenses p {
    margin: 0;
    font-size: 11px;
}

.reports-two-columns {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 17px;
}

.compact-heading {
    min-height: 45px;
}

.heading-icon {
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    color: #37684a;
    background: #eaf2e8;
    border-radius: 10px;
}

.appointment-total,
.patient-total {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
}

.appointment-total > div:first-child,
.patient-total > div {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.appointment-total span,
.patient-total span {
    color: #819083;
    font-size: 11px;
    font-weight: 600;
}

.appointment-total strong,
.patient-total strong {
    color: #21452f;
    font-size: 27px;
    font-weight: 800;
}

.completion-indicator {
    text-align: right;
}

.completion-indicator strong {
    display: block;
    color: #2e7950;
    font-size: 22px;
}

.completion-indicator span {
    font-size: 10px;
}

.completion-track {
    height: 8px;
    margin: 17px 0;
    overflow: hidden;
    border-radius: 20px;
    background: #edf2ec;
}

.completion-fill {
    height: 100%;
    border-radius: inherit;
    background: #39865a;
    transition: width .3s ease;
}

.appointment-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
}

.appointment-stats > div {
    display: grid;
    grid-template-columns: 9px 1fr;
    align-items: center;
    gap: 5px;
    padding: 10px 8px;
    border-radius: 8px;
    background: #f7f9f6;
}

.appointment-stats span:not(.status-dot) {
    color: #738174;
    font-size: 10px;
}

.appointment-stats strong {
    grid-column: 2;
    color: #2b4934;
    font-size: 15px;
}

.status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
}

.scheduled-dot {
    background: #d6a85f;
}

.completed-dot {
    background: #39865a;
}

.cancelled-dot {
    background: #c97870;
}

.patient-icon {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    color: #3c7250 !important;
    background: #edf4eb;
    border-radius: 12px;
}

.species-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 17px;
}

.species-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 9px 10px;
    border-radius: 8px;
    background: #f7f9f6;
}

.species-row > div {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #718273;
    font-size: 11px;
}

.species-row > div svg {
    color: #64856a;
}

.species-row > strong {
    color: #31583d;
    font-size: 12px;
}

.empty-small {
    grid-column: 1 / -1;
    color: #91a092;
    font-size: 11px;
    padding: 12px 0;
}

.expenses-section {
    margin-top: 3px;
}

.expenses-section .section-heading h2 {
    margin-bottom: 5px;
}

.section-description {
    margin-top: 4px;
}

.expense-overview {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 13px;
}

.expense-overview > div {
    padding: 13px 15px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    background: #edf3eb;
    border: 1px solid #e2ebdf;
    border-radius: 10px;
}

.expense-overview span {
    color: #748576;
    font-size: 10px;
    font-weight: 700;
}

.expense-overview strong {
    color: #254b33;
    font-size: 18px;
    font-weight: 800;
}

.negative-value {
    color: #b24c43 !important;
}

.expense-table-panel {
    padding: 0;
    overflow: hidden;
}

.expense-table-heading {
    align-items: center;
    padding: 17px 18px;
    border-bottom: 1px solid #edf1eb;
}

.record-count {
    padding: 6px 9px;
    color: #55745d;
    background: #eef4ec;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 750;
}

.expense-table-wrap {
    width: 100%;
    overflow-x: auto;
}

.expense-table {
    width: 100%;
    min-width: 760px;
    table-layout: fixed;
    border-collapse: collapse;
    text-align: left;
    white-space: nowrap;
}
.expense-table th:nth-child(1),
.expense-table td:nth-child(1) {
    width: 34%;
}

.expense-table th:nth-child(2),
.expense-table td:nth-child(2) {
    width: 17%;
}

.expense-table th:nth-child(3),
.expense-table td:nth-child(3) {
    width: 17%;
}

.expense-table th:nth-child(4),
.expense-table td:nth-child(4) {
    width: 19%;
}

.expense-table th:nth-child(5),
.expense-table td:nth-child(5) {
    width: 13%;
    text-align: center;
}    
.expense-table th {
    padding: 12px 16px;
    color: #819083;
    background: #fafbf9;
    font-size: 10px;
    font-weight: 750;
    text-transform: uppercase;
    letter-spacing: .45px;
}

.expense-table td {
    padding: 12px 16px;
    color: #657669;
    border-top: 1px solid #f0f3ef;
    font-size: 11px;
}

.expense-name-cell {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 170px;
}

.expense-row-icon {
    width: 31px;
    height: 31px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
    color: #55775d;
    background: #edf4eb;
    border-radius: 8px;
}

.expense-name-cell strong {
    display: block;
    color: #304d37;
    font-size: 11px;
}

.expense-name-cell small {
    display: block;
    max-width: 190px;
    overflow: hidden;
    margin-top: 3px;
    color: #9aa69b;
    font-size: 9px;
    text-overflow: ellipsis;
}

.category-chip {
    padding: 5px 8px;
    color: #53745a;
    background: #eff5ed;
    border-radius: 6px;
    font-size: 10px;
    font-weight: 700;
}

.expense-amount {
    color: #2d593a !important;
    font-weight: 800;
}

.expense-actions {
    display: flex;
    align-items: center;
    gap: 5px;
}

.expense-actions-cell {
    vertical-align: middle;
    text-align: center;
}

.expense-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
}

.expense-actions button {
    flex: 0 0 34px;
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    color: #62806a;
    background: #f2f6f0;
    border: 1px solid #e4ece2;
    border-radius: 9px;
    cursor: pointer;
    transition: all .2s ease;
}

.expense-actions button:hover {
    color: #244b35;
    background: #e4eee2;
    transform: translateY(-1px);
}

.expense-actions .delete-action {
    color: #b7655e;
    background: #fbf0ee;
    border-color: #f4dfdc;
}

.expense-actions .delete-action:hover {
    color: #a33e36;
    background: #f8e4e1;
}
.empty-expenses > span {
    width: 48px;
    height: 48px;
    display: grid;
    place-items: center;
    color: #65816b;
    background: #edf4eb;
    border-radius: 13px;
}

.empty-expenses .report-btn {
    margin-top: 8px;
}

.reports-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding-top: 15px;
    border-top: 1px solid #e6ece4;
    color: #91a092;
    font-size: 10px;
}

.reports-footer span:first-child {
    display: flex;
    align-items: center;
    gap: 6px;
}

.reports-footer svg {
    color: #578363;
}

/* MODALS */

.report-modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 18px;
    background: rgba(15, 35, 23, .48);
    backdrop-filter: blur(3px);
}

.report-modal {
    width: 100%;
    max-width: 510px;
    max-height: 90vh;
    overflow-y: auto;
    padding: 23px;
    border: 1px solid #e5ece3;
    border-radius: 15px;
    background: #fff;
    box-shadow: 0 20px 60px rgba(13, 35, 21, .2);
}

.modal-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 21px;
}

.modal-header h2 {
    margin: 5px 0 0;
    color: #21442e;
    font-size: 20px;
    font-weight: 800;
}

.modal-close {
    width: 33px;
    height: 33px;
    display: grid;
    place-items: center;
    color: #6f8272;
    background: #f1f5ef;
    border: 0;
    border-radius: 8px;
    cursor: pointer;
}

.expense-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}

.expense-form-grid label {
    display: flex;
    flex-direction: column;
    gap: 7px;
    color: #526c58;
    font-size: 11px;
    font-weight: 750;
}

.expense-form-grid .form-full {
    grid-column: 1 / -1;
}

.report-modal input,
.report-modal select,
.report-modal textarea {
    width: 100%;
    min-width: 0;
    padding: 10px 11px;
    color: #314c38;
    background: #fbfcfa;
    border: 1px solid #dfe8dd;
    border-radius: 8px;
    outline: none;
    font: inherit;
    font-size: 12px;
    font-weight: 500;
}

.report-modal textarea {
    resize: vertical;
}

.modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 9px;
    margin-top: 22px;
    padding-top: 15px;
    border-top: 1px solid #edf1eb;
}

.view-expense-modal {
    max-width: 450px;
}

.expense-detail-amount {
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 16px;
    margin-bottom: 15px;
    background: #edf4eb;
    border-radius: 10px;
}

.expense-detail-amount span {
    color: #708273;
    font-size: 11px;
    font-weight: 700;
}

.expense-detail-amount strong {
    color: #244b35;
    font-size: 25px;
    font-weight: 800;
}

.expense-detail-list {
    display: flex;
    flex-direction: column;
    gap: 0;
}

.expense-detail-list > div {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    padding: 12px 2px;
    border-bottom: 1px solid #edf1eb;
}

.expense-detail-list span {
    color: #839084;
    font-size: 11px;
}

.expense-detail-list strong {
    max-width: 65%;
    color: #385541;
    font-size: 11px;
    text-align: right;
    overflow-wrap: anywhere;
}

@media (max-width: 1050px) {
    .financial-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .reports-filter {
        gap: 10px;
    }

    .date-inputs {
        margin-left: 0;
    }
}

@media (max-width: 760px) {
    .reports-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .reports-header-actions {
        width: 100%;
    }

    .reports-header-actions button {
        flex: 1;
    }

    .reports-filter {
        align-items: flex-start;
        flex-direction: column;
    }

    .period-options {
        width: 100%;
        overflow-x: auto;
    }

    .period-btn {
        flex: 1;
        white-space: nowrap;
    }

    .date-inputs {
        width: 100%;
        flex-wrap: wrap;
    }

    .date-inputs label {
        flex: 1;
        flex-direction: column;
        align-items: flex-start;
    }

    .date-inputs input {
        width: 100%;
    }

    .reports-two-columns {
        grid-template-columns: 1fr;
        gap: 5px;
    }

    .section-heading {
        align-items: flex-start;
    }

    .section-date {
        display: none;
    }

    .expense-overview {
        grid-template-columns: 1fr;
        gap: 8px;
    }

    .expense-overview > div {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
    }

    .reports-footer {
        align-items: flex-start;
        flex-direction: column;
    }
}

@media (max-width: 480px) {
    .financial-grid {
        grid-template-columns: 1fr 1fr;
        gap: 8px;
    }

    .financial-card {
        padding: 12px 10px;
    }

    .financial-card-top {
        align-items: flex-start;
        flex-direction: column;
        gap: 7px;
        margin-bottom: 10px;
    }

    .financial-card > strong {
        font-size: 16px;
    }

    .financial-card > small {
        font-size: 9px;
    }

    .report-panel {
        padding: 13px;
    }

    .expense-table-panel {
        padding: 0;
    }

    .appointment-stats {
        gap: 5px;
    }

    .appointment-stats > div {
        padding: 8px 5px;
    }

    .appointment-stats span:not(.status-dot) {
        font-size: 9px;
    }

    .species-list {
        grid-template-columns: 1fr;
    }

    .expense-form-grid {
        grid-template-columns: 1fr;
    }

    .expense-form-grid .form-full {
        grid-column: auto;
    }

    .report-modal {
        padding: 17px;
    }

    .modal-actions {
        flex-wrap: wrap;
    }

    .modal-actions button {
        flex: 1;
    }
}

@media print {
    .reports-page {
        padding: 0;
    }

    .reports-header-actions,
    .reports-filter,
    .expenses-section .section-heading button,
    .expense-actions,
    .reports-error,
    .report-modal-overlay {
        display: none !important;
    }

    .report-panel,
    .financial-card {
        break-inside: avoid;
        box-shadow: none;
    }

    .reports-two-columns {
        grid-template-columns: 1fr 1fr;
    }

    .expense-table {
        white-space: normal;
    }

    body {
        background: #fff !important;
    }
}
/* DELETE EXPENSE CONFIRMATION */
.delete-confirm-overlay {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(15, 35, 25, .62);
    backdrop-filter: blur(6px);
}

.delete-confirm-modal {
    width: 100%;
    max-width: 430px;
    padding: 28px;
    border: 1px solid #e3ebe3;
    border-radius: 20px;
    background: #fff;
    box-shadow: 0 24px 70px rgba(15, 45, 30, .25);
    text-align: center;
}

.delete-confirm-icon {
    width: 64px;
    height: 64px;
    margin: 0 auto 18px;
    display: grid;
    place-items: center;
    border-radius: 19px;
    color: #c93636;
    background: #fff0ef;
}

.delete-confirm-modal h2 {
    margin: 0 0 10px;
    color: #173d2d;
    font-size: 23px;
    font-weight: 800;
}

.delete-confirm-modal p {
    margin: 0;
    color: #68776d;
    font-size: 14px;
    line-height: 1.7;
}

.delete-confirm-modal p strong {
    color: #244b35;
}

.delete-confirm-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-top: 26px;
}

.delete-confirm-actions button {
    min-height: 44px;
    padding: 0 20px;
    border: 0;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: .2s;
}

.delete-cancel-btn {
    color: #315640;
    background: #edf3ed;
}

.delete-confirm-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #fff;
    background: #c93636;
}

.delete-confirm-btn:hover {
    background: #a92727;
}
/* ==================================
   PREMIUM REPORTS TOP SECTION
================================== */

/* Header */
.reports-header {
    position: relative;
    padding: 25px 28px;
    margin-bottom: 20px;
    border: 1px solid #dce9dd;
    border-radius: 18px;
    background: linear-gradient(120deg, #edf5ed 0%, #ffffff 75%);
    box-shadow: 0 5px 20px rgba(23, 61, 45, .055);
}

.reports-eyebrow {
    color: #3d8060;
    font-size: 10px;
    letter-spacing: 1.5px;
}

.reports-header h1 {
    margin: 10px 0 6px;
    color: #173d2d;
    font-size: clamp(25px, 3vw, 32px);
    font-weight: 850;
    letter-spacing: -1px;
}

.reports-header p {
    color: #718477;
    font-size: 13px;
    line-height: 1.6;
}

.reports-header-actions {
    gap: 10px;
}

.report-btn {
    min-height: 42px;
    padding: 0 17px;
    border-radius: 10px;
    font-size: 12px;
}

.report-btn-primary {
    background: #244b35;
    border-color: #244b35;
    box-shadow: 0 4px 10px rgba(36, 75, 53, .12);
}

/* Date Filter */
.reports-filter {
    gap: 13px;
    padding: 15px 18px;
    border: 1px solid #e1eae0;
    border-radius: 14px;
    box-shadow: 0 4px 16px rgba(23, 61, 45, .045);
}

.filter-heading {
    color: #244b35;
    font-size: 12px;
    font-weight: 800;
}

.period-options {
    padding: 4px;
    gap: 3px;
    background: #f0f5ef;
    border: 1px solid #e5ede3;
    border-radius: 9px;
}

.period-btn {
    padding: 8px 12px;
    border-radius: 7px;
    font-size: 11px;
    transition: all .2s ease;
}

.period-btn:hover:not(.active) {
    color: #244b35;
    background: #e4eee3;
}

.period-btn.active {
    background: #244b35;
    box-shadow: 0 3px 8px rgba(23, 61, 45, .16);
}

.date-inputs input {
    padding: 9px 10px;
    border-radius: 8px;
    background: #fafcf9;
    border-color: #dfe8dd;
}

.filter-reset {
    padding: 9px 11px;
    border-radius: 8px;
    background: #f0f5ef;
    color: #315d40;
    transition: .2s ease;
}

.filter-reset:hover {
    background: #e2ede1;
}

/* Section Heading */
.section-heading {
    margin-bottom: 16px;
}

.section-heading h2 {
    color: #173d2d;
    font-size: 20px;
    font-weight: 850;
}

.section-kicker {
    color: #3d8060;
    font-size: 10px;
    letter-spacing: 1.4px;
}

.section-date {
    padding: 8px 12px;
    border: 1px solid #e2ebe0;
    border-radius: 9px;
    background: #fff;
    color: #52705d;
}

/* Financial Summary Cards */
.financial-grid {
    gap: 15px;
    margin-bottom: 19px;
}

.financial-card {
    position: relative;
    overflow: hidden;
    padding: 19px;
    border: 1px solid #e2ebe0;
    border-radius: 15px;
    box-shadow: 0 4px 16px rgba(23, 61, 45, .045);
    transition: transform .22s ease, box-shadow .22s ease;
}

.financial-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 24px rgba(23, 61, 45, .09);
}

.financial-card-top {
    gap: 11px;
    margin-bottom: 16px;
}

.financial-icon {
    width: 39px;
    height: 39px;
    border-radius: 11px;
}

.financial-label {
    color: #617667;
    font-size: 11px;
    font-weight: 750;
}

.financial-card > strong {
    color: #173d2d;
    font-size: clamp(18px, 1.8vw, 23px);
    font-weight: 850;
    letter-spacing: -.7px;
}

.financial-card > small {
    margin-top: 8px;
    color: #89998d;
    font-size: 10px;
}

/* Tablet */
@media (max-width: 1100px) {
    .financial-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

/* Mobile */
@media (max-width: 650px) {
    .reports-header {
        flex-direction: column;
        align-items: flex-start;
        padding: 20px;
    }

    .reports-header-actions {
        width: 100%;
    }

    .reports-header-actions button {
        flex: 1;
    }

    .reports-filter {
        align-items: stretch;
        flex-direction: column;
    }

    .period-options {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
    }

    .period-btn {
        padding: 9px 5px;
    }

    .date-inputs {
        margin-left: 0;
        flex-wrap: wrap;
    }

    .date-inputs label {
        flex: 1;
        flex-direction: column;
        align-items: flex-start;
    }

    .date-inputs input {
        width: 100%;
    }

    .filter-reset {
        justify-content: center;
    }

    .section-heading {
        align-items: flex-start;
        flex-direction: column;
    }

    .financial-grid {
        grid-template-columns: 1fr 1fr;
        gap: 10px;
    }

    .financial-card {
        padding: 14px 12px;
    }

    .financial-card-top {
        align-items: flex-start;
        flex-direction: column;
        gap: 8px;
    }
}  
/* ==================================
   PREMIUM REVENUE CHART
================================== */

.revenue-panel {
    padding: 22px;
    border: 1px solid #e0eae0;
    border-radius: 16px;
    background: linear-gradient(145deg, #ffffff, #fbfdfb);
    box-shadow: 0 5px 18px rgba(23, 61, 45, .045);
}

.panel-heading {
    align-items: center;
    padding-bottom: 17px;
    border-bottom: 1px solid #edf2ec;
}

.panel-heading h3 {
    color: #173d2d;
    font-size: 16px;
    font-weight: 850;
    letter-spacing: -.3px;
}

.panel-heading p {
    color: #829286;
    font-size: 11px;
}

.chart-legend {
    gap: 16px;
    color: #627768;
    font-size: 11px;
}

.chart-legend i {
    width: 10px;
    height: 10px;
    border-radius: 4px;
}

.legend-billed {
    background: #b9d2bd;
}

.legend-received {
    background: #347b53;
}

.revenue-chart {
    height: 245px;
    gap: 15px;
    padding: 20px 8px 0;
    margin-top: 12px;
    border-bottom: 1px solid #e6eee5;
    background: repeating-linear-gradient(
        to bottom,
        transparent 0,
        transparent 47px,
        #f0f4ef 48px
    );
}

.chart-column {
    min-width: 40px;
    gap: 10px;
}

.chart-bars {
    height: 190px;
    gap: 5px;
}

.chart-bar {
    width: min(19px, 42%);
    border-radius: 6px 6px 2px 2px;
    transition: height .3s ease, opacity .2s ease;
}

.chart-bar:hover {
    opacity: .75;
}

.billed-bar {
    background: linear-gradient(180deg, #c8ddca, #9fbea4);
}

.received-bar {
    background: linear-gradient(180deg, #55a574, #286744);
}

.chart-month {
    color: #526e59;
    font-size: 10px;
    font-weight: 750;
}

.chart-month small {
    color: #98a99a;
}

.empty-chart {
    border-radius: 12px;
    background: #f8fbf7;
}

/* Revenue chart responsive */
@media (max-width: 650px) {
    .revenue-panel {
        padding: 15px;
    }

    .panel-heading {
        align-items: flex-start;
        flex-direction: column;
        gap: 12px;
    }

    .revenue-chart {
        height: 220px;
        gap: 10px;
    }

    .chart-bars {
        height: 165px;
    }
}     
<CodeBlock language="css" editable>
/* ==================================
   PREMIUM APPOINTMENTS & PATIENTS
================================== */

.reports-two-columns {
    gap: 18px;
    align-items: stretch;
}

.reports-two-columns .report-panel {
    padding: 21px;
    border: 1px solid #e1eae0;
    border-radius: 16px;
    background: linear-gradient(145deg, #ffffff, #fbfdfb);
    box-shadow: 0 5px 18px rgba(23, 61, 45, .045);
    transition: box-shadow .2s ease, transform .2s ease;
}

.reports-two-columns .report-panel:hover {
    box-shadow: 0 9px 24px rgba(23, 61, 45, .075);
}

.compact-heading {
    min-height: 48px;
    margin-bottom: 19px;
    padding-bottom: 13px;
    border-bottom: 1px solid #edf2ec;
}

.compact-heading h3 {
    color: #173d2d;
    font-size: 15px;
    font-weight: 850;
}

.heading-icon {
    width: 40px;
    height: 40px;
    color: #2f6945;
    background: #eaf3e9;
    border: 1px solid #deebdc;
    border-radius: 11px;
}

/* Main totals */
.appointment-total,
.patient-total {
    padding: 15px;
    border: 1px solid #e5eee3;
    border-radius: 12px;
    background: linear-gradient(120deg, #f4f8f2, #ffffff);
}

.appointment-total span,
.patient-total span {
    color: #718477;
    font-size: 11px;
    font-weight: 700;
}

.appointment-total strong,
.patient-total strong {
    color: #173d2d;
    font-size: 29px;
    font-weight: 850;
    letter-spacing: -1px;
}

.completion-indicator strong {
    color: #347b53;
    font-size: 23px;
    font-weight: 850;
}

.completion-indicator span {
    color: #849487;
    font-size: 10px;
}

.completion-track {
    height: 9px;
    margin: 17px 0;
    background: #eaf1e8;
}

.completion-fill {
    background: linear-gradient(90deg, #3d8060, #75aa79);
}

/* Appointment status cards */
.appointment-stats {
    gap: 9px;
}

.appointment-stats > div {
    padding: 12px 9px;
    border: 1px solid #e8eee6;
    border-radius: 10px;
    background: #f8faf7;
    transition: background .2s ease, transform .2s ease;
}

.appointment-stats > div:hover {
    background: #eef5ed;
    transform: translateY(-2px);
}

.appointment-stats span:not(.status-dot) {
    color: #718477;
    font-size: 10px;
    font-weight: 650;
}

.appointment-stats strong {
    color: #244b35;
    font-size: 17px;
    font-weight: 850;
}

.status-dot {
    width: 8px;
    height: 8px;
    box-shadow: 0 0 0 3px rgba(0, 0, 0, .035);
}

/* Patient total icon */
.patient-icon {
    width: 45px;
    height: 45px;
    color: #34734d !important;
    background: #eaf3e9;
    border: 1px solid #deebdc;
    border-radius: 12px;
}

/* Species breakdown */
.species-list {
    gap: 9px;
    margin-top: 16px;
}

.species-row {
    min-height: 42px;
    padding: 10px 11px;
    border: 1px solid #e8eee6;
    border-radius: 10px;
    background: #f8faf7;
    transition: background .2s ease, border-color .2s ease;
}

.species-row:hover {
    background: #eef5ed;
    border-color: #d8e6d6;
}

.species-row > div {
    color: #627767;
    font-size: 11px;
    font-weight: 650;
}

.species-row > div svg {
    color: #3d8060;
}

.species-row > strong {
    color: #244b35;
    font-size: 13px;
    font-weight: 850;
}

/* Responsive */
@media (max-width: 850px) {
    .reports-two-columns {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 650px) {
    .reports-two-columns .report-panel {
        padding: 16px;
    }

.appointment-total,
    .patient-total {
        padding: 12px;
    }

.appointment-stats {
        gap: 6px;
    }

.appointment-stats > div {
        padding: 10px 6px;
    }

.species-list {
        grid-template-columns: 1fr 1fr;
        gap: 7px;
    }

.species-row {
        padding: 9px 8px;
    }
}         
`