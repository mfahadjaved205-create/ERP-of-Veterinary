
import { useMemo, useState } from "react";
import {
  Pill,
  Search,
  Plus,
  CheckCircle2,
  Clock3,
  ClipboardList,
  PawPrint,
  CalendarDays,
  X,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  AlertTriangle,
  Save,
  UserRound,
  Stethoscope,
} from "lucide-react";

const initialPrescriptions = [
  {
    id: 1,
    pet: "Max",
    owner: "Ahmed Khan",
    doctor: "Dr. Ali",
    medicine: "Cefixime",
    dosage: "5 ml",
    frequency: "Twice daily",
    duration: "7 Days",
    date: "2026-12-25",
    status: "Active",
  },
  {
    id: 2,
    pet: "Luna",
    owner: "Sara Malik",
    doctor: "Dr. Hassan",
    medicine: "Multivitamin",
    dosage: "1 Tablet",
    frequency: "Once daily",
    duration: "10 Days",
    date: "2026-12-24",
    status: "Completed",
  },
  {
    id: 3,
    pet: "Rocky",
    owner: "Usman Ali",
    doctor: "Dr. Ali",
    medicine: "Probiotic",
    dosage: "2 ml",
    frequency: "Twice daily",
    duration: "5 Days",
    date: "2026-12-23",
    status: "Active",
  },
  {
    id: 4,
    pet: "Coco",
    owner: "Ayesha Noor",
    doctor: "Dr. Sara",
    medicine: "Calcium Supplement",
    dosage: "1 ml",
    frequency: "Once daily",
    duration: "14 Days",
    date: "2026-12-22",
    status: "Completed",
  },
];

const emptyForm = {
  pet: "",
  owner: "",
  doctor: "",
  medicine: "",
  dosage: "",
  frequency: "Once daily",
  duration: "",
  date: new Date().toISOString().split("T")[0],
  status: "Active",
};

