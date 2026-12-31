
import { useMemo, useState } from "react";
import {
  FlaskConical,
  Clock,
  CheckCircle2,
  Search,
  Plus,
  X,
  Eye,
  PawPrint,
  ChevronDown,
  Pencil,
  Trash2,
} from "lucide-react";

const initialTests = [
  {
    id: 1,
    testId: "LAB-001",
    pet: "Max",
    species: "Dog",
    owner: "Ahmed Khan",
    doctor: "Dr. Ali",
    testName: "Complete Blood Count",
    date: "2026-12-25",
    status: "Completed",
    result: "Results entered",
    parameters: [
      { name: "Hemoglobin (Hb)", unit: "g/dL", referenceRange: "", value: "14.2" },
      { name: "RBC", unit: "10⁶/µL", referenceRange: "", value: "6.5" },
      { name: "WBC", unit: "10³/µL", referenceRange: "", value: "12.0" },
      { name: "Hematocrit (HCT)", unit: "%", referenceRange: "", value: "42" },
      { name: "Platelets", unit: "10³/µL", referenceRange: "", value: "250" },
      { name: "MCV", unit: "fL", referenceRange: "", value: "64" },
      { name: "MCH", unit: "pg", referenceRange: "", value: "22" },
      { name: "MCHC", unit: "g/dL", referenceRange: "", value: "34" },
    ],
  },
  {
    id: 2,
    testId: "LAB-002",
    pet: "Luna",
    species: "Cat",
    owner: "Sara Malik",
    doctor: "Dr. Hassan",
    testName: "Blood Glucose",
    date: "2026-12-25",
    status: "Pending",
    result: "Awaiting Result",
    parameters: [],
  },
  {
    id: 3,
    testId: "LAB-003",
    pet: "Rocky",
    species: "Dog",
    owner: "Usman Ali",
    doctor: "Dr. Ali",
    testName: "Liver Function Test",
    date: "2026-12-24",
    status: "In Progress",
    result: "Processing",
    parameters: [],
  },
  {
    id: 4,
    testId: "LAB-004",
    pet: "Coco",
    species: "Rabbit",
    owner: "Ayesha Noor",
    doctor: "Dr. Sara",
    testName: "Urine Analysis",
    date: "2026-12-23",
    status: "Completed",
    result: "Results entered",
    parameters: [],
  },
  {
    id: 5,
    testId: "LAB-005",
    pet: "Bella",
    species: "Cat",
    owner: "Bilal Ahmed",
    doctor: "Dr. Hassan",
    testName: "Kidney Function Test",
    date: "2026-12-22",
    status: "Pending",
    result: "Awaiting Result",
    parameters: [],
  },
];

const laboratoryTemplates = {
  "Complete Blood Count": [
    { name: "Hemoglobin (Hb)", unit: "g/dL", referenceRange: "" },
    { name: "RBC", unit: "10⁶/µL", referenceRange: "" },
    { name: "WBC", unit: "10³/µL", referenceRange: "" },
    { name: "Hematocrit (HCT)", unit: "%", referenceRange: "" },
    { name: "Platelets", unit: "10³/µL", referenceRange: "" },
    { name: "MCV", unit: "fL", referenceRange: "" },
    { name: "MCH", unit: "pg", referenceRange: "" },
    { name: "MCHC", unit: "g/dL", referenceRange: "" },
  ],
  "Liver Function Test": [
    { name: "ALT", unit: "U/L", referenceRange: "" },
    { name: "AST", unit: "U/L", referenceRange: "" },
    { name: "ALP", unit: "U/L", referenceRange: "" },
    { name: "Total Bilirubin", unit: "mg/dL", referenceRange: "" },
    { name: "Albumin", unit: "g/dL", referenceRange: "" },
    { name: "Total Protein", unit: "g/dL", referenceRange: "" },
  ],
  "Kidney Function Test": [
    { name: "Urea", unit: "mg/dL", referenceRange: "" },
    { name: "BUN", unit: "mg/dL", referenceRange: "" },
    { name: "Creatinine", unit: "mg/dL", referenceRange: "" },
    { name: "Phosphorus", unit: "mg/dL", referenceRange: "" },
  ],
  "Urine Analysis": [
    { name: "Color", unit: "", referenceRange: "" },
    { name: "Appearance", unit: "", referenceRange: "" },
    { name: "pH", unit: "", referenceRange: "" },
    { name: "Specific Gravity", unit: "", referenceRange: "" },
    { name: "Protein", unit: "", referenceRange: "" },
    { name: "Glucose", unit: "", referenceRange: "" },
    { name: "Ketones", unit: "", referenceRange: "" },
    { name: "RBC", unit: "/HPF", referenceRange: "" },
    { name: "WBC", unit: "/HPF", referenceRange: "" },
  ],
  "Blood Glucose": [
    { name: "Blood Glucose", unit: "mg/dL", referenceRange: "" },
  ],
};

