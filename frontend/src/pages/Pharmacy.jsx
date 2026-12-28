import { useMemo, useState } from "react";
import {
    Pill,
    Package,
    AlertTriangle,
    CircleDollarSign,
    Search,
    Plus,
    X,
    CalendarDays,
    Boxes,
    Eye,
    Pencil,
    Trash2,
    PackagePlus,
    Building2,
    Tag,
    Clock3,
    History,
    TrendingUp,
    TrendingDown,
    Factory,
    Barcode,
    ClipboardList,
    CheckCircle2,
    ArrowUpRight,
    ArrowDownRight,
} from "lucide-react";

const today = new Date();
today.setHours(0, 0, 0, 0);

const dateAfter = (days) => {
    const date = new Date(today);
    date.setDate(date.getDate() + days);
    return date.toISOString().split("T")[0];
};

const initialMedicines = [
    {
        id: 1,
        name: "Amoxicillin",
        category: "Antibiotic",
        stock: 45,
        purchasePrice: 180,
        price: 250,
        expiry: "2027-06-15",
        supplier: "Vet Pharma",
        batchNumber: "AMX-2401",
        manufacturer: "Vet Pharma Labs",
    },
    {
        id: 2,
        name: "Vitamin B Complex",
        category: "Supplement",
        stock: 8,
        purchasePrice: 120,
        price: 180,
        expiry: "2027-03-20",
        supplier: "Health Vet",
        batchNumber: "VBC-2402",
        manufacturer: "Health Vet Labs",
    },
    {
        id: 3,
        name: "Meloxicam",
        category: "Pain Relief",
        stock: 0,
        purchasePrice: 230,
        price: 320,
        expiry: "2027-08-10",
        supplier: "Animal Care Ltd",
        batchNumber: "MEL-2403",
        manufacturer: "Animal Care",
    },
    {
        id: 4,
        name: "Albendazole",
        category: "Dewormer",
        stock: 32,
        purchasePrice: 100,
        price: 150,
        expiry: "2027-09-12",
        supplier: "Vet Pharma",
        batchNumber: "ALB-2404",
        manufacturer: "Vet Pharma Labs",
    },
    {
        id: 5,
        name: "Calcium Supplement",
        category: "Supplement",
        stock: 5,
        purchasePrice: 300,
        price: 400,
        expiry: "2027-04-25",
        supplier: "Health Vet",
        batchNumber: "CAL-2405",
        manufacturer: "Health Vet Labs",
    },
];

const emptyForm = {
    name: "",
    category: "Antibiotic",
    stock: "",
    purchasePrice: "",
    price: "",
    expiry: "",
    supplier: "",
    batchNumber: "",
    manufacturer: "",
};

const inputClass =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-[#FAFCF9] px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-[#3D8060] focus:ring-4 focus:ring-green-50";

const formatCurrency = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const getStockStatus = (stock) => {
    if (Number(stock) === 0) return "Out of Stock";
    if (Number(stock) <= 10) return "Low Stock";
    return "In Stock";
};

const getExpiryStatus = (expiry) => {
    if (!expiry) return { label: "Unknown", days: null };

    const expiryDate = new Date(`${expiry}T00:00:00`);
    const difference = Math.ceil(
        (expiryDate.getTime() - today.getTime()) / 86400000
    );

    if (difference < 0) return { label: "Expired", days: difference };
    if (difference <= 30) return { label: "Within 30 Days", days: difference };
    if (difference <= 60) return { label: "Within 60 Days", days: difference };
    if (difference <= 90) return { label: "Within 90 Days", days: difference };

    return { label: "Good", days: difference };
};

function StatusBadge({ status }) {
    const styles = {
        "In Stock": "bg-emerald-50 text-emerald-700",
        "Low Stock": "bg-amber-50 text-amber-700",
        "Out of Stock": "bg-red-50 text-red-600",
    };

    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${styles[status]}`}>
            {status}
        </span>
    );
}

function ExpiryBadge({ expiry }) {
    const result = getExpiryStatus(expiry);

    const styles = {
        Expired: "bg-red-50 text-red-700",
        "Within 30 Days": "bg-red-50 text-red-600",
        "Within 60 Days": "bg-amber-50 text-amber-700",
        "Within 90 Days": "bg-yellow-50 text-yellow-700",
        Good: "bg-emerald-50 text-emerald-700",
        Unknown: "bg-gray-100 text-gray-600",
    };

    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[result.label]}`}>
            {result.label}
        </span>
    );
}

