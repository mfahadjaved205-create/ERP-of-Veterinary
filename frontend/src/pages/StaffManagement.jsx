
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

import {
    Users,
    UserPlus,
    Search,
    Stethoscope,
    FlaskConical,
    ClipboardList,
    BriefcaseMedical,
    Phone,
    Mail,
    CalendarDays,
    Pencil,
    Trash2,
    X,
    CheckCircle2,
    Clock3,
    Wallet,
    Eye,
    Building2,
    ShieldCheck,
    ArrowUpRight,
    UserRound,
} from "lucide-react";

const inputClass =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-[#3D8060] focus:ring-4 focus:ring-green-50";

const emptyForm = {
    name: "",
    role: "Veterinarian",
    department: "Clinical",
    phone: "",
    email: "",
    password: "",
    joiningDate: "",
    salary: "",
    status: "Active",
};
const roleDepartments = {
    Veterinarian: "Clinical",
    "Lab Technician": "Laboratory",
    Receptionist: "Administration",
    Pharmacist: "Pharmacy",
    "General Staff": "General Services",
    Assistant: "Animal Care",
    Accountant: "Finance",
    "Security Guard / Chowkidar": "Security",
    Cleaner: "Housekeeping",
    "Office Boy": "Administration",
    Driver: "Transport",
    Cook: "Kitchen",
    "Store Keeper": "Inventory",
    Other: "General Services",
};

const departmentOptions = [
    "Clinical",
    "Administration",
    "Laboratory",
    "Pharmacy",
    "Finance",
    "Kitchen",
    "Housekeeping",
    "Security",
    "Transport",
    "Animal Care",
    "Inventory",
    "General Services",
];
const roleToLabel = (role) => {
    const roles = {
        veterinarian: "Veterinarian",
        receptionist: "Receptionist",
        staff: "General Staff",
        lab_technician: "Lab Technician",
        pharmacist: "Pharmacist",
        assistant: "Assistant",
        accountant: "Accountant",
        security_guard: "Security Guard / Chowkidar",
        cleaner: "Cleaner",
        office_boy: "Office Boy",
        driver: "Driver",
        cook: "Cook",
        store_keeper: "Store Keeper",
        other: "Other",
    };

    return roles[role] || role || "General Staff";
};

const labelToRole = (label) => {
    const roles = {
        Veterinarian: "veterinarian",
        Receptionist: "receptionist",
        "General Staff": "staff",
        "Lab Technician": "lab_technician",
        Pharmacist: "pharmacist",
        Assistant: "assistant",
        Accountant: "accountant",
        "Security Guard / Chowkidar": "security_guard",
        Cleaner: "cleaner",
        "Office Boy": "office_boy",
        Driver: "driver",
        Cook: "cook",
        "Store Keeper": "store_keeper",
        Other: "other",
    };

    return roles[label] || "staff";
};

const statusToLabel = (status) => {
    const statuses = {
        active: "Active",
        inactive: "Inactive",
        suspended: "Suspended",
        on_leave: "On Leave",
    };

    return statuses[status] || status || "Active";
};

const labelToStatus = (label) => {
    const statuses = {
        Active: "active",
        Inactive: "inactive",
        Suspended: "suspended",
        "On Leave": "on_leave",
    };

    return statuses[label] || "active";
};

const formatDate = (date) => {
    if (!date) return "Not added";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not added";

    return parsedDate.toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatSalary = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

const roleIcon = (role) => {
    if (role === "Veterinarian") return Stethoscope;
    if (role === "Lab Technician") return FlaskConical;
    if (role === "Pharmacist") return BriefcaseMedical;
    return ClipboardList;
};

const mapStaffFromApi = (item) => ({
    id: item._id,
    name: item.name || "",
    role: roleToLabel(item.role),
    department: item.department || "Administration",
    phone: item.phone || "",
    email: item.email || "",
    joiningDate: item.joiningDate || "",
    salary: item.salary || 0,
    status: statusToLabel(item.status),
});

function StatusBadge({ status }) {
    const styles = {
        Active: "bg-emerald-50 text-emerald-700 ring-emerald-100",
        "On Leave": "bg-amber-50 text-amber-700 ring-amber-100",
        Inactive: "bg-gray-100 text-gray-600 ring-gray-200",
        Suspended: "bg-red-50 text-red-700 ring-red-100",
    };

    return (
        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${styles[status] || styles.Inactive}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${status === "Active"
                ? "bg-emerald-500"
                : status === "On Leave"
                    ? "bg-amber-500"
                    : status === "Suspended"
                        ? "bg-red-500"
                        : "bg-gray-400"
                }`} />
            {status}
        </span>
    );
}

function StatCard({ title, value, icon: Icon, color, subtitle }) {
    return (
        <div className="min-w-0 rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-gray-500">{title}</p>
                <div className={`shrink-0 rounded-lg p-1.5 ${color}`}>
                    <Icon size={18} />
                </div>
            </div>
            <p className="mt-1 break-words text-xl font-bold tracking-tight text-gray-800 sm:text-2xl">
                {value}
            </p>
            <p className="mt-1 text-[11px] text-gray-400">{subtitle}</p>
        </div>
    );
}

function SectionLabel({ children }) {
    return (
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
            {children}
        </p>
    );
}

function StaffModal({ staff, onClose, onSave, saving }) {
    const [form, setForm] = useState(() => ({
        ...emptyForm,
        ...(staff || {}),
        joiningDate: staff?.joiningDate
            ? String(staff.joiningDate).slice(0, 10)
            : "",
        password: "",
    }));


    const update = (field, value) => {
        setForm((prev) => {
            if (field === "role") {
                return {
                    ...prev,
                    role: value,
                    department: roleDepartments[value] || "General Services",
                };
            }

            return {
                ...prev,
                [field]: value,
            };
        });
    };


    const submit = (e) => {
        e.preventDefault();

        if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) {
            alert("Please fill in name, phone and email.");
            return;
        }

        if (!staff && form.password.length < 8) {
            alert("Password must be at least 8 characters.");
            return;
        }

        if (Number(form.salary) < 0) {
            alert("Salary cannot be negative.");
            return;
        }

        onSave({
            ...form,
            name: form.name.trim(),
            phone: form.phone.trim(),
            email: form.email.trim(),
            salary: Number(form.salary) || 0,
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10251B]/55 p-2 backdrop-blur-sm sm:p-4">
            <div className="my-auto flex max-h-[calc(100dvh-1rem)] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-2xl">

                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 py-4 sm:px-6 sm:py-5">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="shrink-0 rounded-xl bg-[#EAF2EC] p-2.5 text-[#173D2D]">
                            <UserPlus size={21} />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-base font-bold text-gray-800 sm:text-lg">
                                {staff ? "Edit Employee" : "Add New Employee"}
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Manage employee profile and employment information.
                            </p>
                        </div>
                    </div>

                    <button type="button" onClick={onClose}
                        className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700">
                        <X size={19} />
                    </button>
                </div>

                <form onSubmit={submit} className="min-h-0 space-y-5 overflow-y-auto p-4 sm:space-y-6 sm:p-6">

                    <section>
                        <SectionLabel>Personal Information</SectionLabel>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="min-w-0 text-sm font-medium text-gray-700">
                                Full Name *
                                <input className={`${inputClass} mt-1.5`}
                                    placeholder="Enter employee name"
                                    value={form.name}
                                    onChange={(e) => update("name", e.target.value)}
                                    required />
                            </label>

                            <label className="min-w-0 text-sm font-medium text-gray-700">
                                Phone Number *
                                <input className={`${inputClass} mt-1.5`}
                                    placeholder="03XX-XXXXXXX"
                                    value={form.phone}
                                    onChange={(e) => update("phone", e.target.value)}
                                    required />
                            </label>

                            <label className="min-w-0 text-sm font-medium text-gray-700 sm:col-span-2">
                                Email Address *
                                <input type="email"
                                    className={`${inputClass} mt-1.5`}
                                    placeholder="employee@example.com"
                                    value={form.email}
                                    onChange={(e) => update("email", e.target.value)}
                                    disabled={!!staff}
                                    required />
                            </label>

                            {!staff && (
                                <label className="min-w-0 text-sm font-medium text-gray-700 sm:col-span-2">
                                    Login Password *
                                    <input type="password"
                                        className={`${inputClass} mt-1.5`}
                                        placeholder="At least 8 characters"
                                        value={form.password}
                                        onChange={(e) => update("password", e.target.value)}
                                        minLength={8}
                                        required />
                                    <span className="mt-1 block text-xs text-gray-400">
                                        Employee will use this password to log in.
                                    </span>
                                </label>
                            )}
                        </div>
                    </section>

                    <div className="border-t border-gray-100" />

                    <section>
                        <SectionLabel>Employment Information</SectionLabel>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="min-w-0 text-sm font-medium text-gray-700">
                                Job Role
                                <select className={`${inputClass} mt-1.5`}
                                    value={form.role}
                                    onChange={(e) => update("role", e.target.value)}>
                                    <option>Veterinarian</option>
                                    <option>Lab Technician</option>
                                    <option>Receptionist</option>
                                    <option>Pharmacist</option>
                                    <option>General Staff</option>
                                    <option>Assistant</option>
                                    <option>Accountant</option>
                                    <option>Security Guard / Chowkidar</option>
                                    <option>Cleaner</option>
                                    <option>Office Boy</option>
                                    <option>Driver</option>
                                    <option>Cook</option>
                                    <option>Store Keeper</option>
                                    <option>Other</option>
                                </select>
                            </label>


                            <label className="min-w-0 text-sm font-medium text-gray-700">
                                Department
                                <select
                                    className={`${inputClass} mt-1.5`}
                                    value={form.department}
                                    onChange={(e) => update("department", e.target.value)}
                                >
                                    {departmentOptions.map((department) => (
                                        <option key={department} value={department}>
                                            {department}
                                        </option>
                                    ))}
                                </select>
                            </label>


                            <label className="min-w-0 text-sm font-medium text-gray-700">
                                Joining Date
                                <input type="date"
                                    className={`${inputClass} mt-1.5`}
                                    value={form.joiningDate}
                                    onChange={(e) => update("joiningDate", e.target.value)} />
                            </label>

                            <label className="min-w-0 text-sm font-medium text-gray-700">
                                Monthly Salary (PKR)
                                <input type="number" min="0"
                                    className={`${inputClass} mt-1.5`}
                                    placeholder="Enter salary"
                                    value={form.salary}
                                    onChange={(e) => update("salary", e.target.value)} />
                            </label>

                            <label className="min-w-0 text-sm font-medium text-gray-700 sm:col-span-2">
                                Employment Status
                                <select className={`${inputClass} mt-1.5`}
                                    value={form.status}
                                    onChange={(e) => update("status", e.target.value)}>
                                    <option>Active</option>
                                    <option>On Leave</option>
                                    <option>Inactive</option>
                                    <option>Suspended</option>
                                </select>
                            </label>
                        </div>
                    </section>

                    <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end sm:gap-3 sm:pt-5">
                        <button type="button" onClick={onClose}
                            className="w-full rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 sm:w-auto">
                            Cancel
                        </button>

                        <button type="submit" disabled={saving}
                            className="w-full rounded-xl bg-[#173D2D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244B35] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                            {saving ? "Saving..." : staff ? "Save Changes" : "Add Employee"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function StaffDetailsModal({ staff, onClose, onEdit, onStatusChange, saving }) {
    if (!staff) return null;

    const Icon = roleIcon(staff.role);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10251B]/55 p-2 backdrop-blur-sm sm:p-4">
            <div className="my-auto max-h-[calc(100dvh-1rem)] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl">

                <div className="relative overflow-hidden bg-[#173D2D] px-4 pb-6 pt-5 text-white sm:px-6 sm:pb-7 sm:pt-6">
                    <div className="absolute -right-8 -top-12 h-40 w-40 rounded-full border-[25px] border-white/5" />

                    <div className="relative flex items-start justify-between gap-3">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-green-200">
                                Employee Profile
                            </p>
                            <h2 className="mt-2 text-xl font-bold">Staff Details</h2>
                        </div>

                        <button onClick={onClose}
                            className="shrink-0 rounded-lg bg-white/10 p-2 text-white transition hover:bg-white/20">
                            <X size={19} />
                        </button>
                    </div>

                    <div className="relative mt-5 flex min-w-0 items-center gap-3 sm:mt-6 sm:gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 sm:h-16 sm:w-16">
                            <Icon size={28} />
                        </div>

                        <div className="min-w-0">
                            <h3 className="break-words text-base font-bold sm:text-lg">{staff.name}</h3>
                            <p className="mt-1 text-sm text-green-100">{staff.role}</p>
                            <p className="mt-2 text-xs text-green-200">
                                EMP-{String(staff.id).slice(-4)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="space-y-5 p-4 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium text-gray-500">Employment Status</span>

                        <select disabled={saving}
                            className="max-w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 outline-none focus:border-green-600"
                            value={staff.status}
                            onChange={(e) => onStatusChange(staff.id, e.target.value)}>
                            <option>Active</option>
                            <option>On Leave</option>
                            <option>Inactive</option>
                            <option>Suspended</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="min-w-0 rounded-xl bg-[#F3F6F1] p-3 sm:p-4">
                            <p className="text-xs text-gray-500">Monthly Salary</p>
                            <p className="mt-2 break-words text-base font-bold text-[#173D2D] sm:text-lg">
                                {formatSalary(staff.salary)}
                            </p>
                        </div>

                        <div className="min-w-0 rounded-xl bg-[#F3F6F1] p-3 sm:p-4">
                            <p className="text-xs text-gray-500">Department</p>
                            <p className="mt-2 break-words text-sm font-bold text-gray-800">
                                {staff.department}
                            </p>
                        </div>
                    </div>

                    <section>
                        <SectionLabel>Contact Information</SectionLabel>

                        <div className="space-y-3">
                            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-gray-100 p-3">
                                <div className="shrink-0 rounded-lg bg-green-50 p-2 text-green-700">
                                    <Phone size={17} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-gray-400">Phone Number</p>
                                    <p className="break-all text-sm font-medium text-gray-700">{staff.phone || "Not added"}</p>
                                </div>
                            </div>

                            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-gray-100 p-3">
                                <div className="shrink-0 rounded-lg bg-green-50 p-2 text-green-700">
                                    <Mail size={17} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-gray-400">Email Address</p>
                                    <p className="break-all text-sm font-medium text-gray-700">{staff.email}</p>
                                </div>
                            </div>

                            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-gray-100 p-3">
                                <div className="shrink-0 rounded-lg bg-green-50 p-2 text-green-700">
                                    <CalendarDays size={17} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-gray-400">Joining Date</p>
                                    <p className="text-sm font-medium text-gray-700">
                                        {formatDate(staff.joiningDate)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <button onClick={() => onEdit(staff)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#244B35]">
                        <Pencil size={16} />
                        Edit Employee Details
                    </button>
                </div>
            </div>
        </div>
    );
}

function getApiError(error) {
    return (
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Something went wrong. Please try again."
    );
}

export default function StaffManagement() {
    const [staff, setStaff] = useState([]);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState(null);
    const [viewingStaff, setViewingStaff] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");

    // GET STAFF FROM DATABASE
    const fetchStaff = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/staff");

            const records =
                response.data?.data ||
                response.data?.staff ||
                response.data?.employees ||
                [];

            if (!Array.isArray(records)) {
                throw new Error("Unexpected staff API response.");
            }

            setStaff(records.map(mapStaffFromApi));
        } catch (err) {
            setError(getApiError(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStaff();
    }, []);

    // STAFF STATISTICS
    const activeCount = staff.filter(
        (item) => item.status === "Active"
    ).length;

    const leaveCount = staff.filter(
        (item) => item.status === "On Leave"
    ).length;

    const totalSalary = staff
        .filter((item) => item.status !== "Inactive" && item.status !== "Suspended")
        .reduce((sum, item) => sum + Number(item.salary || 0), 0);

    // SEARCH AND FILTER
    const filteredStaff = useMemo(() => {
        return staff.filter((item) => {
            const term = search.toLowerCase().trim();

            const matchesSearch =
                item.name.toLowerCase().includes(term) ||
                item.email.toLowerCase().includes(term) ||
                item.phone.toLowerCase().includes(term) ||
                item.role.toLowerCase().includes(term) ||
                item.department.toLowerCase().includes(term);

            const matchesRole =
                roleFilter === "All" || item.role === roleFilter;

            const matchesStatus =
                statusFilter === "All" || item.status === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [staff, search, roleFilter, statusFilter]);

    // ADD OR UPDATE STAFF
    const saveStaff = async (form) => {
        try {
            setSaving(true);
            setError("");

            const payload = {
                name: form.name,
                phone: form.phone,
                role: labelToRole(form.role),
                department: form.department,
                joiningDate: form.joiningDate || undefined,
                salary: Number(form.salary) || 0,
                status: labelToStatus(form.status),
            };

            if (editingStaff) {
                await api.put(`/staff/${editingStaff.id}`, payload);
            } else {
                await api.post("/staff", {
                    ...payload,
                    email: form.email,
                    password: form.password,
                });
            }

            await fetchStaff();

            setModalOpen(false);
            setEditingStaff(null);
        } catch (err) {
            const message = getApiError(err);
            setError(message);
            alert(message);
        } finally {
            setSaving(false);
        }
    };

    // DELETE STAFF
    const deleteStaff = async (id) => {
        const employee = staff.find((item) => item.id === id);

        if (
            !window.confirm(
                `Are you sure you want to delete ${employee?.name || "this employee"}?`
            )
        ) {
            return;
        }

        try {
            setDeletingId(id);
            setError("");

            await api.delete(`/staff/${id}`);

            setStaff((prev) => prev.filter((item) => item.id !== id));

            if (viewingStaff?.id === id) {
                setViewingStaff(null);
            }
        } catch (err) {
            const message = getApiError(err);
            setError(message);
            alert(message);
        } finally {
            setDeletingId(null);
        }
    };

    // OPEN ADD MODAL
    const openAdd = () => {
        setEditingStaff(null);
        setModalOpen(true);
    };

    // OPEN EDIT MODAL
    const openEdit = (item) => {
        setViewingStaff(null);
        setEditingStaff(item);
        setModalOpen(true);
    };

    // UPDATE EMPLOYEE STATUS
    const updateStatus = async (id, status) => {
        try {
            setSaving(true);
            setError("");

            await api.put(`/staff/${id}`, {
                status: labelToStatus(status),
            });

            setStaff((prev) =>
                prev.map((item) =>
                    item.id === id ? { ...item, status } : item
                )
            );

            setViewingStaff((prev) =>
                prev?.id === id ? { ...prev, status } : prev
            );
        } catch (err) {
            const message = getApiError(err);
            setError(message);
            alert(message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-w-0 space-y-5 pb-6 sm:space-y-6 sm:pb-8">

            {/* PAGE HEADER */}
            <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#3D8060]">
                        <Building2 size={14} />
                        CLINIC WORKSPACE
                        <span className="text-gray-300">/</span>
                        <span className="text-gray-400">People</span>
                    </div>

                    <h1 className="text-xl font-bold tracking-tight text-[#173D2D] sm:text-2xl">
                        Staff Management
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage your team, employee profiles and clinic workforce.
                    </p>
                </div>

                <button onClick={openAdd}
                    className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244B35] sm:w-auto sm:py-3">
                    <UserPlus size={17} />
                    Add New Employee
                </button>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <p>{error}</p>
                    <button onClick={() => setError("")} aria-label="Dismiss error">
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* STATS */}
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Staff"
                    value={staff.length}
                    icon={Users}
                    color="bg-green-50 text-green-700"
                    subtitle="Registered employees"
                />

                <StatCard
                    title="Active Employees"
                    value={activeCount}
                    icon={CheckCircle2}
                    color="bg-emerald-50 text-emerald-700"
                    subtitle="Currently working"
                />

                <StatCard
                    title="On Leave"
                    value={leaveCount}
                    icon={Clock3}
                    color="bg-amber-50 text-amber-700"
                    subtitle="Temporarily away"
                />

                <StatCard
                    title="Monthly Payroll"
                    value={formatSalary(totalSalary)}
                    icon={Wallet}
                    color="bg-blue-50 text-blue-700"
                    subtitle="Excluding inactive and suspended staff"
                />
            </div>

            {/* TEAM OVERVIEW */}
            <div className="relative min-w-0 overflow-hidden rounded-xl bg-gradient-to-r from-[#173D2D] to-[#285B43] px-4 py-4 text-white shadow-sm sm:rounded-2xl sm:px-6 sm:py-5">
                <div className="absolute -right-10 -top-20 h-52 w-52 rounded-full border-[35px] border-white/5" />

                <div className="relative flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 text-green-200">
                            <ShieldCheck size={17} />
                            <span className="text-xs font-semibold uppercase tracking-wider">
                                Team Overview
                            </span>
                        </div>

                        <h2 className="mt-2 text-lg font-bold">
                            Your clinic team at a glance
                        </h2>

                        <p className="mt-1 text-sm text-green-100">
                            {activeCount} active team members are currently part of your workforce.
                        </p>
                    </div>

                    <div className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm sm:w-auto">
                        <div className="rounded-lg bg-white/10 p-2">
                            <Users size={21} />
                        </div>

                        <div>
                            <p className="text-2xl font-bold">{staff.length}</p>
                            <p className="text-[11px] text-green-100">Team Members</p>
                        </div>

                        <ArrowUpRight size={17} className="ml-auto text-green-200 sm:ml-3" />
                    </div>
                </div>
            </div>

            {/* SEARCH AND FILTERS */}
            <div className="min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
                <div className="flex min-w-0 flex-col gap-3 lg:flex-row">
                    <div className="relative min-w-0 flex-1">
                        <Search size={17}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />

                        <input
                            className={`${inputClass} pl-10`}
                            placeholder="Search employee, phone, email or department..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:contents">
                        <select className={`${inputClass} lg:w-48`}
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}>
                            <option value="All">All Roles</option>
                            <option>Veterinarian</option>
                            <option>Lab Technician</option>
                            <option>Receptionist</option>
                            <option>Pharmacist</option>
                            <option>General Staff</option>
                            <option>Assistant</option>
                            <option>Accountant</option>
                            <option>Security Guard / Chowkidar</option>
                            <option>Cleaner</option>
                            <option>Office Boy</option>
                            <option>Driver</option>
                            <option>Cook</option>
                            <option>Store Keeper</option>
                            <option>Other</option>
                        </select>

                        <select className={`${inputClass} lg:w-40`}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="All">All Status</option>
                            <option>Active</option>
                            <option>On Leave</option>
                            <option>Inactive</option>
                            <option>Suspended</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* STAFF DIRECTORY */}
            <div className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm sm:rounded-2xl">
                <div className="flex min-w-0 flex-col justify-between gap-2 border-b border-gray-100 px-3 py-4 sm:flex-row sm:items-center sm:px-5">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h2 className="font-bold text-gray-800">Staff Directory</h2>

                            <span className="rounded-full bg-[#EAF2EC] px-2.5 py-1 text-[11px] font-bold text-[#24583D]">
                                {filteredStaff.length}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-gray-400">
                            Employee records and employment information
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Users size={15} className="text-[#3D8060]" />
                        {filteredStaff.length} employee(s) found
                    </div>
                </div>

                <div className="w-full overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left">
                        <thead className="bg-[#F6F8F5]">
                            <tr className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                                <th className="px-5 py-4">Employee</th>
                                <th className="px-5 py-4">Role / Department</th>
                                <th className="px-5 py-4">Contact</th>
                                <th className="px-5 py-4">Joining Date</th>
                                <th className="px-5 py-4">Salary</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="px-5 py-16 text-center text-sm text-gray-500">
                                        Loading staff records...
                                    </td>
                                </tr>
                            ) : filteredStaff.map((item) => {
                                const Icon = roleIcon(item.role);

                                return (
                                    <tr key={item.id} className="transition hover:bg-[#FAFCF9]">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EC] text-[#24583D]">
                                                    <Icon size={19} />
                                                </div>

                                                <div>
                                                    <p className="text-sm font-semibold text-gray-800">
                                                        {item.name}
                                                    </p>
                                                    <p className="mt-1 text-[11px] font-medium text-gray-400">
                                                        EMP-{String(item.id).slice(-4)}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-sm font-semibold text-gray-700">
                                                {item.role}
                                            </p>
                                            <p className="mt-1 text-xs text-gray-400">
                                                {item.department}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="flex items-center gap-2 text-xs text-gray-600">
                                                <Phone size={13} className="shrink-0 text-gray-400" />
                                                {item.phone || "Not added"}
                                            </p>

                                            <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                                                <Mail size={13} className="shrink-0 text-gray-400" />
                                                {item.email}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-xs font-medium text-gray-600">
                                            <span className="flex items-center gap-2">
                                                <CalendarDays size={14} className="shrink-0 text-gray-400" />
                                                {formatDate(item.joiningDate)}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="text-sm font-bold text-gray-700">
                                                {formatSalary(item.salary)}
                                            </p>
                                            <p className="mt-1 text-[10px] text-gray-400">
                                                Per month
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <StatusBadge status={item.status} />
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => setViewingStaff(item)}
                                                    title="View details"
                                                    className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600">
                                                    <Eye size={16} />
                                                </button>

                                                <button onClick={() => openEdit(item)}
                                                    title="Edit employee"
                                                    className="rounded-lg p-2 text-gray-400 transition hover:bg-green-50 hover:text-green-700">
                                                    <Pencil size={16} />
                                                </button>

                                                <button onClick={() => deleteStaff(item.id)}
                                                    disabled={deletingId === item.id}
                                                    title="Delete employee"
                                                    className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {!loading && filteredStaff.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="px-5 py-16 text-center">
                                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 text-gray-400">
                                            <UserRound size={25} />
                                        </div>

                                        <p className="mt-3 text-sm font-semibold text-gray-700">
                                            No employees found
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400">
                                            Try another search term or change your filters.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-gray-100 bg-[#FAFCF9] px-3 py-3 sm:px-5">
                    <p className="text-[11px] text-gray-400">
                        Showing {filteredStaff.length} of {staff.length} employees
                    </p>
                </div>
            </div>

            {/* MODALS */}
            {modalOpen && (
                <StaffModal
                    staff={editingStaff}
                    onClose={() => {
                        setModalOpen(false);
                        setEditingStaff(null);
                    }}
                    onSave={saveStaff}
                    saving={saving}
                />
            )}

            {viewingStaff && (
                <StaffDetailsModal
                    staff={viewingStaff}
                    onClose={() => setViewingStaff(null)}
                    onEdit={openEdit}
                    onStatusChange={updateStatus}
                    saving={saving}
                />
            )}
        </div>
    );
}