function formatDate(date) {
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState(
    initialPrescriptions
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  const active = prescriptions.filter(
    (item) => item.status === "Active"
  ).length;

  const completed = prescriptions.filter(
    (item) => item.status === "Completed"
  ).length;

  const filteredPrescriptions = useMemo(() => {
    const value = search.toLowerCase();

    return prescriptions.filter((item) => {
      const matchesSearch = [
        item.pet,
        item.owner,
        item.doctor,
        item.medicine,
        item.status,
      ].some((field) =>
        field.toLowerCase().includes(value)
      );

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [prescriptions, search, statusFilter]);

  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      date: new Date().toISOString().split("T")[0],
    });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setFormData({
      ...item,
    });
    setShowForm(true);
    setOpenMenu(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId !== null) {
      setPrescriptions((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, ...formData }
            : item
        )
      );
    } else {
      setPrescriptions((prev) => [
        {
          id: Date.now(),
          ...formData,
        },
        ...prev,
      ]);
    }

    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  const openViewDetails = (item) => {
    setSelectedPrescription(item);
    setShowDetails(true);
    setOpenMenu(null);
  };

  const openDeleteConfirmation = (item) => {
    setSelectedPrescription(item);
    setShowDeleteModal(true);
    setOpenMenu(null);
  };

  const handleDelete = () => {
    setPrescriptions((prev) =>
      prev.filter(
        (item) => item.id !== selectedPrescription.id
      )
    );

    setShowDeleteModal(false);
    setSelectedPrescription(null);
  };

  const toggleStatus = (item) => {
    setPrescriptions((prev) =>
      prev.map((prescription) =>
        prescription.id === item.id
          ? {
              ...prescription,
              status:
                prescription.status === "Active"
                  ? "Completed"
                  : "Active",
            }
          : prescription
      )
    );

    setOpenMenu(null);
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 sm:px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10";

  const labelClass =
    "mb-1.5 block text-sm font-semibold text-[#244B35]";

  return (
    <div className="min-w-0 flex flex-col gap-5 sm:gap-6 lg:gap-7">

      {/* Page Heading */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-medium text-[#3D8060]">
            Pharmacy Management
          </p>

          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-[#142D23]">
            Prescriptions
          </h1>

          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            Manage patient medicines and prescription records.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173D2D]"
        >
          <Plus size={18} />
          New Prescription
        </button>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700">
              <Pill size={18} />
            </div>
            <span className="text-xs font-medium text-emerald-600">
              All Records
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#142D23]">
            {prescriptions.length}
          </h2>
          <p className="text-xs text-gray-400">Total Prescriptions</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-blue-50 p-1.5 text-blue-700">
              <Clock3 size={18} />
            </div>
            <span className="text-xs font-medium text-blue-600">
              Ongoing
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#142D23]">
            {active}
          </h2>
          <p className="text-xs text-gray-400">Active Prescriptions</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-green-50 p-1.5 text-green-700">
              <CheckCircle2 size={18} />
            </div>
            <span className="text-xs font-medium text-green-600">
              Finished
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#142D23]">
            {completed}
          </h2>
          <p className="text-xs text-gray-400">Completed Prescriptions</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-purple-50 p-1.5 text-purple-700">
              <ClipboardList size={18} />
            </div>
            <span className="text-xs font-medium text-purple-600">
              Records
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#142D23]">
            {prescriptions.length}
          </h2>
          <p className="text-xs text-gray-400">Patient Records</p>
        </div>

      </section>

      {/* Prescription Table */}
      <section className="min-w-0 overflow-hidden rounded-xl sm:rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex min-w-0 flex-col gap-4 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#142D23]">
              Prescription Records
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-gray-400">
              View and manage prescribed medicines.
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search prescriptions..."
                className="w-full rounded-xl border border-gray-200 bg-[#F8FAF7] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#3D8060]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-[#3D8060]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-[#F7F9F6]">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="whitespace-nowrap px-5 py-4 font-semibold">Patient</th>
                <th className="whitespace-nowrap px-5 py-4 font-semibold">Medicine</th>
                <th className="whitespace-nowrap px-5 py-4 font-semibold">Dosage</th>
                <th className="whitespace-nowrap px-5 py-4 font-semibold">Frequency</th>
                <th className="whitespace-nowrap px-5 py-4 font-semibold">Duration</th>
                <th className="whitespace-nowrap px-5 py-4 font-semibold">Date</th>
                <th className="whitespace-nowrap px-5 py-4 font-semibold">Status</th>
                <th className="whitespace-nowrap px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredPrescriptions.map((item) => (
                <tr
                  key={item.id}
                  className="transition hover:bg-[#FAFCF9]"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF2E9] text-[#244B35]">
                        <PawPrint size={17} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#142D23]">
                          {item.pet}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-400">
                          {item.owner}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="min-w-[140px]">
                      <p className="text-sm font-semibold text-[#244B35]">
                        {item.medicine}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {item.doctor}
                      </p>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                    {item.dosage}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                    {item.frequency}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                    {item.duration}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CalendarDays size={15} className="shrink-0 text-gray-400" />
                      {formatDate(item.date)}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        item.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {item.status === "Active" ? (
                        <Clock3 size={13} />
                      ) : (
                        <CheckCircle2 size={13} />
                      )}
                      {item.status}
                    </span>
                  </td>

                  <td className="relative whitespace-nowrap px-5 py-4 text-right">
                    <button
                      onClick={() =>
                        setOpenMenu(
                          openMenu === item.id ? null : item.id
                        )
                      }
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                    >
                      <MoreHorizontal size={19} />
                    </button>

                    {openMenu === item.id && (
                      <div className="absolute right-8 top-12 z-30 w-48 rounded-xl border border-gray-100 bg-white p-1.5 text-left shadow-xl">

                        <button
                          onClick={() => openViewDetails(item)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          <Eye size={16} />
                          View Details
                        </button>

                        <button
                          onClick={() => openEditForm(item)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          <Pencil size={16} />
                          Edit Prescription
                        </button>

                        <button
                          onClick={() => toggleStatus(item)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          {item.status === "Active" ? (
                            <CheckCircle2 size={16} />
                          ) : (
                            <Clock3 size={16} />
                          )}
                          {item.status === "Active"
                            ? "Mark Completed"
                            : "Mark Active"}
                        </button>

                        <div className="my-1 border-t border-gray-100" />

                        <button
                          onClick={() => openDeleteConfirmation(item)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                          Delete Prescription
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {filteredPrescriptions.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="px-5 py-12 text-center"
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                      <Search size={20} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-gray-700">
                      No prescriptions found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Try another search or status filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-4 sm:px-5 py-3 sm:py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredPrescriptions.length} of {prescriptions.length} prescriptions
          </p>
        </div>
      </section>

      {/* Add / Edit Prescription Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102F23]/50 p-3 sm:p-4 backdrop-blur-sm"
          onClick={() => setShowForm(false)}
        >
          <div
            className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-xl sm:rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 sm:px-6 py-4 sm:py-5">
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-[#142D23]">
                  {editingId !== null
                    ? "Edit Prescription"
                    : "New Prescription"}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-gray-400">
                  Enter patient and medicine details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

                <div className="min-w-0">
                  <label className={labelClass}>Pet Name</label>
                  <input
                    required
                    value={formData.pet}
                    onChange={(e) =>
                      setFormData({ ...formData, pet: e.target.value })
                    }
                    placeholder="Enter pet name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Pet Owner</label>
                  <input
                    required
                    value={formData.owner}
                    onChange={(e) =>
                      setFormData({ ...formData, owner: e.target.value })
                    }
                    placeholder="Enter owner name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Veterinarian</label>
                  <input
                    required
                    value={formData.doctor}
                    onChange={(e) =>
                      setFormData({ ...formData, doctor: e.target.value })
                    }
                    placeholder="Enter doctor name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Prescription Date</label>
                  <input
                    required
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0 sm:col-span-2">
                  <label className={labelClass}>Medicine Name</label>
                  <input
                    required
                    value={formData.medicine}
                    onChange={(e) =>
                      setFormData({ ...formData, medicine: e.target.value })
                    }
                    placeholder="Enter medicine name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Dosage</label>
                  <input
                    required
                    value={formData.dosage}
                    onChange={(e) =>
                      setFormData({ ...formData, dosage: e.target.value })
                    }
                    placeholder="e.g. 5 ml"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Frequency</label>
                  <select
                    value={formData.frequency}
                    onChange={(e) =>
                      setFormData({ ...formData, frequency: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option>Once daily</option>
                    <option>Twice daily</option>
                    <option>Three times daily</option>
                    <option>As directed by veterinarian</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Duration</label>
                  <input
                    required
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData({ ...formData, duration: e.target.value })
                    }
                    placeholder="e.g. 7 Days"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

              </div>

              <div className="mt-6 sm:mt-7 flex flex-col-reverse justify-end gap-2 sm:flex-row sm:gap-3 border-t border-gray-100 pt-4 sm:pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="w-full sm:w-auto rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#244B35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#173D2D]"
                >
                  <Save size={17} />
                  {editingId !== null ? "Save Changes" : "Save Prescription"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {showDetails && selectedPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102F23]/50 p-3 sm:p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-xl sm:rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-[#142D23]">
                  Prescription Details
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Complete medicine and patient information.
                </p>
              </div>

              <button
                onClick={() => setShowDetails(false)}
                className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-4 overflow-y-auto p-4 sm:p-5">
              <div className="flex items-center gap-3 rounded-xl bg-[#EDF4EE] p-3 sm:p-4">
                <div className="shrink-0 rounded-xl bg-white p-3 text-[#28583E]">
                  <Pill size={23} />
                </div>
                <div className="min-w-0">
                  <h3 className="break-words font-bold text-gray-800">
                    {selectedPrescription.medicine}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Prescription for {selectedPrescription.pet}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <PawPrint size={14} />
                    Patient
                  </div>
                  <p className="mt-2 break-words text-sm font-semibold text-gray-800">
                    {selectedPrescription.pet}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <UserRound size={14} />
                    Pet Owner
                  </div>
                  <p className="mt-2 break-words text-sm font-semibold text-gray-800">
                    {selectedPrescription.owner}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Stethoscope size={14} />
                    Veterinarian
                  </div>
                  <p className="mt-2 break-words text-sm font-semibold text-gray-800">
                    {selectedPrescription.doctor}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <CalendarDays size={14} />
                    Date
                  </div>
                  <p className="mt-2 text-sm font-semibold text-gray-800">
                    {formatDate(selectedPrescription.date)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Medicine
                </p>
                <p className="mt-2 break-words text-sm font-bold text-[#244B35]">
                  {selectedPrescription.medicine}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-xs text-gray-400">Dosage</p>
                  <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                    {selectedPrescription.dosage}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-xs text-gray-400">Frequency</p>
                  <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                    {selectedPrescription.frequency}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-xs text-gray-400">Duration</p>
                  <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                    {selectedPrescription.duration}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs text-gray-400">Prescription Status</p>
                <span className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                  selectedPrescription.status === "Active"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-blue-50 text-blue-700"
                }`}>
                  {selectedPrescription.status}
                </span>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-100 p-4 sm:p-5">
              <button
                onClick={() => setShowDetails(false)}
                className="w-full sm:w-auto rounded-xl bg-[#244B35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173D2D]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteModal && selectedPrescription && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#102F23]/50 p-3 sm:p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-sm rounded-xl sm:rounded-2xl bg-white p-5 sm:p-6 shadow-2xl">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle size={23} />
            </div>

            <h2 className="mt-4 text-center text-lg font-bold text-gray-800">
              Delete Prescription?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              Are you sure you want to delete the prescription for{" "}
              <span className="font-semibold text-gray-800">
                {selectedPrescription.pet}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Prescriptions;
