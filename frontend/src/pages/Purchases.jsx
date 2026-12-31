
import { useMemo, useState } from "react";
import {
  ShoppingCart,
  Package,
  Wallet,
  Clock3,
  Search,
  Plus,
  X,
  Eye,
  ChevronDown,
  Truck,
  Pencil,
  Trash2,
  AlertTriangle,
} from "lucide-react";

const initialPurchases = [
  {
    id: 1,
    purchaseId: "PUR-001",
    supplier: "MediVet Distributors",
    item: "Amoxicillin 250mg",
    category: "Medicine",
    quantity: 50,
    unit: "Boxes",
    unitPrice: 850,
    total: 42500,
    date: "2026-12-24",
    payment: "Paid",
    paidAmount: 42500,
  },
  {
    id: 2,
    purchaseId: "PUR-002",
    supplier: "PetCare Suppliers",
    item: "Surgical Gloves",
    category: "Equipment",
    quantity: 100,
    unit: "Pairs",
    unitPrice: 35,
    total: 3500,
    date: "2026-12-23",
    payment: "Unpaid",
    paidAmount: 0,
  },
  {
    id: 3,
    purchaseId: "PUR-003",
    supplier: "Animal Health Pharma",
    item: "Multivitamin Syrup",
    category: "Medicine",
    quantity: 30,
    unit: "Bottles",
    unitPrice: 450,
    total: 13500,
    date: "2026-12-22",
    payment: "Partial",
    paidAmount: 5000,
  },
  {
    id: 4,
    purchaseId: "PUR-004",
    supplier: "VetLab Instruments",
    item: "Blood Collection Tubes",
    category: "Lab Supplies",
    quantity: 200,
    unit: "Pieces",
    unitPrice: 25,
    total: 5000,
    date: "2026-12-20",
    payment: "Paid",
    paidAmount: 5000,
  },
  {
    id: 5,
    purchaseId: "PUR-005",
    supplier: "MediVet Distributors",
    item: "Calcium Supplement",
    category: "Medicine",
    quantity: 20,
    unit: "Bottles",
    unitPrice: 600,
    total: 12000,
    date: "2026-12-18",
    payment: "Unpaid",
    paidAmount: 0,
  },
];

const emptyForm = {
  supplier: "",
  item: "",
  category: "Medicine",
  quantity: "",
  unit: "Boxes",
  unitPrice: "",
  date: new Date().toISOString().split("T")[0],
  paidAmount: "",
};

