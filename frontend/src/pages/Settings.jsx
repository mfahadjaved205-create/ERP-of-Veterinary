
import { useState } from "react";
import {
  Building2,
  UserRound,
  Clock3,
  Wallet,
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
  FileText,
  AlertCircle,
} from "lucide-react";

const initialDoctors = [
  {
    id: 1,
    name: "Dr. Ali Hassan",
    specialization: "Veterinary Surgeon",
    phone: "0300-1234567",
    email: "ali@vetcarepro.com",
  },
  {
    id: 2,
    name: "Dr. Sara Ahmed",
    specialization: "Veterinary Physician",
    phone: "0301-7654321",
    email: "sara@vetcarepro.com",
  },
];

const sections = [
  { id: "clinic", label: "Clinic Profile", icon: Building2 },
  { id: "doctors", label: "Doctors", icon: UserRound },
  { id: "hours", label: "Working Hours", icon: Clock3 },
  { id: "finance", label: "Financial Settings", icon: Wallet },
  { id: "system", label: "System Preferences", icon: Bell },
];

const inputClass =
  "mt-1.5 w-full min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-50";

const labelClass = "block min-w-0 text-sm font-medium text-gray-700";

function SectionCard({ title, description, children }) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-5 border-b border-gray-100 pb-4">
        <h3 className="text-base font-bold text-gray-800">{title}</h3>
        <p className="mt-1 text-xs leading-5 text-gray-500">
          {description}
        </p>
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        checked ? "bg-[#173D2D]" : "bg-gray-300"
      }`}
      aria-label="Toggle setting"
      aria-pressed={checked}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          checked ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const [activeSection, setActiveSection] = useState("clinic");
  const [saved, setSaved] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [message, setMessage] = useState("");

  const [clinic, setClinic] = useState({
    name: "VetCare Pro Veterinary Clinic",
    email: "info@vetcarepro.com",
    phone: "0300-1234567",
    address: "Faisalabad, Pakistan",
    website: "www.vetcarepro.com",
  });

  const [doctors, setDoctors] = useState(initialDoctors);

  const emptyDoctor = {
    name: "",
    specialization: "",
    phone: "",
    email: "",
  };

  const [doctorForm, setDoctorForm] = useState(emptyDoctor);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [deleteDoctor, setDeleteDoctor] = useState(null);

  const [hours, setHours] = useState([
    { day: "Monday", open: "09:00", close: "18:00", off: false },
    { day: "Tuesday", open: "09:00", close: "18:00", off: false },
    { day: "Wednesday", open: "09:00", close: "18:00", off: false },
    { day: "Thursday", open: "09:00", close: "18:00", off: false },
    { day: "Friday", open: "09:00", close: "18:00", off: false },
    { day: "Saturday", open: "09:00", close: "15:00", off: false },
    { day: "Sunday", open: "09:00", close: "18:00", off: true },
  ]);

  const [finance, setFinance] = useState({
    currency: "PKR",
    tax: "0",
    invoicePrefix: "VCP",
  });

  const [system, setSystem] = useState({
    dateFormat: "DD/MM/YYYY",
    emailNotifications: true,
    appointmentReminders: true,
    lowStockAlerts: true,
  });

  const markChanged = () => {
    setSaved(false);
    setHasChanges(true);
    setMessage("");
  };

  const updateClinic = (field, value) => {
    setClinic((prev) => ({ ...prev, [field]: value }));
    markChanged();
  };

  const updateHour = (index, field, value) => {
    setHours((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
    markChanged();
  };

  const updateFinance = (field, value) => {
    setFinance((prev) => ({ ...prev, [field]: value }));
    markChanged();
  };

  const updateSystem = (field, value) => {
    setSystem((prev) => ({ ...prev, [field]: value }));
    markChanged();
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
      name: doctor.name,
      specialization: doctor.specialization,
      phone: doctor.phone || "",
      email: doctor.email || "",
    });
    setEditingDoctor(doctor.id);
    setShowDoctorForm(true);
  };

  const handleDoctorSubmit = () => {
    if (!doctorForm.name.trim() || !doctorForm.specialization.trim()) {
      setMessage("Doctor name and specialization are required.");
      return;
    }

    if (
      doctorForm.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(doctorForm.email)
    ) {
      setMessage("Please enter a valid doctor email.");
      return;
    }

    if (editingDoctor) {
      setDoctors((prev) =>
        prev.map((doctor) =>
          doctor.id === editingDoctor
            ? { ...doctor, ...doctorForm }
            : doctor
        )
      );
    } else {
      setDoctors((prev) => [
        ...prev,
        { ...doctorForm, id: Date.now() },
      ]);
    }

    setShowDoctorForm(false);
    setEditingDoctor(null);
    setDoctorForm(emptyDoctor);
    markChanged();
  };

  const confirmDeleteDoctor = () => {
    setDoctors((prev) =>
      prev.filter((doctor) => doctor.id !== deleteDoctor)
    );
    setDeleteDoctor(null);
    markChanged();
  };

  const handleSave = () => {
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

    if (
      finance.tax.trim() === "" ||
      !Number.isFinite(Number(finance.tax)) ||
      Number(finance.tax) < 0 ||
      Number(finance.tax) > 100
    ) {
      setMessage("Tax percentage must be between 0 and 100.");
      return;
    }

    if (!finance.invoicePrefix.trim()) {
      setMessage("Please enter an invoice prefix.");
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

    setSaved(true);
    setHasChanges(false);
    setMessage("Settings saved successfully.");

    setTimeout(() => {
      setSaved(false);
      setMessage("");
    }, 3500);
  };

  const active = sections.find(
    (item) => item.id === activeSection
  );

  const closeDoctorForm = () => {
    setShowDoctorForm(false);
    setEditingDoctor(null);
    setDoctorForm(emptyDoctor);
    setMessage("");
  };

  return (
    <div className="min-w-0 space-y-5 pb-6 sm:space-y-6 sm:pb-8">
      {/* Header */}
      <div className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <SettingsIcon size={15} />
            CLINIC CONFIGURATION
          </div>

          <h1 className="text-2xl font-bold text-[#173D2D] sm:text-2xl">
            Settings
          </h1>

          <p className="mt-1 max-w-xl text-sm leading-5 text-gray-500">
            Manage clinic information, staff and application preferences.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#173D2D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#244B35] sm:w-auto"
        >
          {saved ? <CheckCircle2 size={17} /> : <Save size={17} />}
          {saved ? "Saved Successfully" : "Save Changes"}
        </button>
      </div>

      {/* Status */}
      <div className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <div className="shrink-0 rounded-lg bg-emerald-50 p-2 text-emerald-700">
            <ShieldCheck size={19} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800">
              Clinic Settings
            </p>
            <p className="text-xs text-gray-500">
              Configure your workspace preferences.
            </p>
          </div>
        </div>

        <span
          className={`w-fit max-w-full rounded-full px-3 py-1.5 text-xs font-semibold ${
            hasChanges
              ? "bg-amber-50 text-amber-700"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {hasChanges ? "Unsaved Changes" : "All Changes Saved"}
        </span>
      </div>

      {/* Main Layout */}
      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-5">
        {/* Sidebar / Mobile Navigation */}
        <aside className="min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm lg:sticky lg:top-5">
          <p className="hidden px-3 pb-3 pt-2 text-xs font-semibold uppercase tracking-wider text-gray-400 lg:block">
            Preferences
          </p>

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
                  className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-xs font-medium transition sm:text-sm lg:w-full lg:gap-3 lg:py-3 ${
                    selected
                      ? "bg-[#EAF2EC] text-[#173D2D]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={17} className="shrink-0" />
                  {section.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 hidden rounded-lg bg-[#F3F6F1] p-3 lg:block">
            <p className="text-xs font-semibold text-[#173D2D]">
              VetCare Pro
            </p>
            <p className="mt-1 text-[11px] leading-5 text-gray-500">
              Veterinary Clinic Management System
            </p>
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0 space-y-5">
          {/* Message */}
          {message && (
            <div
              className={`flex min-w-0 items-start gap-2 rounded-lg border px-3 py-3 text-sm leading-5 sm:px-4 ${
                message.includes("successfully")
                  ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                  : "border-red-100 bg-red-50 text-red-600"
              }`}
            >
              {message.includes("successfully") ? (
                <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
              )}
              <span className="min-w-0 break-words">{message}</span>
            </div>
          )}

          {/* Clinic Profile */}
          {activeSection === "clinic" && (
            <SectionCard
              title="Clinic Profile"
              description="Update your veterinary clinic's basic information."
            >
              <div className="mb-6 flex min-w-0 flex-wrap items-center gap-3 rounded-xl bg-[#F3F6F1] p-3 sm:gap-4 sm:p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#173D2D] text-white sm:h-14 sm:w-14">
                  <Building2 size={25} />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="break-words text-sm font-semibold text-gray-800 sm:text-base">
                    {clinic.name || "Your Clinic"}
                  </h4>
                  <p className="mt-1 text-xs text-gray-500">
                    Clinic profile information
                  </p>
                </div>

                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-emerald-700 sm:text-xs">
                  Active Profile
                </span>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Clinic Name
                  <input
                    className={inputClass}
                    value={clinic.name}
                    onChange={(e) =>
                      updateClinic("name", e.target.value)
                    }
                    placeholder="Enter clinic name"
                  />
                </label>

                <label className={labelClass}>
                  Email Address
                  <span className="relative block">
                    <Mail
                      className="absolute left-3 top-4 text-gray-400"
                      size={16}
                    />
                    <input
                      type="email"
                      className={`${inputClass} pl-9`}
                      value={clinic.email}
                      onChange={(e) =>
                        updateClinic("email", e.target.value)
                      }
                      placeholder="clinic@example.com"
                    />
                  </span>
                </label>

                <label className={labelClass}>
                  Phone Number
                  <span className="relative block">
                    <Phone
                      className="absolute left-3 top-4 text-gray-400"
                      size={16}
                    />
                    <input
                      className={`${inputClass} pl-9`}
                      value={clinic.phone}
                      onChange={(e) =>
                        updateClinic("phone", e.target.value)
                      }
                      placeholder="03XX-XXXXXXX"
                    />
                  </span>
                </label>

                <label className={labelClass}>
                  Website
                  <span className="relative block">
                    <Globe
                      className="absolute left-3 top-4 text-gray-400"
                      size={16}
                    />
                    <input
                      className={`${inputClass} pl-9`}
                      value={clinic.website}
                      onChange={(e) =>
                        updateClinic("website", e.target.value)
                      }
                      placeholder="www.example.com"
                    />
                  </span>
                </label>

                <label className={`${labelClass} sm:col-span-2`}>
                  Clinic Address
                  <span className="relative block">
                    <MapPin
                      className="absolute left-3 top-4 text-gray-400"
                      size={16}
                    />
                    <input
                      className={`${inputClass} pl-9`}
                      value={clinic.address}
                      onChange={(e) =>
                        updateClinic("address", e.target.value)
                      }
                      placeholder="Clinic address"
                    />
                  </span>
                </label>
              </div>
            </SectionCard>
          )}

          {/* Doctors */}
          {activeSection === "doctors" && (
            <SectionCard
              title="Doctors Management"
              description="Manage doctors and their clinic contact information."
            >
              <div className="mb-4 flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-gray-700">
                    Registered Doctors
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {doctors.length} doctors in your clinic
                  </p>
                </div>

                <button
                  onClick={openAddDoctor}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#173D2D] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#244B35] sm:w-auto"
                >
                  <Plus size={15} />
                  Add Doctor
                </button>
              </div>

              <div className="space-y-3">
                {doctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-emerald-100 hover:bg-gray-50/50 sm:flex-row sm:items-center sm:p-4"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF2EC] text-[#173D2D]">
                        <Stethoscope size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="break-words text-sm font-semibold text-gray-800">
                          {doctor.name}
                        </h4>
                        <p className="mt-1 break-words text-xs text-gray-500">
                          {doctor.specialization}
                        </p>
                        <p className="mt-1 break-all text-xs leading-5 text-gray-400">
                          {doctor.phone || "No phone"} ·{" "}
                          {doctor.email || "No email"}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-1 border-t border-gray-100 pt-2 sm:border-0 sm:pt-0">
                      <button
                        onClick={() => openEditDoctor(doctor)}
                        className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        title="Edit doctor"
                        aria-label={`Edit ${doctor.name}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => setDeleteDoctor(doctor.id)}
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                        title="Delete doctor"
                        aria-label={`Delete ${doctor.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}

                {doctors.length === 0 && (
                  <div className="py-10 text-center">
                    <UserRound
                      size={30}
                      className="mx-auto mb-2 text-gray-300"
                    />
                    <p className="text-sm font-semibold text-gray-600">
                      No doctors added
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Add your first doctor to get started.
                    </p>
                  </div>
                )}
              </div>
            </SectionCard>
          )}

          {/* Working Hours */}
          {activeSection === "hours" && (
            <SectionCard
              title="Working Hours"
              description="Set your clinic's opening and closing hours."
            >
              <div className="mb-4 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-700">
                <Clock3 size={16} className="mt-0.5 shrink-0" />
                <span>
                  Configure daily working hours for your clinic.
                </span>
              </div>

              <div className="space-y-3">
                {hours.map((item, index) => (
                  <div
                    key={item.day}
                    className="grid min-w-0 grid-cols-2 items-center gap-3 rounded-lg border border-gray-100 p-3 sm:grid-cols-[90px_minmax(0,1fr)_minmax(0,1fr)_100px] sm:gap-3"
                  >
                    <p className="col-span-2 text-sm font-semibold text-gray-700 sm:col-span-1">
                      {item.day}
                    </p>

                    <div className="min-w-0">
                      <label className="text-[11px] text-gray-400">
                        Opening
                      </label>
                      <input
                        type="time"
                        disabled={item.off}
                        value={item.open}
                        onChange={(e) =>
                          updateHour(index, "open", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="min-w-0">
                      <label className="text-[11px] text-gray-400">
                        Closing
                      </label>
                      <input
                        type="time"
                        disabled={item.off}
                        value={item.close}
                        onChange={(e) =>
                          updateHour(index, "close", e.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <label className="col-span-2 flex min-h-8 items-center gap-2 text-xs font-medium text-gray-600 sm:col-span-1">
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
            </SectionCard>
          )}

          {/* Financial Settings */}
          {activeSection === "finance" && (
            <SectionCard
              title="Financial Settings"
              description="Configure your clinic's currency, tax and invoice details."
            >
              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Currency
                  <select
                    className={inputClass}
                    value={finance.currency}
                    onChange={(e) =>
                      updateFinance("currency", e.target.value)
                    }
                  >
                    <option value="PKR">PKR - Pakistani Rupee</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="AED">AED - UAE Dirham</option>
                  </select>
                </label>

                <label className={labelClass}>
                  Tax Percentage (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    className={inputClass}
                    value={finance.tax}
                    onChange={(e) =>
                      updateFinance("tax", e.target.value)
                    }
                  />
                </label>

                <label className={labelClass}>
                  Invoice Prefix
                  <input
                    className={inputClass}
                    value={finance.invoicePrefix}
                    maxLength={10}
                    onChange={(e) =>
                      updateFinance(
                        "invoicePrefix",
                        e.target.value.toUpperCase()
                      )
                    }
                    placeholder="VCP"
                  />
                </label>

                <div className="min-w-0">
                  <p className={labelClass}>Invoice Number Preview</p>
                  <div className="mt-1.5 flex min-w-0 items-center gap-2 rounded-lg border border-dashed border-emerald-200 bg-emerald-50 px-3 py-3">
                    <FileText
                      size={18}
                      className="shrink-0 text-emerald-700"
                    />
                    <span className="break-all text-sm font-bold text-[#173D2D]">
                      {finance.invoicePrefix || "VCP"}-2026-001
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-3 sm:p-4">
                <div className="flex items-start gap-2">
                  <Wallet
                    size={17}
                    className="mt-0.5 shrink-0 text-blue-700"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-blue-800">
                      Invoice Configuration
                    </p>
                    <p className="mt-1 text-xs leading-5 text-blue-700">
                      These settings define the preferred currency, tax
                      percentage and invoice prefix. Automatic invoice
                      generation will use these settings after backend
                      integration.
                    </p>
                  </div>
                </div>
              </div>
            </SectionCard>
          )}

          {/* System Preferences */}
          {activeSection === "system" && (
            <SectionCard
              title="System Preferences"
              description="Control notifications and general application preferences."
            >
              <div className="mb-5">
                <label className={labelClass}>
                  Date Format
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
                </label>
              </div>

              <div className="mb-3 flex items-center gap-2">
                <Bell size={17} className="shrink-0 text-emerald-700" />
                <h4 className="text-sm font-bold text-gray-800">
                  Notification Preferences
                </h4>
              </div>

              <div className="divide-y divide-gray-100">
                {[
                  {
                    key: "emailNotifications",
                    title: "Email Notifications",
                    description:
                      "Receive important clinic updates by email.",
                  },
                  {
                    key: "appointmentReminders",
                    title: "Appointment Reminders",
                    description:
                      "Enable reminders for upcoming appointments.",
                  },
                  {
                    key: "lowStockAlerts",
                    title: "Low Stock Alerts",
                    description:
                      "Get alerts when medicine stock is running low.",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex min-w-0 items-center justify-between gap-3 py-4"
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-gray-800">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs leading-5 text-gray-500">
                        {item.description}
                      </p>
                    </div>

                    <Toggle
                      checked={system[item.key]}
                      onChange={(value) =>
                        updateSystem(item.key, value)
                      }
                    />
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {/* Save Footer */}
          <div className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-gray-100 bg-white px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:px-5">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-800">
                {active?.label}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {hasChanges
                  ? "You have unsaved changes."
                  : "Your current settings are up to date."}
              </p>
            </div>

            <button
              onClick={handleSave}
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#173D2D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#244B35] sm:w-auto"
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </div>
      </div>

      {/* Doctor Add/Edit Modal */}
      {showDoctorForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-3 sm:items-center sm:p-5">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white p-4 shadow-xl sm:rounded-2xl sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-lg font-bold text-gray-800">
                  {editingDoctor ? "Edit Doctor" : "Add New Doctor"}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Enter doctor information below.
                </p>
              </div>

              <button
                onClick={closeDoctorForm}
                className="shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close doctor form"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4">
              <label className={labelClass}>
                Doctor Name *
                <input
                  className={inputClass}
                  value={doctorForm.name}
                  onChange={(e) =>
                    setDoctorForm({
                      ...doctorForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Dr. Full Name"
                />
              </label>

              <label className={labelClass}>
                Specialization *
                <input
                  className={inputClass}
                  value={doctorForm.specialization}
                  onChange={(e) =>
                    setDoctorForm({
                      ...doctorForm,
                      specialization: e.target.value,
                    })
                  }
                  placeholder="Veterinary Surgeon"
                />
              </label>

              <label className={labelClass}>
                Phone Number
                <input
                  className={inputClass}
                  value={doctorForm.phone}
                  onChange={(e) =>
                    setDoctorForm({
                      ...doctorForm,
                      phone: e.target.value,
                    })
                  }
                  placeholder="0300-1234567"
                />
              </label>

              <label className={labelClass}>
                Email Address
                <input
                  type="email"
                  className={inputClass}
                  value={doctorForm.email}
                  onChange={(e) =>
                    setDoctorForm({
                      ...doctorForm,
                      email: e.target.value,
                    })
                  }
                  placeholder="doctor@example.com"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={closeDoctorForm}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                onClick={handleDoctorSubmit}
                className="w-full rounded-lg bg-[#173D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#244B35] sm:w-auto"
              >
                {editingDoctor ? "Update Doctor" : "Add Doctor"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Doctor Confirmation */}
      {deleteDoctor !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-5">
          <div className="my-auto w-full max-w-sm rounded-xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h3 className="text-center text-lg font-bold text-gray-800">
              Delete Doctor?
            </h3>

            <p className="mt-2 text-center text-sm leading-5 text-gray-500">
              Are you sure you want to remove this doctor from the clinic?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={() => setDeleteDoctor(null)}
                className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDeleteDoctor}
                className="w-full rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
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