const createEmptyForm = () => ({
  pet: "",
  species: "Dog",
  owner: "",
  doctor: "",
  testName: "Complete Blood Count",
  date: new Date().toISOString().split("T")[0],
  status: "Pending",
  parameters: laboratoryTemplates["Complete Blood Count"].map((parameter) => ({
    ...parameter,
    value: "",
  })),
});

const inputClass =
  "w-full min-w-0 rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 py-3 text-sm outline-none transition focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10";

function Laboratory() {
  const [tests, setTests] = useState(initialTests);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [form, setForm] = useState(createEmptyForm);
  const [editingId, setEditingId] = useState(null);

  const filteredTests = useMemo(() => {
    return tests.filter((test) => {
      const searchMatch = [
        test.testId,
        test.pet,
        test.owner,
        test.doctor,
        test.testName,
        test.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const statusMatch = filter === "All" || test.status === filter;

      return searchMatch && statusMatch;
    });
  }, [tests, search, filter]);

  const completed = tests.filter(
    (test) => test.status === "Completed"
  ).length;

  const pending = tests.filter(
    (test) => test.status === "Pending"
  ).length;

  const inProgress = tests.filter(
    (test) => test.status === "In Progress"
  ).length;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statusStyle = (status) => {
    if (status === "Completed") return "bg-green-50 text-green-700";
    if (status === "In Progress") return "bg-blue-50 text-blue-700";
    return "bg-amber-50 text-amber-700";
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(createEmptyForm());
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setShowModal(true);
  };

  const openEditModal = (test) => {
    setEditingId(test.id);

    setForm({
      pet: test.pet,
      species: test.species,
      owner: test.owner,
      doctor: test.doctor,
      testName: test.testName,
      date: test.date,
      status: test.status,
      parameters:
        test.parameters?.length > 0
          ? test.parameters.map((parameter) => ({ ...parameter }))
          : (laboratoryTemplates[test.testName] || []).map((parameter) => ({
              ...parameter,
              value: "",
            })),
    });

    setSelectedTest(null);
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "testName") {
      const selectedParameters = laboratoryTemplates[value] || [];

      setForm((previous) => ({
        ...previous,
        testName: value,
        parameters: selectedParameters.map((parameter) => ({
          ...parameter,
          value: "",
        })),
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleParameterChange = (index, value) => {
    setForm((previous) => ({
      ...previous,
      parameters: previous.parameters.map((parameter, parameterIndex) =>
        parameterIndex === index ? { ...parameter, value } : parameter
      ),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const hasAnyResult = form.parameters.some(
      (parameter) => String(parameter.value).trim() !== ""
    );

    const updatedTest = {
      ...form,
      parameters: form.parameters.map((parameter) => ({ ...parameter })),
      result: hasAnyResult ? "Results entered" : "Awaiting Result",
      status:
        hasAnyResult && form.status === "Pending"
          ? "In Progress"
          : form.status,
    };

    if (editingId !== null) {
      setTests((previous) =>
        previous.map((test) =>
          test.id === editingId ? { ...test, ...updatedTest } : test
        )
      );
    } else {
      const nextNumber =
        Math.max(
          0,
          ...tests.map(
            (test) => Number(test.testId.replace("LAB-", "")) || 0
          )
        ) + 1;

      setTests((previous) => [
        {
          ...updatedTest,
          id: Date.now(),
          testId: `LAB-${String(nextNumber).padStart(3, "0")}`,
        },
        ...previous,
      ]);
    }

    closeModal();
  };

  const handleDelete = (test) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${test.testId} - ${test.testName}?`
    );

    if (!confirmed) return;

    setTests((previous) =>
      previous.filter((item) => item.id !== test.id)
    );

    if (selectedTest?.id === test.id) {
      setSelectedTest(null);
    }
  };

  const updateStatus = (test, newStatus) => {
    const confirmed = window.confirm(
      `Change ${test.testId} status to ${newStatus}?`
    );

    if (!confirmed) return;

    setTests((previous) =>
      previous.map((item) =>
        item.id === test.id
          ? {
              ...item,
              status: newStatus,
              result:
                newStatus === "Completed"
                  ? "Results entered"
                  : newStatus === "Pending"
                    ? "Awaiting Result"
                    : item.result,
            }
          : item
      )
    );

    setSelectedTest((previous) =>
      previous?.id === test.id
        ? {
            ...previous,
            status: newStatus,
            result:
              newStatus === "Completed"
                ? "Results entered"
                : newStatus === "Pending"
                  ? "Awaiting Result"
                  : previous.result,
          }
        : previous
    );
  };

  const stats = [
    {
      title: "Total Tests",
      value: tests.length,
      icon: FlaskConical,
      color: "bg-[#E8F0E9] text-[#244B35]",
      label: "All Records",
    },
    {
      title: "Pending Tests",
      value: pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      label: "Awaiting",
    },
    {
      title: "In Progress",
      value: inProgress,
      icon: FlaskConical,
      color: "bg-blue-50 text-blue-600",
      label: "Processing",
    },
    {
      title: "Completed Tests",
      value: completed,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
      label: "Ready",
    },
  ];

  return (
    <div className="min-w-0 space-y-5 pb-6 sm:space-y-6 sm:pb-8">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1 text-sm text-gray-400">
            Operations / Laboratory
          </p>

          <h1 className="text-xl font-bold text-[#142D23] sm:text-2xl">
            Laboratory Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage diagnostic tests and laboratory reports.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#173D2D] sm:w-auto"
        >
          <Plus size={18} />
          Add New Test
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-lg p-1.5 ${stat.color}`}>
                  <Icon size={18} />
                </div>

                <span className="text-xs text-gray-400">
                  {stat.label}
                </span>
              </div>

              <h2 className="mt-2 text-2xl font-bold text-[#142D23]">
                {stat.value}
              </h2>

              <p className="text-xs text-gray-500">
                {stat.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* Laboratory Table */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#142D23]">
              Laboratory Tests
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              View and manage patient diagnostic tests.
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
            <div className="flex min-w-0 items-center gap-2 rounded-xl bg-[#F3F6F1] px-3 py-2.5 sm:w-64">
              <Search
                size={17}
                className="shrink-0 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search tests..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
              />
            </div>

            <div className="relative min-w-0">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full cursor-pointer appearance-none rounded-xl bg-[#F3F6F1] px-4 py-2.5 pr-9 text-sm text-gray-600 outline-none sm:w-40"
              >
                <option value="All">All Tests</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-[#F8FAF7]">
              <tr className="text-xs uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4 font-semibold">Test ID</th>
                <th className="px-5 py-4 font-semibold">Patient</th>
                <th className="px-5 py-4 font-semibold">Test Name</th>
                <th className="px-5 py-4 font-semibold">Doctor</th>
                <th className="px-5 py-4 font-semibold">Test Date</th>
                <th className="px-5 py-4 font-semibold">Result</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredTests.map((test) => (
                <tr
                  key={test.id}
                  className="transition hover:bg-[#FAFCF9]"
                >
                  <td className="px-5 py-4 text-sm font-semibold text-[#244B35]">
                    {test.testId}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E8F0E9] text-[#244B35]">
                        <PawPrint size={17} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[#142D23]">
                          {test.pet}
                        </p>

                        <p className="text-xs text-gray-400">
                          {test.owner} · {test.species}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {test.testName}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {test.doctor}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {formatDate(test.date)}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {test.result}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(test.status)}`}
                    >
                      {test.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="View Details"
                        onClick={() => setSelectedTest(test)}
                        className="rounded-lg p-2 text-[#244B35] transition hover:bg-[#E8F0E9]"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        title="Edit Test"
                        onClick={() => openEditModal(test)}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        title="Delete Test"
                        onClick={() => handleDelete(test)}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredTests.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No laboratory tests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-gray-400">
            Showing {filteredTests.length} of {tests.length} tests
          </p>

          <p className="text-xs text-gray-400">
            Laboratory Records
          </p>
        </div>
      </div>

      {/* Add / Edit Test Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#102F23]/55 p-2 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={closeModal}
        >
          <div
            className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl sm:max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#142D23] sm:text-lg">
                  {editingId !== null
                    ? "Edit Laboratory Test"
                    : "Add Laboratory Test"}
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Enter patient information and laboratory results.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-4 sm:p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Pet Name
                  </label>

                  <input
                    required
                    name="pet"
                    value={form.pet}
                    onChange={handleChange}
                    placeholder="Enter pet name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Species
                  </label>

                  <select
                    name="species"
                    value={form.species}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Dog</option>
                    <option>Cat</option>
                    <option>Rabbit</option>
                    <option>Bird</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Owner Name
                  </label>

                  <input
                    required
                    name="owner"
                    value={form.owner}
                    onChange={handleChange}
                    placeholder="Enter owner name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Doctor Name
                  </label>

                  <input
                    required
                    name="doctor"
                    value={form.doctor}
                    onChange={handleChange}
                    placeholder="Enter doctor name"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0 sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Select Laboratory Test
                  </label>

                  <select
                    name="testName"
                    value={form.testName}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    {Object.keys(laboratoryTemplates).map((testName) => (
                      <option key={testName} value={testName}>
                        {testName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Test Date
                  </label>

                  <input
                    required
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-medium text-gray-600">
                    Test Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Test Parameters */}
              <div className="border-t border-gray-100 pt-5">
                <div className="mb-3 flex flex-col gap-2 min-[380px]:flex-row min-[380px]:items-center min-[380px]:justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#142D23]">
                      Test Parameters
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      Enter the measured value for each parameter.
                    </p>
                  </div>

                  <span className="text-xs text-gray-400">
                    {form.parameters.length} Parameters
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {form.parameters.map((parameter, index) => (
                    <div
                      key={`${parameter.name}-${index}`}
                      className="min-w-0 rounded-xl border border-gray-100 bg-[#F8FAF7] p-3"
                    >
                      <label className="mb-2 block text-sm font-semibold text-gray-700">
                        {parameter.name}
                      </label>

                      <div className="flex min-w-0 items-center gap-2">
                        <input
                          type="text"
                          value={parameter.value}
                          onChange={(e) =>
                            handleParameterChange(index, e.target.value)
                          }
                          placeholder="Enter result"
                          className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#3D8060]"
                        />

                        <span className="min-w-12 shrink-0 text-xs text-gray-500">
                          {parameter.unit || "—"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173D2D] sm:w-auto"
                >
                  {editingId !== null ? (
                    <Pencil size={16} />
                  ) : (
                    <Plus size={16} />
                  )}

                  {editingId !== null ? "Save Changes" : "Save Test"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Test Details Modal */}
      {selectedTest && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#102F23]/55 p-2 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setSelectedTest(null)}
        >
          <div
            className="my-auto max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl sm:max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 py-4 sm:px-6 sm:py-5">
              <div>
                <h2 className="text-lg font-bold text-[#142D23]">
                  Test Details
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  {selectedTest.testId}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTest(null)}
                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-4 sm:p-6">
              <div className="flex min-w-0 items-center gap-3 rounded-xl bg-[#F3F6F1] p-3 sm:p-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#DDEBDD] text-[#244B35]">
                  <PawPrint size={20} />
                </div>

                <div className="min-w-0">
                  <p className="font-semibold text-[#142D23]">
                    {selectedTest.pet}
                  </p>

                  <p className="break-words text-xs text-gray-500">
                    {selectedTest.species} · {selectedTest.owner}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 min-[380px]:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Test Name</p>

                  <p className="mt-1 break-words text-sm font-semibold text-gray-700">
                    {selectedTest.testName}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Doctor</p>

                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {selectedTest.doctor}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Test Date</p>

                  <p className="mt-1 text-sm font-semibold text-gray-700">
                    {formatDate(selectedTest.date)}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-400">Overall Result</p>

                  <p className="mt-1 break-words text-sm font-semibold text-gray-700">
                    {selectedTest.result}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-400">
                  Test Status
                </p>

                <select
                  value={selectedTest.status}
                  onChange={(e) =>
                    updateStatus(selectedTest, e.target.value)
                  }
                  className={`max-w-full rounded-full border-0 px-3 py-2 text-xs font-semibold outline-none ${statusStyle(selectedTest.status)}`}
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="mb-3 text-sm font-bold text-[#142D23]">
                  Laboratory Results
                </h3>

                {selectedTest.parameters?.length > 0 ? (
                  <div className="w-full overflow-x-auto">
                    <table className="w-full min-w-[400px] text-left">
                      <thead className="bg-[#F8FAF7]">
                        <tr className="text-xs text-gray-500">
                          <th className="px-3 py-3 font-semibold">
                            Parameter
                          </th>

                          <th className="px-3 py-3 font-semibold">
                            Result
                          </th>

                          <th className="px-3 py-3 font-semibold">
                            Unit
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {selectedTest.parameters.map((parameter, index) => (
                          <tr key={`${parameter.name}-${index}`}>
                            <td className="px-3 py-3 text-sm text-gray-700">
                              {parameter.name}
                            </td>

                            <td className="px-3 py-3 text-sm font-semibold text-[#244B35]">
                              {parameter.value || "—"}
                            </td>

                            <td className="px-3 py-3 text-sm text-gray-500">
                              {parameter.unit || "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="rounded-xl bg-[#F8FAF7] p-4 text-sm text-gray-400">
                    No individual parameter results have been entered for this record.
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => openEditModal(selectedTest)}
                  className="flex w-full flex-1 items-center justify-center gap-2 rounded-xl bg-[#244B35] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#173D2D] sm:w-auto"
                >
                  <Pencil size={16} />
                  Edit Test / Results
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedTest(null)}
                  className="w-full rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 sm:w-auto"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Laboratory;