function StatCard({ title, value, icon: Icon, color, subtitle }) {
    return (
        <div className="min-w-0 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-gray-500">{title}</p>
                <div className={`shrink-0 rounded-lg p-1.5 ${color}`}>
                    <Icon size={18} />
                </div>
            </div>
            <p className="mt-2 break-words text-2xl font-bold tracking-tight text-[#142D23]">
                {value}
            </p>
            <p className="mt-1 text-[11px] text-gray-400">{subtitle}</p>
        </div>
    );
}

function MedicineForm({ medicine, medicines, onClose, onSave }) {
    const [form, setForm] = useState(() => ({
        ...(medicine || emptyForm),
        stock: medicine ? String(medicine.stock) : "",
        purchasePrice: medicine ? String(medicine.purchasePrice ?? "") : "",
        price: medicine ? String(medicine.price) : "",
    }));

    const update = (field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const submit = (e) => {
        e.preventDefault();

        const name = form.name.trim();
        const batchNumber = form.batchNumber.trim();

        if (!name || !batchNumber || !form.supplier.trim()) {
            alert("Please fill in medicine name, batch number and supplier.");
            return;
        }

        const duplicate = medicines.some(
            (item) =>
                item.id !== medicine?.id &&
                item.name.toLowerCase() === name.toLowerCase() &&
                item.batchNumber.toLowerCase() === batchNumber.toLowerCase()
        );

        if (duplicate) {
            alert("This medicine already has the same batch number.");
            return;
        }

        const stock = Number(form.stock);
        const purchasePrice = Number(form.purchasePrice);
        const price = Number(form.price);

        if (!Number.isInteger(stock) || stock < 0) {
            alert("Stock must be a whole number and cannot be negative.");
            return;
        }

        if (!Number.isFinite(price) || price < 0 || !form.price) {
            alert("Please enter a valid selling price.");
            return;
        }

        if (!Number.isFinite(purchasePrice) || purchasePrice < 0 || !form.purchasePrice) {
            alert("Please enter a valid purchase price.");
            return;
        }

        if (!form.expiry) {
            alert("Please select an expiry date.");
            return;
        }

        onSave({
            ...form,
            name,
            batchNumber,
            supplier: form.supplier.trim(),
            manufacturer: form.manufacturer.trim(),
            stock,
            purchasePrice,
            price,
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#102F23]/55 p-3 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={onClose}
        >
            <div
                className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#3D8060]">
                            Pharmacy Management
                        </p>
                        <h2 className="mt-1 text-lg font-bold text-[#142D23] sm:text-xl">
                            {medicine ? "Edit Medicine" : "Add New Medicine"}
                        </h2>
                        <p className="mt-1 text-xs text-gray-400">
                            Enter medicine, batch and inventory information.
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        type="button"
                        className="shrink-0 rounded-lg bg-gray-50 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                    >
                        <X size={19} />
                    </button>
                </div>

                <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
                    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:space-y-6 sm:px-6 sm:py-5">
                        <section>
                            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                                Medicine Information
                            </h3>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <label className="min-w-0 text-sm font-medium text-gray-700">
                                    Medicine Name *
                                    <input className={`${inputClass} mt-1.5`} value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Medicine name" required />
                                </label>

                                <label className="min-w-0 text-sm font-medium text-gray-700">
                                    Category *
                                    <select className={`${inputClass} mt-1.5`} value={form.category} onChange={(e) => update("category", e.target.value)}>
                                        <option>Antibiotic</option>
                                        <option>Pain Relief</option>
                                        <option>Supplement</option>
                                        <option>Dewormer</option>
                                        <option>Vaccine</option>
                                        <option>Antiseptic</option>
                                        <option>Other</option>
                                    </select>
                                </label>

                                <label className="min-w-0 text-sm font-medium text-gray-700">
                                    Batch Number *
                                    <input className={`${inputClass} mt-1.5`} value={form.batchNumber} onChange={(e) => update("batchNumber", e.target.value)} placeholder="e.g. AMX-2401" required />
                                </label>

                                <label className="min-w-0 text-sm font-medium text-gray-700">
                                    Manufacturer
                                    <input className={`${inputClass} mt-1.5`} value={form.manufacturer} onChange={(e) => update("manufacturer", e.target.value)} placeholder="Manufacturer name" />
                                </label>
                            </div>
                        </section>

                        <section className="border-t border-gray-100 pt-5">
                            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                                Stock & Pricing
                            </h3>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <label className="min-w-0 text-sm font-medium text-gray-700">
                                    Available Stock *
                                    <input type="number" min="0" step="1" className={`${inputClass} mt-1.5`} value={form.stock} onChange={(e) => update("stock", e.target.value)} placeholder="Quantity" required />
                                </label>

                                <label className="min-w-0 text-sm font-medium text-gray-700">
                                    Purchase Price (Rs.) *
                                    <input type="number" min="0" step="0.01" className={`${inputClass} mt-1.5`} value={form.purchasePrice} onChange={(e) => update("purchasePrice", e.target.value)} placeholder="Purchase price" required />
                                </label>

                                <label className="min-w-0 text-sm font-medium text-gray-700">
                                    Selling Price (Rs.) *
                                    <input type="number" min="0" step="0.01" className={`${inputClass} mt-1.5`} value={form.price} onChange={(e) => update("price", e.target.value)} placeholder="Selling price" required />
                                </label>

                                <label className="min-w-0 text-sm font-medium text-gray-700">
                                    Expiry Date *
                                    <input type="date" className={`${inputClass} mt-1.5`} value={form.expiry} onChange={(e) => update("expiry", e.target.value)} required />
                                </label>
                            </div>
                        </section>

                        <section className="border-t border-gray-100 pt-5">
                            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                                Supplier Information
                            </h3>
                            <label className="block text-sm font-medium text-gray-700">
                                Supplier Name *
                                <input className={`${inputClass} mt-1.5`} value={form.supplier} onChange={(e) => update("supplier", e.target.value)} placeholder="Supplier name" required />
                            </label>
                        </section>
                    </div>

                    <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-gray-100 bg-white px-4 py-3 sm:flex-row sm:justify-end sm:gap-3 sm:px-6 sm:py-4">
                        <button type="button" onClick={onClose} className="w-full rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 sm:w-auto">
                            Cancel
                        </button>
                        <button type="submit" className="w-full rounded-xl bg-[#244B35] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#326849] sm:w-auto">
                            {medicine ? "Save Changes" : "Add Medicine"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function StockAdjustmentModal({ medicine, onClose, onSave }) {
    const [type, setType] = useState("Add");
    const [quantity, setQuantity] = useState("");
    const [reason, setReason] = useState("Purchase");
    const [notes, setNotes] = useState("");

    const submit = (e) => {
        e.preventDefault();

        const amount = Number(quantity);

        if (!Number.isInteger(amount) || amount <= 0) {
            alert("Please enter a quantity greater than zero.");
            return;
        }

        if (type === "Reduce" && amount > medicine.stock) {
            alert(`Only ${medicine.stock} units are available in stock.`);
            return;
        }

        onSave({
            medicineId: medicine.id,
            medicineName: medicine.name,
            type,
            quantity: amount,
            reason,
            notes: notes.trim(),
            date: new Date().toISOString(),
        });
    };

    return (
        <div
            className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-[#102F23]/55 p-3 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={onClose}
        >
            <div
                className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
                    <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#3D8060]">Inventory Control</p>
                        <h2 className="mt-1 text-lg font-bold text-[#142D23]">Stock Adjustment</h2>
                        <p className="mt-1 break-words text-xs text-gray-400">{medicine.name} · {medicine.batchNumber}</p>
                    </div>
                    <button onClick={onClose} className="shrink-0 rounded-lg bg-gray-50 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600">
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={submit} className="space-y-4 p-4 sm:p-6">
                    <div className="rounded-xl bg-[#F3F7F1] p-4">
                        <p className="text-xs text-gray-500">Current Available Stock</p>
                        <p className="mt-1 text-2xl font-bold text-[#173D2D]">{medicine.stock} units</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:gap-3">
                        <button type="button" onClick={() => setType("Add")} className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-semibold sm:gap-2 sm:px-3 sm:text-sm ${type === "Add" ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-500"}`}>
                            <TrendingUp size={17} /> Add Stock
                        </button>
                        <button type="button" onClick={() => setType("Reduce")} className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-semibold sm:gap-2 sm:px-3 sm:text-sm ${type === "Reduce" ? "border-red-200 bg-red-50 text-red-600" : "border-gray-200 text-gray-500"}`}>
                            <TrendingDown size={17} /> Reduce Stock
                        </button>
                    </div>

                    <label className="block text-sm font-medium text-gray-700">
                        Quantity *
                        <input type="number" min="1" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} className={`${inputClass} mt-1.5`} placeholder="Enter quantity" required />
                    </label>

                    <label className="block text-sm font-medium text-gray-700">
                        Reason *
                        <select value={reason} onChange={(e) => setReason(e.target.value)} className={`${inputClass} mt-1.5`}>
                            {type === "Add" ? (
                                <>
                                    <option>Purchase</option>
                                    <option>Stock Correction</option>
                                    <option>Customer Return</option>
                                    <option>Other</option>
                                </>
                            ) : (
                                <>
                                    <option>Used / Dispensed</option>
                                    <option>Damaged</option>
                                    <option>Expired</option>
                                    <option>Stock Correction</option>
                                    <option>Other</option>
                                </>
                            )}
                        </select>
                    </label>

                    <label className="block text-sm font-medium text-gray-700">
                        Notes (Optional)
                        <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputClass} mt-1.5 resize-none`} placeholder="Add a note about this adjustment..." />
                    </label>

                    <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                        <button type="button" onClick={onClose} className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 sm:w-auto">Cancel</button>
                        <button type="submit" className={`w-full rounded-xl px-5 py-2.5 text-sm font-semibold text-white sm:w-auto ${type === "Add" ? "bg-[#244B35] hover:bg-[#326849]" : "bg-red-600 hover:bg-red-700"}`}>
                            Confirm {type}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function MedicineDetailsModal({ medicine, history, onClose, onEdit, onAdjust }) {
    if (!medicine) return null;

    const medicineHistory = history.filter((item) => item.medicineId === medicine.id);
    const expiry = getExpiryStatus(medicine.expiry);

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#102F23]/55 p-3 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={onClose}
        >
            <div
                className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-gray-100 bg-white px-4 py-4 sm:px-6 sm:py-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#3D8060]">Pharmacy / Inventory</p>
                        <h2 className="mt-1 text-lg font-bold text-[#142D23] sm:text-xl">Medicine Details</h2>
                    </div>
                    <button onClick={onClose} className="shrink-0 rounded-lg bg-gray-50 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><X size={18} /></button>
                </div>

                <div className="space-y-5 p-4 sm:p-6">
                    <div className="flex items-start gap-3 rounded-xl bg-[#F3F7F1] p-3 sm:items-center sm:gap-4 sm:p-4">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#326849] shadow-sm sm:size-14"><Pill size={26} /></div>
                        <div className="min-w-0">
                            <h3 className="break-words text-base font-bold text-[#142D23] sm:text-lg">{medicine.name}</h3>
                            <p className="break-words text-xs text-gray-500 sm:text-sm">{medicine.category} · Batch {medicine.batchNumber}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                <StatusBadge status={getStockStatus(medicine.stock)} />
                                <ExpiryBadge expiry={medicine.expiry} />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
                        <div className="rounded-xl border border-gray-100 p-3 sm:p-4">
                            <Package size={18} className="text-[#3D8060]" />
                            <p className="mt-2 text-xs text-gray-400">Available Stock</p>
                            <p className="mt-1 text-lg font-bold text-[#142D23]">{medicine.stock} units</p>
                        </div>
                        <div className="rounded-xl border border-gray-100 p-3 sm:p-4">
                            <CircleDollarSign size={18} className="text-[#3D8060]" />
                            <p className="mt-2 text-xs text-gray-400">Selling Price</p>
                            <p className="mt-1 break-words text-lg font-bold text-[#142D23]">{formatCurrency(medicine.price)}</p>
                        </div>
                        <div className="rounded-xl border border-gray-100 p-3 sm:p-4">
                            <TrendingDown size={18} className="text-blue-600" />
                            <p className="mt-2 text-xs text-gray-400">Purchase Price</p>
                            <p className="mt-1 break-words text-lg font-bold text-gray-800">{formatCurrency(medicine.purchasePrice)}</p>
                        </div>
                        <div className="rounded-xl border border-gray-100 p-3 sm:p-4">
                            <CalendarDays size={18} className="text-amber-600" />
                            <p className="mt-2 text-xs text-gray-400">Expiry Date</p>
                            <p className="mt-1 text-sm font-bold text-gray-800">{formatDate(medicine.expiry)}</p>
                        </div>
                    </div>

                    <div className="space-y-3 rounded-xl border border-gray-100 p-3 sm:p-4">
                        {[
                            { label: "Category", value: medicine.category, icon: Tag },
                            { label: "Batch Number", value: medicine.batchNumber, icon: Barcode },
                            { label: "Manufacturer", value: medicine.manufacturer || "Not added", icon: Factory },
                            { label: "Supplier", value: medicine.supplier, icon: Building2 },
                            { label: "Expiry Alert", value: expiry.label, icon: Clock3 },
                        ].map(({ label, value, icon: Icon }) => (
                            <div key={label} className="flex items-start justify-between gap-3 text-sm">
                                <span className="flex shrink-0 items-center gap-2 text-gray-500">
                                    <Icon size={15} /> {label}
                                </span>
                                <span className="min-w-0 break-words text-right font-semibold text-gray-800">{value}</span>
                            </div>
                        ))}
                    </div>

                    <div>
                        <div className="mb-3 flex items-center justify-between gap-2">
                            <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800"><History size={16} /> Recent Stock History</h3>
                            <span className="shrink-0 text-xs text-gray-400">{medicineHistory.length} record(s)</span>
                        </div>
                        {medicineHistory.length === 0 ? (
                            <p className="rounded-xl bg-gray-50 px-4 py-5 text-center text-xs text-gray-400">No stock adjustments recorded yet.</p>
                        ) : (
                            <div className="max-h-44 space-y-2 overflow-y-auto">
                                {medicineHistory.slice(0, 8).map((entry) => (
                                    <div key={entry.id} className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3">
                                        <div className="flex min-w-0 items-center gap-2">
                                            <div className={`shrink-0 rounded-lg p-2 ${entry.type === "Add" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
                                                {entry.type === "Add" ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold text-gray-800">{entry.reason}</p>
                                                <p className="text-[10px] text-gray-400">{new Date(entry.date).toLocaleString()}</p>
                                            </div>
                                        </div>
                                        <span className={`shrink-0 text-sm font-bold ${entry.type === "Add" ? "text-emerald-700" : "text-red-600"}`}>
                                            {entry.type === "Add" ? "+" : "-"}{entry.quantity}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:gap-3">
                        <button onClick={() => onAdjust(medicine)} className="flex items-center justify-center gap-2 rounded-xl border border-[#244B35] px-3 py-3 text-sm font-semibold text-[#244B35] hover:bg-green-50">
                            <PackagePlus size={16} /> Adjust Stock
                        </button>
                        <button onClick={() => onEdit(medicine)} className="flex items-center justify-center gap-2 rounded-xl bg-[#244B35] px-3 py-3 text-sm font-semibold text-white hover:bg-[#326849]">
                            <Pencil size={16} /> Edit Medicine
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Pharmacy() {
    const [medicines, setMedicines] = useState(initialMedicines);
    const [history, setHistory] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [expiryFilter, setExpiryFilter] = useState("All");

    const [showForm, setShowForm] = useState(false);
    const [editingMedicine, setEditingMedicine] = useState(null);
    const [selectedMedicine, setSelectedMedicine] = useState(null);
    const [adjustingMedicine, setAdjustingMedicine] = useState(null);

    const totalValue = medicines.reduce(
        (total, medicine) => total + medicine.stock * medicine.purchasePrice,
        0
    );

    const lowStockCount = medicines.filter(
        (medicine) => medicine.stock > 0 && medicine.stock <= 10
    ).length;

    const outOfStockCount = medicines.filter(
        (medicine) => medicine.stock === 0
    ).length;

    const expiredCount = medicines.filter(
        (medicine) => getExpiryStatus(medicine.expiry).label === "Expired"
    ).length;

    const nearExpiryCount = medicines.filter((medicine) => {
        const days = getExpiryStatus(medicine.expiry).days;
        return days !== null && days >= 0 && days <= 90;
    }).length;

    const filteredMedicines = useMemo(() => {
        return medicines.filter((medicine) => {
            const term = search.toLowerCase().trim();

            const matchesSearch =
                medicine.name.toLowerCase().includes(term) ||
                medicine.category.toLowerCase().includes(term) ||
                medicine.supplier.toLowerCase().includes(term) ||
                (medicine.batchNumber || "").toLowerCase().includes(term) ||
                (medicine.manufacturer || "").toLowerCase().includes(term);

            const stockStatus = getStockStatus(medicine.stock);
            const matchesStock = filter === "All" || stockStatus === filter;

            const expiryStatus = getExpiryStatus(medicine.expiry);
            const matchesExpiry =
                expiryFilter === "All" ||
                (expiryFilter === "Expired" && expiryStatus.label === "Expired") ||
                (expiryFilter === "30 Days" && expiryStatus.days !== null && expiryStatus.days >= 0 && expiryStatus.days <= 30) ||
                (expiryFilter === "60 Days" && expiryStatus.days !== null && expiryStatus.days >= 0 && expiryStatus.days <= 60) ||
                (expiryFilter === "90 Days" && expiryStatus.days !== null && expiryStatus.days >= 0 && expiryStatus.days <= 90);

            return matchesSearch && matchesStock && matchesExpiry;
        });
    }, [medicines, search, filter, expiryFilter]);

    const openAddForm = () => {
        setEditingMedicine(null);
        setShowForm(true);
    };

    const openEditForm = (medicine) => {
        setSelectedMedicine(null);
        setEditingMedicine(medicine);
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingMedicine(null);
    };

    const saveMedicine = (formData) => {
        if (editingMedicine) {
            setMedicines((previous) =>
                previous.map((item) =>
                    item.id === editingMedicine.id
                        ? { ...item, ...formData }
                        : item
                )
            );

            setSelectedMedicine((previous) =>
                previous?.id === editingMedicine.id
                    ? { ...previous, ...formData }
                    : previous
            );
        } else {
            const newMedicine = {
                id: Date.now(),
                ...formData,
            };
            setMedicines((previous) => [newMedicine, ...previous]);
        }

        closeForm();
    };

    const deleteMedicine = (medicine) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${medicine.name} (Batch: ${medicine.batchNumber})?`
        );

        if (!confirmed) return;

        setMedicines((previous) =>
            previous.filter((item) => item.id !== medicine.id)
        );

        setHistory((previous) =>
            previous.filter((item) => item.medicineId !== medicine.id)
        );

        if (selectedMedicine?.id === medicine.id) {
            setSelectedMedicine(null);
        }
    };

    const saveAdjustment = (adjustment) => {
        const { medicineId, quantity, type } = adjustment;

        setMedicines((previous) =>
            previous.map((item) => {
                if (item.id !== medicineId) return item;

                const newStock =
                    type === "Add"
                        ? item.stock + quantity
                        : item.stock - quantity;

                return { ...item, stock: newStock };
            })
        );

        setHistory((previous) => [
            {
                ...adjustment,
                id: Date.now(),
            },
            ...previous,
        ]);

        setSelectedMedicine((previous) => {
            if (previous?.id !== medicineId) return previous;

            return {
                ...previous,
                stock:
                    type === "Add"
                        ? previous.stock + quantity
                        : previous.stock - quantity,
            };
        });

        setAdjustingMedicine(null);
    };

    const expiryAlerts = medicines
        .map((medicine) => ({
            ...medicine,
            expiryInfo: getExpiryStatus(medicine.expiry),
        }))
        .filter(
            (medicine) =>
                medicine.expiryInfo.days !== null &&
                medicine.expiryInfo.days <= 90
        )
        .sort((a, b) => a.expiryInfo.days - b.expiryInfo.days);

    return (
        <div className="min-w-0 space-y-5 pb-6 sm:space-y-6 sm:pb-8">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#3D8060]">
                        <Building2 size={14} />
                        CLINIC WORKSPACE
                        <span className="text-gray-300">/</span>
                        <span className="text-gray-400">Pharmacy</span>
                    </div>
                    <h1 className="text-xl font-bold tracking-tight text-[#142D23] sm:text-2xl">
                        Pharmacy Management
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage medicine inventory, batches, stock levels and expiry alerts.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openAddForm}
                    className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#326849] sm:w-auto"
                >
                    <Plus size={18} />
                    Add Medicine
                </button>
            </div>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Total Medicines" value={medicines.length} icon={Pill} color="bg-emerald-50 text-emerald-700" subtitle="Registered medicine batches" />
                <StatCard title="Low Stock" value={lowStockCount} icon={AlertTriangle} color="bg-amber-50 text-amber-700" subtitle="Need stock replenishment" />
                <StatCard title="Out of Stock" value={outOfStockCount} icon={Package} color="bg-red-50 text-red-600" subtitle="Currently unavailable" />
                <StatCard title="Inventory Value" value={formatCurrency(totalValue)} icon={CircleDollarSign} color="bg-blue-50 text-blue-700" subtitle="Based on purchase price" />
            </section>

            {/* Expiry Alerts */}
            <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm sm:rounded-2xl">
                <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <AlertTriangle size={18} className="text-amber-600" />
                            <h2 className="font-bold text-gray-800">Expiry Alerts</h2>
                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                                {expiryAlerts.length}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-400">
                            Medicines expired or expiring within the next 90 days.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-red-50 px-3 py-1.5 font-semibold text-red-600">
                            {expiredCount} Expired
                        </span>
                        <span className="rounded-full bg-amber-50 px-3 py-1.5 font-semibold text-amber-700">
                            {nearExpiryCount} Near Expiry
                        </span>
                    </div>
                </div>

                {expiryAlerts.length === 0 ? (
                    <div className="flex items-center gap-3 px-4 py-6 text-sm text-emerald-700 sm:px-5">
                        <CheckCircle2 size={19} className="shrink-0" />
                        No expiry alerts. Your listed medicines have more than 90 days remaining.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {expiryAlerts.slice(0, 5).map((medicine) => (
                            <div key={medicine.id} className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className={`shrink-0 rounded-lg p-2 ${medicine.expiryInfo.days < 0 ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"}`}>
                                        <CalendarDays size={17} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-800">{medicine.name}</p>
                                        <p className="break-words text-xs text-gray-400">Batch: {medicine.batchNumber} · {medicine.stock} units</p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-3 pl-11 sm:pl-0">
                                    <span className="text-xs text-gray-500">{formatDate(medicine.expiry)}</span>
                                    <ExpiryBadge expiry={medicine.expiry} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Inventory */}
            <section className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm sm:rounded-2xl">
                <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:p-5">
                    <div>
                        <h2 className="text-lg font-bold text-[#142D23]">Medicine Inventory</h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Monitor medicine batches, stock availability and pricing.
                        </p>
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_190px_190px]">
                        <div className="relative min-w-0">
                            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search medicine, batch, supplier..."
                                className={`${inputClass} pl-10`}
                            />
                        </div>

                        <select value={filter} onChange={(e) => setFilter(e.target.value)} className={inputClass}>
                            <option value="All">All Stock Levels</option>
                            <option value="In Stock">In Stock</option>
                            <option value="Low Stock">Low Stock</option>
                            <option value="Out of Stock">Out of Stock</option>
                        </select>

                        <select value={expiryFilter} onChange={(e) => setExpiryFilter(e.target.value)} className={inputClass}>
                            <option value="All">All Expiry Dates</option>
                            <option value="Expired">Expired</option>
                            <option value="30 Days">Next 30 Days</option>
                            <option value="60 Days">Next 60 Days</option>
                            <option value="90 Days">Next 90 Days</option>
                        </select>
                    </div>
                </div>

                <div className="w-full overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left">
                        <thead className="bg-[#F6F8F5]">
                            <tr className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                                <th className="px-5 py-4">Medicine</th>
                                <th className="px-5 py-4">Batch</th>
                                <th className="px-5 py-4">Stock</th>
                                <th className="px-5 py-4">Purchase / Sale</th>
                                <th className="px-5 py-4">Expiry</th>
                                <th className="px-5 py-4">Supplier</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {filteredMedicines.map((medicine) => (
                                <tr key={medicine.id} className="transition hover:bg-[#FAFCF9]">
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2E9] text-[#326849]">
                                                <Pill size={19} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-[#142D23]">{medicine.name}</p>
                                                <p className="mt-1 text-xs text-gray-400">{medicine.category}</p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="text-xs font-semibold text-gray-700">{medicine.batchNumber}</p>
                                        <p className="mt-1 text-[11px] text-gray-400">{medicine.manufacturer || "Manufacturer not added"}</p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="text-sm font-bold text-[#142D23]">{medicine.stock} units</p>
                                        <div className="mt-1"><StatusBadge status={getStockStatus(medicine.stock)} /></div>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="text-xs text-gray-500">Buy: {formatCurrency(medicine.purchasePrice)}</p>
                                        <p className="mt-1 text-xs font-semibold text-gray-800">Sell: {formatCurrency(medicine.price)}</p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="text-xs font-medium text-gray-700">{formatDate(medicine.expiry)}</p>
                                        <div className="mt-1"><ExpiryBadge expiry={medicine.expiry} /></div>
                                    </td>

                                    <td className="px-5 py-4 text-xs text-gray-600">{medicine.supplier}</td>

                                    <td className="px-5 py-4"><StatusBadge status={getStockStatus(medicine.stock)} /></td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-1">
                                            <button type="button" title="View Details" onClick={() => setSelectedMedicine(medicine)} className="rounded-lg p-2 text-gray-400 transition hover:bg-emerald-50 hover:text-emerald-700">
                                                <Eye size={16} />
                                            </button>
                                            <button type="button" title="Adjust Stock" onClick={() => setAdjustingMedicine(medicine)} className="rounded-lg p-2 text-gray-400 transition hover:bg-amber-50 hover:text-amber-700">
                                                <PackagePlus size={16} />
                                            </button>
                                            <button type="button" title="Edit Medicine" onClick={() => openEditForm(medicine)} className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600">
                                                <Pencil size={16} />
                                            </button>
                                            <button type="button" title="Delete Medicine" onClick={() => deleteMedicine(medicine)} className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredMedicines.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="px-5 py-14 text-center">
                                        <Boxes size={30} className="mx-auto text-gray-300" />
                                        <p className="mt-3 text-sm font-semibold text-gray-700">No medicines found</p>
                                        <p className="mt-1 text-xs text-gray-400">Try another search term or change your filters.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-gray-100 bg-[#FAFCF9] px-4 py-3 sm:px-5">
                    <p className="text-xs text-gray-400">
                        Showing {filteredMedicines.length} of {medicines.length} medicine batches
                    </p>
                </div>
            </section>

            {/* Stock History */}
            <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm sm:rounded-2xl">
                <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                    <div>
                        <h2 className="flex items-center gap-2 font-bold text-gray-800">
                            <History size={18} className="text-[#3D8060]" />
                            Recent Stock Activity
                        </h2>
                        <p className="mt-1 text-xs text-gray-400">Latest inventory adjustments in this session.</p>
                    </div>
                    <span className="w-fit rounded-full bg-[#EAF2EC] px-3 py-1 text-xs font-bold text-[#24583D]">
                        {history.length} Records
                    </span>
                </div>

                {history.length === 0 ? (
                    <div className="px-5 py-8 text-center">
                        <ClipboardList size={26} className="mx-auto text-gray-300" />
                        <p className="mt-2 text-sm font-medium text-gray-600">No stock activity yet</p>
                        <p className="mt-1 text-xs text-gray-400">Your stock adjustments will appear here.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {history.slice(0, 8).map((entry) => (
                            <div key={entry.id} className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
                                <div className="flex min-w-0 items-start gap-3">
                                    <div className={`shrink-0 rounded-lg p-2 ${entry.type === "Add" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
                                        {entry.type === "Add" ? <TrendingUp size={17} /> : <TrendingDown size={17} />}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-800">{entry.medicineName}</p>
                                        <p className="mt-0.5 break-words text-xs text-gray-400">{entry.reason} · {new Date(entry.date).toLocaleString()}</p>
                                        {entry.notes && <p className="mt-1 break-words text-xs text-gray-500">{entry.notes}</p>}
                                    </div>
                                </div>
                                <span className={`pl-11 text-sm font-bold sm:pl-0 ${entry.type === "Add" ? "text-emerald-700" : "text-red-600"}`}>
                                    {entry.type === "Add" ? "+" : "-"}{entry.quantity} units
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Modals */}
            {showForm && (
                <MedicineForm
                    medicine={editingMedicine}
                    medicines={medicines}
                    onClose={closeForm}
                    onSave={saveMedicine}
                />
            )}

            {adjustingMedicine && (
                <StockAdjustmentModal
                    medicine={adjustingMedicine}
                    onClose={() => setAdjustingMedicine(null)}
                    onSave={saveAdjustment}
                />
            )}

            {selectedMedicine && (
                <MedicineDetailsModal
                    medicine={selectedMedicine}
                    history={history}
                    onClose={() => setSelectedMedicine(null)}
                    onEdit={openEditForm}
                    onAdjust={(medicine) => {
                        setSelectedMedicine(null);
                        setAdjustingMedicine(medicine);
                    }}
                />
            )}
        </div>
    );
}