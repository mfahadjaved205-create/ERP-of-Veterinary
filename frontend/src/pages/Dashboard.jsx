
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  PawPrint,
  Users,
  FileText,
  UserRound,
  Clock3,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  Stethoscope,
  ClipboardList,
} from "lucide-react";

import api from "../api/axios";
import WelcomeBanner from "../components/dashboard/WelcomeBanner";

const formatDate = (value, includeTime = false) => {
  if (!value) return "Date not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date not available";

  return date.toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(includeTime && {
      hour: "2-digit",
      minute: "2-digit",
    }),
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "Completed":
      return "bg-green-50 text-green-700";
    case "Cancelled":
      return "bg-red-50 text-red-600";
    case "Scheduled":
      return "bg-blue-50 text-blue-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-[#142D23]">
          {title}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {subtitle}
        </p>
      </div>

      {action}
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, color, to }) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-gray-600">
          {title}
        </p>

        <div className={`rounded-xl p-2 ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between">
        <div>
          <h3 className="text-3xl font-bold tracking-tight text-[#142D23]">
            {value ?? 0}
          </h3>

          <p className="mt-1 text-xs font-medium text-gray-400">
            {subtitle}
          </p>
        </div>

        <ArrowUpRight
          size={18}
          className="mb-1 text-gray-300 transition group-hover:text-[#3D8060]"
        />
      </div>
    </Link>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-[#F7F9F6] px-4 py-8 text-center">
      <div className="mb-2 rounded-full bg-[#EAF2E9] p-3">
        <ClipboardList size={23} className="text-[#3D8060]" />
      </div>

      <p className="text-base font-semibold text-gray-700">
        No records available
      </p>

      <p className="mt-1 text-sm text-gray-500">
        {message}
      </p>
    </div>
  );
}

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard/stats");

      if (response.data?.success) {
        setDashboardData(response.data.data);
      } else {
        setError(
          response.data?.message || "Unable to load dashboard data."
        );
      }
    } catch (err) {
      console.error("Dashboard API Error:", err);

      setError(
        err.response?.data?.message ||
          "Dashboard data could not be loaded. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const today = new Date().toLocaleDateString("en-PK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const data = dashboardData || {};

  const mainStats = [
    {
      title: "Total Pet Owners",
      value: data.totalOwners,
      subtitle: "Registered owners",
      icon: Users,
      color: "bg-emerald-50 text-emerald-700",
      to: "/owners",
    },
    {
      title: "Registered Animals",
      value: data.totalAnimals,
      subtitle: "Total animal records",
      icon: PawPrint,
      color: "bg-blue-50 text-blue-700",
      to: "/animals",
    },
    {
      title: "Today's Appointments",
      value: data.todayAppointments,
      subtitle: "Appointments today",
      icon: CalendarDays,
      color: "bg-amber-50 text-amber-700",
      to: "/appointments",
    },
    {
      title: "Medical Visits",
      value: data.totalVisits,
      subtitle: "Total recorded visits",
      icon: Stethoscope,
      color: "bg-purple-50 text-purple-700",
      to: "/visits",
    },
  ];

  const secondaryStats = [
    {
      title: "Prescriptions",
      value: data.totalPrescriptions,
      icon: FileText,
      color: "text-blue-700 bg-blue-50",
      to: "/prescriptions",
    },
    {
      title: "Total Staff",
      value: data.totalStaff,
      icon: UserRound,
      color: "text-emerald-700 bg-emerald-50",
      to: "/staff",
    },
    {
      title: "Scheduled",
      value: data.scheduledAppointments,
      icon: Clock3,
      color: "text-amber-700 bg-amber-50",
      to: "/appointments",
    },
    {
      title: "Completed",
      value: data.completedAppointments,
      icon: CheckCircle2,
      color: "text-green-700 bg-green-50",
      to: "/appointments",
    },
  ];

  return (
    <div className="dashboard-page space-y-6 pb-8">

      {/* Dashboard Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#3D8060]" />

            <p className="text-sm font-bold uppercase tracking-wider text-[#3D8060]">
              Clinic Workspace
            </p>
          </div>

          <h1 className="text-[28px] font-bold tracking-tight text-[#142D23]">
            Dashboard Overview
          </h1>

          <p className="mt-1 text-base text-gray-500">
            Monitor your clinic's daily activities and records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-4 py-3 text-sm font-medium text-gray-600 shadow-sm">
            <CalendarDays size={17} className="text-[#3D8060]" />
            {today}
          </div>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-[#244B35] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#173D2D] disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Welcome Banner */}
      <WelcomeBanner />

      {/* Loading */}
      {loading && !dashboardData && (
        <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
          <RefreshCw
            size={27}
            className="mx-auto animate-spin text-[#3D8060]"
          />
          <p className="mt-3 text-base font-medium text-gray-500">
            Loading clinic dashboard...
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-base text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>

          <button
            onClick={fetchDashboardData}
            className="self-start rounded-lg bg-white px-3 py-2 text-sm font-semibold text-red-700 shadow-sm hover:bg-red-100 sm:self-auto"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Dashboard Content */}
      {dashboardData && (
        <>
          {/* Main Statistics */}
          <section>
            <SectionHeading
              title="Clinic Overview"
              subtitle="Live statistics from your clinic records"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {mainStats.map((item) => (
                <StatCard key={item.title} {...item} />
              ))}
            </div>
          </section>

          {/* Secondary Statistics */}
          <section>
            <SectionHeading
              title="Additional Statistics"
              subtitle="Appointments, prescriptions and staff overview"
            />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {secondaryStats.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    to={item.to}
                    key={item.title}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className={`rounded-xl p-2.5 ${item.color}`}>
                      <Icon size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-600">
                        {item.title}
                      </p>

                      <p className="mt-1 text-2xl font-bold text-[#142D23]">
                        {item.value ?? 0}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Recent Appointments */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <SectionHeading
              title="Recent Appointments"
              subtitle="Latest appointments recorded in your clinic"
              action={
                <Link
                  to="/appointments"
                  className="text-sm font-semibold text-[#3D8060] hover:text-[#173D2D]"
                >
                  View All →
                </Link>
              }
            />

            {data.recentAppointments?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-bold uppercase tracking-wide text-gray-400">
                      <th className="px-3 py-3">Animal</th>
                      <th className="px-3 py-3">Owner</th>
                      <th className="px-3 py-3">Veterinarian</th>
                      <th className="px-3 py-3">Date</th>
                      <th className="px-3 py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.recentAppointments.map((item) => (
                      <tr
                        key={item._id}
                        className="border-b border-gray-50 last:border-0 hover:bg-[#F8FAF7]"
                      >
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <div className="rounded-lg bg-[#EAF2E9] p-2 text-[#3D8060]">
                              <PawPrint size={17} />
                            </div>

                            <div>
                              <p className="text-base font-semibold text-gray-800">
                                {item.animal?.name || item.animal?.species || "Animal"}
                              </p>
                              <p className="text-xs text-gray-400">
                                {item.reason || "Appointment"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3 text-base text-gray-600">
                          {item.owner?.name || "—"}
                        </td>

                        <td className="px-3 py-3 text-base text-gray-600">
                          {item.veterinarian || "—"}
                        </td>

                        <td className="px-3 py-3 text-sm text-gray-500">
                          {formatDate(item.appointmentDate, true)}
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(item.status)}`}
                          >
                            {item.status || "Unknown"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState message="New appointments will appear here." />
            )}
          </section>

          {/* Medical Visits and Prescriptions */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

            {/* Recent Medical Visits */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <SectionHeading
                title="Recent Medical Visits"
                subtitle="Latest medical visit records"
                action={
                  <Link
                    to="/visits"
                    className="text-sm font-semibold text-[#3D8060] hover:text-[#173D2D]"
                  >
                    View All →
                  </Link>
                }
              />

              {data.recentVisits?.length > 0 ? (
                <div className="space-y-2">
                  {data.recentVisits.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-[#F7F9F6]"
                    >
                      <div className="rounded-xl bg-[#EAF2E9] p-2.5 text-[#3D8060]">
                        <Stethoscope size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-semibold text-gray-800">
                          {item.animal?.name || item.animal?.species || "Animal"}
                          <span className="font-normal text-gray-400">
                            {" "}· {item.owner?.name || "Unknown Owner"}
                          </span>
                        </p>

                        <p className="mt-1 truncate text-sm text-gray-500">
                          {item.diagnosis || item.symptoms || "Medical visit"}
                        </p>
                      </div>

                      <span className="shrink-0 text-xs text-gray-400">
                        {formatDate(item.visitDate)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState message="Medical visits will appear here." />
              )}
            </div>

            {/* Recent Prescriptions */}
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <SectionHeading
                title="Recent Prescriptions"
                subtitle="Latest prescriptions issued"
                action={
                  <Link
                    to="/prescriptions"
                    className="text-sm font-semibold text-[#3D8060] hover:text-[#173D2D]"
                  >
                    View All →
                  </Link>
                }
              />

              {data.recentPrescriptions?.length > 0 ? (
                <div className="space-y-2">
                  {data.recentPrescriptions.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-[#F7F9F6]"
                    >
                      <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                        <FileText size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-semibold text-gray-800">
                          {item.animal?.name || item.animal?.species || "Animal"}
                          <span className="font-normal text-gray-400">
                            {" "}· {item.owner?.name || "Unknown Owner"}
                          </span>
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {item.medicines?.length || 0} prescribed medicines
                        </p>
                      </div>

                      <span className="shrink-0 text-xs text-gray-400">
                        {formatDate(item.prescriptionDate)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState message="Prescriptions will appear here." />
              )}
            </div>
          </section>
        </>
      )}

      {/* Footer */}
      <div className="flex items-center justify-center gap-2 py-2 text-xs text-gray-400">
        <CheckCircle2 size={14} className="text-[#3D8060]" />
        VetCare Pro · Veterinary Clinic Management
      </div>

    </div>
  );
}

export default Dashboard;
