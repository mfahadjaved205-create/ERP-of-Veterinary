
import { useMemo, useState } from "react";
import {
  Stethoscope,
  Search,
  Plus,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ClipboardList,
  PawPrint,
  UserRound,
  X,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  AlertTriangle,
  Save,
} from "lucide-react";

const initialVisits = [
  {
    id: 1,
    pet: "Max",
    owner: "Ahmed Khan",
    doctor: "Dr. Ali",
    date: "2026-12-25",
    diagnosis: "Skin Infection",
    treatment: "Medication prescribed",
    status: "In Progress",
  },
  {
    id: 2,
    pet: "Luna",
    owner: "Sara Malik",
    doctor: "Dr. Hassan",
    date: "2026-12-24",
    diagnosis: "Routine Vaccination",
    treatment: "Vaccination completed",
    status: "Completed",
  },
  {
    id: 3,
    pet: "Rocky",
    owner: "Usman Ali",
    doctor: "Dr. Ali",
    date: "2026-12-23",
    diagnosis: "Digestive Problem",
    treatment: "Under observation",
    status: "In Progress",
  },
  {
    id: 4,
    pet: "Coco",
    owner: "Ayesha Noor",
    doctor: "Dr. Sara",
    date: "2026-12-22",
    diagnosis: "General Checkup",
    treatment: "Routine examination",
    status: "Completed",
  },
];

const emptyForm = {
  pet: "",
  owner: "",
  doctor: "",
  date: "2026-12-26",
  diagnosis: "",
  treatment: "",
  status: "In Progress",
};

