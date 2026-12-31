
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

import {
  DollarSign,
  CalendarDays,
  PawPrint,
  FlaskConical,
  Pill,
  Download,
  FileSpreadsheet,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  Receipt,
  Printer,
  BarChart3,
  Filter,
  RefreshCw,
  Package,
  AlertTriangle,
  CreditCard,
} from "lucide-react";

const money = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

const today = new Date();

const todayString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

const getDateRange = (type) => {
  const end = new Date();
  const start = new Date();

  if (type === "Weekly") {
    start.setDate(start.getDate() - 6);
  } else if (type === "Monthly") {
    start.setDate(1);
  } else if (type === "Yearly") {
    start.setMonth(0, 1);
  }

  const format = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  return {
    start: format(start),
    end: format(end),
  };
};

export default function Reports() {
  const initialRange = getDateRange("Yearly");

  const [period, setPeriod] = useState("Yearly");
  const [startDate, setStartDate] = useState(initialRange.start);
  const [endDate, setEndDate] = useState(initialRange.end);

  const [revenueSummary, setRevenueSummary] = useState({});
  const [revenueData, setRevenueData] = useState([]);
  const [appointmentData, setAppointmentData] = useState({});
  const [patientData, setPatientData] = useState({
    total: 0,
    species: [],
  });
  const [labData, setLabData] = useState({});
  const [stockData, setStockData] = useState([]);
  const [stockCount, setStockCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [purchaseData, setPurchaseData] = useState({});
  const [outstandingData, setOutstandingData] = useState({
    count: 0,
    totalOutstanding: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load real reports from backend
  useEffect(() => {
    let isMounted = true;

    const loadReports = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          startDate,
          endDate,
        };

        const [
          revenueRes,
          appointmentRes,
          patientRes,
          labRes,
          stockRes,
          purchaseRes,
          outstandingRes,
        ] = await Promise.all([
          api.get("/reports/revenue", { params }),
          api.get("/reports/appointments", { params }),
          api.get("/reports/patients"),
          api.get("/reports/laboratory", { params }),
          api.get("/reports/stock"),
          api.get("/reports/purchases", { params }),
          api.get("/reports/outstanding"),
        ]);

        if (!isMounted) return;

        const revenue = revenueRes.data?.data || {};
        const appointments = appointmentRes.data?.data || {};
        const patients = patientRes.data?.data || {};
        const laboratory = labRes.data?.data || {};
        const stock = stockRes.data || {};
        const purchases = purchaseRes.data?.data || {};
        const outstanding = outstandingRes.data || {};

        setRevenueSummary(revenue.summary || {});
        setRevenueData(revenue.monthly || []);
        setAppointmentData(appointments);
        setPatientData({
          total: patients.total || 0,
          species: patients.species || [],
        });
        setLabData(laboratory);
        setStockData(stock.data || []);
        setStockCount(stock.count || 0);
        setLowStockCount(stock.lowStockCount || 0);
        setPurchaseData(purchases);
        setOutstandingData({
          count: outstanding.count || 0,
          totalOutstanding: outstanding.totalOutstanding || 0,
        });
      } catch (err) {
        if (!isMounted) return;

        console.error("Reports loading error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load reports. Please try again."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadReports();

    return () => {
      isMounted = false;
    };
  }, [startDate, endDate]);

  // Revenue chart data
  const filteredRevenue = useMemo(() => {
    return revenueData.map((item) => {
      const monthNumber = item._id?.month || 1;
      const year = item._id?.year || "";

      const monthName = new Date(
        year,
        monthNumber - 1,
        1
      ).toLocaleString("en-US", { month: "short" });

      return {
        month: `${monthName} ${year}`,
        revenue: Number(item.totalBilled || 0),
        received: Number(item.totalReceived || 0),
      };
    });
  }, [revenueData]);

  const totalRevenue = Number(revenueSummary.totalBilled || 0);
  const totalReceived = Number(revenueSummary.totalReceived || 0);

  const totalAppointments = appointmentData.total || 0;
  const totalPatients = patientData.total || 0;
  const totalLabTests = labData.total || 0;

  const maxRevenue = Math.max(
    ...filteredRevenue.map((item) => item.revenue),
    1
  );

  // Real operational report rows
  const reportData = [
    {
      category: "Appointments",
      total: appointmentData.total || 0,
      completed: appointmentData.Completed || 0,
      pending: appointmentData.Scheduled || 0,
      cancelled: appointmentData.Cancelled || 0,
    },
    {
      category: "Laboratory Tests",
      total: labData.total || 0,
      completed: labData.Completed || 0,
      pending:
        (labData.Pending || 0) + (labData["In Progress"] || 0),
      cancelled: labData.Cancelled || 0,
    },
  ];

  const completedActivities = reportData.reduce(
    (sum, item) => sum + item.completed,
    0
  );

  const totalActivities = reportData.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const completionRate = totalActivities
    ? Math.round((completedActivities / totalActivities) * 100)
    : 0;

  // Species report
  const speciesData = patientData.species.map((item) => ({
    name: item._id || "Other",
    count: item.count || 0,
  }));

  const filteredRangeLabel = `${startDate} to ${endDate}`;

  const handlePeriodChange = (value) => {
    setPeriod(value);

    if (value !== "Custom") {
      const range = getDateRange(value);
      setStartDate(range.start);
      setEndDate(range.end);
    }
  };

  const handleReset = () => {
    const range = getDateRange("Yearly");

    setPeriod("Yearly");
    setStartDate(range.start);
    setEndDate(range.end);
  };

  // Export actual backend data
  const exportCSV = () => {
    const rows = [
      ["VetCare Pro - Clinic Reports"],
      ["Report Period", period],
      ["Start Date", startDate],
      ["End Date", endDate],
      [],
      ["Revenue Report"],
      ["Month", "Billed Revenue", "Received Revenue"],
      ...filteredRevenue.map((item) => [
        item.month,
        item.revenue,
        item.received,
      ]),
      ["Total Billed", totalRevenue],
      ["Total Received", totalReceived],
      [],
      ["Operational Reports"],
      ["Department", "Total", "Completed", "Pending", "Cancelled"],
      ...reportData.map((item) => [
        item.category,
        item.total,
        item.completed,
        item.pending,
        item.cancelled,
      ]),
      [],
      ["Patient Species Report"],
      ["Species", "Patients"],
      ...speciesData.map((item) => [item.name, item.count]),
      [],
      ["Pharmacy Stock Report"],
      ["Total Medicines", stockCount],
      ["Low Stock Medicines", lowStockCount],
      [],
      ["Purchase Report"],
      ["Total Purchases", purchaseData.totalPurchases || 0],
      ["Purchase Amount", purchaseData.totalPurchaseAmount || 0],
      ["Amount Paid", purchaseData.totalPaid || 0],
      [],
      ["Outstanding Payments"],
      ["Outstanding Invoices", outstandingData.count],
      ["Outstanding Amount", outstandingData.totalOutstanding],
      [],
      ["Overall Completion Rate", `${completionRate}%`],
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `VetCare-Pro-Reports-${startDate}-to-${endDate}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-w-0 space-y-5 pb-6 sm:space-y-6 sm:pb-8">
      <style>
        {`
          @media print {
            body {
              background: white !important;
            }

            button,
            select,
            input,
            .no-print {
              display: none !important;
            }

            .report-print {
              box-shadow: none !important;
              border: 1px solid #ddd !important;
              break-inside: avoid;
            }
          }
        `}
      </style>

      {/* Header */}
      <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <BarChart3 size={15} />
            CLINIC PERFORMANCE
          </div>

          <h1 className="text-xl font-bold text-[#173D2D] sm:text-2xl">
            Reports & Analytics
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor clinic performance and business activities.
          </p>
        </div>

        <div className="no-print grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 sm:px-4"
          >
            <Printer size={17} />
            Print
          </button>

          <button
            onClick={exportCSV}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#173D2D] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24563E] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Date Filter */}
      <div className="report-print min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
            <Filter size={17} />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-bold text-gray-800">
              Report Filters
            </h2>
            <p className="text-xs text-gray-400">
              Select a reporting period or custom date range.
            </p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-end">
          <div className="min-w-0 lg:w-48">
            <label className="mb-1.5 block text-xs font-semibold text-gray-600">
              Report Period
            </label>

            <select
              value={period}
              onChange={(e) => handlePeriodChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600"
            >
              <option>Daily</option>
              <option>Weekly</option>
              <option>Monthly</option>
              <option>Yearly</option>
              <option>Custom</option>
            </select>
          </div>

          <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                Start Date
              </label>

              <input
                type="date"
                value={startDate}
                max={endDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPeriod("Custom");
                }}
                className="w-full min-w-0 rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div className="min-w-0">
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                End Date
              </label>

              <input
                type="date"
                value={endDate}
                min={startDate}
                max={todayString}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPeriod("Custom");
                }}
                className="w-full min-w-0 rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <button
            onClick={handleReset}
            className="no-print flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 lg:w-auto"
          >
            <RefreshCw size={15} />
            Reset
          </button>
        </div>

        <div className="mt-3 flex min-w-0 flex-col items-start justify-between gap-2 border-t border-gray-100 pt-3 sm:flex-row sm:flex-wrap sm:items-center">
          <p className="break-all text-xs text-gray-500">
            <CalendarDays size={13} className="mr-1 inline" />
            Selected Range: {filteredRangeLabel}
          </p>

          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {period} Report
          </span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Reports could not be loaded</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-4 py-4 text-sm text-gray-500 shadow-sm">
          <RefreshCw size={17} className="animate-spin text-emerald-700" />
          Loading live clinic reports...
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="report-print min-w-0 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Total Revenue</p>
            <div className="shrink-0 rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
              <DollarSign size={18} />
            </div>
          </div>
          <h2 className="mt-1 break-words text-xl font-bold text-gray-800 sm:text-2xl">
            {money(totalRevenue)}
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Billed in selected date range
          </p>
        </div>

        <div className="report-print min-w-0 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Appointments</p>
            <div className="shrink-0 rounded-lg bg-blue-50 p-1.5 text-blue-600">
              <CalendarDays size={18} />
            </div>
          </div>
          <h2 className="mt-1 text-2xl font-bold text-gray-800">
            {totalAppointments}
          </h2>
          <p className="mt-1 text-xs text-gray-400">Actual appointments</p>
        </div>

        <div className="report-print min-w-0 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Total Patients</p>
            <div className="shrink-0 rounded-lg bg-purple-50 p-1.5 text-purple-600">
              <PawPrint size={18} />
            </div>
          </div>
          <h2 className="mt-1 text-2xl font-bold text-gray-800">
            {totalPatients}
          </h2>
          <p className="mt-1 text-xs text-gray-400">Registered animals</p>
        </div>

        <div className="report-print min-w-0 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">Lab Tests</p>
            <div className="shrink-0 rounded-lg bg-amber-50 p-1.5 text-amber-600">
              <FlaskConical size={18} />
            </div>
          </div>
          <h2 className="mt-1 text-2xl font-bold text-gray-800">
            {totalLabTests}
          </h2>
          <p className="mt-1 text-xs text-gray-400">Actual laboratory tests</p>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="report-print min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-5">
        <div className="mb-5 flex min-w-0 flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-800">Revenue Overview</h2>
            <p className="mt-1 text-xs text-gray-400">
              Monthly billed revenue in PKR
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs text-gray-400">Total Received</p>
            <p className="break-words text-lg font-bold text-[#173D2D]">
              {money(totalReceived)}
            </p>
          </div>
        </div>

        {filteredRevenue.length > 0 ? (
          <div className="flex h-56 min-w-0 items-end justify-around gap-2 overflow-x-auto border-b border-gray-200 px-1 sm:gap-3 sm:px-2">
            {filteredRevenue.map((item) => (
              <div
                key={item.month}
                className="flex h-full min-w-[42px] flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="whitespace-nowrap text-[10px] font-medium text-gray-500 sm:text-xs">
                  {(item.revenue / 1000).toFixed(0)}k
                </span>

                <div
                  title={money(item.revenue)}
                  className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-[#173D2D] to-[#5A9A75] transition-all duration-300 hover:opacity-80"
                  style={{
                    height: `${(item.revenue / maxRevenue) * 70}%`,
                    minHeight: "8px",
                  }}
                />

                <span className="pb-2 text-[10px] font-medium text-gray-500 sm:text-xs">
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-56 flex-col items-center justify-center text-center">
            <BarChart3 size={35} className="mb-2 text-gray-300" />
            <p className="text-sm font-semibold text-gray-600">
              No revenue data found
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Try selecting another date range.
            </p>
          </div>
        )}
      </div>

      {/* Operational Reports */}
      <div className="report-print min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-3 sm:flex-row sm:items-center sm:p-4">
          <div className="min-w-0">
            <h2 className="font-bold text-gray-800">
              Operational Reports
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Actual activity across clinic departments
            </p>
          </div>

          <span className="w-fit rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            {completionRate}% Completed
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3 sm:px-5">Department</th>
                <th className="px-4 py-3 sm:px-5">Total</th>
                <th className="px-4 py-3 sm:px-5">Completed</th>
                <th className="px-4 py-3 sm:px-5">Pending</th>
                <th className="px-4 py-3 sm:px-5">Cancelled</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {reportData.map((item) => (
                <tr key={item.category} className="transition hover:bg-gray-50">
                  <td className="px-4 py-3.5 text-sm font-semibold text-gray-800 sm:px-5">
                    {item.category}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-600 sm:px-5">
                    {item.total}
                  </td>
                  <td className="px-4 py-3.5 text-sm font-medium text-emerald-700 sm:px-5">
                    {item.completed}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-amber-600 sm:px-5">
                    {item.pending}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-red-500 sm:px-5">
                    {item.cancelled}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient & Pharmacy Reports */}
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="report-print min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <PawPrint size={18} className="shrink-0 text-emerald-700" />
            <h2 className="font-bold text-gray-800">Patients by Species</h2>
          </div>

          {speciesData.length > 0 ? (
            <div className="space-y-4">
              {speciesData.map((item) => {
                const percentage = totalPatients
                  ? Math.round((item.count / totalPatients) * 100)
                  : 0;

                return (
                  <div key={item.name}>
                    <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                      <span className="font-medium text-gray-600">
                        {item.name}
                      </span>
                      <span className="shrink-0 font-semibold text-gray-800">
                        {item.count} ({percentage}%)
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-[#3D8060] transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-gray-400">
              No patient records found.
            </p>
          )}
        </div>

        <div className="report-print min-w-0 rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Pill size={18} className="shrink-0 text-emerald-700" />
            <h2 className="font-bold text-gray-800">Pharmacy Summary</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 p-3">
              <div className="flex min-w-0 items-center gap-2 text-sm text-gray-600">
                <Package size={17} className="shrink-0" />
                Total Medicines
              </div>
              <span className="font-bold text-gray-800">
                {stockCount}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg bg-amber-50 p-3">
              <div className="flex min-w-0 items-center gap-2 text-sm text-amber-700">
                <AlertTriangle size={17} className="shrink-0" />
                Low Stock Medicines
              </div>
              <span className="font-bold text-amber-700">
                {lowStockCount}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 p-3">
              <div className="flex min-w-0 items-center gap-2 text-sm text-emerald-700">
                <Receipt size={17} className="shrink-0" />
                Total Purchases
              </div>
              <span className="font-bold text-emerald-700">
                {purchaseData.totalPurchases || 0}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-lg bg-blue-50 p-3">
              <div className="flex min-w-0 items-center gap-2 text-sm text-blue-700">
                <CreditCard size={17} className="shrink-0" />
                Purchase Amount
              </div>
              <span className="font-bold text-blue-700">
                {money(purchaseData.totalPurchaseAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Outstanding Payments */}
      <div className="report-print grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">
              Outstanding Invoices
            </p>
            <Receipt size={18} className="text-amber-600" />
          </div>
          <h2 className="mt-2 text-2xl font-bold text-gray-800">
            {outstandingData.count}
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Unpaid and partially paid invoices
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-gray-500">
              Outstanding Amount
            </p>
            <CreditCard size={18} className="text-red-500" />
          </div>
          <h2 className="mt-2 break-words text-2xl font-bold text-gray-800">
            {money(outstandingData.totalOutstanding)}
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Remaining customer payments
          </p>
        </div>
      </div>

      {/* Report Information */}
      <div className="flex min-w-0 items-start gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-3 text-xs text-emerald-800 sm:px-4">
        <FileSpreadsheet size={16} className="mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold">Live Database Reports</p>
          <p className="mt-1 leading-relaxed">
            Report figures are loaded from your clinic database.
            Revenue, appointments, laboratory tests and purchases
            follow the selected date range. Patient, stock and
            outstanding figures show current database records.
          </p>
        </div>
      </div>
    </div>
  );
}
