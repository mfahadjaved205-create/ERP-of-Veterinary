
import { useState } from "react";
import {
  Receipt,
  DollarSign,
  CheckCircle2,
  Clock,
  Search,
  Plus,
  Eye,
  X,
  PawPrint,
  UserRound,
  CalendarDays,
  CreditCard,
  Printer,
  Pencil,
  Trash2,
  Wallet,
} from "lucide-react";

const initialInvoices = [
  {
    id: "INV-1001",
    pet: "Max",
    species: "Dog",
    owner: "Ahmed Khan",
    date: "2026-12-26",
    consultation: 1500,
    laboratory: 2500,
    medicine: 1200,
    other: 300,
    discount: 0,
    paid: 5500,
    method: "Cash",
  },
  {
    id: "INV-1002",
    pet: "Luna",
    species: "Cat",
    owner: "Sara Malik",
    date: "2026-12-25",
    consultation: 1200,
    laboratory: 0,
    medicine: 800,
    other: 0,
    discount: 200,
    paid: 1000,
    method: "JazzCash",
  },
  {
    id: "INV-1003",
    pet: "Rocky",
    species: "Dog",
    owner: "Usman Ali",
    date: "2026-12-24",
    consultation: 1500,
    laboratory: 1800,
    medicine: 1700,
    other: 500,
    discount: 0,
    paid: 0,
    method: "Cash",
  },
  {
    id: "INV-1004",
    pet: "Bella",
    species: "Rabbit",
    owner: "Ayesha Noor",
    date: "2026-12-23",
    consultation: 1000,
    laboratory: 1000,
    medicine: 500,
    other: 0,
    discount: 0,
    paid: 1500,
    method: "Card",
  },
];

const emptyForm = {
  pet: "",
  species: "Dog",
  owner: "",
  date: new Date().toISOString().split("T")[0],
  consultation: "",
  laboratory: "",
  medicine: "",
  other: "",
  discount: "0",
  paid: "",
  method: "Cash",
};

const money = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

const getTotal = (invoice) =>
  Math.max(
    0,
    Number(invoice.consultation || 0) +
      Number(invoice.laboratory || 0) +
      Number(invoice.medicine || 0) +
      Number(invoice.other || 0) -
      Number(invoice.discount || 0)
  );

const getStatus = (invoice) => {
  const total = getTotal(invoice);
  const paid = Number(invoice.paid || 0);

  if (paid >= total) return "Paid";
  if (paid > 0) return "Partial";
  return "Unpaid";
};

const getNextInvoiceId = (invoices) => {
  const highestNumber = invoices.reduce((highest, invoice) => {
    const number = Number(invoice.id.replace("INV-", ""));
    return Number.isFinite(number) ? Math.max(highest, number) : highest;
  }, 1000);

  return `INV-${highestNumber + 1}`;
};

