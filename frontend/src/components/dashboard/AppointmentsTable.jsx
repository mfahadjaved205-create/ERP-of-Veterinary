
import { CalendarDays, Clock, ArrowUpRight } from "lucide-react";

const appointments = [
  {
    time: "09:00 AM",
    pet: "Max",
    type: "Golden Retriever",
    owner: "Ahmed Khan",
    doctor: "Dr. Sarah",
    reason: "General Checkup",
    status: "Confirmed",
  },
  {
    time: "10:30 AM",
    pet: "Luna",
    type: "Persian Cat",
    owner: "Fatima Ali",
    doctor: "Dr. James",
    reason: "Vaccination",
    status: "In Progress",
  },
  {
    time: "11:45 AM",
    pet: "Rocky",
    type: "German Shepherd",
    owner: "Usman Malik",
    doctor: "Dr. Sarah",
    reason: "Dental Checkup",
    status: "Pending",
  },
  {
    time: "01:00 PM",
    pet: "Bella",
    type: "Labrador",
    owner: "Ayesha Noor",
    doctor: "Dr. James",
    reason: "Follow-up",
    status: "Confirmed",
  },
];

const statusStyles = {
  Confirmed: "bg-emerald-50 text-emerald-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Pending: "bg-amber-50 text-amber-700",
};

function AppointmentsTable() {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <CalendarDays size={19} className="shrink-0 text-[#3D8060]" />
            <h2 className="text-base font-bold text-[#142D23] sm:text-lg">
              Today's Appointments
            </h2>
          </div>

          <p className="mt-1 text-xs text-gray-400 sm:text-sm">
            Your clinic's daily appointment schedule
          </p>
        </div>

        <button
          type="button"
          className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#3D8060] transition hover:text-[#142D23] sm:text-sm"
        >
          View All
          <ArrowUpRight size={15} />
        </button>
      </div>

      {/* Responsive Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="bg-[#F8FAF7] text-[11px] uppercase tracking-wider text-gray-500 sm:text-xs">
              <th className="px-4 py-3 font-semibold sm:px-5">Time</th>
              <th className="px-4 py-3 font-semibold sm:px-5">Patient</th>
              <th className="px-4 py-3 font-semibold sm:px-5">Owner</th>
              <th className="px-4 py-3 font-semibold sm:px-5">Veterinarian</th>
              <th className="px-4 py-3 font-semibold sm:px-5">Reason</th>
              <th className="px-4 py-3 font-semibold sm:px-5">Status</th>
            </tr>
          </thead>

          <tbody>
            {appointments.map((appointment) => (
              <tr
                key={appointment.pet}
                className="border-t border-gray-100 transition-colors hover:bg-[#F8FAF7]"
              >
                <td className="whitespace-nowrap px-4 py-4 sm:px-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#244B35] sm:text-sm">
                    <Clock size={14} className="shrink-0 text-gray-400" />
                    {appointment.time}
                  </div>
                </td>

                <td className="px-4 py-4 sm:px-5">
                  <p className="text-sm font-semibold text-[#142D23]">
                    {appointment.pet}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {appointment.type}
                  </p>
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600 sm:px-5 sm:text-sm">
                  {appointment.owner}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600 sm:px-5 sm:text-sm">
                  {appointment.doctor}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-600 sm:px-5 sm:text-sm">
                  {appointment.reason}
                </td>

                <td className="px-4 py-4 sm:px-5">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-semibold sm:text-xs ${statusStyles[appointment.status]}`}
                  >
                    {appointment.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 bg-[#FBFCFA] px-4 py-3 sm:px-6">
        <p className="text-[11px] leading-relaxed text-gray-400 sm:text-xs">
          Preview data only — live appointments will be loaded from your backend later.
        </p>
      </div>

    </section>
  );
}

export default AppointmentsTable;
