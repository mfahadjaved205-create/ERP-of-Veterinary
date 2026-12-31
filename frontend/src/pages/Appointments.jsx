import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Eye,
  CalendarDays,
  Clock3,
  CheckCircle2,
  Search,
  Plus,
  PawPrint,
  UserRound,
  Stethoscope,
  X,
  Pencil,
  Trash2,
  RefreshCw,
  AlertCircle,
  ClipboardList,
  Filter,
  Phone,
  MapPin,
  ChevronDown,
  Save,
  Ban,
  Check,
  FileText,
} from "lucide-react";
import api from "../api/axios";

const emptyForm = {
  ownerMode: "new",
  animalMode: "new",
  ownerId: "",
  animalId: "",
  ownerName: "",
  phone: "",
  alternatePhone: "",
  address: "",
  city: "",
  animalName: "",
  species: "Dog",
  breed: "",
  gender: "Male",
  dateOfBirth: "",
  color: "",
  weight: "",
  veterinarian: "",
  date: "",
  time: "",
  reason: "General Checkup",
  notes: "",
};

const statusOptions = ["Scheduled", "Completed", "Cancelled"];

const statusStyle = {
  Scheduled: "border-amber-200 bg-amber-50 text-amber-700",
  Completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Cancelled: "border-red-200 bg-red-50 text-red-700",
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

const getOwnerId = (owner) =>
  owner?.ownerId ?? owner?._id ?? owner?.id ?? "";

const getAnimalId = (animal) =>
  animal?.animalId ?? animal?._id ?? animal?.id ?? "";

const getOwner = (appointment) =>
  appointment?.owner && typeof appointment.owner === "object"
    ? appointment.owner
    : null;

const getAnimal = (appointment) =>
  appointment?.animal && typeof appointment.animal === "object"
    ? appointment.animal
    : null;

const getOwnerName = (appointment) =>
  getOwner(appointment)?.name ||
  appointment?.ownerName ||
  appointment?.owner?.name ||
  "Unknown Owner";

const getAnimalName = (appointment) =>
  getAnimal(appointment)?.name ||
  appointment?.animalName ||
  appointment?.animal?.species ||
  "Unknown Animal";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getInputDate = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getInputTime = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
};

const getInitials = (value) => {
  if (!value) return "A";

  return value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
};

const inputClass =
  "w-full cursor-text rounded-xl border border-[#DFE8DF] bg-white px-4 py-3 text-base text-[#24392B] outline-none transition placeholder:text-gray-400 focus:border-[#3D8060] focus:ring-4 focus:ring-[#3D8060]/10";

const labelClass =
  "mb-2 block text-base font-semibold text-[#344B3A]";

