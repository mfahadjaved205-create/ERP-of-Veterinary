
import {
  UserPlus,
  CalendarCheck,
  Pill,
  CreditCard,
  PawPrint,
  Clock,
} from "lucide-react";

const activities = [
  {
    title: "New pet owner registered",
    description: "Ahmed Khan registered his pet Max.",
    time: "10 minutes ago",
    icon: UserPlus,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "Appointment confirmed",
    description: "Luna's vaccination appointment confirmed.",
    time: "35 minutes ago",
    icon: CalendarCheck,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Prescription created",
    description: "A new prescription was created for Rocky.",
    time: "1 hour ago",
    icon: Pill,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Payment received",
    description: "Payment received for Bella's treatment.",
    time: "2 hours ago",
    icon: CreditCard,
    color: "bg-amber-100 text-amber-700",
  },
  {
    title: "New animal registered",
    description: "A new patient profile was added to the clinic.",
    time: "3 hours ago",
    icon: PawPrint,
    color: "bg-pink-100 text-pink-700",
  },
];

function RecentActivities() {
  return (
    <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 lg:p-6">

      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#142D23] sm:text-lg">
            Recent Activities
          </h2>
          <p className="mt-1 text-xs text-gray-400 sm:text-sm">
            Latest updates from your clinic
          </p>
        </div>

        <Clock size={19} className="shrink-0 text-[#3D8060]" />
      </div>

      {/* Activity List */}
      <div className="space-y-5 sm:space-y-6">
        {activities.map((activity, index) => {
          const Icon = activity.icon;

          return (
            <div
              key={index}
              className="group flex min-w-0 items-start gap-3 sm:gap-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${activity.color}`}
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="break-words text-sm font-semibold leading-snug text-[#142D23]">
                  {activity.title}
                </h3>

                <p className="mt-1 break-words text-xs leading-relaxed text-gray-500">
                  {activity.description}
                </p>

                <p className="mt-2 text-[11px] text-gray-400">
                  {activity.time}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-6 border-t border-gray-100 pt-4">
        <p className="text-[11px] leading-relaxed text-gray-400 sm:text-xs">
          Preview data only — live activities will be connected later.
        </p>
      </div>

    </section>
  );
}

export default RecentActivities;
