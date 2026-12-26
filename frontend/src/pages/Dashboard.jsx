
import {
  CalendarDays,
  PawPrint,
  Wallet,
  FlaskConical,
  Pill,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  CheckCircle2,
  Activity,
} from "lucide-react";

import WelcomeBanner from "../components/dashboard/WelcomeBanner";
import StatsCards from "../components/dashboard/StatsCards";
import AppointmentsTable from "../components/dashboard/AppointmentsTable";
import RecentActivities from "../components/dashboard/RecentActivities";

const stats = [
  {
    title: "Total Patients",
    value: "248",
    change: "+12.5%",
    detail: "vs last month",
    icon: PawPrint,
    color: "bg-emerald-50 text-emerald-700",
    positive: true,
  },
  {
    title: "Today's Appointments",
    value: "18",
    change: "+4",
    detail: "vs yesterday",
    icon: CalendarDays,
    color: "bg-blue-50 text-blue-700",
    positive: true,
  },
  {
    title: "Monthly Revenue",
    value: "Rs. 185,400",
    change: "+8.2%",
    detail: "vs last month",
    icon: Wallet,
    color: "bg-amber-50 text-amber-700",
    positive: true,
  },
  {
    title: "Pending Payments",
    value: "Rs. 24,500",
    change: "6 invoices",
    detail: "awaiting payment",
    icon: Activity,
    color: "bg-rose-50 text-rose-700",
    positive: false,
  },
];

const revenueData = [
  { day: "Mon", revenue: 35 },
  { day: "Tue", revenue: 52 },
  { day: "Wed", revenue: 42 },
  { day: "Thu", revenue: 72 },
  { day: "Fri", revenue: 58 },
  { day: "Sat", revenue: 88 },
  { day: "Sun", revenue: 68 },
];

const appointments = [
  {
    time: "09:00 AM",
    pet: "Max",
    owner: "Ahmed Khan",
    service: "General Checkup",
    doctor: "Dr. Ali",
    status: "Completed",
    initials: "M",
  },
  {
    time: "10:30 AM",
    pet: "Luna",
    owner: "Sara Malik",
    service: "Vaccination",
    doctor: "Dr. Hassan",
    status: "In Progress",
    initials: "L",
  },
  {
    time: "12:00 PM",
    pet: "Rocky",
    owner: "Usman Ali",
    service: "Skin Treatment",
    doctor: "Dr. Ali",
    status: "Upcoming",
    initials: "R",
  },
  {
    time: "02:30 PM",
    pet: "Coco",
    owner: "Ayesha Noor",
    service: "Routine Checkup",
    doctor: "Dr. Sara",
    status: "Upcoming",
    initials: "C",
  },
];

const patients = [
  {
    name: "Max",
    owner: "Ahmed Khan",
    species: "Dog",
    date: "Today",
    color: "bg-orange-50 text-orange-700",
  },
  {
    name: "Luna",
    owner: "Sara Malik",
    species: "Cat",
    date: "Today",
    color: "bg-purple-50 text-purple-700",
  },
  {
    name: "Rocky",
    owner: "Usman Ali",
    species: "Dog",
    date: "Yesterday",
    color: "bg-blue-50 text-blue-700",
  },
];

const laboratory = [
  { name: "CBC Test", patient: "Max", status: "Completed" },
  { name: "Liver Function", patient: "Luna", status: "Pending" },
  { name: "Blood Glucose", patient: "Rocky", status: "In Progress" },
];

const medicines = [
  { name: "Amoxicillin 250mg", stock: 8, unit: "units left" },
  { name: "Vitamin B Complex", stock: 5, unit: "units left" },
  { name: "Calcium Syrup", stock: 12, unit: "units left" },
];