const actionButtonClass =
  "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer";

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF3EB] text-[#326548]">
        <Icon size={19} />
      </div>

      <div>
        <h3 className="text-base font-bold text-[#173D2D]">
          {title}
        </h3>
        <p className="mt-0.5 text-sm text-gray-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function StatCard({ title, value, description, icon: Icon, tone }) {
  const tones = {
    green: "bg-[#EAF3EB] text-[#326548]",
    amber: "bg-[#FFF5E5] text-[#B7791F]",
    blue: "bg-[#EAF1FA] text-[#4772A5]",
    red: "bg-[#FDECEC] text-[#C45B5B]",
  };

  return (
    <div className="group rounded-2xl border border-[#E3EDE4] bg-gradient-to-br from-white to-[#F7FAF6] p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-base font-medium text-gray-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-[#173D2D]">
            {value}
          </p>

          <p className="mt-1 text-sm text-gray-400">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [owners, setOwners] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [deletingAppointment, setDeletingAppointment] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const loadData = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError("");

    try {
      const [appointmentResponse, animalResponse, ownerResponse] =
        await Promise.all([
          api.get("/appointments"),
          api.get("/animals"),
          api.get("/owners"),
        ]);

      const appointmentData =
        appointmentResponse.data?.appointments ??
        appointmentResponse.data?.data ??
        appointmentResponse.data ??
        [];

      const animalData =
        animalResponse.data?.animals ??
        animalResponse.data?.data ??
        animalResponse.data ??
        [];

      const ownerData =
        ownerResponse.data?.owners ??
        ownerResponse.data?.data ??
        ownerResponse.data ??
        [];

      setAppointments(
        Array.isArray(appointmentData) ? appointmentData : []
      );

      setAnimals(Array.isArray(animalData) ? animalData : []);
      setOwners(Array.isArray(ownerData) ? ownerData : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = useMemo(
    () => ({
      total: appointments.length,
      scheduled: appointments.filter(
        (item) => item.status === "Scheduled"
      ).length,
      completed: appointments.filter(
        (item) => item.status === "Completed"
      ).length,
      cancelled: appointments.filter(
        (item) => item.status === "Cancelled"
      ).length,
    }),
    [appointments]
  );

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return appointments.filter((appointment) => {
      const matchesStatus =
        activeFilter === "All" ||
        appointment.status === activeFilter;

      const searchableText = [
        getAnimalName(appointment),
        getOwnerName(appointment),
        appointment.veterinarian,
        appointment.reason,
        appointment.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && (!query || searchableText.includes(query));
    });
  }, [appointments, activeFilter, search]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => {
      const next = { ...previous, [name]: value };

      if (name === "ownerMode" && value === "new") {
        next.ownerId = "";
        next.animalMode = "new";
        next.animalId = "";
      }

      if (name === "animalMode") {
        next.animalId = "";
      }

      if (name === "animalId") {
        const animal = animals.find(
          (item) => String(getAnimalId(item)) === String(value)
        );

        if (animal) {
          const animalOwner =
            animal.owner && typeof animal.owner === "object"
              ? animal.owner
              : null;

          next.ownerId = animalOwner
            ? getOwnerId(animalOwner)
            : animal.owner || "";

          if (animalOwner) {
            next.ownerMode = "existing";
            next.animalMode = "existing";
          }
        }
      }

      return next;
    });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const openAddForm = () => {
    setError("");
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (appointment) => {
    const animal = getAnimal(appointment);
    const owner = getOwner(appointment);

    const appointmentDate = appointment.appointmentDate
      ? new Date(appointment.appointmentDate)
      : null;

    setError("");
    setEditingId(appointment.appointmentId ?? appointment._id);

    setForm({
      ...emptyForm,
      ownerMode: "existing",
      animalMode: "existing",
      ownerId: owner ? getOwnerId(owner) : appointment.owner || "",
      animalId: animal ? getAnimalId(animal) : appointment.animal || "",
      ownerName: owner?.name || "",
      phone: owner?.phone || "",
      alternatePhone: owner?.alternatePhone || "",
      address: owner?.address || "",
      city: owner?.city || "",
      animalName: animal?.name || "",
      species: animal?.species || "Dog",
      breed: animal?.breed || "",
      gender: animal?.gender || "Male",
      dateOfBirth: getInputDate(animal?.dateOfBirth),
      color: animal?.color || "",
      weight: animal?.weight || "",
      veterinarian: appointment.veterinarian || "",
      date: appointmentDate ? getInputDate(appointmentDate) : "",
      time: appointmentDate ? getInputTime(appointmentDate) : "",
      reason: appointment.reason || "General Checkup",
      notes: appointment.notes || "",
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.veterinarian.trim()) {
      setError("Please enter the veterinarian name.");
      return;
    }

    if (!form.date || !form.time) {
      setError("Please select appointment date and time.");
      return;
    }

    const appointmentDate = new Date(`${form.date}T${form.time}`);

    if (Number.isNaN(appointmentDate.getTime())) {
      setError("Please enter a valid appointment date and time.");
      return;
    }

    if (!editingId && form.ownerMode === "new") {
      if (!form.ownerName.trim() || !form.phone.trim()) {
        setError("Please enter the owner's name and phone number.");
        return;
      }
    }

    if (
      !editingId &&
      form.animalMode === "new" &&
      !form.animalName.trim()
    ) {
      setError("Please enter the animal's name.");
      return;
    }

    if (
      !editingId &&
      form.animalMode === "existing" &&
      !form.animalId
    ) {
      setError("Please select an animal.");
      return;
    }

    const appointmentPayload = {
      veterinarian: form.veterinarian.trim(),
      appointmentDate: appointmentDate.toISOString(),
      reason: form.reason,
      notes: form.notes,
    };

    setSaving(true);

    try {
      if (editingId) {
        await api.put(
          `/appointments/${editingId}`,
          appointmentPayload
        );
      } else {
        const payload = {
          ...appointmentPayload,
          ownerMode: form.ownerMode,
          animalMode: form.animalMode,
          ownerId:
            form.ownerMode === "existing"
              ? form.ownerId
              : undefined,
          animalId:
            form.animalMode === "existing"
              ? form.animalId
              : undefined,
          owner:
            form.ownerMode === "new"
              ? {
                  name: form.ownerName.trim(),
                  phone: form.phone.trim(),
                  alternatePhone: form.alternatePhone.trim(),
                  address: form.address.trim(),
                  city: form.city.trim(),
                }
              : undefined,
          animal:
            form.animalMode === "new"
              ? {
                  name: form.animalName.trim(),
                  species: form.species,
                  breed: form.breed.trim() || "Unknown",
                  gender: form.gender,
                  dateOfBirth: form.dateOfBirth || undefined,
                  color: form.color.trim(),
                  weight: form.weight
                    ? Number(form.weight)
                    : undefined,
                }
              : undefined,
        };

        await api.post("/appointments/smart", payload);
      }

      closeForm();
      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openView = (appointment) => {
    setSelectedAppointment(appointment);
    setShowView(true);
  };

  const updateStatus = async (appointmentId, status) => {
    if (!appointmentId || !status) return;

    try {
      setError("");

      await api.put(`/appointments/${appointmentId}`, { status });

      setAppointments((previous) =>
        previous.map((item) =>
          String(item.appointmentId ?? item._id) ===
          String(appointmentId)
            ? { ...item, status }
            : item
        )
      );

      setSelectedAppointment((previous) =>
        previous &&
        String(previous.appointmentId ?? previous._id) ===
          String(appointmentId)
          ? { ...previous, status }
          : previous
      );

      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const askDelete = (appointment) => {
    setDeletingAppointment(appointment);
    setShowDelete(true);
  };

  const deleteAppointment = async () => {
    if (!deletingAppointment) return;

    const id =
      deletingAppointment.appointmentId ?? deletingAppointment._id;

    try {
      setSaving(true);

      await api.delete(`/appointments/${id}`);

      setAppointments((previous) =>
        previous.filter(
          (item) =>
            String(item.appointmentId ?? item._id) !== String(id)
        )
      );

      setShowDelete(false);
      setDeletingAppointment(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const refreshData = () => {
    setRefreshing(true);
    loadData(false);
  };

  const filterOptions = [
    { label: "All", count: stats.total },
    { label: "Scheduled", count: stats.scheduled },
    { label: "Completed", count: stats.completed },
    { label: "Cancelled", count: stats.cancelled },
  ];

  return (
    <div className="min-h-screen w-full min-w-0 space-y-6 bg-[#F3F6F1] p-0">

      {/* Page Header */}
      <section className="relative overflow-hidden rounded-2xl border border-[#E1EAE0] bg-gradient-to-br from-white via-[#F7FAF6] to-[#EAF3EA] p-6 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[#C9DEC9]/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-52 w-52 rounded-full bg-[#DCEBDD]/70 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-[#64806A]">
              <span>Clinic Management</span>
              <span className="text-[#A8B8A8]">/</span>
              <span className="text-[#326548]">Appointments</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E0EEE1] text-[#28583B] shadow-sm">
                <CalendarDays size={24} />
              </div>

              <div>
                <h1 className="text-[28px] font-bold tracking-tight text-[#173D2D]">
                  Appointment Schedule
                </h1>

                <p className="mt-1 text-base leading-6 text-gray-500">
                  Organize patient visits and manage your clinic schedule.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8E7D9] bg-white/80 px-3 py-2 text-sm font-semibold text-[#326548]">
                <ClipboardList size={15} />
                Appointment Management
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8E7D9] bg-white/80 px-3 py-2 text-sm font-semibold text-[#326548]">
                <PawPrint size={15} />
                {stats.total} Registered Appointments
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={refreshData}
              disabled={refreshing}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D9E5D9] bg-white px-4 py-3 text-base font-semibold text-[#345B40] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5F9F4] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${actionButtonClass}`}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openAddForm}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-base font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#173D2D] hover:shadow-md ${actionButtonClass}`}
            >
              <Plus size={18} />
              New Appointment
            </button>
          </div>
        </div>
      </section>

      {/* Error Message */}
      {error && !showForm && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            className="cursor-pointer rounded-lg p-1 transition hover:bg-red-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Appointments"
          value={stats.total}
          description="All recorded appointments"
          icon={CalendarDays}
          tone="green"
        />

        <StatCard
          title="Scheduled"
          value={stats.scheduled}
          description="Upcoming and pending visits"
          icon={Clock3}
          tone="amber"
        />

        <StatCard
          title="Completed"
          value={stats.completed}
          description="Successfully completed visits"
          icon={CheckCircle2}
          tone="blue"
        />

        <StatCard
          title="Cancelled"
          value={stats.cancelled}
          description="Cancelled appointments"
          icon={Ban}
          tone="red"
        />
      </section>

      {/* Appointment Directory */}
      <section className="overflow-hidden rounded-2xl border border-[#E3EAE2] bg-white shadow-sm">
        <div className="border-b border-[#EDF1EC] px-5 py-5 sm:px-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF3EB] text-[#326548]">
                <ClipboardList size={21} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#173D2D]">
                  Appointment Directory
                </h2>

                <p className="mt-0.5 text-base text-gray-500">
                  Search, review and manage scheduled patient visits.
                </p>
              </div>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search patient, owner, doctor..."
                className="w-full cursor-text rounded-xl border border-[#E1E9E0] bg-[#FBFCFA] py-3 pl-11 pr-4 text-base outline-none transition placeholder:text-gray-400 focus:border-[#3D8060] focus:ring-4 focus:ring-[#3D8060]/10"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500">
              <Filter size={15} />
              Filter:
            </span>

            {filterOptions.map((filter) => (
              <button
                key={filter.label}
                type="button"
                onClick={() => setActiveFilter(filter.label)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                  activeFilter === filter.label
                    ? "border-[#CFE0D0] bg-[#EAF3EB] text-[#24553D]"
                    : "border-[#E8EDE7] bg-white text-gray-500 hover:border-[#CFE0D0] hover:bg-[#F7FAF6] hover:text-[#326548]"
                }`}
              >
                {filter.label}

                <span
                  className={`rounded-md px-1.5 py-0.5 text-xs ${
                    activeFilter === filter.label
                      ? "bg-white text-[#326548]"
                      : "bg-[#F1F4F0] text-gray-500"
                  }`}
                >
                  {filter.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#DCE9DC] border-t-[#326548]" />

            <p className="text-base text-gray-500">
              Loading appointments...
            </p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF5EE] text-[#477354]">
              <CalendarDays size={29} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-[#173D2D]">
              {search || activeFilter !== "All"
                ? "No matching appointments"
                : "No appointments yet"}
            </h3>

            <p className="mt-1 max-w-sm text-base text-gray-500">
              {search || activeFilter !== "All"
                ? "Try changing your search or selected status filter."
                : "Create your first appointment to start managing your clinic schedule."}
            </p>

            {!search && activeFilter === "All" && (
              <button
                type="button"
                onClick={openAddForm}
                className={`mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#244B35] px-4 py-2.5 text-base font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#173D2D] hover:shadow-md ${actionButtonClass}`}
              >
                <Plus size={17} />
                Add Appointment
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-[#F7F9F6]">
                  <tr className="text-[13px] font-bold uppercase tracking-wider text-[#718174]">
                    <th className="px-5 py-4">Patient</th>
                    <th className="px-5 py-4">Owner</th>
                    <th className="px-5 py-4">Veterinarian</th>
                    <th className="px-5 py-4">Date & Time</th>
                    <th className="px-5 py-4">Reason</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#EDF1EC]">
                  {filteredAppointments.map((appointment) => {
                    const animal = getAnimal(appointment);
                    const animalName = getAnimalName(appointment);
                    const ownerName = getOwnerName(appointment);

                    const appointmentId =
                      appointment.appointmentId ?? appointment._id;

                    return (
                      <tr
                        key={appointmentId}
                        className="transition-colors duration-200 hover:bg-[#FAFCFA]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#DDEBDD] to-[#F0F6F0] text-sm font-bold text-[#326548]">
                              {getInitials(animalName)}
                            </div>

                            <div>
                              <p className="text-base font-semibold text-[#24392B]">
                                {animalName}
                              </p>

                              <p className="mt-0.5 text-sm text-gray-400">
                                {animal?.species || "Animal"}
                                {animal?.breed ? ` · ${animal.breed}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F4EF] text-[#66806A]">
                              <UserRound size={16} />
                            </div>

                            <div>
                              <p className="text-base font-medium text-[#344B3A]">
                                {ownerName}
                              </p>

                              <p className="mt-0.5 text-sm text-gray-400">
                                {getOwner(appointment)?.phone || "Pet owner"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-base text-[#344B3A]">
                            <Stethoscope
                              size={17}
                              className="shrink-0 text-[#719078]"
                            />
                            {appointment.veterinarian || "—"}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-base font-semibold text-[#344B3A]">
                            {formatDate(appointment.appointmentDate)}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-sm text-gray-400">
                            <Clock3 size={13} />

                            {formatTime(appointment.appointmentDate) ||
                              "Time not set"}
                          </p>
                        </td>

                        <td className="max-w-[170px] px-5 py-4">
                          <p className="truncate text-base text-[#526456]">
                            {appointment.reason || "General Checkup"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold ${
                              statusStyle[appointment.status] ||
                              "border-gray-200 bg-gray-50 text-gray-600"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {appointment.status || "Scheduled"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              title="View appointment"
                              onClick={() => openView(appointment)}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#DCE8DC] bg-white text-[#477354] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B9D3BC] hover:bg-[#EDF5ED] hover:shadow-md"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              type="button"
                              title="Edit appointment"
                              onClick={() => openEditForm(appointment)}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#DCE8DC] bg-white text-[#4772A5] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50 hover:shadow-md"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              title="Delete appointment"
                              onClick={() => askDelete(appointment)}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#F0DEDE] bg-white text-[#C45B5B] transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:bg-red-50 hover:shadow-md"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col justify-between gap-2 border-t border-[#EDF1EC] bg-[#FCFDFC] px-5 py-4 text-sm text-gray-500 sm:flex-row sm:items-center">
              <p>
                Showing{" "}
                <span className="font-semibold text-[#345B40]">
                  {filteredAppointments.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#345B40]">
                  {appointments.length}
                </span>{" "}
                appointments
              </p>

              <p className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#5E956B]" />
                Appointment records
              </p>
            </div>
          </>
        )}
      </section>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#10271C]/55 px-3 py-5 backdrop-blur-sm sm:items-center sm:p-5">
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="relative overflow-hidden bg-gradient-to-r from-[#173D2D] to-[#32664A] px-6 py-5 text-white">
              <div className="pointer-events-none absolute -right-8 -top-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

              <div className="relative flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    {editingId ? (
                      <Pencil size={21} />
                    ) : (
                      <CalendarDays size={22} />
                    )}
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">
                      {editingId
                        ? "Edit Appointment"
                        : "Create New Appointment"}
                    </h2>

                    <p className="mt-1 text-sm text-white/70">
                      {editingId
                        ? "Update appointment details."
                        : "Register a patient and schedule a clinic visit."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeForm}
                  className="cursor-pointer rounded-xl p-2 text-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/15 hover:text-white"
                >
                  <X size={21} />
                </button>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="max-h-[calc(100vh-150px)] space-y-6 overflow-y-auto p-5 sm:p-6"
            >
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              {!editingId && (
                <>
                  {/* Owner Section */}
                  <section className="rounded-2xl border border-[#E6EDE5] bg-[#FCFDFC] p-4 sm:p-5">
                    <SectionHeading
                      icon={UserRound}
                      title="Pet Owner Information"
                      description="Select an existing owner or register a new one."
                    />

                    <div className="mb-5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setForm((previous) => ({
                            ...previous,
                            ownerMode: "existing",
                            animalMode: "existing",
                            ownerId: "",
                            animalId: "",
                          }))
                        }
                        className={`cursor-pointer rounded-xl border px-3 py-3 text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                          form.ownerMode === "existing"
                            ? "border-[#BBD4BE] bg-[#EAF3EB] text-[#24553D]"
                            : "border-[#E3E9E2] bg-white text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        Existing Owner
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setForm((previous) => ({
                            ...previous,
                            ownerMode: "new",
                            animalMode: "new",
                            ownerId: "",
                            animalId: "",
                          }))
                        }
                        className={`cursor-pointer rounded-xl border px-3 py-3 text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                          form.ownerMode === "new"
                            ? "border-[#BBD4BE] bg-[#EAF3EB] text-[#24553D]"
                            : "border-[#E3E9E2] bg-white text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        + New Owner
                      </button>
                    </div>

                    {form.ownerMode === "existing" ? (
                      <div>
                        <label className={labelClass}>
                          Select Pet Owner *
                        </label>

                        <select
                          name="ownerId"
                          value={form.ownerId}
                          onChange={handleChange}
                          required
                          className={`${inputClass} cursor-pointer`}
                        >
                          <option value="">Choose an owner</option>

                          {owners.map((owner) => (
                            <option
                              key={getOwnerId(owner)}
                              value={getOwnerId(owner)}
                            >
                              {owner.name} — {owner.phone}
                            </option>
                          ))}
                        </select>

                        {owners.length === 0 && (
                          <p className="mt-2 text-sm text-amber-600">
                            No registered owners found. Please add a new owner.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>
                            Owner Name *
                          </label>

                          <input
                            name="ownerName"
                            value={form.ownerName}
                            onChange={handleChange}
                            required
                            placeholder="Enter owner full name"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>
                            Phone Number *
                          </label>

                          <input
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            required
                            placeholder="03XX XXXXXXX"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>
                            Alternate Phone
                          </label>

                          <input
                            name="alternatePhone"
                            value={form.alternatePhone}
                            onChange={handleChange}
                            placeholder="Optional phone number"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>City</label>

                          <input
                            name="city"
                            value={form.city}
                            onChange={handleChange}
                            placeholder="Enter city"
                            className={inputClass}
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className={labelClass}>Address</label>

                          <input
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            placeholder="Enter owner address"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Animal Section */}
                  <section className="rounded-2xl border border-[#E6EDE5] bg-[#FCFDFC] p-4 sm:p-5">
                    <SectionHeading
                      icon={PawPrint}
                      title="Animal Information"
                      description="Choose a registered animal or add a new patient."
                    />

                    <div className="mb-5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={form.ownerMode === "new"}
                        onClick={() =>
                          setForm((previous) => ({
                            ...previous,
                            animalMode: "existing",
                            animalId: "",
                          }))
                        }
                        className={`cursor-pointer rounded-xl border px-3 py-3 text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 ${
                          form.animalMode === "existing"
                            ? "border-[#BBD4BE] bg-[#EAF3EB] text-[#24553D]"
                            : "border-[#E3E9E2] bg-white text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        Existing Animal
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setForm((previous) => ({
                            ...previous,
                            animalMode: "new",
                            animalId: "",
                          }))
                        }
                        className={`cursor-pointer rounded-xl border px-3 py-3 text-base font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                          form.animalMode === "new"
                            ? "border-[#BBD4BE] bg-[#EAF3EB] text-[#24553D]"
                            : "border-[#E3E9E2] bg-white text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        + New Animal
                      </button>
                    </div>

                    {form.animalMode === "existing" ? (
                      <div>
                        <label className={labelClass}>
                          Select Animal *
                        </label>

                        <select
                          name="animalId"
                          value={form.animalId}
                          onChange={handleChange}
                          required
                          className={`${inputClass} cursor-pointer`}
                        >
                          <option value="">Choose an animal</option>

                          {animals
                            .filter((animal) => {
                              if (
                                form.ownerMode !== "existing" ||
                                !form.ownerId
                              ) {
                                return true;
                              }

                              const animalOwnerId =
                                animal.owner &&
                                typeof animal.owner === "object"
                                  ? getOwnerId(animal.owner)
                                  : animal.owner;

                              return (
                                String(animalOwnerId) ===
                                String(form.ownerId)
                              );
                            })
                            .map((animal) => (
                              <option
                                key={getAnimalId(animal)}
                                value={getAnimalId(animal)}
                              >
                                {animal.name || animal.species} —{" "}
                                {animal.species}
                                {animal.breed ? ` (${animal.breed})` : ""}
                              </option>
                            ))}
                        </select>

                        {form.ownerMode === "existing" &&
                          !form.ownerId && (
                            <p className="mt-2 text-sm text-gray-400">
                              Select an owner first to view their animals.
                            </p>
                          )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className={labelClass}>
                            Animal Name *
                          </label>

                          <input
                            name="animalName"
                            value={form.animalName}
                            onChange={handleChange}
                            required
                            placeholder="Enter animal name"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Species *</label>

                          <select
                            name="species"
                            value={form.species}
                            onChange={handleChange}
                            className={`${inputClass} cursor-pointer`}
                          >
                            {[
                              "Dog",
                              "Cat",
                              "Bird",
                              "Cow",
                              "Buffalo",
                              "Goat",
                              "Sheep",
                              "Horse",
                              "Other",
                            ].map((species) => (
                              <option key={species} value={species}>
                                {species}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className={labelClass}>Breed</label>

                          <input
                            name="breed"
                            value={form.breed}
                            onChange={handleChange}
                            placeholder="Enter breed"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Gender</label>

                          <select
                            name="gender"
                            value={form.gender}
                            onChange={handleChange}
                            className={`${inputClass} cursor-pointer`}
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                          </select>
                        </div>

                        <div>
                          <label className={labelClass}>
                            Date of Birth
                          </label>

                          <input
                            type="date"
                            name="dateOfBirth"
                            value={form.dateOfBirth}
                            onChange={handleChange}
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Color</label>

                          <input
                            name="color"
                            value={form.color}
                            onChange={handleChange}
                            placeholder="Animal color"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>
                            Weight (kg)
                          </label>

                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            name="weight"
                            value={form.weight}
                            onChange={handleChange}
                            placeholder="e.g. 12.5"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* Appointment Details */}
              <section className="rounded-2xl border border-[#E6EDE5] bg-[#FCFDFC] p-4 sm:p-5">
                <SectionHeading
                  icon={CalendarDays}
                  title="Appointment Details"
                  description="Set the veterinarian, date, time and visit purpose."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      Veterinarian *
                    </label>

                    <div className="relative">
                      <Stethoscope
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        name="veterinarian"
                        value={form.veterinarian}
                        onChange={handleChange}
                        required
                        placeholder="e.g. Dr. Ali"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Appointment Date *
                    </label>

                    <input
                      type="date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Appointment Time *
                    </label>

                    <input
                      type="time"
                      name="time"
                      value={form.time}
                      onChange={handleChange}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      Reason for Visit
                    </label>

                    <select
                      name="reason"
                      value={form.reason}
                      onChange={handleChange}
                      className={`${inputClass} cursor-pointer`}
                    >
                      {[
                        "General Checkup",
                        "Vaccination",
                        "Follow-up",
                        "Surgery",
                        "Emergency",
                        "Deworming",
                        "Grooming",
                        "Other",
                      ].map((reason) => (
                        <option key={reason} value={reason}>
                          {reason}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      Additional Notes
                    </label>

                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Add any additional appointment information..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </section>

              {/* Form Buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#EDF1EC] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className={`cursor-pointer rounded-xl border border-[#DFE8DF] bg-white px-5 py-3 text-base font-semibold text-gray-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-50 hover:shadow-sm ${actionButtonClass}`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#244B35] px-6 py-3 text-base font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#173D2D] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${actionButtonClass}`}
                >
                  {saving ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {editingId
                        ? "Save Changes"
                        : "Create Appointment"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Appointment Modal */}
      {showView && selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10271C]/55 p-3 backdrop-blur-sm sm:p-5">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="relative overflow-hidden bg-gradient-to-r from-[#173D2D] to-[#32664A] px-6 py-6 text-white">
              <div className="pointer-events-none absolute -right-8 -top-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

              <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                    <CalendarDays size={23} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">
                      Appointment Details
                    </h2>

                    <p className="mt-1 text-sm text-white/70">
                      Review patient and appointment information.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowView(false)}
                  className="cursor-pointer rounded-xl p-2 text-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/15 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex items-center gap-3 rounded-2xl border border-[#E5EDE4] bg-[#F9FBF8] p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DDEBDD] text-base font-bold text-[#326548]">
                  {getInitials(getAnimalName(selectedAppointment))}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-[#173D2D]">
                    {getAnimalName(selectedAppointment)}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {getAnimal(selectedAppointment)?.species || "Animal"}
                    {getAnimal(selectedAppointment)?.breed
                      ? ` · ${getAnimal(selectedAppointment).breed}`
                      : ""}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold ${
                    statusStyle[selectedAppointment.status] ||
                    statusStyle.Scheduled
                  }`}
                >
                  {selectedAppointment.status || "Scheduled"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    icon: UserRound,
                    label: "Pet Owner",
                    value: getOwnerName(selectedAppointment),
                  },
                  {
                    icon: Phone,
                    label: "Owner Phone",
                    value:
                      getOwner(selectedAppointment)?.phone || "—",
                  },
                  {
                    icon: Stethoscope,
                    label: "Veterinarian",
                    value: selectedAppointment.veterinarian || "—",
                  },
                  {
                    icon: CalendarDays,
                    label: "Appointment Date",
                    value: formatDate(
                      selectedAppointment.appointmentDate
                    ),
                  },
                  {
                    icon: Clock3,
                    label: "Appointment Time",
                    value:
                      formatTime(
                        selectedAppointment.appointmentDate
                      ) || "—",
                  },
                  {
                    icon: FileText,
                    label: "Reason",
                    value:
                      selectedAppointment.reason || "General Checkup",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-start gap-3 rounded-xl border border-[#EDF1EC] bg-[#FCFDFC] p-3.5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF3EB] text-[#477354]">
                        <Icon size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-400">
                          {item.label}
                        </p>

                        <p className="mt-1 break-words text-base font-semibold text-[#344B3A]">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedAppointment.notes && (
                <div className="rounded-xl border border-[#EDF1EC] bg-[#FCFDFC] p-4">
                  <p className="text-sm font-semibold text-gray-500">
                    Additional Notes
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-base text-[#344B3A]">
                    {selectedAppointment.notes}
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-[#E4ECE3] bg-[#F9FBF8] p-4">
                <label className="mb-2 block text-base font-bold text-[#294B34]">
                  Update Appointment Status
                </label>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    value={selectedAppointment.status || "Scheduled"}
                    onChange={(event) =>
                      updateStatus(
                        selectedAppointment.appointmentId ??
                          selectedAppointment._id,
                        event.target.value
                      )
                    }
                    className={`${inputClass} cursor-pointer flex-1`}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="mt-2 text-sm text-gray-400">
                  Changes are saved to the appointment record.
                </p>
              </div>

              <div className="flex justify-end border-t border-[#EDF1EC] pt-4">
                <button
                  type="button"
                  onClick={() => setShowView(false)}
                  className={`cursor-pointer rounded-xl bg-[#244B35] px-5 py-2.5 text-base font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#173D2D] hover:shadow-md ${actionButtonClass}`}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDelete && deletingAppointment && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#10271C]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <Trash2 size={25} />
            </div>

            <div className="mt-4 text-center">
              <h2 className="text-xl font-bold text-[#24392B]">
                Delete Appointment?
              </h2>

              <p className="mt-2 text-base leading-6 text-gray-500">
                Are you sure you want to delete the appointment for{" "}
                <span className="font-semibold text-[#344B3A]">
                  {getAnimalName(deletingAppointment)}
                </span>
                ? This action cannot be undone.
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setShowDelete(false);
                  setDeletingAppointment(null);
                }}
                className={`flex-1 cursor-pointer rounded-xl border border-[#DFE8DF] px-4 py-3 text-base font-semibold text-gray-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-50 hover:shadow-sm ${actionButtonClass}`}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={deleteAppointment}
                disabled={saving}
                className={`flex-1 cursor-pointer rounded-xl bg-red-600 px-4 py-3 text-base font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${actionButtonClass}`}
              >
                {saving ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}