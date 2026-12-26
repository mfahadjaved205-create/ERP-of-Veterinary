
import { useState } from "react";

import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  Search,
  Plus,
  PawPrint,
  UserRound,
  Stethoscope,
  X,
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  Ban,
  ClipboardCheck,
} from "lucide-react";

const initialAppointments = [
  {
    id: 1,
    pet: "Luna",
    species: "Dog",
    owner: "Ahmed Khan",
    doctor: "Dr. Ali",
    date: "24 Dec 2026",
    time: "09:30 AM",
    reason: "General Checkup",
    status: "Confirmed",
  },
  {
    id: 2,
    pet: "Rocky",
    species: "Cat",
    owner: "Sara Malik",
    doctor: "Dr. Hassan",
    date: "24 Dec 2026",
    time: "10:30 AM",
    reason: "Vaccination",
    status: "Pending",
  },
  {
    id: 3,
    pet: "Max",
    species: "Dog",
    owner: "Usman Ali",
    doctor: "Dr. Ali",
    date: "24 Dec 2026",
    time: "11:30 AM",
    reason: "Skin Treatment",
    status: "Confirmed",
  },
  {
    id: 4,
    pet: "Bella",
    species: "Rabbit",
    owner: "Ayesha Noor",
    doctor: "Dr. Hassan",
    date: "24 Dec 2026",
    time: "01:00 PM",
    reason: "Routine Checkup",
    status: "Cancelled",
  },
  {
    id: 5,
    pet: "Charlie",
    species: "Dog",
    owner: "Bilal Ahmed",
    doctor: "Dr. Ali",
    date: "24 Dec 2026",
    time: "02:30 PM",
    reason: "Dental Checkup",
    status: "Confirmed",
  },
];

const emptyForm = {
  pet: "",
  species: "Dog",
  owner: "",
  doctor: "",
  date: "",
  time: "",
  reason: "",
};

const statusStyle = {
  Confirmed: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Completed: "bg-blue-50 text-blue-700",
  Cancelled: "bg-red-50 text-red-600",
};