export default function Billing() {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [paymentInvoice, setPaymentInvoice] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [paymentForm, setPaymentForm] = useState({
    paid: "",
    method: "Cash",
  });

  const totalRevenue = invoices.reduce(
    (sum, item) => sum + Number(item.paid || 0),
    0
  );

  const totalDue = invoices.reduce(
    (sum, item) =>
      sum + Math.max(0, getTotal(item) - Number(item.paid || 0)),
    0
  );

  const paidCount = invoices.filter(
    (item) => getStatus(item) === "Paid"
  ).length;

  const filteredInvoices = invoices.filter((invoice) => {
    const query = search.toLowerCase();

    const matchesSearch =
      invoice.id.toLowerCase().includes(query) ||
      invoice.pet.toLowerCase().includes(query) ||
      invoice.owner.toLowerCase().includes(query);

    const matchesFilter =
      filter === "All" || getStatus(invoice) === filter;

    return matchesSearch && matchesFilter;
  });

  const subtotal =
    Number(form.consultation || 0) +
    Number(form.laboratory || 0) +
    Number(form.medicine || 0) +
    Number(form.other || 0);

  const finalTotal = Math.max(
    0,
    subtotal - Number(form.discount || 0)
  );

  const inputClass =
    "w-full min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  const labelClass =
    "mb-1.5 block text-xs font-semibold text-gray-600";

  const closeForm = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (invoice) => {
    setEditingId(invoice.id);

    setForm({
      pet: invoice.pet,
      species: invoice.species,
      owner: invoice.owner,
      date: invoice.date,
      consultation: String(invoice.consultation),
      laboratory: String(invoice.laboratory),
      medicine: String(invoice.medicine),
      other: String(invoice.other),
      discount: String(invoice.discount),
      paid: String(invoice.paid),
      method: invoice.method,
    });

    setSelectedInvoice(null);
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const invoiceData = {
      pet: form.pet.trim(),
      species: form.species,
      owner: form.owner.trim(),
      date: form.date,
      consultation: Number(form.consultation || 0),
      laboratory: Number(form.laboratory || 0),
      medicine: Number(form.medicine || 0),
      other: Number(form.other || 0),
      discount: Number(form.discount || 0),
      paid: Number(form.paid || 0),
      method: form.method,
    };

    const newTotal = getTotal(invoiceData);

    if (
      Object.values(invoiceData).some(
        (value) =>
          typeof value === "number" &&
          (!Number.isFinite(value) || value < 0)
      )
    ) {
      alert("Please enter valid positive amounts.");
      return;
    }

    if (invoiceData.discount > subtotal) {
      alert("Discount subtotal se zyada nahi ho sakta.");
      return;
    }

    if (invoiceData.paid > newTotal) {
      alert("Paid amount total se zyada nahi ho sakti.");
      return;
    }

    if (editingId) {
      setInvoices((prev) =>
        prev.map((invoice) =>
          invoice.id === editingId
            ? { ...invoice, ...invoiceData }
            : invoice
        )
      );
    } else {
      const newInvoice = {
        ...invoiceData,
        id: getNextInvoiceId(invoices),
      };

      setInvoices((prev) => [newInvoice, ...prev]);
    }

    closeForm();
  };

  const handleDelete = () => {
    setInvoices((prev) =>
      prev.filter((invoice) => invoice.id !== deleteId)
    );

    setDeleteId(null);
    setSelectedInvoice(null);
  };

  const openPaymentModal = (invoice) => {
    setPaymentInvoice(invoice);
    setPaymentForm({
      paid: String(invoice.paid),
      method: invoice.method,
    });
  };

  const handlePaymentUpdate = (e) => {
    e.preventDefault();

    const paid = Number(paymentForm.paid);

    if (!Number.isFinite(paid) || paid < 0) {
      alert("Please enter a valid payment amount.");
      return;
    }

    if (paid > getTotal(paymentInvoice)) {
      alert("Payment total invoice amount se zyada nahi ho sakti.");
      return;
    }

    setInvoices((prev) =>
      prev.map((invoice) =>
        invoice.id === paymentInvoice.id
          ? {
              ...invoice,
              paid,
              method: paymentForm.method,
            }
          : invoice
      )
    );

    setPaymentInvoice(null);
  };

  const statusClass = (status) => {
    if (status === "Paid") return "bg-green-50 text-green-700";
    if (status === "Partial") return "bg-amber-50 text-amber-700";
    return "bg-red-50 text-red-600";
  };

  const modalOverlay =
    "fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-5";

  const modalPanel =
    "my-auto max-h-[calc(100dvh-1.5rem)] w-full overflow-y-auto rounded-xl bg-white shadow-xl sm:max-h-[calc(100dvh-2.5rem)] sm:rounded-2xl";

  return (
    <div className="min-w-0 space-y-5 pb-6 sm:space-y-6 sm:pb-8">
      {/* Header */}
      <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-[#173D2D] sm:text-2xl">
            Billing & Invoices
          </h1>
          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Manage clinic invoices, payments and outstanding balances.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#173D2D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24563E] sm:w-auto"
        >
          <Plus size={17} />
          Create Invoice
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Invoices",
            value: invoices.length,
            description: "All generated invoices",
            icon: Receipt,
            iconStyle: "bg-blue-50 text-blue-600",
          },
          {
            label: "Collected Revenue",
            value: money(totalRevenue),
            description: "Payments received",
            icon: DollarSign,
            iconStyle: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "Paid Invoices",
            value: paidCount,
            description: "Fully paid invoices",
            icon: CheckCircle2,
            iconStyle: "bg-green-50 text-green-600",
          },
          {
            label: "Outstanding Due",
            value: money(totalDue),
            description: "Remaining payments",
            icon: Clock,
            iconStyle: "bg-amber-50 text-amber-600",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="min-w-0 rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-gray-500">
                  {stat.label}
                </p>
                <div className={`shrink-0 rounded-lg p-1.5 ${stat.iconStyle}`}>
                  <Icon size={18} />
                </div>
              </div>

              <h2 className="mt-1 break-words text-xl font-bold text-gray-800 sm:text-2xl">
                {stat.value}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Invoice Table */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex min-w-0 flex-col justify-between gap-3 border-b border-gray-100 p-3 sm:p-4 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <h2 className="font-bold text-gray-800">Invoice Records</h2>
            <p className="mt-1 text-xs text-gray-400">
              View and manage all clinic invoices
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search invoice, pet or owner..."
                className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 sm:w-64"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-emerald-600 sm:w-auto"
            >
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Unpaid">Unpaid</option>
            </select>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-500">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Patient / Owner</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Total Amount</th>
                <th className="px-5 py-3">Paid</th>
                <th className="px-5 py-3">Due</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredInvoices.map((invoice) => {
                const total = getTotal(invoice);
                const due = Math.max(0, total - invoice.paid);
                const status = getStatus(invoice);

                return (
                  <tr key={invoice.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-3.5 text-sm font-semibold text-[#244B35]">
                      {invoice.id}
                    </td>

                    <td className="px-5 py-3.5">
                      <p className="text-sm font-semibold text-gray-800">
                        {invoice.pet}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {invoice.owner} · {invoice.species}
                      </p>
                    </td>

                    <td className="px-5 py-3.5 text-sm text-gray-500">
                      {invoice.date}
                    </td>

                    <td className="px-5 py-3.5 text-sm font-semibold text-gray-800">
                      {money(total)}
                    </td>

                    <td className="px-5 py-3.5 text-sm text-emerald-700">
                      {money(invoice.paid)}
                    </td>

                    <td className="px-5 py-3.5 text-sm text-gray-600">
                      {money(due)}
                    </td>

                    <td className="px-5 py-3.5">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(status)}`}
                      >
                        {status}
                      </span>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => setSelectedInvoice(invoice)}
                          title="View Invoice"
                          className="rounded-lg p-2 text-emerald-700 transition hover:bg-emerald-50"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          onClick={() => openEditModal(invoice)}
                          title="Edit Invoice"
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => openPaymentModal(invoice)}
                          title="Update Payment"
                          className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50"
                        >
                          <Wallet size={16} />
                        </button>

                        <button
                          onClick={() => setDeleteId(invoice.id)}
                          title="Delete Invoice"
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredInvoices.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="px-5 py-10 text-center text-sm text-gray-400"
                  >
                    No invoices found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-4 py-3 text-xs text-gray-400 sm:px-5">
          Showing {filteredInvoices.length} of {invoices.length} invoices
        </div>
      </div>

      {/* Create / Edit Invoice Modal */}
      {showModal && (
        <div className={modalOverlay}>
          <div className={`${modalPanel} max-w-2xl`}>
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 py-3 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#173D2D] sm:text-lg">
                  {editingId ? "Edit Invoice" : "Create New Invoice"}
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Enter patient details and service charges
                </p>
              </div>

              <button
                onClick={closeForm}
                className="shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-5">
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
                  <PawPrint size={17} className="text-emerald-700" />
                  Patient Information
                </h3>

                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label className={labelClass}>Pet Name *</label>
                    <input
                      name="pet"
                      value={form.pet}
                      onChange={handleChange}
                      required
                      placeholder="Enter pet name"
                      className={inputClass}
                    />
                  </div>

                  <div className="min-w-0">
                    <label className={labelClass}>Species *</label>
                    <select
                      name="species"
                      value={form.species}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option>Dog</option>
                      <option>Cat</option>
                      <option>Rabbit</option>
                      <option>Bird</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label className={labelClass}>Owner Name *</label>
                    <input
                      name="owner"
                      value={form.owner}
                      onChange={handleChange}
                      required
                      placeholder="Enter owner name"
                      className={inputClass}
                    />
                  </div>

                  <div className="min-w-0">
                    <label className={labelClass}>Invoice Date *</label>
                    <input
                      type="date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                      required
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="mb-3 text-sm font-bold text-gray-800">
                  Service Charges (PKR)
                </h3>

                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                  {[
                    ["consultation", "Consultation Charges"],
                    ["laboratory", "Laboratory Charges"],
                    ["medicine", "Medicine Charges"],
                    ["other", "Other Service Charges"],
                  ].map(([name, label]) => (
                    <div key={name} className="min-w-0">
                      <label className={labelClass}>{label}</label>
                      <input
                        type="number"
                        min="0"
                        name={name}
                        value={form[name]}
                        onChange={handleChange}
                        placeholder="0"
                        className={inputClass}
                      />
                    </div>
                  ))}

                  <div className="min-w-0">
                    <label className={labelClass}>Discount (PKR)</label>
                    <input
                      type="number"
                      min="0"
                      max={subtotal}
                      name="discount"
                      value={form.discount}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-2 rounded-xl bg-[#F3F6F1] p-3 sm:p-4">
                  <div className="flex justify-between gap-3 text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span>{money(subtotal)}</span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm text-gray-600">
                    <span>Discount</span>
                    <span>- {money(form.discount)}</span>
                  </div>

                  <div className="flex justify-between gap-3 border-t border-gray-200 pt-2 text-base font-bold text-[#173D2D]">
                    <span>Final Amount</span>
                    <span>{money(finalTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
                  <CreditCard size={17} className="text-emerald-700" />
                  Payment Information
                </h3>

                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label className={labelClass}>Amount Paid (PKR)</label>
                    <input
                      type="number"
                      min="0"
                      max={finalTotal}
                      name="paid"
                      value={form.paid}
                      onChange={handleChange}
                      placeholder="0"
                      className={inputClass}
                    />
                  </div>

                  <div className="min-w-0">
                    <label className={labelClass}>Payment Method</label>
                    <select
                      name="method"
                      value={form.method}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option>Cash</option>
                      <option>Card</option>
                      <option>Bank Transfer</option>
                      <option>JazzCash</option>
                      <option>Easypaisa</option>
                    </select>
                  </div>
                </div>

                <p className="mt-2 break-words text-xs text-gray-500">
                  Remaining Due: {money(finalTotal - Number(form.paid || 0))}
                </p>
              </div>

              <div className="flex flex-col-reverse justify-end gap-2 border-t border-gray-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={closeForm}
                  className="w-full rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={finalTotal <= 0}
                  className="w-full rounded-lg bg-[#173D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24563E] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {editingId ? "Save Changes" : "Create Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <div className={modalOverlay}>
          <div className={`${modalPanel} max-w-lg`}>
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#173D2D] sm:text-lg">
                  Invoice Details
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  {selectedInvoice.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedInvoice(null)}
                className="shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              <div className="rounded-xl bg-[#F3F6F1] p-3 sm:p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#173D2D]">
                  <UserRound size={17} />
                  Patient & Owner
                </div>

                <p className="mt-3 break-words text-sm font-semibold text-gray-800">
                  {selectedInvoice.pet} ({selectedInvoice.species})
                </p>

                <p className="mt-1 break-words text-sm text-gray-500">
                  Owner: {selectedInvoice.owner}
                </p>

                <p className="mt-1 flex items-center gap-2 text-xs text-gray-400">
                  <CalendarDays size={14} />
                  {selectedInvoice.date}
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-bold text-gray-800">
                  Charges Breakdown
                </h3>

                {[
                  ["Consultation", selectedInvoice.consultation],
                  ["Laboratory", selectedInvoice.laboratory],
                  ["Medicines", selectedInvoice.medicine],
                  ["Other Services", selectedInvoice.other],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-3 border-b border-gray-100 py-2.5 text-sm"
                  >
                    <span className="text-gray-500">{label}</span>
                    <span className="shrink-0 font-medium text-gray-800">
                      {money(value)}
                    </span>
                  </div>
                ))}

                <div className="flex justify-between gap-3 py-2.5 text-sm text-gray-500">
                  <span>Discount</span>
                  <span className="shrink-0">- {money(selectedInvoice.discount)}</span>
                </div>

                <div className="flex justify-between gap-3 border-t border-gray-200 py-3 text-base font-bold text-[#173D2D]">
                  <span>Final Total</span>
                  <span className="shrink-0">{money(getTotal(selectedInvoice))}</span>
                </div>

                <div className="flex justify-between gap-3 py-2 text-sm">
                  <span className="text-gray-500">Amount Paid</span>
                  <span className="shrink-0 font-semibold text-emerald-700">
                    {money(selectedInvoice.paid)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 py-2 text-sm">
                  <span className="text-gray-500">Remaining Due</span>
                  <span className="shrink-0 font-semibold text-red-600">
                    {money(
                      Math.max(
                        0,
                        getTotal(selectedInvoice) - selectedInvoice.paid
                      )
                    )}
                  </span>
                </div>

                <div className="mt-3 flex justify-between gap-3 text-sm">
                  <span className="text-gray-500">Payment Method</span>
                  <span className="break-words text-right font-medium text-gray-800">
                    {selectedInvoice.method}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">Payment Status</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(getStatus(selectedInvoice))}`}
                  >
                    {getStatus(selectedInvoice)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  onClick={() => openEditModal(selectedInvoice)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  onClick={() => {
                    openPaymentModal(selectedInvoice);
                    setSelectedInvoice(null);
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-50 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
                >
                  <Wallet size={15} />
                  Update Payment
                </button>
              </div>

              <button
                onClick={() => window.print()}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#173D2D] py-2.5 text-sm font-semibold text-white hover:bg-[#24563E]"
              >
                <Printer size={16} />
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Update Modal */}
      {paymentInvoice && (
        <div className={`${modalOverlay} z-[60]`}>
          <div className={`${modalPanel} max-w-md`}>
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#173D2D] sm:text-lg">
                  Update Payment
                </h2>
                <p className="mt-1 break-words text-xs text-gray-400">
                  {paymentInvoice.id} · {paymentInvoice.pet}
                </p>
              </div>

              <button
                onClick={() => setPaymentInvoice(null)}
                className="shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlePaymentUpdate} className="space-y-4 p-4 sm:p-5">
              <div className="rounded-xl bg-[#F3F6F1] p-3 sm:p-4">
                <div className="flex justify-between gap-3 text-sm text-gray-600">
                  <span>Invoice Total</span>
                  <span className="font-semibold text-gray-800">
                    {money(getTotal(paymentInvoice))}
                  </span>
                </div>

                <div className="mt-2 flex justify-between gap-3 text-sm text-gray-600">
                  <span>Remaining Due</span>
                  <span className="font-semibold text-red-600">
                    {money(
                      getTotal(paymentInvoice) - paymentInvoice.paid
                    )}
                  </span>
                </div>
              </div>

              <div>
                <label className={labelClass}>Total Amount Paid (PKR)</label>
                <input
                  type="number"
                  min="0"
                  max={getTotal(paymentInvoice)}
                  required
                  value={paymentForm.paid}
                  onChange={(e) =>
                    setPaymentForm((prev) => ({
                      ...prev,
                      paid: e.target.value,
                    }))
                  }
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-gray-400">
                  Enter the updated total paid amount, not just the new payment.
                </p>
              </div>

              <div>
                <label className={labelClass}>Payment Method</label>
                <select
                  value={paymentForm.method}
                  onChange={(e) =>
                    setPaymentForm((prev) => ({
                      ...prev,
                      method: e.target.value,
                    }))
                  }
                  className={inputClass}
                >
                  <option>Cash</option>
                  <option>Card</option>
                  <option>Bank Transfer</option>
                  <option>JazzCash</option>
                  <option>Easypaisa</option>
                </select>
              </div>

              <div className="flex flex-col-reverse justify-end gap-2 border-t border-gray-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setPaymentInvoice(null)}
                  className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#173D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24563E] sm:w-auto"
                >
                  Save Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <div className={`${modalOverlay} z-[70]`}>
          <div className="my-auto w-full max-w-sm rounded-xl bg-white p-4 shadow-xl sm:rounded-2xl sm:p-5">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={20} />
            </div>

            <h2 className="text-lg font-bold text-gray-800">
              Delete Invoice?
            </h2>

            <p className="mt-2 break-words text-sm text-gray-500">
              Are you sure you want to delete invoice{" "}
              <span className="font-semibold text-gray-800">{deleteId}</span>?
              This action cannot be undone.
            </p>

            <div className="mt-5 flex flex-col-reverse justify-end gap-2 sm:flex-row">
              <button
                onClick={() => setDeleteId(null)}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="w-full rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 sm:w-auto"
              >
                Delete Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