function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-bold text-[#142D23]">
          {title}
        </h2>
        <p className="mt-1 text-xs text-gray-500">
          {subtitle}
        </p>
      </div>

      {action}
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Completed: "bg-green-50 text-green-700",
    "In Progress": "bg-blue-50 text-blue-700",
    Pending: "bg-amber-50 text-amber-700",
    Upcoming: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        styles[status] || styles.Pending
      }`}
    >
      {status}
    </span>
  );
}

function RevenueChart() {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <SectionHeading
        title="Revenue Overview"
        subtitle="Weekly clinic revenue performance"
        action={
          <span className="rounded-lg bg-[#F3F6F1] px-3 py-2 text-xs font-semibold text-[#244B35]">
            This Week
          </span>
        }
      />

      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-xs text-gray-500">Total Revenue</p>
          <h3 className="mt-1 text-2xl font-bold text-[#142D23]">
            Rs. 48,650
          </h3>
        </div>

        <span className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
          <ArrowUpRight size={14} />
          12.8%
        </span>
      </div>

      <div className="flex h-44 items-end justify-between gap-3 border-b border-gray-100 px-1">
        {revenueData.map((item) => (
          <div
            key={item.day}
            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
          >
            <div
              className="w-full max-w-10 rounded-t-md bg-[#DDEBDD] transition-all hover:bg-[#3D8060]"
              style={{ height: `${item.revenue}%` }}
              title={`${item.day}: ${item.revenue}`}
            />

            <span className="pb-2 text-[11px] text-gray-400">
              {item.day}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-gray-400">
        Illustrative demo figures · PKR
      </p>
    </div>
  );
}

function AppointmentOverview() {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <SectionHeading
        title="Today's Schedule"
        subtitle="Your clinic appointment overview"
        action={
          <span className="rounded-lg bg-[#EAF2EC] px-3 py-1.5 text-xs font-semibold text-[#244B35]">
            18 Appointments
          </span>
        }
      />

      <div className="space-y-1">
        {appointments.map((item) => (
          <div
            key={item.pet}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg px-2 py-3 transition hover:bg-[#F7F9F6]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="w-16 shrink-0 text-xs font-semibold text-gray-500">
                {item.time}
              </div>

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2EC] text-sm font-bold text-[#244B35]">
                {item.initials}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800">
                  {item.pet}
                </p>

                <p className="truncate text-xs text-gray-400">
                  {item.owner} · {item.service}
                </p>
              </div>
            </div>

            <StatusBadge status={item.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const today = new Date().toLocaleDateString("en-PK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="dashboard-page space-y-6 pb-8">

      {/* Dashboard Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#3D8060]" />

            <p className="text-xs font-semibold uppercase tracking-wider text-[#3D8060]">
              Clinic Workspace
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#142D23]">
            Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor your clinic's daily operations and performance.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-gray-100 bg-white px-4 py-3 text-xs font-medium text-gray-600 shadow-sm sm:self-auto">
          <CalendarDays size={17} className="text-[#3D8060]" />
          <span>{today}</span>
        </div>
      </div>

      {/* Welcome Banner */}
      <WelcomeBanner />

      {/* Statistics */}
      <section>
        <SectionHeading
          title="Today's Performance"
          subtitle="A quick snapshot of your clinic"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500">
                    {item.title}
                  </p>

                  <div className={`rounded-lg p-1.5 ${item.color}`}>
                    <Icon size={18} />
                  </div>
                </div>

                <h3 className="mt-2 text-2xl font-bold text-[#142D23]">
                  {item.value}
                </h3>

                <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-400">
                  {item.positive ? (
                    <ArrowUpRight size={13} className="text-green-600" />
                  ) : (
                    <ArrowDownRight size={13} className="text-rose-500" />
                  )}

                  <span
                    className={
                      item.positive
                        ? "font-semibold text-green-700"
                        : "font-semibold text-rose-600"
                    }
                  >
                    {item.change}
                  </span>

                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Analytics */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <RevenueChart />
        <AppointmentOverview />
      </section>

      {/* Clinic Statistics */}
      <section>
        <SectionHeading
          title="Clinic Statistics"
          subtitle="Additional clinic performance indicators"
        />

        <StatsCards />
      </section>

      {/* Appointment Table */}
      <AppointmentsTable />

      {/* Patients and Laboratory */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Recent Patients */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <SectionHeading
            title="Recent Patients"
            subtitle="Recently registered animals"
            action={
              <PawPrint size={19} className="text-[#3D8060]" />
            }
          />

          <div className="space-y-3">
            {patients.map((patient) => (
              <div
                key={patient.name}
                className="flex items-center justify-between gap-3 rounded-lg p-2 hover:bg-[#F7F9F6]"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${patient.color}`}
                  >
                    {patient.name.charAt(0)}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {patient.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {patient.species} · {patient.owner}
                    </p>
                  </div>
                </div>

                <span className="text-[11px] text-gray-400">
                  {patient.date}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Laboratory Overview */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <SectionHeading
            title="Laboratory Overview"
            subtitle="Recent laboratory test activity"
            action={
              <FlaskConical size={19} className="text-[#3D8060]" />
            }
          />

          <div className="space-y-3">
            {laboratory.map((test) => (
              <div
                key={test.name}
                className="flex items-center justify-between gap-3 rounded-lg p-2 hover:bg-[#F7F9F6]"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {test.name}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Patient: {test.patient}
                  </p>
                </div>

                <StatusBadge status={test.status} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pharmacy Alerts */}
      <section className="rounded-xl border border-amber-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#142D23]">
              <Pill size={18} className="text-amber-600" />
              Pharmacy Stock Alerts
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Medicines that need stock attention
            </p>
          </div>

          <AlertTriangle size={20} className="text-amber-500" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {medicines.map((medicine) => (
            <div
              key={medicine.name}
              className="rounded-lg border border-amber-100 bg-amber-50/50 p-3"
            >
              <p className="text-sm font-semibold text-gray-800">
                {medicine.name}
              </p>

              <p className="mt-2 text-xs font-medium text-amber-700">
                Only {medicine.stock} {medicine.unit}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Activities */}
      <RecentActivities />

      {/* Footer */}
      <div className="flex items-center justify-center gap-2 py-2 text-[11px] text-gray-400">
        <CheckCircle2 size={13} className="text-[#3D8060]" />
        VetCare Pro · Veterinary Clinic Management
      </div>

    </div>
  );
}

export default Dashboard;