function Purchases() {
  const [purchases, setPurchases] = useState(initialPurchases);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [deletePurchase, setDeletePurchase] = useState(null);

  const getPaidAmount = (purchase) => {
    return purchase.payment === "Paid"
      ? purchase.total
      : Number(purchase.paidAmount || 0);
  };

  const filteredPurchases = useMemo(() => {
    return purchases.filter((purchase) => {
      const searchMatch = [
        purchase.purchaseId,
        purchase.supplier,
        purchase.item,
        purchase.category,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const statusMatch =
        filter === "All" || purchase.payment === filter;

      return searchMatch && statusMatch;
    });
  }, [purchases, search, filter]);

  const totalPurchases = purchases.reduce(
    (sum, purchase) => sum + purchase.total,
    0
  );

  const paidAmount = purchases.reduce(
    (sum, purchase) => sum + getPaidAmount(purchase),
    0
  );

  const unpaidAmount = totalPurchases - paidAmount;

  const formatCurrency = (amount) => {
    return `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const paymentStyle = (status) => {
    if (status === "Paid") {
      return "bg-green-50 text-green-700";
    }

    if (status === "Partial") {
      return "bg-blue-50 text-blue-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const getNextPurchaseId = () => {
    const highestNumber = purchases.reduce((max, purchase) => {
      const number = Number(
        purchase.purchaseId.replace("PUR-", "")
      );

      return Math.max(max, number || 0);
    }, 0);

    return `PUR-${String(highestNumber + 1).padStart(3, "0")}`;
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (purchase) => {
    setEditingId(purchase.id);

    setForm({
      supplier: purchase.supplier,
      item: purchase.item,
      category: purchase.category,
      quantity: String(purchase.quantity),
      unit: purchase.unit,
      unitPrice: String(purchase.unitPrice),
      date: purchase.date,
      paidAmount: String(getPaidAmount(purchase)),
    });

    setSelectedPurchase(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const quantity = Number(form.quantity);
    const unitPrice = Number(form.unitPrice);
    const total = quantity * unitPrice;
    const enteredPaid = Number(form.paidAmount || 0);

    if (
      !form.supplier.trim() ||
      !form.item.trim() ||
      quantity <= 0 ||
      unitPrice < 0
    ) {
      alert("Please enter valid purchase information.");
      return;
    }

    if (
      !Number.isFinite(total) ||
      enteredPaid < 0 ||
      enteredPaid > total
    ) {
      alert("Paid amount cannot be greater than total amount.");
      return;
    }

    let payment = "Unpaid";

    if (enteredPaid === total) {
      payment = "Paid";
    } else if (enteredPaid > 0) {
      payment = "Partial";
    }

    if (editingId !== null) {
      const updatedPurchase = {
        ...form,
        quantity,
        unitPrice,
        total,
        paidAmount: enteredPaid,
        payment,
      };

      setPurchases((previous) =>
        previous.map((purchase) =>
          purchase.id === editingId
            ? { ...purchase, ...updatedPurchase }
            : purchase
        )
      );

      setSelectedPurchase((previous) =>
        previous?.id === editingId
          ? { ...previous, ...updatedPurchase }
          : previous
      );
    } else {
      const newPurchase = {
        ...form,
        id: Date.now(),
        purchaseId: getNextPurchaseId(),
        quantity,
        unitPrice,
        total,
        paidAmount: enteredPaid,
        payment,
      };

      setPurchases((previous) => [newPurchase, ...previous]);
    }

    closeModal();
  };

  const handleDelete = () => {
    if (!deletePurchase) return;

    setPurchases((previous) =>
      previous.filter(
        (purchase) => purchase.id !== deletePurchase.id
      )
    );

    if (selectedPurchase?.id === deletePurchase.id) {
      setSelectedPurchase(null);
    }

    setDeletePurchase(null);
  };

  const handlePaymentChange = (purchaseId, status) => {
    setPurchases((previous) =>
      previous.map((purchase) => {
        if (purchase.id !== purchaseId) return purchase;

        let newPaidAmount = Number(purchase.paidAmount || 0);

        if (status === "Paid") {
          newPaidAmount = purchase.total;
        } else if (status === "Unpaid") {
          newPaidAmount = 0;
        } else if (status === "Partial") {
          newPaidAmount =
            newPaidAmount > 0 && newPaidAmount < purchase.total
              ? newPaidAmount
              : purchase.total / 2;
        }

        return {
          ...purchase,
          payment: status,
          paidAmount: newPaidAmount,
        };
      })
    );

    setSelectedPurchase((previous) => {
      if (!previous || previous.id !== purchaseId) {
        return previous;
      }

      let newPaidAmount = Number(previous.paidAmount || 0);

      if (status === "Paid") {
        newPaidAmount = previous.total;
      } else if (status === "Unpaid") {
        newPaidAmount = 0;
      } else if (status === "Partial") {
        newPaidAmount =
          newPaidAmount > 0 && newPaidAmount < previous.total
            ? newPaidAmount
            : previous.total / 2;
      }

      return {
        ...previous,
        payment: status,
        paidAmount: newPaidAmount,
      };
    });
  };

  const totalPreview =
    Number(form.quantity || 0) * Number(form.unitPrice || 0);

  const inputClass =
    "w-full min-w-0 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10 transition";

  return (
    <div className="min-w-0 space-y-5 pb-6 sm:space-y-6 sm:pb-8">

      {/* Page Heading */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1 text-sm text-gray-400">
            Operations / Purchases
          </p>

          <h1 className="text-xl font-bold text-[#142D23] sm:text-2xl">
            Purchase Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage suppliers, stock purchases and payments.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173D2D] sm:w-auto"
        >
          <Plus size={18} />
          Add New Purchase
        </button>
      </div>

      {/* Statistics */}
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-[#E8F0E9] p-2 text-[#244B35]">
              <ShoppingCart size={19} />
            </div>
            <span className="text-xs text-gray-400">All Records</span>
          </div>

          <h2 className="mt-2 text-2xl font-bold text-[#142D23]">
            {purchases.length}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Total Purchases
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <Package size={19} />
            </div>
            <span className="text-xs text-gray-400">Purchase Value</span>
          </div>

          <h2 className="mt-2 break-words text-xl font-bold text-[#142D23]">
            {formatCurrency(totalPurchases)}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Total Amount
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-green-50 p-2 text-green-600">
              <Wallet size={19} />
            </div>
            <span className="text-xs text-gray-400">Payments</span>
          </div>

          <h2 className="mt-2 break-words text-xl font-bold text-[#142D23]">
            {formatCurrency(paidAmount)}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Paid Amount
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <Clock3 size={19} />
            </div>
            <span className="text-xs text-gray-400">Remaining</span>
          </div>

          <h2 className="mt-2 break-words text-xl font-bold text-[#142D23]">
            {formatCurrency(unpaidAmount)}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Due Amount
          </p>
        </div>

      </div>

      {/* Purchase Table */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#142D23]">
              Purchase Records
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              View and manage all clinic purchases.
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row">

            <div className="flex w-full min-w-0 items-center gap-2 rounded-xl bg-[#F3F6F1] px-3 py-2.5 sm:w-64">
              <Search size={17} className="shrink-0 text-gray-400" />

              <input
                type="text"
                placeholder="Search purchases..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
              />
            </div>

            <div className="relative w-full min-w-0 sm:w-40">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full appearance-none rounded-xl bg-[#F3F6F1] px-4 py-2.5 pr-9 text-sm text-gray-600 outline-none cursor-pointer"
              >
                <option value="All">All Payments</option>
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
                <option value="Unpaid">Unpaid</option>
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

          </div>
        </div>

        <div className="w-full min-w-0 overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left whitespace-nowrap">

            <thead className="bg-[#F8FAF7]">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4 font-semibold">Purchase ID</th>
                <th className="px-5 py-4 font-semibold">Supplier</th>
                <th className="px-5 py-4 font-semibold">Item</th>
                <th className="px-5 py-4 font-semibold">Quantity</th>
                <th className="px-5 py-4 font-semibold">Total Amount</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Payment</th>
                <th className="px-5 py-4 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredPurchases.map((purchase) => (
                <tr
                  key={purchase.id}
                  className="transition hover:bg-[#FAFCF9]"
                >
                  <td className="px-5 py-4 text-sm font-semibold text-[#244B35]">
                    {purchase.purchaseId}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8F0E9] text-[#244B35]">
                        <Truck size={17} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[#142D23]">
                          {purchase.supplier}
                        </p>

                        <p className="text-xs text-gray-400">
                          {purchase.category}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {purchase.item}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {purchase.quantity} {purchase.unit}
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-[#142D23]">
                    {formatCurrency(purchase.total)}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {formatDate(purchase.date)}
                  </td>

                  <td className="px-5 py-4">
                    <select
                      value={purchase.payment}
                      onChange={(e) =>
                        handlePaymentChange(
                          purchase.id,
                          e.target.value
                        )
                      }
                      className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold outline-none ${paymentStyle(purchase.payment)}`}
                    >
                      <option value="Paid">Paid</option>
                      <option value="Partial">Partial</option>
                      <option value="Unpaid">Unpaid</option>
                    </select>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">

                      <button
                        onClick={() => setSelectedPurchase(purchase)}
                        title="View details"
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F0E9] text-[#244B35] transition hover:bg-[#DDEBDD]"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        onClick={() => openEditModal(purchase)}
                        title="Edit purchase"
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => setDeletePurchase(purchase)}
                        title="Delete purchase"
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>
                </tr>
              ))}

              {filteredPurchases.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No purchase records found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        <div className="flex flex-col gap-1 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-gray-400">
            Showing {filteredPurchases.length} of {purchases.length} purchases
          </p>

          <p className="text-xs text-gray-400">
            Purchase Records
          </p>
        </div>

      </div>

      {/* Add / Edit Purchase Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#102F23]/55 p-3 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl sm:max-h-[90vh]">

            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#142D23]">
                  {editingId ? "Edit Purchase" : "Add New Purchase"}
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Enter supplier and purchase information.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-6">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Supplier Name
                  </label>

                  <input
                    required
                    name="supplier"
                    value={form.supplier}
                    onChange={handleChange}
                    placeholder="Enter supplier name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Item Name
                  </label>

                  <input
                    required
                    name="item"
                    value={form.item}
                    onChange={handleChange}
                    placeholder="Enter item or medicine name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Category
                  </label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Medicine</option>
                    <option>Equipment</option>
                    <option>Lab Supplies</option>
                    <option>Food</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Quantity Unit
                  </label>

                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Boxes</option>
                    <option>Bottles</option>
                    <option>Pieces</option>
                    <option>Packets</option>
                    <option>Pairs</option>
                    <option>Kg</option>
                    <option>Litres</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Quantity
                  </label>

                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    placeholder="Enter quantity"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Unit Price (Rs.)
                  </label>

                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    name="unitPrice"
                    value={form.unitPrice}
                    onChange={handleChange}
                    placeholder="Enter unit price"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Purchase Date
                  </label>

                  <input
                    required
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Paid Amount (Rs.)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="paidAmount"
                    value={form.paidAmount}
                    onChange={handleChange}
                    placeholder="Enter amount paid"
                    className={inputClass}
                  />
                </div>

              </div>

              {/* Total Preview */}
              <div className="space-y-3 rounded-xl border border-[#E3EBE1] bg-[#F3F6F1] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Total Purchase Amount
                    </p>

                    <p className="mt-1 break-words text-xl font-bold text-[#244B35]">
                      {formatCurrency(totalPreview)}
                    </p>
                  </div>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDEBDD] text-[#244B35]">
                    <ShoppingCart size={20} />
                  </div>
                </div>

                <div className="flex flex-wrap justify-between gap-2 border-t border-[#DDEBDD] pt-3 text-sm">
                  <span className="text-gray-500">Remaining Amount</span>
                  <span className="font-semibold text-amber-700">
                    {formatCurrency(
                      totalPreview - Number(form.paidAmount || 0)
                    )}
                  </span>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#244B35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173D2D] sm:w-auto"
                >
                  {editingId ? "Update Purchase" : "Save Purchase"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Purchase Details Modal */}
      {selectedPurchase && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#102F23]/55 p-3 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl sm:max-h-[90vh]">

            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#142D23]">
                  Purchase Details
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  {selectedPurchase.purchaseId}
                </p>
              </div>

              <button
                onClick={() => setSelectedPurchase(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-4 sm:p-6">

              <div className="flex min-w-0 items-center gap-3 rounded-xl bg-[#F3F6F1] p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DDEBDD] text-[#244B35]">
                  <Truck size={20} />
                </div>

                <div className="min-w-0">
                  <p className="break-words font-semibold text-[#142D23]">
                    {selectedPurchase.supplier}
                  </p>

                  <p className="text-xs text-gray-500">
                    Supplier
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Item Name</p>
                  <p className="mt-1 break-words text-sm font-semibold text-gray-700">
                    {selectedPurchase.item}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Category</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {selectedPurchase.category}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Quantity</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {selectedPurchase.quantity} {selectedPurchase.unit}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Unit Price</p>
                  <p className="mt-1 break-words text-sm font-semibold text-gray-700">
                    {formatCurrency(selectedPurchase.unitPrice)}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Purchase Date</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {formatDate(selectedPurchase.date)}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Payment Status</p>
                  <span className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${paymentStyle(selectedPurchase.payment)}`}>
                    {selectedPurchase.payment}
                  </span>
                </div>

              </div>

              <div className="space-y-3 border-t border-gray-100 pt-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-sm text-gray-500">
                    Total Amount
                  </span>

                  <span className="text-sm font-bold text-[#142D23]">
                    {formatCurrency(selectedPurchase.total)}
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-sm text-gray-500">
                    Paid Amount
                  </span>

                  <span className="text-sm font-semibold text-green-700">
                    {formatCurrency(getPaidAmount(selectedPurchase))}
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-sm text-gray-500">
                    Remaining Amount
                  </span>

                  <span className="text-sm font-semibold text-amber-600">
                    {formatCurrency(
                      selectedPurchase.total -
                      getPaidAmount(selectedPurchase)
                    )}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <label className="mb-2 block text-sm font-medium text-gray-600">
                  Update Payment Status
                </label>

                <select
                  value={selectedPurchase.payment}
                  onChange={(e) =>
                    handlePaymentChange(
                      selectedPurchase.id,
                      e.target.value
                    )
                  }
                  className={inputClass}
                >
                  <option value="Unpaid">Unpaid</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                </select>

                <p className="mt-2 text-xs leading-5 text-gray-400">
                  Partial status automatically sets half of the total
                  amount if no partial payment has been entered.
                </p>
              </div>

            </div>

            <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:px-6 sm:pb-6">
              <button
                onClick={() => openEditModal(selectedPurchase)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 sm:flex-1"
              >
                <Pencil size={16} />
                Edit Purchase
              </button>

              <button
                onClick={() => setSelectedPurchase(null)}
                className="w-full rounded-xl bg-[#244B35] py-3 text-sm font-semibold text-white transition hover:bg-[#173D2D] sm:flex-1"
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletePurchase && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-[#102F23]/55 p-3 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="my-auto w-full max-w-md rounded-2xl bg-white p-5 shadow-xl sm:p-6">

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={23} />
            </div>

            <h2 className="text-lg font-bold text-[#142D23]">
              Delete Purchase?
            </h2>

            <p className="mt-2 break-words text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-700">
                {deletePurchase.purchaseId}
              </span>
              {" "}for{" "}
              <span className="font-semibold text-gray-700">
                {deletePurchase.item}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setDeletePurchase(null)}
                className="w-full rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 sm:w-auto"
              >
                <Trash2 size={16} />
                Delete Purchase
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Purchases;