function Appointments() {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const [menuId, setMenuId] = useState(null);

  const today = new Date();

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openNewForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (appointment) => {
    const [day, month, year] = appointment.date.split(" ");
    const monthNumber = new Date(`${month} 1, ${year}`).getMonth() + 1;

    const formattedDate = `${year}-${String(monthNumber).padStart(2, "0")}-${day}`;

    const [time, period] = appointment.time.split(" ");
    let [hours, minutes] = time.split(":");

    let hourNumber = Number(hours);

    if (period === "PM" && hourNumber !== 12) hourNumber += 12;
    if (period === "AM" && hourNumber === 12) hourNumber = 0;

    const formattedTime = `${String(hourNumber).padStart(2, "0")}:${minutes}`;

    setFormData({
      pet: appointment.pet,
      species: appointment.species,
      owner: appointment.owner,
      doctor: appointment.doctor,
      date: formattedDate,
      time: formattedTime,
      reason: appointment.reason,
    });

    setEditingId(appointment.id);
    setShowForm(true);
    setMenuId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const formattedDate = new Date(
      `${formData.date}T00:00:00`
    ).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const formattedTime = new Date(
      `2000-01-01T${formData.time}`
    ).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (editingId) {
      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment.id === editingId
            ? {
                ...appointment,
                ...formData,
                date: formattedDate,
                time: formattedTime,
              }
            : appointment
        )
      );
    } else {
      const newAppointment = {
        id: Date.now(),
        ...formData,
        date: formattedDate,
        time: formattedTime,
        status: "Pending",
      };

      setAppointments((previous) => [newAppointment, ...previous]);
    }

    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const updateStatus = (id, status) => {
    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === id
          ? { ...appointment, status }
          : appointment
      )
    );

    setMenuId(null);
  };

  const deleteAppointment = () => {
    setAppointments((previous) =>
      previous.filter((appointment) => appointment.id !== deleteId)
    );

    setDeleteId(null);
    setMenuId(null);
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const searchText = search.toLowerCase();

    const matchesSearch = [
      appointment.pet,
      appointment.species,
      appointment.owner,
      appointment.doctor,
      appointment.reason,
      appointment.date,
    ].some((value) => value.toLowerCase().includes(searchText));

    const matchesStatus =
      filter === "All" || appointment.status === filter;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    {
      title: "Total Appointments",
      value: appointments.length,
      icon: CalendarDays,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Confirmed",
      value: appointments.filter((a) => a.status === "Confirmed").length,
      icon: CheckCircle2,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Pending",
      value: appointments.filter((a) => a.status === "Pending").length,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Completed",
      value: appointments.filter((a) => a.status === "Completed").length,
      icon: ClipboardCheck,
      color: "bg-indigo-50 text-indigo-700",
    },
  ];

  const fieldClass =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-[#FAFCF9] px-3 py-3 text-sm outline-none transition focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10 sm:px-4";

  return (
    <div className="flex min-w-0 flex-col gap-5 sm:gap-7">

      {/* Page Heading */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#3D8060] sm:text-sm">
            Clinic Management / Appointments
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#142D23] sm:text-3xl">
            Appointments
          </h1>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Manage and monitor your clinic appointments.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-green-950/10 transition hover:bg-[#326849] sm:w-auto"
        >
          <Plus size={18} />
          New Appointment
        </button>
      </div>

      {/* Statistics */}
      <section className="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="min-w-0 rounded-xl border border-gray-100 bg-white px-3 py-3 shadow-sm transition hover:shadow-md sm:px-4"
            >
              <div className={`inline-flex rounded-lg p-1.5 ${stat.color}`}>
                <Icon size={18} />
              </div>

              <h2 className="mt-2 text-2xl font-bold text-[#142D23]">
                {stat.value}
              </h2>

              <p className="break-words text-xs text-gray-400">
                {stat.title}
              </p>
            </div>
          );
        })}
      </section>

      {/* Appointment Table */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* Table Header and Filters */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#142D23] sm:text-lg">
              Appointment Schedule
            </h2>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              View and manage scheduled appointments.
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
            <div className="flex min-w-0 items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 sm:flex-1 lg:w-64 lg:flex-none">
              <Search size={18} className="shrink-0 text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search appointments..."
                className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-gray-400"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-[#3D8060] sm:w-auto"
            >
              <option value="All">All Status</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-[#F8FAF7]">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Patient</th>
                <th className="px-5 py-4">Owner</th>
                <th className="px-5 py-4">Veterinarian</th>
                <th className="px-5 py-4">Date & Time</th>
                <th className="px-5 py-4">Reason</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredAppointments.map((appointment) => (
                <tr
                  key={appointment.id}
                  className="transition hover:bg-[#F8FAF7]"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2E9] text-[#326849]">
                        <PawPrint size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[#142D23]">
                          {appointment.pet}
                        </p>
                        <p className="text-xs text-gray-400">
                          {appointment.species}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <UserRound size={16} className="text-gray-400" />
                      {appointment.owner}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Stethoscope size={16} className="text-[#3D8060]" />
                      {appointment.doctor}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="text-sm font-medium text-gray-700">
                      {appointment.date}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {appointment.time}
                    </p>
                  </td>

                  <td className="max-w-[180px] px-5 py-4 text-sm text-gray-600">
                    {appointment.reason}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle[appointment.status]}`}
                    >
                      {appointment.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="relative whitespace-nowrap px-5 py-4 text-right">
                    <button
                      type="button"
                      aria-label="Appointment actions"
                      aria-expanded={menuId === appointment.id}
                      onClick={() =>
                        setMenuId(menuId === appointment.id ? null : appointment.id)
                      }
                      className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-100"
                    >
                      <MoreHorizontal size={19} />
                    </button>

                    {menuId === appointment.id && (
                      <div className="absolute right-10 top-12 z-30 w-48 rounded-xl border border-gray-100 bg-white p-2 text-left shadow-xl">

                        <button
                          type="button"
                          onClick={() => openEditForm(appointment)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          <Pencil size={15} />
                          Edit Appointment
                        </button>

                        {appointment.status === "Pending" && (
                          <button
                            type="button"
                            onClick={() => updateStatus(appointment.id, "Confirmed")}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-emerald-700 hover:bg-emerald-50"
                          >
                            <Check size={15} />
                            Confirm
                          </button>
                        )}

                        {appointment.status !== "Completed" &&
                          appointment.status !== "Cancelled" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(appointment.id, "Completed")}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-blue-700 hover:bg-blue-50"
                            >
                              <ClipboardCheck size={15} />
                              Mark Completed
                            </button>
                          )}

                        {appointment.status !== "Cancelled" &&
                          appointment.status !== "Completed" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(appointment.id, "Cancelled")}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-amber-700 hover:bg-amber-50"
                            >
                              <Ban size={15} />
                              Cancel Appointment
                            </button>
                          )}

                        <div className="my-1 border-t border-gray-100" />

                        <button
                          type="button"
                          onClick={() => {
                            setDeleteId(appointment.id);
                            setMenuId(null);
                          }}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {filteredAppointments.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center">
                    <CalendarDays size={30} className="mx-auto text-gray-300" />

                    <p className="mt-3 text-sm font-medium text-gray-600">
                      No appointments found
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Try changing your search or filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-4 py-4 sm:px-5">
          <p className="text-xs text-gray-400">
            Showing {filteredAppointments.length} of {appointments.length} appointments.
          </p>
        </div>
      </section>

      {/* New / Edit Appointment Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102F23]/55 p-3 backdrop-blur-sm sm:p-4"
          onClick={() => {
            setShowForm(false);
            setEditingId(null);
          }}
        >
          <div
            className="flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-7 sm:py-5">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#3D8060] sm:text-xs">
                  Clinic Management
                </p>

                <h2 className="mt-1 text-lg font-bold text-[#142D23] sm:text-xl">
                  {editingId ? "Edit Appointment" : "New Appointment"}
                </h2>

                <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                  Enter the patient and appointment details.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close appointment form"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">

                <div className="mb-5">
                  <h3 className="text-sm font-bold text-[#244B35]">
                    Patient Information
                  </h3>
                  <div className="mt-2 h-px bg-gray-100" />
                </div>

                <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Pet Name *
                    </label>
                    <input
                      type="text"
                      name="pet"
                      required
                      value={formData.pet}
                      onChange={handleChange}
                      placeholder="Enter pet name"
                      className={fieldClass}
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Animal Type *
                    </label>
                    <select
                      name="species"
                      required
                      value={formData.species}
                      onChange={handleChange}
                      className={fieldClass}
                    >
                      {[
                        "Dog",
                        "Cat",
                        "Cow",
                        "Buffalo",
                        "Goat",
                        "Sheep",
                        "Horse",
                        "Rabbit",
                        "Bird",
                        "Other",
                      ].map((species) => (
                        <option key={species} value={species}>
                          {species}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Pet Owner *
                    </label>
                    <input
                      type="text"
                      name="owner"
                      required
                      value={formData.owner}
                      onChange={handleChange}
                      placeholder="Enter owner name"
                      className={fieldClass}
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Veterinarian *
                    </label>
                    <input
                      type="text"
                      name="doctor"
                      required
                      value={formData.doctor}
                      onChange={handleChange}
                      placeholder="Enter veterinarian name"
                      className={fieldClass}
                    />
                  </div>
                </div>

                <div className="mb-5 mt-7">
                  <h3 className="text-sm font-bold text-[#244B35]">
                    Appointment Details
                  </h3>
                  <div className="mt-2 h-px bg-gray-100" />
                </div>

                <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Appointment Date *
                    </label>
                    <input
                      type="date"
                      name="date"
                      required
                      min={minDate}
                      value={formData.date}
                      onChange={handleChange}
                      className={fieldClass}
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Appointment Time *
                    </label>
                    <input
                      type="time"
                      name="time"
                      required
                      value={formData.time}
                      onChange={handleChange}
                      className={fieldClass}
                    />
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Visit Reason *
                    </label>
                    <textarea
                      name="reason"
                      required
                      rows="3"
                      value={formData.reason}
                      onChange={handleChange}
                      placeholder="Describe the reason for appointment..."
                      className={`${fieldClass} resize-y`}
                    />
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-100 bg-white px-4 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormData(emptyForm);
                    setEditingId(null);
                  }}
                  className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#244B35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#326849]"
                >
                  <CalendarDays size={17} />
                  {editingId ? "Save Changes" : "Create Appointment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#102F23]/55 p-3 backdrop-blur-sm sm:p-4"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-[#142D23]">
              Delete Appointment?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete this appointment? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Keep Appointment
              </button>

              <button
                type="button"
                onClick={deleteAppointment}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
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

export default Appointments;