function formatDate(date) {
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function MedicalVisits() {
  const [visits, setVisits] = useState(initialVisits);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const totalVisits = visits.length;

  const completedVisits = visits.filter(
    (visit) => visit.status === "Completed"
  ).length;

  const inProgressVisits = visits.filter(
    (visit) => visit.status === "In Progress"
  ).length;

  const filteredVisits = useMemo(() => {
    return visits.filter((visit) =>
      [
        visit.pet,
        visit.owner,
        visit.doctor,
        visit.diagnosis,
        visit.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [visits, search]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      date: new Date().toISOString().split("T")[0],
    });
    setShowModal(true);
  };

  const openEditModal = (visit) => {
    setEditingId(visit.id);
    setFormData({
      pet: visit.pet,
      owner: visit.owner,
      doctor: visit.doctor,
      date: visit.date,
      diagnosis: visit.diagnosis,
      treatment: visit.treatment,
      status: visit.status,
    });
    setShowModal(true);
    setOpenMenu(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId !== null) {
      setVisits((prev) =>
        prev.map((visit) =>
          visit.id === editingId
            ? { ...visit, ...formData }
            : visit
        )
      );
    } else {
      setVisits((prev) => [
        {
          id: Date.now(),
          ...formData,
        },
        ...prev,
      ]);
    }

    setShowModal(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  const openViewModal = (visit) => {
    setSelectedVisit(visit);
    setShowDetails(true);
    setOpenMenu(null);
  };

  const openDeleteModal = (visit) => {
    setSelectedVisit(visit);
    setShowDeleteModal(true);
    setOpenMenu(null);
  };

  const handleDelete = () => {
    setVisits((prev) =>
      prev.filter((visit) => visit.id !== selectedVisit.id)
    );
    setShowDeleteModal(false);
    setSelectedVisit(null);
  };

  const toggleStatus = (visit) => {
    setVisits((prev) =>
      prev.map((item) =>
        item.id === visit.id
          ? {
              ...item,
              status:
                item.status === "Completed"
                  ? "In Progress"
                  : "Completed",
            }
          : item
      )
    );
    setOpenMenu(null);
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-gray-200 px-3 sm:px-4 py-3 text-sm outline-none transition focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10";

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">

      {/* Page Heading */}
      <div className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-400">
            <span>Clinic Workspace</span>
            <span>/</span>
            <span>Medical Visits</span>
          </div>

          <h1 className="mt-2 text-xl sm:text-2xl font-bold text-[#173D2D]">
            Medical Visits
          </h1>

          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            Manage patient consultations and medical records.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-4 sm:px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#24543D]"
        >
          <Plus size={18} />
          New Medical Visit
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-gray-500">Total Visits</p>
              <h3 className="mt-1 text-2xl font-bold text-gray-800">
                {totalVisits}
              </h3>
            </div>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <ClipboardList size={19} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-gray-500">Completed</p>
              <h3 className="mt-1 text-2xl font-bold text-gray-800">
                {completedVisits}
              </h3>
            </div>
            <div className="rounded-lg bg-green-50 p-2 text-green-600">
              <CheckCircle2 size={19} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-gray-500">In Progress</p>
              <h3 className="mt-1 text-2xl font-bold text-gray-800">
                {inProgressVisits}
              </h3>
            </div>
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <Clock3 size={19} />
            </div>
          </div>
        </div>

      </div>

      {/* Visits Table */}
      <div className="min-w-0 overflow-hidden rounded-xl sm:rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex min-w-0 flex-col justify-between gap-3 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <h2 className="font-bold text-gray-800">
              Patient Visit Records
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              View and manage medical consultation history.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search medical visits..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10"
            />
          </div>
        </div>

        {/* Horizontal scrolling table on smaller screens */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="whitespace-nowrap px-5 py-4">Patient</th>
                <th className="whitespace-nowrap px-5 py-4">Pet Owner</th>
                <th className="whitespace-nowrap px-5 py-4">Veterinarian</th>
                <th className="whitespace-nowrap px-5 py-4">Visit Date</th>
                <th className="whitespace-nowrap px-5 py-4">Diagnosis</th>
                <th className="whitespace-nowrap px-5 py-4">Status</th>
                <th className="whitespace-nowrap px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredVisits.map((visit) => (
                <tr
                  key={visit.id}
                  className="transition hover:bg-gray-50/70"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-[#EAF2EC] p-2 text-[#28583E]">
                        <PawPrint size={17} />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">
                        {visit.pet}
                      </span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                    {visit.owner}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                    {visit.doctor}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                    {formatDate(visit.date)}
                  </td>

                  <td className="max-w-[200px] px-5 py-4 text-sm text-gray-600">
                    <span className="block truncate">
                      {visit.diagnosis}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        visit.status === "Completed"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {visit.status === "Completed" ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <Clock3 size={13} />
                      )}
                      {visit.status}
                    </span>
                  </td>

                  <td className="relative whitespace-nowrap px-5 py-4 text-right">
                    <button
                      onClick={() =>
                        setOpenMenu(
                          openMenu === visit.id ? null : visit.id
                        )
                      }
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                    >
                      <MoreHorizontal size={19} />
                    </button>

                    {openMenu === visit.id && (
                      <div className="absolute right-8 top-12 z-30 w-48 rounded-xl border border-gray-100 bg-white p-1.5 text-left shadow-xl">
                        <button
                          onClick={() => openViewModal(visit)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          <Eye size={16} />
                          View Details
                        </button>

                        <button
                          onClick={() => openEditModal(visit)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          <Pencil size={16} />
                          Edit Visit
                        </button>

                        <button
                          onClick={() => toggleStatus(visit)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          {visit.status === "Completed" ? (
                            <Clock3 size={16} />
                          ) : (
                            <CheckCircle2 size={16} />
                          )}
                          {visit.status === "Completed"
                            ? "Mark In Progress"
                            : "Mark Completed"}
                        </button>

                        <div className="my-1 border-t border-gray-100" />

                        <button
                          onClick={() => openDeleteModal(visit)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                          Delete Visit
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {filteredVisits.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                      <Search size={20} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-gray-700">
                      No medical visits found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Try another search or add a new medical visit.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-4 sm:px-5 py-3 text-xs text-gray-400">
          Showing {filteredVisits.length} of {totalVisits} medical visits
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-xl sm:rounded-2xl bg-white shadow-2xl">

            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-100 bg-white p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-gray-800">
                  {editingId !== null ? "Edit Medical Visit" : "New Medical Visit"}
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Enter patient consultation details.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Patient Name
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.pet}
                    onChange={(e) =>
                      setFormData({ ...formData, pet: e.target.value })
                    }
                    placeholder="e.g. Max"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Pet Owner
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.owner}
                    onChange={(e) =>
                      setFormData({ ...formData, owner: e.target.value })
                    }
                    placeholder="Owner name"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Veterinarian
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.doctor}
                    onChange={(e) =>
                      setFormData({ ...formData, doctor: e.target.value })
                    }
                    placeholder="Doctor name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Visit Date
                  </label>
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
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Diagnosis
                </label>
                <input
                  required
                  type="text"
                  value={formData.diagnosis}
                  onChange={(e) =>
                    setFormData({ ...formData, diagnosis: e.target.value })
                  }
                  placeholder="Enter diagnosis"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Treatment / Notes
                </label>
                <textarea
                  required
                  rows="3"
                  value={formData.treatment}
                  onChange={(e) =>
                    setFormData({ ...formData, treatment: e.target.value })
                  }
                  placeholder="Enter treatment details..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Visit Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-full sm:w-auto rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24543D]"
                >
                  <Save size={16} />
                  {editingId !== null ? "Save Changes" : "Save Visit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {showDetails && selectedVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-xl sm:rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-gray-800">
                  Medical Visit Details
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Complete patient consultation record.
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
                <div className="rounded-xl bg-white p-3 text-[#28583E]">
                  <PawPrint size={23} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-gray-800">
                    {selectedVisit.pet}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Patient medical record
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                <div className="min-w-0 rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <UserRound size={14} />
                    Pet Owner
                  </div>
                  <p className="mt-2 break-words text-sm font-semibold text-gray-800">
                    {selectedVisit.owner}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Stethoscope size={14} />
                    Veterinarian
                  </div>
                  <p className="mt-2 break-words text-sm font-semibold text-gray-800">
                    {selectedVisit.doctor}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <CalendarDays size={14} />
                    Visit Date
                  </div>
                  <p className="mt-2 text-sm font-semibold text-gray-800">
                    {formatDate(selectedVisit.date)}
                  </p>
                </div>

                <div className="min-w-0 rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <CheckCircle2 size={14} />
                    Status
                  </div>
                  <p className="mt-2 text-sm font-semibold text-gray-800">
                    {selectedVisit.status}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Diagnosis
                </p>
                <p className="mt-2 break-words text-sm font-semibold text-gray-800">
                  {selectedVisit.diagnosis}
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Treatment / Notes
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                  {selectedVisit.treatment}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-100 p-4 sm:p-5">
              <button
                onClick={() => setShowDetails(false)}
                className="w-full sm:w-auto rounded-xl bg-[#173D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24543D]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedVisit && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-sm rounded-xl sm:rounded-2xl bg-white p-5 sm:p-6 shadow-2xl">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle size={23} />
            </div>

            <h2 className="mt-4 text-center text-lg font-bold text-gray-800">
              Delete Medical Visit?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              Are you sure you want to delete the medical visit for{" "}
              <span className="font-semibold text-gray-800">
                {selectedVisit.pet}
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

export default MedicalVisits;
