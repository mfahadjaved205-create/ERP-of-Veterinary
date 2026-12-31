import { useEffect, useMemo, useState } from "react";
import {
  Pill,
  Search,
  Plus,
  ClipboardList,
  PawPrint,
  CalendarDays,
  X,
  Eye,
  Pencil,
  Trash2,
  AlertTriangle,
  Save,
  UserRound,
  Stethoscope,
  RefreshCw,
  FileText,
  Package,
  Info,
  PlusCircle,
  MinusCircle,
} from "lucide-react";
import api from "../api/axios";

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const emptyMedicine = {
  medicineName: "",
  dosage: "",
  frequency: "Once daily",
  duration: "",
  instructions: "",
};

const emptyForm = {
  animalId: "",
  ownerId: "",
  veterinarian: "",
  prescriptionDate: today(),
  medicines: [{ ...emptyMedicine }],
  notes: "",
};

const getRows = (response) => {
  const body = response?.data;
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  return [];
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const dateInputValue = (value) => {
  if (!value) return today();
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return today();

  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getOwnerName = (owner) => {
  if (!owner) return "Unknown owner";
  if (typeof owner === "string") return "Owner";
  return owner.name || "Unknown owner";
};

const getAnimalName = (animal) => {
  if (!animal) return "Unknown patient";
  if (typeof animal === "string") return "Patient";
  return animal.name || animal.species || "Unknown patient";
};

function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [owners, setOwners] = useState([]);
  const [medicines, setMedicines] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [prescriptionRes, animalRes, ownerRes, medicineRes] =
        await Promise.all([
          api.get("/prescriptions"),
          api.get("/animals"),
          api.get("/owners"),
          api.get("/medicines"),
        ]);

      setPrescriptions(getRows(prescriptionRes));
      setAnimals(getRows(animalRes));
      setOwners(getRows(ownerRes));

      const inventory = getRows(medicineRes);
      setMedicines(
        inventory.filter((item) => item.status !== "Inactive")
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getAnimalOwner = (animal) => {
    if (!animal) return null;

    if (animal.owner && typeof animal.owner === "object") {
      return animal.owner;
    }

    const ownerId = animal.owner;
    return owners.find(
      (owner) =>
        String(owner._id) === String(ownerId) ||
        String(owner.ownerId) === String(ownerId)
    );
  };

  const selectedAnimal = animals.find(
    (animal) => String(animal.animalId) === String(formData.animalId)
  );

  const selectedOwner = selectedAnimal
    ? getAnimalOwner(selectedAnimal)
    : owners.find(
        (owner) => String(owner.ownerId) === String(formData.ownerId)
      );

  const currentMonthCount = prescriptions.filter((item) => {
    const date = new Date(item.prescriptionDate);
    const now = new Date();

    return (
      !Number.isNaN(date.getTime()) &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  }).length;

  const totalMedicineItems = prescriptions.reduce(
    (total, item) => total + (item.medicines?.length || 0),
    0
  );

  const filteredPrescriptions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return prescriptions.filter((item) => {
      const animalName = getAnimalName(item.animal);
      const ownerName = getOwnerName(item.owner);
      const veterinarian = item.veterinarian || "";
      const medicineNames = (item.medicines || [])
        .map((medicine) => medicine.medicineName)
        .join(" ");

      const matchesSearch = [
        String(item.prescriptionId || ""),
        animalName,
        ownerName,
        veterinarian,
        medicineNames,
      ].some((value) => String(value).toLowerCase().includes(query));

      const itemDate = new Date(item.prescriptionDate);
      const now = new Date();

      const matchesDate =
        dateFilter === "All" ||
        (dateFilter === "This Month" &&
          !Number.isNaN(itemDate.getTime()) &&
          itemDate.getMonth() === now.getMonth() &&
          itemDate.getFullYear() === now.getFullYear());

      return matchesSearch && matchesDate;
    });
  }, [prescriptions, search, dateFilter]);

  const openAddForm = () => {
    setEditingId(null);
    setError("");
    setFormData({
      ...emptyForm,
      prescriptionDate: today(),
      medicines: [{ ...emptyMedicine }],
    });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.prescriptionId);
    setSelectedPrescription(item);
    setError("");

    setFormData({
      animalId:
        item.animal && typeof item.animal === "object"
          ? String(item.animal.animalId || "")
          : "",
      ownerId:
        item.owner && typeof item.owner === "object"
          ? String(item.owner.ownerId || "")
          : "",
      veterinarian: item.veterinarian || "",
      prescriptionDate: dateInputValue(item.prescriptionDate),
      medicines:
        item.medicines?.length > 0
          ? item.medicines.map((medicine) => ({
              medicineName: medicine.medicineName || "",
              dosage: medicine.dosage || "",
              frequency: medicine.frequency || "Once daily",
              duration: medicine.duration || "",
              instructions: medicine.instructions || "",
            }))
          : [{ ...emptyMedicine }],
      notes: item.notes || "",
    });

    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setError("");
  };

  const updateMedicineField = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      medicines: prev.medicines.map((medicine, medicineIndex) =>
        medicineIndex === index
          ? { ...medicine, [field]: value }
          : medicine
      ),
    }));
  };

  const addMedicineRow = () => {
    setFormData((prev) => ({
      ...prev,
      medicines: [...prev.medicines, { ...emptyMedicine }],
    }));
  };

  const removeMedicineRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      medicines:
        prev.medicines.length > 1
          ? prev.medicines.filter((_, i) => i !== index)
          : prev.medicines,
    }));
  };

  const handleAnimalChange = (value) => {
    const animal = animals.find(
      (item) => String(item.animalId) === String(value)
    );
    const owner = animal ? getAnimalOwner(animal) : null;

    setFormData((prev) => ({
      ...prev,
      animalId: value,
      ownerId: owner?.ownerId ? String(owner.ownerId) : "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!editingId && (!formData.animalId || !selectedOwner?.ownerId)) {
      setError("Please select a patient with a registered owner.");
      return;
    }

    const cleanMedicines = formData.medicines.map((medicine) => ({
      medicineName: medicine.medicineName.trim(),
      dosage: medicine.dosage.trim(),
      frequency: medicine.frequency.trim(),
      duration: medicine.duration.trim(),
      instructions: medicine.instructions.trim(),
    }));

    if (
      cleanMedicines.some(
        (medicine) =>
          !medicine.medicineName ||
          !medicine.dosage ||
          !medicine.frequency ||
          !medicine.duration
      )
    ) {
      setError("Please complete all required medicine details.");
      return;
    }

    const payload = {
      veterinarian: formData.veterinarian.trim(),
      prescriptionDate: formData.prescriptionDate,
      medicines: cleanMedicines,
      notes: formData.notes.trim(),
    };

    if (!payload.veterinarian) {
      setError("Please enter the veterinarian name.");
      return;
    }

    if (!editingId) {
      payload.owner = Number(selectedOwner.ownerId);
      payload.animal = Number(formData.animalId);
    }

    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/prescriptions/${editingId}`, payload);
      } else {
        await api.post("/prescriptions", payload);
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openViewDetails = (item) => {
    setSelectedPrescription(item);
    setShowDetails(true);
  };

  const openDeleteConfirmation = (item) => {
    setSelectedPrescription(item);
    setShowDeleteModal(true);
    setError("");
  };

  const handleDelete = async () => {
    if (!selectedPrescription?.prescriptionId) return;

    setError("");

    try {
      await api.delete(
        `/prescriptions/${selectedPrescription.prescriptionId}`
      );

      setShowDeleteModal(false);
      setSelectedPrescription(null);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const inputClass =
    "w-full min-w-0 cursor-text rounded-xl border border-[#DCE7DC] bg-white px-3.5 py-3 text-base text-[#244B35] outline-none transition-all duration-200 placeholder:text-gray-400 focus:border-[#3D8060] focus:ring-4 focus:ring-[#3D8060]/10";

  const labelClass =
    "mb-1.5 block text-sm font-semibold text-[#45634F]";

  const actionButtonClass =
    "flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#DCE8DC] bg-white text-[#315840] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#315840] hover:bg-[#EDF4EE] hover:shadow-sm";

  return (
    <div className="min-h-screen w-full min-w-0 space-y-6 bg-[#F3F6F1] p-0">

      {/* Page Heading */}
      <section className="relative overflow-hidden rounded-2xl border border-[#E0EAE0] bg-gradient-to-br from-white via-white to-[#EDF5EE] p-5 shadow-sm sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#DDEBDD]/50 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#3D8060]">
              Pharmacy Management
            </p>

            <h1 className="mt-1 text-[28px] font-bold text-[#173D2D]">
              Prescriptions
            </h1>

            <p className="mt-1.5 max-w-xl text-base leading-6 text-gray-500">
              Create and manage patient prescriptions and medicine instructions.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE9DC] bg-white/80 px-3 py-2 text-sm font-medium text-[#45634F]">
                <Pill size={15} />
                Prescription records
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE9DC] bg-white/80 px-3 py-2 text-sm font-medium text-[#45634F]">
                <Package size={15} />
                Medicine inventory
              </span>
            </div>
          </div>

          <div className="flex w-full shrink-0 gap-2 sm:w-auto">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#DCE7DC] bg-white px-4 py-3 text-sm font-semibold text-[#315840] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5F9F4] hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:flex-none"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#173D2D] hover:shadow-md sm:flex-none"
            >
              <Plus size={18} />
              New Prescription
            </button>
          </div>
        </div>
      </section>

      {/* Error Message */}
      {error && !showForm && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <Info size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Prescriptions",
            value: prescriptions.length,
            note: "All saved records",
            icon: Pill,
            iconBg: "bg-[#EAF2E9]",
            iconColor: "text-[#315840]",
          },
          {
            label: "This Month",
            value: currentMonthCount,
            note: "Current month records",
            icon: CalendarDays,
            iconBg: "bg-blue-50",
            iconColor: "text-blue-700",
          },
          {
            label: "Medicine Entries",
            value: totalMedicineItems,
            note: "Prescribed medicine items",
            icon: ClipboardList,
            iconBg: "bg-purple-50",
            iconColor: "text-purple-700",
          },
          {
            label: "Registered Patients",
            value: new Set(
              prescriptions.map((item) =>
                typeof item.animal === "object"
                  ? item.animal?._id
                  : item.animal
              )
            ).size,
            note: "Patients with prescriptions",
            icon: PawPrint,
            iconBg: "bg-amber-50",
            iconColor: "text-amber-700",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E2EAE1] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${stat.iconBg} ${stat.iconColor}`}>
                  <Icon size={21} />
                </div>

                <span className="text-xs font-medium text-gray-400">
                  Overview
                </span>
              </div>

              <h2 className="mt-4 text-3xl font-bold tabular-nums text-[#173D2D]">
                {stat.value}
              </h2>

              <p className="mt-1 text-base font-semibold text-[#315840]">
                {stat.label}
              </p>

              <p className="mt-1 text-sm text-gray-400">
                {stat.note}
              </p>
            </div>
          );
        })}
      </section>

      {/* Prescription Records */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-[#E2EAE1] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#EAF0E9] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#173D2D]">
              Prescription Records
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Search and manage saved patient prescriptions.
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 sm:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search patient, owner, medicine..."
                className="w-full cursor-text rounded-xl border border-[#DCE7DC] bg-[#F8FAF7] py-3 pl-10 pr-3 text-base outline-none transition-all duration-200 placeholder:text-gray-400 focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10"
              />
            </div>

            <select
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              className="cursor-pointer rounded-xl border border-[#DCE7DC] bg-white px-4 py-3 text-base text-[#45634F] outline-none transition-all duration-200 focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10"
            >
              <option value="All">All Dates</option>
              <option value="This Month">This Month</option>
            </select>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#F7F9F6]">
              <tr className="text-[13px] uppercase tracking-wider text-[#718174]">
                <th className="px-5 py-4 font-semibold">
                  Patient / Owner
                </th>
                <th className="px-5 py-4 font-semibold">
                  Medicines
                </th>
                <th className="px-5 py-4 font-semibold">
                  Veterinarian
                </th>
                <th className="px-5 py-4 font-semibold">
                  Prescription Date
                </th>
                <th className="px-5 py-4 font-semibold">
                  Items
                </th>
                <th className="px-5 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EDF1EC]">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <RefreshCw
                      size={24}
                      className="mx-auto animate-spin text-[#3D8060]"
                    />

                    <p className="mt-3 text-base font-medium text-gray-500">
                      Loading prescriptions...
                    </p>
                  </td>
                </tr>
              ) : (
                filteredPrescriptions.map((item) => (
                  <tr
                    key={item.prescriptionId}
                    className="transition-colors duration-200 hover:bg-[#FAFCFA]"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#DDEBDD] to-[#F0F6F0] text-[#315840]">
                          <PawPrint size={20} />
                        </div>

                        <div>
                          <p className="text-base font-semibold text-[#173D2D]">
                            {getAnimalName(item.animal)}
                          </p>

                          <p className="mt-1 text-sm text-gray-400">
                            {getOwnerName(item.owner)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="max-w-[230px]">
                        <p className="truncate text-base font-semibold text-[#315840]">
                          {item.medicines?.[0]?.medicineName || "-"}
                        </p>

                        {item.medicines?.length > 1 && (
                          <p className="mt-1 text-sm text-gray-400">
                            +{item.medicines.length - 1} more medicine(s)
                          </p>
                        )}

                        {item.medicines?.length === 1 && (
                          <p className="mt-1 text-sm text-gray-400">
                            {item.medicines[0].dosage}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-base text-gray-600">
                      <span className="inline-flex items-center gap-2">
                        <Stethoscope size={17} className="text-[#6D8B73]" />
                        {item.veterinarian || "-"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-base text-gray-600">
                        <CalendarDays size={17} className="text-gray-400" />
                        {formatDate(item.prescriptionDate)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="inline-flex items-center rounded-full bg-[#EDF4EE] px-3 py-2 text-sm font-semibold text-[#315840]">
                        {item.medicines?.length || 0}{" "}
                        {(item.medicines?.length || 0) === 1
                          ? "Item"
                          : "Items"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          title="View prescription"
                          onClick={() => openViewDetails(item)}
                          className={actionButtonClass}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          title="Edit prescription"
                          onClick={() => openEditForm(item)}
                          className={actionButtonClass}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title="Delete prescription"
                          onClick={() => openDeleteConfirmation(item)}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-red-100 bg-white text-red-500 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:bg-red-50 hover:shadow-sm"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {!loading && filteredPrescriptions.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-14 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF4EE] text-[#6D8B73]">
                      <FileText size={24} />
                    </div>

                    <p className="mt-3 text-base font-semibold text-[#315840]">
                      No prescriptions found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Add a prescription or try a different search.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#EAF0E9] px-4 py-3 sm:px-5">
          <p className="text-sm text-gray-400">
            Showing {filteredPrescriptions.length} of {prescriptions.length} prescriptions
          </p>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10271C]/55 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div className="my-auto max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/60 bg-white shadow-2xl">
            <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#E8EFE7] bg-gradient-to-r from-white to-[#F1F7F0] px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#3D8060]">
                  Pharmacy Management
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#173D2D]">
                  {editingId ? "Edit Prescription" : "New Prescription"}
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Add patient details and prescribed medicines.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="cursor-pointer rounded-xl p-2 text-gray-400 transition-all duration-200 hover:bg-white hover:text-gray-700 hover:shadow-sm"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <Info size={18} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              {/* Patient Information */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-[#244B35]">
                  <PawPrint size={19} />
                  Patient Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Patient / Animal
                    </label>

                    <select
                      required={!editingId}
                      disabled={Boolean(editingId)}
                      value={formData.animalId}
                      onChange={(event) =>
                        handleAnimalChange(event.target.value)
                      }
                      className={`${inputClass} cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-50`}
                    >
                      <option value="">
                        Select registered patient
                      </option>

                      {animals.map((animal) => (
                        <option
                          key={animal.animalId}
                          value={animal.animalId}
                        >
                          {animal.name || `Animal #${animal.animalId}`}{" "}
                          {animal.species ? `(${animal.species})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Pet Owner
                    </label>

                    <input
                      readOnly
                      value={
                        selectedOwner?.name ||
                        (editingId
                          ? getOwnerName(selectedPrescription?.owner)
                          : "")
                      }
                      placeholder="Automatically filled from patient"
                      className={`${inputClass} cursor-default bg-[#F7F9F6]`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Veterinarian
                    </label>

                    <input
                      required
                      value={formData.veterinarian}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          veterinarian: event.target.value,
                        }))
                      }
                      placeholder="Enter veterinarian name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Prescription Date
                    </label>

                    <input
                      required
                      type="date"
                      value={formData.prescriptionDate}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          prescriptionDate: event.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                {editingId && (
                  <p className="mt-2 text-sm text-gray-400">
                    Patient and owner are fixed for an existing prescription.
                  </p>
                )}
              </div>

              {/* Prescribed Medicines */}
              <div className="border-t border-[#EAF0E9] pt-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-base font-bold text-[#244B35]">
                    <Pill size={19} />
                    Prescribed Medicines
                  </h3>

                  <button
                    type="button"
                    onClick={addMedicineRow}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D7E5D7] bg-[#F4F8F3] px-3 py-2.5 text-sm font-semibold text-[#315840] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EAF2E9] hover:shadow-sm"
                  >
                    <PlusCircle size={17} />
                    Add Medicine
                  </button>
                </div>

                <datalist id="inventory-medicine-options">
                  {medicines.map((medicine) => (
                    <option
                      key={medicine.medicineId}
                      value={medicine.medicineName}
                    />
                  ))}
                </datalist>

                <div className="space-y-4">
                  {formData.medicines.map((medicine, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-[#DFE9DE] bg-[#FAFCF9] p-4"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <p className="text-sm font-bold uppercase tracking-wide text-[#45634F]">
                          Medicine {index + 1}
                        </p>

                        {formData.medicines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMedicineRow(index)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-semibold text-red-500 transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-50"
                          >
                            <MinusCircle size={17} />
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className={labelClass}>
                            Medicine Name
                          </label>

                          <input
                            required
                            list="inventory-medicine-options"
                            value={medicine.medicineName}
                            onChange={(event) =>
                              updateMedicineField(
                                index,
                                "medicineName",
                                event.target.value
                              )
                            }
                            placeholder="Select or type medicine name"
                            className={inputClass}
                          />

                          {medicines.length > 0 && (
                            <p className="mt-1 text-xs text-gray-400">
                              Suggestions are taken from your medicine inventory.
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelClass}>
                            Dosage
                          </label>

                          <input
                            required
                            value={medicine.dosage}
                            onChange={(event) =>
                              updateMedicineField(
                                index,
                                "dosage",
                                event.target.value
                              )
                            }
                            placeholder="e.g. 5 ml"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>
                            Frequency
                          </label>

                          <select
                            required
                            value={medicine.frequency}
                            onChange={(event) =>
                              updateMedicineField(
                                index,
                                "frequency",
                                event.target.value
                              )
                            }
                            className={`${inputClass} cursor-pointer`}
                          >
                            <option>Once daily</option>
                            <option>Twice daily</option>
                            <option>Three times daily</option>
                            <option>Four times daily</option>
                            <option>As directed by veterinarian</option>
                          </select>
                        </div>

                        <div>
                          <label className={labelClass}>
                            Duration
                          </label>

                          <input
                            required
                            value={medicine.duration}
                            onChange={(event) =>
                              updateMedicineField(
                                index,
                                "duration",
                                event.target.value
                              )
                            }
                            placeholder="e.g. 7 days"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>
                            Instructions
                          </label>

                          <input
                            value={medicine.instructions}
                            onChange={(event) =>
                              updateMedicineField(
                                index,
                                "instructions",
                                event.target.value
                              )
                            }
                            placeholder="e.g. Give after food"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Additional Notes */}
              <div className="border-t border-[#EAF0E9] pt-5">
                <label className={labelClass}>
                  Additional Notes
                </label>

                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(event) =>
                    setFormData((prev) => ({
                      ...prev,
                      notes: event.target.value,
                    }))
                  }
                  placeholder="Additional prescription notes..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* Form Actions */}
              <div className="flex flex-col-reverse gap-2 border-t border-[#EAF0E9] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="cursor-pointer rounded-xl border border-[#DCE7DC] px-5 py-3 text-sm font-semibold text-[#45634F] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F7F9F6] hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#244B35] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#173D2D] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  <Save size={17} />

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Save Prescription"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {showDetails && selectedPrescription && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10271C]/55 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowDetails(false);
            }
          }}
        >
          <div className="my-auto max-h-[92vh] w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#173D2D] to-[#32664A] px-5 py-5 text-white sm:px-6">
              <div className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9E0CC]">
                    Prescription Details
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    {getAnimalName(selectedPrescription.animal)}
                  </h2>

                  <p className="mt-1 text-sm text-white/70">
                    Prescription #{selectedPrescription.prescriptionId}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDetails(false)}
                  className="cursor-pointer rounded-xl p-2 text-white/80 transition-all duration-200 hover:bg-white/10 hover:text-white"
                >
                  <X size={21} />
                </button>
              </div>
            </div>

            <div className="max-h-[65vh] space-y-4 overflow-y-auto p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E7EEE6] p-4">
                  <p className="flex items-center gap-2 text-sm text-gray-400">
                    <UserRound size={16} />
                    Pet Owner
                  </p>

                  <p className="mt-2 text-base font-semibold text-[#244B35]">
                    {getOwnerName(selectedPrescription.owner)}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E7EEE6] p-4">
                  <p className="flex items-center gap-2 text-sm text-gray-400">
                    <Stethoscope size={16} />
                    Veterinarian
                  </p>

                  <p className="mt-2 text-base font-semibold text-[#244B35]">
                    {selectedPrescription.veterinarian || "-"}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E7EEE6] p-4 sm:col-span-2">
                  <p className="flex items-center gap-2 text-sm text-gray-400">
                    <CalendarDays size={16} />
                    Prescription Date
                  </p>

                  <p className="mt-2 text-base font-semibold text-[#244B35]">
                    {formatDate(selectedPrescription.prescriptionDate)}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-[#244B35]">
                  <Pill size={19} />
                  Medicines Prescribed
                </h3>

                <div className="space-y-3">
                  {(selectedPrescription.medicines || []).map(
                    (medicine, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-[#E1EAE0] bg-[#F8FAF7] p-4"
                      >
                        <div className="flex items-center gap-2">
                          <div className="rounded-lg bg-[#EAF2E9] p-2 text-[#315840]">
                            <Pill size={18} />
                          </div>

                          <p className="text-base font-bold text-[#244B35]">
                            {medicine.medicineName}
                          </p>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div>
                            <p className="text-sm text-gray-400">
                              Dosage
                            </p>

                            <p className="mt-1 text-base font-semibold text-gray-700">
                              {medicine.dosage}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-400">
                              Frequency
                            </p>

                            <p className="mt-1 text-base font-semibold text-gray-700">
                              {medicine.frequency}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-400">
                              Duration
                            </p>

                            <p className="mt-1 text-base font-semibold text-gray-700">
                              {medicine.duration}
                            </p>
                          </div>
                        </div>

                        {medicine.instructions && (
                          <div className="mt-3 border-t border-[#E5ECE4] pt-3">
                            <p className="text-sm text-gray-400">
                              Instructions
                            </p>

                            <p className="mt-1 text-base text-gray-600">
                              {medicine.instructions}
                            </p>
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>

              {selectedPrescription.notes && (
                <div className="rounded-xl border border-[#E7EEE6] p-4">
                  <p className="text-sm font-semibold uppercase tracking-wide text-gray-400">
                    Additional Notes
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-base leading-6 text-gray-600">
                    {selectedPrescription.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-[#EAF0E9] p-4 sm:px-6">
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="w-full cursor-pointer rounded-xl bg-[#244B35] px-5 py-3 text-base font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#173D2D] hover:shadow-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedPrescription && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#10271C]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle size={25} />
            </div>

            <h2 className="mt-4 text-center text-xl font-bold text-[#173D2D]">
              Delete Prescription?
            </h2>

            <p className="mt-2 text-center text-base leading-6 text-gray-500">
              Are you sure you want to delete prescription for{" "}
              <span className="font-semibold text-[#244B35]">
                {getAnimalName(selectedPrescription.animal)}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-50 hover:shadow-sm"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="flex-1 cursor-pointer rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-md"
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