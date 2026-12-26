
import {
  Users,
  PawPrint,
  Stethoscope,
  UserRoundCheck,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

const stats = [
  {
    title: "Total Pet Owners",
    value: "128",
    change: "+12.5%",
    positive: true,
    icon: Users,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-700",
  },
  {
    title: "Registered Animals",
    value: "246",
    change: "+8.2%",
    positive: true,
    icon: PawPrint,
    iconBg: "bg-green-50",
    iconColor: "text-green-700",
  },
  {
    title: "Medical Visits",
    value: "34",
    change: "+5.4%",
    positive: true,
    icon: Stethoscope,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-700",
  },
  {
    title: "Active Doctors",
    value: "6",
    change: "-2.4%",
    positive: false,
    icon: UserRoundCheck,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-700",
  },
];

function StatsCards() {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-4">
      {stats.map((item, index) => {
        const Icon = item.icon;
        const TrendIcon = item.positive ? TrendingUp : TrendingDown;

        return (
          <div
            key={item.title}
            className="group min-w-0 rounded-xl border border-gray-100 bg-white px-3 py-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md sm:px-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${item.iconBg}`}
              >
                <Icon size={18} className={item.iconColor} />
              </div>

              <div
                className={`flex shrink-0 items-center gap-1 text-[11px] font-semibold sm:text-xs ${
                  item.positive ? "text-emerald-600" : "text-red-500"
                }`}
              >
                <TrendIcon size={13} />
                {item.change}
              </div>
            </div>

            <div className="mt-3 min-w-0">
              <p className="break-words text-xs font-medium text-gray-500">
                {item.title}
              </p>

              <h3 className="mt-1 text-2xl font-bold text-[#142D23]">
                {item.value}
              </h3>
            </div>

            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#3D8060] transition-all duration-700 group-hover:opacity-70"
                style={{ width: `${65 + index * 8}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default StatsCards;
