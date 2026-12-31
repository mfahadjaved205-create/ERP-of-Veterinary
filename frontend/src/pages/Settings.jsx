
import { useEffect, useState } from "react";
import api from "../api/axios";

import {
  Building2,
  UserRound,
  Clock3,
  Bell,
  Save,
  MapPin,
  Phone,
  Mail,
  Globe,
  Plus,
  Trash2,
  CheckCircle2,
  Pencil,
  X,
  Stethoscope,
  ShieldCheck,
  Settings as SettingsIcon,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  CalendarDays,
  LoaderCircle,
  AlertTriangle,
  Clock,
} from "lucide-react";

const defaultHours = [
  { day: "Monday", open: "09:00", close: "18:00", off: false },
  { day: "Tuesday", open: "09:00", close: "18:00", off: false },
  { day: "Wednesday", open: "09:00", close: "18:00", off: false },
  { day: "Thursday", open: "09:00", close: "18:00", off: false },
  { day: "Friday", open: "09:00", close: "18:00", off: false },
  { day: "Saturday", open: "09:00", close: "15:00", off: false },
  { day: "Sunday", open: "09:00", close: "18:00", off: true },
];

const defaultSystem = {
  dateFormat: "DD/MM/YYYY",
  emailNotifications: true,
  appointmentReminders: true,
  lowStockAlerts: true,
};

const emptyDoctor = {
  name: "",
  specialization: "",
  phone: "",
  email: "",
};

const sections = [
  {
    id: "clinic",
    label: "Clinic Profile",
    description: "Basic clinic information",
    icon: Building2,
  },
  {
    id: "doctors",
    label: "Doctors",
    description: "Manage clinic doctors",
    icon: UserRound,
  },
  {
    id: "hours",
    label: "Working Hours",
    description: "Weekly clinic schedule",
    icon: Clock3,
  },
  {
    id: "system",
    label: "System Preferences",
    description: "Application preferences",
    icon: Bell,
  },
];

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10 disabled:bg-gray-50";

const labelClass =
  "mb-2 block text-xs font-bold text-gray-600";

