
import { useEffect, useMemo, useState } from "react";
import {
  Stethoscope,
  Search,
  Plus,
  CalendarDays,
  ClipboardList,
  PawPrint,
  X,
  Eye,
  Pencil,
  Trash2,
  AlertTriangle,
  Save,
  RefreshCw,
  Thermometer,
  Weight,
  Clock3,
  CheckCircle2,
  Activity,
  FileText,
  ChevronRight,
  ShieldCheck,
  ArrowUpRight,
  UserRound,
  LoaderCircle,
} from "lucide-react";
import api from "../api/axios";

const emptyForm = {
  animal: "",
  owner: "",
  veterinarian: "",
  visitDate: new Date().toLocaleDateString("en-CA"),
  symptoms: "",
  diagnosis: "",
  treatment: "",
  temperature: "",
  weight: "",
  notes: "",
  followUpDate: "",
};

const inputClass =
  "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-700 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#3D8060] focus:ring-4 focus:ring-[#3D8060]/10";

const actionButton =
  "inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0";

const getDateInput = (date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function MedicalVisits() {
  const [visits, setVisits] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [owners, setOwners] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedVisit, setSelectedVisit] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    err.response?.data?.errors?.[0]?.message ||
    err.message ||
    "Something went wrong. Please try again.";

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [visitResponse, animalResponse, ownerResponse] =
        await Promise.all([
          api.get("/visits"),
          api.get("/animals"),
          api.get("/owners"),
        ]);

      setVisits(visitResponse.data?.data || []);
      setAnimals(animalResponse.data?.data || []);
      setOwners(ownerResponse.data?.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getAnimal = (animalId) =>
    animals.find(
      (animal) => Number(animal.animalId) === Number(animalId)
    );

  const getOwnerForAnimal = (animal) => {
    if (!animal) return null;

    if (animal.owner && typeof animal.owner === "object") {
      return animal.owner;
    }

    return owners.find(
      (owner) => String(owner._id) === String(animal.owner)
    );
  };

  const getVisitOwner = (visit) =>
    visit.owner?.name || "Unknown owner";

  const getVisitAnimal = (visit) =>
    visit.animal?.name || visit.animal?.species || "Unknown patient";

  const totalVisits = visits.length;

  const thisMonthVisits = visits.filter((visit) => {
    const date = new Date(visit.visitDate);
    const now = new Date();

    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  }).length;

  const upcomingFollowUps = visits.filter((visit) => {
    if (!visit.followUpDate) return false;

    const date = new Date(visit.followUpDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return date >= today;
  }).length;

  const filteredVisits = useMemo(() => {
    const term = search.trim().toLowerCase();

    return visits.filter((visit) =>
      [
        visit.visitId,
        visit.animal?.name,
        visit.animal?.species,
        visit.owner?.name,
        visit.veterinarian,
        visit.diagnosis,
        visit.symptoms,
        visit.treatment,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [visits, search]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      visitDate: new Date().toLocaleDateString("en-CA"),
    });
    setError("");
    setShowModal(true);
  };

  const openEditModal = (visit) => {
    setEditingId(visit.visitId);

    setFormData({
      animal: String(visit.animal?.animalId || ""),
      owner: String(visit.owner?.ownerId || ""),
      veterinarian: visit.veterinarian || "",
      visitDate: getDateInput(visit.visitDate),
      symptoms: visit.symptoms || "",
      diagnosis: visit.diagnosis || "",
      treatment: visit.treatment || "",
      temperature:
        visit.temperature && visit.temperature !== 0
          ? String(visit.temperature)
          : "",
      weight:
        visit.weight && visit.weight !== 0
          ? String(visit.weight)
          : "",
      notes: visit.notes || "",
      followUpDate: getDateInput(visit.followUpDate),
    });

    setError("");
    setShowModal(true);
  };

  const handleAnimalChange = (animalId) => {
    const animal = getAnimal(animalId);
    const owner = getOwnerForAnimal(animal);

    setFormData((prev) => ({
      ...prev,
      animal: animalId,
      owner: owner?.ownerId ? String(owner.ownerId) : "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!editingId && (!formData.animal || !formData.owner)) {
      setError("Please select a patient with a registered owner.");
      return;
    }

    const payload = {
      veterinarian: formData.veterinarian.trim(),
      visitDate: formData.visitDate,
      symptoms: formData.symptoms.trim(),
      diagnosis: formData.diagnosis.trim(),
      treatment: formData.treatment.trim(),
      temperature:
        formData.temperature === "" ? 0 : Number(formData.temperature),
      weight: formData.weight === "" ? 0 : Number(formData.weight),
      notes: formData.notes.trim(),
      followUpDate: formData.followUpDate || "",
    };

    if (!editingId) {
      payload.owner = Number(formData.owner);
      payload.animal = Number(formData.animal);
    }

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/visits/${editingId}`, payload);
      } else {
        await api.post("/visits", payload);
      }

      setShowModal(false);
      setEditingId(null);
      setFormData(emptyForm);
      setSuccess("");

      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openViewModal = async (visit) => {
    setError("");

    try {
      const response = await api.get(`/visits/${visit.visitId}`);
      setSelectedVisit(response.data.data);
      setShowDetails(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const openDeleteModal = (visit) => {
    setSelectedVisit(visit);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!selectedVisit) return;

    try {
      setSaving(true);
      setError("");

      await api.delete(`/visits/${selectedVisit.visitId}`);

      setVisits((prev) =>
        prev.filter(
          (visit) => visit.visitId !== selectedVisit.visitId
        )
      );

      setShowDeleteModal(false);
      setSelectedVisit(null);
      setSuccess("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
  };

  const statCards = [
    {
      label: "Total Visits",
      value: totalVisits,
      description: "All clinical records",
      icon: ClipboardList,
      iconBg: "bg-[#E7F1E9]",
      iconColor: "text-[#34724F]",
      accent: "from-[#EAF4EC] to-white",
    },
    {
      label: "This Month",
      value: thisMonthVisits,
      description: "Visits recorded this month",
      icon: CalendarDays,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      accent: "from-blue-50 to-white",
    },
    {
      label: "Follow-ups",
      value: upcomingFollowUps,
      description: "Upcoming follow-up visits",
      icon: Clock3,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      accent: "from-amber-50 to-white",
    },
  ];

  return (
    <div className="min-w-0 space-y-5 pb-8">

      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E3EDE4] bg-gradient-to-r from-white via-[#FAFCF9] to-[#EDF5EE] p-5 sm:p-6">
        <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-[#DCEBDD]/50 blur-3xl" />
        <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-[#C7DDCB]/30 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#4B8060]">
              <span>Clinic Management</span>
              <ChevronRight size={15} />
              <span className="text-[#173D2D]">Medical Visits</span>
            </div>

            <h1 className="text-[26px] font-bold tracking-tight text-[#173D2D] sm:text-[28px]">
              Medical Visits
            </h1>

            <p className="mt-2 max-w-lg text-base leading-6 text-gray-500">
              Manage patient consultations, clinical findings and treatment
              records from one place.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D9E9DC] bg-white/80 px-3.5 py-2 text-sm font-semibold text-[#34724F]">
                <ShieldCheck size={15} />
                Clinical Records
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/80 px-3.5 py-2 text-sm font-medium text-gray-500">
                <Stethoscope size={15} />
                {loading ? "Loading..." : `${totalVisits} registered visits`}
              </span>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 min-[480px]:flex-row sm:w-auto">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-base font-semibold text-gray-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BCD3C0] hover:bg-[#F7FAF7] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-5 py-3 text-base font-semibold text-white shadow-lg shadow-[#173D2D]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#24553D] hover:shadow-xl active:translate-y-0"
            >
              <Plus size={19} />
              New Medical Visit
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {error && !showModal && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-base text-red-700">
          <div className="flex items-start gap-2">
            <AlertTriangle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
          <button
            onClick={() => setError("")}
            className="cursor-pointer rounded-lg p-1 transition hover:bg-red-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-100 bg-green-50 p-4 text-base text-green-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={19} />
            <span>{success}</span>
          </div>
          <button
            onClick={() => setSuccess("")}
            className="cursor-pointer rounded-lg p-1 transition hover:bg-green-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 min-[500px]:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className={`group relative overflow-hidden rounded-2xl border border-gray-100 bg-gradient-to-br ${card.accent} p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
            >
              <div className="absolute -right-7 -top-7 h-24 w-24 rounded-full bg-white/60 transition duration-300 group-hover:scale-125" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500">
                    {card.label}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#173D2D]">
                    {loading ? "..." : card.value}
                  </h3>

                  <p className="mt-2 text-sm text-gray-400">
                    {card.description}
                  </p>
                </div>

                <div
                  className={`rounded-2xl p-3.5 ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon size={24} />
                </div>
              </div>

              <div className="relative mt-5 flex items-center justify-between border-t border-gray-200/70 pt-3">
                <span className="text-xs font-semibold text-gray-400">
                  Medical overview
                </span>
                <ArrowUpRight size={17} className="text-[#6A9A77]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Directory */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* Directory Header */}
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#EAF3EB] p-2.5 text-[#34724F]">
                  <Stethoscope size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#173D2D]">
                    Patient Visit Records
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Complete list of clinical consultation records
                  </p>
                </div>
              </div>
            </div>

            <div className="relative w-full xl:max-w-md">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search patient, owner or diagnosis..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={inputClass + " py-3.5 pl-11"}
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-gray-400 transition hover:bg-gray-100"
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-[#F7F9F6]">
              <tr className="text-[13px] font-bold uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">Patient Information</th>
                <th className="px-6 py-4">Pet Owner</th>
                <th className="px-6 py-4">Veterinarian</th>
                <th className="px-6 py-4">Visit Date</th>
                <th className="px-6 py-4">Diagnosis</th>
                <th className="px-6 py-4">Follow-up</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <LoaderCircle
                      className="mx-auto mb-3 animate-spin text-[#3D8060]"
                      size={32}
                    />
                    <p className="text-base font-semibold text-gray-600">
                      Loading medical visits...
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Fetching clinical records from database
                    </p>
                  </td>
                </tr>
              ) : (
                filteredVisits.map((visit) => (
                  <tr
                    key={visit.visitId}
                    className="group transition-colors duration-200 hover:bg-[#FAFCFA]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DDEBDD] to-[#F0F6F0] text-[#24553D] ring-1 ring-[#D8E7DA]">
                          <PawPrint size={21} />
                        </div>

                        <div>
                          <p className="text-base font-bold text-gray-800 transition group-hover:text-[#24553D]">
                            {getVisitAnimal(visit)}
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            Visit ID: #{visit.visitId}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="rounded-lg bg-gray-50 p-2 text-gray-400">
                          <UserRound size={16} />
                        </div>

                        <span className="text-base font-medium text-gray-600">
                          {getVisitOwner(visit)}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-base font-medium text-gray-600">
                        {visit.veterinarian || "Not provided"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2 text-base text-gray-600">
                        <CalendarDays size={16} className="text-gray-400" />
                        {formatDate(visit.visitDate)}
                      </div>
                    </td>

                    <td className="max-w-[190px] px-6 py-4">
                      <span className="block truncate text-base font-medium text-gray-600">
                        {visit.diagnosis || "Not recorded"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-lg px-3 py-2 text-sm font-bold ${
                          visit.followUpDate
                            ? "bg-[#EAF3EB] text-[#34724F]"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {formatDate(visit.followUpDate)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openViewModal(visit)}
                          title="View Details"
                          aria-label="View medical visit"
                          className={`${actionButton} border-blue-100 bg-white text-blue-600 hover:border-blue-200 hover:bg-blue-50`}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(visit)}
                          title="Edit Visit"
                          aria-label="Edit medical visit"
                          className={`${actionButton} border-[#DCEBDD] bg-white text-[#34724F] hover:border-[#BBD6C0] hover:bg-[#EAF3EB]`}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openDeleteModal(visit)}
                          title="Delete Visit"
                          aria-label="Delete medical visit"
                          className={`${actionButton} border-red-100 bg-white text-red-500 hover:border-red-200 hover:bg-red-50`}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {!loading && filteredVisits.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F3F7F3] text-[#8BAE91]">
                      <ClipboardList size={30} />
                    </div>

                    <p className="text-base font-bold text-gray-700">
                      No medical visits found
                    </p>

                    <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-gray-500">
                      Try another search or create a new medical visit.
                    </p>

                    {search && (
                      <button
                        onClick={() => setSearch("")}
                        className="mt-4 cursor-pointer text-sm font-bold text-[#34724F] transition hover:underline"
                      >
                        Clear search
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="flex flex-col gap-2 border-t border-gray-100 bg-[#FCFDFC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-bold text-gray-700">
              {filteredVisits.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-gray-700">
              {totalVisits}
            </span>{" "}
            medical visits
          </p>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10271C]/50 p-3 backdrop-blur-sm sm:p-4">
          <div className="my-auto flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/50 bg-white shadow-2xl">

            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 bg-gradient-to-r from-[#F5F9F5] to-white p-5 sm:p-6">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#4B8060]">
                  <Stethoscope size={16} />
                  Clinical Records
                </div>

                <h2 className="text-xl font-bold text-[#173D2D]">
                  {editingId ? "Edit Medical Visit" : "New Medical Visit"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter the patient's clinical consultation details.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-xl border border-gray-200 bg-white p-2.5 text-gray-400 transition-all duration-200 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mx-4 mt-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600 sm:mx-5">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="min-h-0 space-y-5 overflow-y-auto p-5 sm:p-6"
            >

              {/* Patient Information */}
              <div className="rounded-xl border border-[#E5EEE6] bg-[#FCFDFC] p-4 sm:p-5">
                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-[#244B35]">
                  <PawPrint size={19} />
                  Patient Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-600">
                      Patient / Animal *
                    </label>

                    <select
                      required
                      disabled={Boolean(editingId)}
                      value={formData.animal}
                      onChange={(e) => handleAnimalChange(e.target.value)}
                      className={`${inputClass} cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-100`}
                    >
                      <option value="">Select registered animal</option>

                      {animals.map((animal) => (
                        <option
                          key={animal.animalId}
                          value={animal.animalId}
                        >
                          {animal.name || animal.species} — #{animal.animalId}
                        </option>
                      ))}
                    </select>

                    {editingId && (
                      <p className="mt-2 text-xs text-gray-400">
                        Patient cannot be changed while editing.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-600">
                      Pet Owner *
                    </label>

                    <input
                      required
                      readOnly
                      value={
                        owners.find(
                          (owner) =>
                            Number(owner.ownerId) === Number(formData.owner)
                        )?.name || ""
                      }
                      placeholder="Automatically selected"
                      className={`${inputClass} cursor-not-allowed bg-[#F7F9F7]`}
                    />
                  </div>
                </div>
              </div>

              {/* Consultation Details */}
              <div className="rounded-xl border border-[#E5EEE6] bg-white p-4 sm:p-5">
                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-[#244B35]">
                  <Stethoscope size={19} />
                  Consultation Details
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-600">
                      Veterinarian *
                    </label>

                    <input
                      required
                      minLength={2}
                      value={formData.veterinarian}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          veterinarian: e.target.value,
                        })
                      }
                      placeholder="e.g. Dr. Ali"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-gray-600">
                      Visit Date *
                    </label>

                    <input
                      required
                      type="date"
                      value={formData.visitDate}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          visitDate: e.target.value,
                        })
                      }
                      className={`${inputClass} cursor-pointer`}
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-2 block text-sm font-bold text-gray-600">
                    Symptoms *
                  </label>

                  <textarea
                    required
                    minLength={2}
                    rows={3}
                    value={formData.symptoms}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        symptoms: e.target.value,
                      })
                    }
                    placeholder="Describe symptoms observed in the patient..."
                    className={`${inputClass} resize-y`}
                  />
                </div>

                <div className="mt-4">
                  <label className="mb-2 block text-sm font-bold text-gray-600">
                    Diagnosis *
                  </label>

                  <textarea
                    required
                    rows={3}
                    value={formData.diagnosis}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        diagnosis: e.target.value,
                      })
                    }
                    placeholder="Enter clinical diagnosis..."
                    className={`${inputClass} resize-y`}
                  />
                </div>

                <div className="mt-4">
                  <label className="mb-2 block text-sm font-bold text-gray-600">
                    Treatment *
                  </label>

                  <textarea
                    required
                    rows={3}
                    value={formData.treatment}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        treatment: e.target.value,
                      })
                    }
                    placeholder="Enter prescribed treatment and procedure details..."
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </div>

              {/* Clinical Measurements */}
              <div className="rounded-xl border border-[#E5EEE6] bg-[#FCFDFC] p-4 sm:p-5">
                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-[#244B35]">
                  <Activity size={19} />
                  Clinical Measurements
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-600">
                      <Thermometer size={16} />
                      Temperature (°C)
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={formData.temperature}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          temperature: e.target.value,
                        })
                      }
                      placeholder="e.g. 38.5"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-600">
                      <Weight size={16} />
                      Weight (kg)
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={formData.weight}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          weight: e.target.value,
                        })
                      }
                      placeholder="e.g. 12.5"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Follow-up and Notes */}
              <div className="rounded-xl border border-[#E5EEE6] bg-white p-4 sm:p-5">
                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-[#244B35]">
                  <CalendarDays size={19} />
                  Follow-up & Notes
                </h3>

                <div>
                  <label className="mb-2 block text-sm font-bold text-gray-600">
                    Follow-up Date
                  </label>

                  <input
                    type="date"
                    value={formData.followUpDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        followUpDate: e.target.value,
                      })
                    }
                    className={`${inputClass} cursor-pointer`}
                  />
                </div>

                <div className="mt-4">
                  <label className="mb-2 flex items-center gap-2 text-sm font-bold text-gray-600">
                    <FileText size={16} />
                    Additional Notes
                  </label>

                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        notes: e.target.value,
                      })
                    }
                    placeholder="Additional observations or instructions..."
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="cursor-pointer rounded-xl border border-gray-200 px-6 py-3 text-base font-semibold text-gray-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-6 py-3 text-base font-bold text-white shadow-md shadow-[#173D2D]/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#24553D] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {saving ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    <Save size={19} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Visit"
                      : "Save Medical Visit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {showDetails && selectedVisit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10271C]/50 p-3 backdrop-blur-sm sm:p-4">
          <div className="my-auto max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/50 bg-white shadow-2xl">

            <div className="relative overflow-hidden bg-gradient-to-br from-[#173D2D] to-[#32664A] px-6 pb-6 pt-5 text-white">
              <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[20px] border-white/5" />

              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white/60">
                    CLINICAL RECORD
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    Medical Visit Details
                  </h2>

                  <p className="mt-1 text-sm text-white/60">
                    Visit ID: #{selectedVisit.visitId}
                  </p>
                </div>

                <button
                  onClick={() => setShowDetails(false)}
                  className="cursor-pointer rounded-xl bg-white/10 p-2.5 text-white transition hover:bg-white/20"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="relative mt-5 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                  <PawPrint size={27} />
                </div>

                <div>
                  <h3 className="text-xl font-bold">
                    {getVisitAnimal(selectedVisit)}
                  </h3>

                  <p className="mt-1 text-sm text-white/65">
                    {getVisitOwner(selectedVisit)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  ["Veterinarian", selectedVisit.veterinarian || "Not provided"],
                  ["Visit Date", formatDate(selectedVisit.visitDate)],
                  [
                    "Temperature",
                    selectedVisit.temperature
                      ? `${selectedVisit.temperature} °C`
                      : "Not recorded",
                  ],
                  [
                    "Weight",
                    selectedVisit.weight
                      ? `${selectedVisit.weight} kg`
                      : "Not recorded",
                  ],
                  ["Follow-up", formatDate(selectedVisit.followUpDate)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-gray-100 bg-[#FCFDFC] p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                      {label}
                    </p>

                    <p className="mt-2 break-words text-base font-semibold text-gray-700">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {[
                ["Symptoms", selectedVisit.symptoms],
                ["Diagnosis", selectedVisit.diagnosis],
                ["Treatment", selectedVisit.treatment],
                ["Additional Notes", selectedVisit.notes],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-gray-100 bg-[#FCFDFC] p-4"
                >
                  <p className="text-sm font-semibold uppercase tracking-wide text-[#64806A]">
                    {label}
                  </p>

                  <p className="mt-2 whitespace-pre-wrap break-words text-base leading-7 text-gray-700">
                    {value || "No information recorded."}
                  </p>
                </div>
              ))}

              <button
                onClick={() => setShowDetails(false)}
                className="w-full cursor-pointer rounded-xl bg-[#173D2D] py-3.5 text-base font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#24553D] hover:shadow-md"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteModal && selectedVisit && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#10271C]/50 p-3 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/50 bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={27} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-800">
              Delete Medical Visit?
            </h2>

            <p className="mt-2 text-base leading-7 text-gray-500">
              Are you sure you want to delete the medical visit for{" "}
              <strong className="text-gray-700">
                {getVisitAnimal(selectedVisit)}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  if (saving) return;
                  setShowDeleteModal(false);
                  setSelectedVisit(null);
                }}
                disabled={saving}
                className="flex-1 cursor-pointer rounded-xl border border-gray-200 py-3 text-base font-semibold text-gray-600 transition-all duration-200 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={saving}
                className="flex-1 cursor-pointer rounded-xl bg-red-600 py-3 text-base font-bold text-white transition-all duration-200 hover:bg-red-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Deleting..." : "Delete Visit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MedicalVisits;