function SectionCard({ title, description, icon: Icon, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3 sm:px-4">
        <div className="rounded-xl bg-[#EAF3EB] p-2.5 text-[#34724F]">
          <Icon size={19} />
        </div>

        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#173D2D]">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-gray-400">
            {description}
          </p>
        </div>
      </div>

      <div className="p-3 sm:p-4">
        {children}
      </div>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-label="Toggle preference"
      aria-pressed={checked}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        checked ? "bg-[#173D2D]" : "bg-gray-300"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          checked ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

function Settings() {
  const [activeSection, setActiveSection] = useState("clinic");

  const [clinic, setClinic] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    website: "",
  });

  const [hours, setHours] = useState(defaultHours);
  const [system, setSystem] = useState(defaultSystem);

  const [doctors, setDoctors] = useState([]);
  const [doctorForm, setDoctorForm] = useState(emptyDoctor);

  const [editingDoctor, setEditingDoctor] = useState(null);
  const [deleteDoctor, setDeleteDoctor] = useState(null);

  const [showDoctorForm, setShowDoctorForm] = useState(false);

  const [clinicLoading, setClinicLoading] = useState(true);
  const [doctorsLoading, setDoctorsLoading] = useState(true);

  const [saving, setSaving] = useState(false);
  const [doctorSaving, setDoctorSaving] = useState(false);
  const [doctorDeleting, setDoctorDeleting] = useState(false);

  const [hasChanges, setHasChanges] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");

  const getErrorMessage = (error) =>
    error.response?.data?.message ||
    error.response?.data?.errors?.[0]?.message ||
    error.message ||
    "Something went wrong. Please try again.";

  const getClinicId = () => {
    try {
      const user = JSON.parse(
        localStorage.getItem("vetcare_user") || "{}"
      );

      return user.clinicId;
    } catch {
      return null;
    }
  };

  const loadSettings = async () => {
    const clinicId = getClinicId();

    if (!clinicId) {
      setMessage("Clinic ID not found. Please login again.");
      setClinicLoading(false);
      setDoctorsLoading(false);
      return;
    }

    try {
      setClinicLoading(true);
      setMessage("");

      const response = await api.get(`/clinics/${clinicId}`);
      const data = response.data.data;

      setClinic({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        website: "",
      });

      setHours(
        Array.isArray(data.workingHours) &&
          data.workingHours.length === 7
          ? data.workingHours
          : defaultHours
      );

      setSystem({
        dateFormat:
          data.systemPreferences?.dateFormat || "DD/MM/YYYY",
        emailNotifications:
          data.systemPreferences?.emailNotifications ?? true,
        appointmentReminders:
          data.systemPreferences?.appointmentReminders ?? true,
        lowStockAlerts:
          data.systemPreferences?.lowStockAlerts ?? true,
      });

      setHasChanges(false);
    } catch (error) {
      console.error("Load Clinic Settings:", error);
      setMessage(getErrorMessage(error));
    } finally {
      setClinicLoading(false);
    }

    try {
      setDoctorsLoading(true);

      const doctorResponse = await api.get("/doctors");

      setDoctors(doctorResponse.data.data || []);
    } catch (error) {
      console.error("Load Doctors:", error);
      setMessage(getErrorMessage(error));
    } finally {
      setDoctorsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const markChanged = () => {
    setHasChanges(true);
    setSaved(false);
    setMessage("");
  };

  const updateClinic = (field, value) => {
    setClinic((prev) => ({
      ...prev,
      [field]: value,
    }));

    markChanged();
  };

  const updateHour = (index, field, value) => {
    setHours((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    );

    markChanged();
  };

  const updateSystem = (field, value) => {
    setSystem((prev) => ({
      ...prev,
      [field]: value,
    }));

    markChanged();
  };

  const handleSave = async () => {
    if (!clinic.name.trim() || !clinic.phone.trim()) {
      setMessage("Clinic name and phone number are required.");
      return;
    }

    if (
      clinic.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clinic.email)
    ) {
      setMessage("Please enter a valid clinic email.");
      return;
    }

    const invalidHour = hours.find(
      (item) => !item.off && item.open >= item.close
    );

    if (invalidHour) {
      setMessage(
        `${invalidHour.day}: closing time must be later than opening time.`
      );
      return;
    }

    const clinicId = getClinicId();

    if (!clinicId) {
      setMessage("Clinic ID not found. Please login again.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const response = await api.put(`/clinics/${clinicId}`, {
        name: clinic.name.trim(),
        email: clinic.email.trim(),
        phone: clinic.phone.trim(),
        address: clinic.address.trim(),
        workingHours: hours,
        systemPreferences: {
          dateFormat: system.dateFormat,
          emailNotifications: system.emailNotifications,
          appointmentReminders: system.appointmentReminders,
          lowStockAlerts: system.lowStockAlerts,
        },
      });

      const data = response.data.data;

      setClinic((prev) => ({
        ...prev,
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
      }));

      setHours(data.workingHours || defaultHours);

      setSystem({
        dateFormat:
          data.systemPreferences?.dateFormat || "DD/MM/YYYY",
        emailNotifications:
          data.systemPreferences?.emailNotifications ?? true,
        appointmentReminders:
          data.systemPreferences?.appointmentReminders ?? true,
        lowStockAlerts:
          data.systemPreferences?.lowStockAlerts ?? true,
      });

      setHasChanges(false);
      setSaved(true);
      setMessage("Clinic settings updated successfully.");
    } catch (error) {
      console.error("Save Settings:", error);
      setMessage(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const closeDoctorForm = () => {
    setShowDoctorForm(false);
    setEditingDoctor(null);
    setDoctorForm(emptyDoctor);
  };

  const openAddDoctor = () => {
    setMessage("");
    setDoctorForm(emptyDoctor);
    setEditingDoctor(null);
    setShowDoctorForm(true);
  };

  const openEditDoctor = (doctor) => {
    setMessage("");

    setDoctorForm({
      name: doctor.name || "",
      specialization: doctor.specialization || "",
      phone: doctor.phone || "",
      email: doctor.email || "",
    });

    setEditingDoctor(doctor._id);
    setShowDoctorForm(true);
  };

  const handleDoctorSubmit = async (event) => {
    event.preventDefault();

    if (
      !doctorForm.name.trim() ||
      !doctorForm.specialization.trim()
    ) {
      setMessage(
        "Doctor name and specialization are required."
      );
      return;
    }

    if (
      doctorForm.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        doctorForm.email
      )
    ) {
      setMessage("Please enter a valid doctor email.");
      return;
    }

    const payload = {
      name: doctorForm.name.trim(),
      specialization: doctorForm.specialization.trim(),
      phone: doctorForm.phone.trim(),
      email: doctorForm.email.trim(),
    };

    try {
      setDoctorSaving(true);
      setMessage("");

      if (editingDoctor) {
        const response = await api.put(
          `/doctors/${editingDoctor}`,
          payload
        );

        setDoctors((prev) =>
          prev.map((doctor) =>
            doctor._id === editingDoctor
              ? response.data.data
              : doctor
          )
        );

        setMessage("Doctor updated successfully.");
      } else {
        const response = await api.post("/doctors", payload);

        setDoctors((prev) => [
          ...prev,
          response.data.data,
        ]);

        setMessage("Doctor added successfully.");
      }

      closeDoctorForm();
    } catch (error) {
      console.error("Save Doctor:", error);
      setMessage(getErrorMessage(error));
    } finally {
      setDoctorSaving(false);
    }
  };

  const confirmDeleteDoctor = async () => {
    if (!deleteDoctor) return;

    try {
      setDoctorDeleting(true);
      setMessage("");

      await api.delete(`/doctors/${deleteDoctor}`);

      setDoctors((prev) =>
        prev.filter((doctor) => doctor._id !== deleteDoctor)
      );

      setDeleteDoctor(null);
      setMessage("Doctor deleted successfully.");
    } catch (error) {
      console.error("Delete Doctor:", error);
      setMessage(getErrorMessage(error));
    } finally {
      setDoctorDeleting(false);
    }
  };

  const active = sections.find(
    (section) => section.id === activeSection
  );

  const activeDays = hours.filter((item) => !item.off).length;

  return (
    <div className="min-w-0 space-y-4 pb-8">

      {/* Premium Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E3EDE4] bg-gradient-to-r from-white via-[#FAFCF9] to-[#EDF5EE] p-4 sm:p-5">
        <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-[#DCEBDD]/50 blur-3xl" />
        <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-[#C7DDCB]/30 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#4B8060]">
              <span>Clinic Management</span>
              <ChevronRight size={13} />
              <span className="text-[#173D2D]">Settings</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#173D2D] sm:text-3xl">
              Settings
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-gray-500">
              Manage your clinic information, doctors, working
              schedule and system preferences from one place.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9E9DC] bg-white/80 px-3 py-1.5 text-xs font-medium text-[#34724F]">
                <ShieldCheck size={13} />
                Clinic Administration
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-gray-500">
                <SettingsIcon size={13} />
                Configuration
              </span>
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              onClick={loadSettings}
              disabled={clinicLoading || doctorsLoading}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-[#BCD3C0] hover:bg-[#F7FAF7] disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={
                  clinicLoading || doctorsLoading
                    ? "animate-spin"
                    : ""
                }
              />
              Refresh
            </button>

            <button
              onClick={handleSave}
              disabled={saving || clinicLoading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#173D2D]/15 transition hover:-translate-y-0.5 hover:bg-[#24553D] hover:shadow-xl disabled:opacity-60 sm:flex-none"
            >
              {saving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Message */}
      {message && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-4 text-sm ${
            message.includes("successfully")
              ? "border-emerald-100 bg-emerald-50 text-emerald-700"
              : "border-red-100 bg-red-50 text-red-700"
          }`}
        >
          {message.includes("successfully") ? (
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
          )}
          <span className="break-words">{message}</span>
        </div>
      )}

      {/* Settings Layout */}
      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[245px_minmax(0,1fr)]">

        {/* Navigation */}
        <aside className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-sm lg:sticky lg:top-5">
          <div className="hidden px-3 pb-3 pt-2 lg:block">
            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
              Settings Menu
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {sections.map((section) => {
              const Icon = section.icon;
              const selected = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  onClick={() => {
                    setActiveSection(section.id);
                    setMessage("");
                  }}
                  className={`flex shrink-0 items-center gap-3 rounded-xl border px-2.5 py-2.5 text-left transition duration-200 lg:w-full ${
                    selected
                      ? "border-[#DCEBDD] bg-[#EAF3EB] text-[#173D2D]"
                      : "border-transparent bg-white text-gray-500 hover:border-gray-100 hover:bg-[#FAFCFA] hover:text-[#24553D]"
                  }`}
                >
                  <div
                    className={`rounded-lg p-2 ${
                      selected
                        ? "bg-white text-[#34724F]"
                        : "bg-gray-50 text-gray-400"
                    }`}
                  >
                    <Icon size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="whitespace-nowrap text-xs font-bold sm:text-sm">
                      {section.label}
                    </p>
                    <p className="mt-0.5 hidden text-[10px] text-gray-400 lg:block">
                      {section.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 hidden rounded-xl border border-[#E3EDE4] bg-gradient-to-br from-[#F3F8F3] to-white p-4 lg:block">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#173D2D] text-white">
              <ShieldCheck size={18} />
            </div>
            <p className="text-xs font-bold text-[#173D2D]">
              VetCare Pro
            </p>
            <p className="mt-1 text-[11px] leading-5 text-gray-400">
              Your clinic configuration and administration workspace.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 space-y-3">

          {/* Clinic Profile */}
          {activeSection === "clinic" && (
            <SectionCard
              title="Clinic Profile"
              description="Manage your veterinary clinic's basic information."
              icon={Building2}
            >
              {clinicLoading ? (
                <div className="flex flex-col items-center py-12">
                  <LoaderCircle
                    size={28}
                    className="animate-spin text-[#3D8060]"
                  />
                  <p className="mt-3 text-sm text-gray-500">
                    Loading clinic information...
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E3EDE4] bg-gradient-to-r from-[#F3F8F3] to-white p-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#173D2D] text-white shadow-lg shadow-[#173D2D]/10">
                      <Building2 size={25} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="break-words text-base font-bold text-[#173D2D]">
                        {clinic.name || "Your Clinic"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Clinic profile information
                      </p>
                    </div>

                    <span className="rounded-full border border-[#D9E9DC] bg-white px-3 py-1.5 text-[11px] font-bold text-[#34724F]">
                      Active Profile
                    </span>
                  </div>

                  <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="min-w-0">
                      <span className={labelClass}>Clinic Name *</span>
                      <span className="relative block">
                        <Building2
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          className={`${inputClass} pl-10`}
                          value={clinic.name}
                          onChange={(e) =>
                            updateClinic("name", e.target.value)
                          }
                          placeholder="Enter clinic name"
                        />
                      </span>
                    </label>

                    <label className="min-w-0">
                      <span className={labelClass}>Email Address</span>
                      <span className="relative block">
                        <Mail
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="email"
                          className={`${inputClass} pl-10`}
                          value={clinic.email}
                          onChange={(e) =>
                            updateClinic("email", e.target.value)
                          }
                          placeholder="clinic@example.com"
                        />
                      </span>
                    </label>

                    <label className="min-w-0">
                      <span className={labelClass}>Phone Number *</span>
                      <span className="relative block">
                        <Phone
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          className={`${inputClass} pl-10`}
                          value={clinic.phone}
                          onChange={(e) =>
                            updateClinic("phone", e.target.value)
                          }
                          placeholder="03XX-XXXXXXX"
                        />
                      </span>
                    </label>

                    <label className="min-w-0">
                      <span className={labelClass}>Website</span>
                      <span className="relative block">
                        <Globe
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          className={`${inputClass} pl-10`}
                          value={clinic.website}
                          onChange={(e) =>
                            updateClinic("website", e.target.value)
                          }
                          placeholder="www.example.com"
                        />
                      </span>
                      <span className="mt-1 block text-[10px] text-gray-400">
                        Website is currently not saved to the database.
                      </span>
                    </label>

                    <label className="min-w-0 sm:col-span-2">
                      <span className={labelClass}>Clinic Address</span>
                      <span className="relative block">
                        <MapPin
                          size={16}
                          className="absolute left-3.5 top-4 text-gray-400"
                        />
                        <textarea
                          className={`${inputClass} min-h-24 resize-y pl-10`}
                          rows={3}
                          value={clinic.address}
                          onChange={(e) =>
                            updateClinic("address", e.target.value)
                          }
                          placeholder="Enter complete clinic address"
                        />
                      </span>
                    </label>
                  </div>
                </>
              )}
            </SectionCard>
          )}

          {/* Doctors */}
          {activeSection === "doctors" && (
            <SectionCard
              title="Doctors Directory"
              description="Manage doctor details registered at your clinic."
              icon={Stethoscope}
            >
              <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#E3EDE4] bg-gradient-to-r from-[#F3F8F3] to-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-[#173D2D]">
                    Clinic Doctors
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Maintain your clinic's doctor records.
                  </p>
                </div>

                <button
                  onClick={openAddDoctor}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-4 py-3 text-xs font-bold text-white shadow-md shadow-[#173D2D]/10 transition hover:-translate-y-0.5 hover:bg-[#24553D]"
                >
                  <Plus size={16} />
                  Add New Doctor
                </button>
              </div>

              {doctorsLoading ? (
                <div className="flex flex-col items-center py-12">
                  <LoaderCircle
                    size={28}
                    className="animate-spin text-[#3D8060]"
                  />
                  <p className="mt-3 text-sm text-gray-500">
                    Loading doctors...
                  </p>
                </div>
              ) : doctors.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D7E5D9] bg-[#FAFCFA] px-4 py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF3EB] text-[#6A9A77]">
                    <Stethoscope size={25} />
                  </div>

                  <p className="mt-4 text-sm font-bold text-gray-700">
                    No doctors registered
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Add a doctor to your clinic directory.
                  </p>

                  <button
                    onClick={openAddDoctor}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#173D2D] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#24553D]"
                  >
                    <Plus size={15} />
                    Add Doctor
                  </button>
                </div>
              ) : (
                <div className="grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-2">
                  {doctors.map((doctor) => (
                    <div
                      key={doctor._id}
                      className="group relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#D3E5D6] hover:shadow-lg"
                    >
                      <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[#EDF5EE]/70 transition group-hover:scale-125" />

                      <div className="relative flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DDEBDD] to-[#F0F6F0] text-[#24553D] ring-1 ring-[#D8E7DA]">
                          <Stethoscope size={21} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="break-words text-sm font-bold text-[#173D2D]">
                            {doctor.name}
                          </h3>
                          <p className="mt-1 break-words text-xs font-medium text-[#4B8060]">
                            {doctor.specialization}
                          </p>
                        </div>

                        <span className="shrink-0 rounded-full border border-[#D9E9DC] bg-[#F3F8F3] px-2 py-1 text-[10px] font-bold text-[#34724F]">
                          Doctor
                        </span>
                      </div>

                      <div className="relative mt-4 space-y-2 border-t border-gray-100 pt-3">
                        <p className="flex min-w-0 items-center gap-2 text-xs text-gray-500">
                          <Phone
                            size={14}
                            className="shrink-0 text-gray-400"
                          />
                          <span className="break-all">
                            {doctor.phone || "No phone provided"}
                          </span>
                        </p>

                        <p className="flex min-w-0 items-center gap-2 text-xs text-gray-500">
                          <Mail
                            size={14}
                            className="shrink-0 text-gray-400"
                          />
                          <span className="break-all">
                            {doctor.email || "No email provided"}
                          </span>
                        </p>
                      </div>

                      <div className="relative mt-4 flex justify-end gap-2 border-t border-gray-100 pt-3">
                        <button
                          onClick={() => openEditDoctor(doctor)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#DCEBDD] bg-white px-3 py-2 text-xs font-bold text-[#34724F] transition hover:bg-[#EAF3EB]"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          onClick={() => setDeleteDoctor(doctor._id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-100 bg-white px-3 py-2 text-xs font-bold text-red-500 transition hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          )}

          {/* Working Hours */}
          {activeSection === "hours" && (
            <SectionCard
              title="Working Hours"
              description="Configure your clinic's weekly operating schedule."
              icon={Clock3}
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E3EDE4] bg-gradient-to-r from-[#F3F8F3] to-white p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#EAF3EB] p-2.5 text-[#34724F]">
                    <CalendarDays size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#173D2D]">
                      Weekly Schedule
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      Set opening and closing times for each day.
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-[#D9E9DC] bg-white px-3 py-1.5 text-xs font-bold text-[#34724F]">
                  {activeDays} Days Open
                </span>
              </div>

              <div className="space-y-3">
                {hours.map((item, index) => (
                  <div
                    key={item.day}
                    className="grid min-w-0 grid-cols-2 items-center gap-3 rounded-xl border border-gray-100 bg-white p-3 transition hover:border-[#DCEBDD] hover:bg-[#FCFDFC] sm:grid-cols-[minmax(110px,1fr)_minmax(0,1fr)_minmax(0,1fr)_100px] sm:gap-4 sm:p-4"
                  >
                    <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                      <div
                        className={`rounded-lg p-2 ${
                          item.off
                            ? "bg-gray-100 text-gray-400"
                            : "bg-[#EAF3EB] text-[#34724F]"
                        }`}
                      >
                        <CalendarDays size={16} />
                      </div>
                      <span className="text-sm font-bold text-gray-700">
                        {item.day}
                      </span>
                    </div>

                    <label className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                        Opening
                      </span>
                      <input
                        type="time"
                        disabled={item.off}
                        value={item.open}
                        onChange={(e) =>
                          updateHour(index, "open", e.target.value)
                        }
                        className={`${inputClass} mt-1 px-2.5 py-2 text-xs sm:px-3 sm:text-sm`}
                      />
                    </label>

                    <label className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                        Closing
                      </span>
                      <input
                        type="time"
                        disabled={item.off}
                        value={item.close}
                        onChange={(e) =>
                          updateHour(index, "close", e.target.value)
                        }
                        className={`${inputClass} mt-1 px-2.5 py-2 text-xs sm:px-3 sm:text-sm`}
                      />
                    </label>

                    <label className="col-span-2 flex cursor-pointer items-center justify-start gap-2 text-xs font-semibold text-gray-600 sm:col-span-1 sm:justify-end">
                      <input
                        type="checkbox"
                        checked={item.off}
                        onChange={(e) =>
                          updateHour(index, "off", e.target.checked)
                        }
                        className="h-4 w-4 accent-[#173D2D]"
                      />
                      Day Off
                    </label>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-700">
                <Clock
                  size={15}
                  className="mt-0.5 shrink-0"
                />
                Changes to the weekly schedule are saved to your clinic
                database when you press Save Changes.
              </div>
            </SectionCard>
          )}

          {/* System Preferences */}
          {activeSection === "system" && (
            <SectionCard
              title="System Preferences"
              description="Customize date format and notification settings."
              icon={Bell}
            >
              <div className="mb-5 rounded-xl border border-[#E3EDE4] bg-gradient-to-r from-[#F3F8F3] to-white p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#EAF3EB] p-2.5 text-[#34724F]">
                    <SettingsIcon size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#173D2D]">
                      Application Preferences
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      Manage how your clinic workspace behaves.
                    </p>
                  </div>
                </div>
              </div>

              <label className="block max-w-md">
                <span className={labelClass}>Date Format</span>
                <select
                  className={inputClass}
                  value={system.dateFormat}
                  onChange={(e) =>
                    updateSystem("dateFormat", e.target.value)
                  }
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
                <span className="mt-1.5 block text-[11px] text-gray-400">
                  Choose your preferred date display format.
                </span>
              </label>

              <div className="mt-7 border-t border-gray-100 pt-5">
                <div className="mb-3 flex items-center gap-2">
                  <Bell size={17} className="text-[#34724F]" />
                  <h3 className="text-sm font-bold text-[#173D2D]">
                    Notification Preferences
                  </h3>
                </div>

                <div className="divide-y divide-gray-100">
                  {[
                    {
                      key: "emailNotifications",
                      title: "Email Notifications",
                      description:
                        "Receive important clinic updates through email.",
                      icon: Mail,
                    },
                    {
                      key: "appointmentReminders",
                      title: "Appointment Reminders",
                      description:
                        "Enable reminders for upcoming appointments.",
                      icon: CalendarDays,
                    },
                    {
                      key: "lowStockAlerts",
                      title: "Low Stock Alerts",
                      description:
                        "Receive alerts when medicine inventory is running low.",
                      icon: AlertTriangle,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.key}
                        className="flex min-w-0 items-center justify-between gap-4 py-4"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="mt-0.5 rounded-lg bg-[#F3F8F3] p-2 text-[#4B8060]">
                            <Icon size={16} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-bold text-gray-700">
                              {item.title}
                            </p>
                            <p className="mt-1 text-xs leading-5 text-gray-400">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <Toggle
                          checked={system[item.key]}
                          onChange={(value) =>
                            updateSystem(item.key, value)
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </SectionCard>
          )}

          {/* Bottom Save Panel */}
          <div className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`rounded-xl p-2.5 ${
                  hasChanges
                    ? "bg-amber-50 text-amber-600"
                    : "bg-[#EAF3EB] text-[#34724F]"
                }`}
              >
                {hasChanges ? (
                  <AlertCircle size={19} />
                ) : (
                  <CheckCircle2 size={19} />
                )}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-800">
                  {active?.label}
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {hasChanges
                    ? "You have unsaved changes."
                    : "Your settings are up to date."}
                </p>
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving || clinicLoading}
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#24553D] disabled:opacity-60 sm:w-auto"
            >
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Doctor Modal */}
      {showDoctorForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10271C]/50 p-3 backdrop-blur-sm sm:p-4">
          <div className="my-auto max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/50 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-[#F5F9F5] to-white p-4 sm:p-5">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#4B8060]">
                  <Stethoscope size={14} />
                  Doctor Management
                </div>

                <h2 className="text-lg font-bold text-[#173D2D]">
                  {editingDoctor ? "Edit Doctor" : "Add New Doctor"}
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Enter doctor contact information.
                </p>
              </div>

              <button
                onClick={closeDoctorForm}
                disabled={doctorSaving}
                className="rounded-xl border border-gray-200 bg-white p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleDoctorSubmit}
              className="space-y-4 p-4 sm:p-5"
            >
              <label className="block">
                <span className={labelClass}>Doctor Name *</span>
                <input
                  className={inputClass}
                  value={doctorForm.name}
                  onChange={(e) =>
                    setDoctorForm((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Dr. Full Name"
                  required
                />
              </label>

              <label className="block">
                <span className={labelClass}>Specialization *</span>
                <input
                  className={inputClass}
                  value={doctorForm.specialization}
                  onChange={(e) =>
                    setDoctorForm((prev) => ({
                      ...prev,
                      specialization: e.target.value,
                    }))
                  }
                  placeholder="Veterinary Surgeon"
                  required
                />
              </label>

              <label className="block">
                <span className={labelClass}>Phone Number</span>
                <input
                  className={inputClass}
                  value={doctorForm.phone}
                  onChange={(e) =>
                    setDoctorForm((prev) => ({
                      ...prev,
                      phone: e.target.value,
                    }))
                  }
                  placeholder="0300-1234567"
                />
              </label>

              <label className="block">
                <span className={labelClass}>Email Address</span>
                <input
                  type="email"
                  className={inputClass}
                  value={doctorForm.email}
                  onChange={(e) =>
                    setDoctorForm((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  placeholder="doctor@example.com"
                />
              </label>

              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeDoctorForm}
                  disabled={doctorSaving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={doctorSaving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#24553D] disabled:opacity-60"
                >
                  {doctorSaving ? (
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={16} />
                  )}
                  {doctorSaving
                    ? "Saving..."
                    : editingDoctor
                      ? "Update Doctor"
                      : "Save Doctor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Doctor Confirmation */}
      {deleteDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10271C]/50 p-3 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/50 bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={25} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-gray-800">
              Delete Doctor?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to remove this doctor from your clinic?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-2">
              <button
                onClick={() => setDeleteDoctor(null)}
                disabled={doctorDeleting}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDeleteDoctor}
                disabled={doctorDeleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {doctorDeleting ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2 size={15} />
                )}
                {doctorDeleting ? "Deleting..." : "Delete Doctor"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
