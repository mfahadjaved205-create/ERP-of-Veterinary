
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  PawPrint,
  Plus,
  Search,
  X,
  User,
  CalendarDays,
  Dog,
  Cat,
  Eye,
  Pencil,
  Trash2,
  Save,
  RefreshCw,
  Weight,
  Palette,
  Heart,
  AlertCircle,
  Filter,
} from "lucide-react";
import api from "../api/axios";

const emptyForm = {
  name: "",
  species: "",
  breed: "",
  gender: "",
  dateOfBirth: "",
  color: "",
  weight: "",
  owner: "",
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 py-3 text-base text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#3D8060] focus:ring-2 focus:ring-green-50";

const actionButtonClass =
  "cursor-pointer rounded-lg p-2 text-gray-500 transition duration-200 hover:-translate-y-0.5 hover:shadow-sm";

function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return "Not specified";

  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime())) return "Not specified";

  const today = new Date();

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();

  if (today.getDate() < birth.getDate()) months--;

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years < 0) return "Not specified";
  if (years === 0 && months === 0) return "Under 1 month";
  if (years === 0) return `${months} Month${months === 1 ? "" : "s"}`;
  if (months === 0) return `${years} Year${years === 1 ? "" : "s"}`;

  return `${years}y ${months}m`;
}

function formatDate(date) {
  if (!date) return "Not specified";

  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "Not specified";

  return value.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.errors?.[0]?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function Animals() {
  const [animals, setAnimals] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pageError, setPageError] = useState("");

  const [search, setSearch] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const [deleteAnimal, setDeleteAnimal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setPageError("");

      const [animalResponse, ownerResponse] = await Promise.all([
        api.get("/animals"),
        api.get("/owners"),
      ]);

      setAnimals(animalResponse.data?.data || []);
      setOwners(ownerResponse.data?.data || []);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAnimalDetails = async (animal) => {
    setSelectedAnimal(animal);
    setMedicalHistory([]);
    setHistoryError("");
    setHistoryLoading(true);

    try {
      const response = await api.get("/visits");
      const visits = response.data?.data || [];

      const animalVisits = visits.filter(
        (visit) =>
          Number(visit.animal?.animalId) === Number(animal.animalId)
      );

      setMedicalHistory(animalVisits);
    } catch (error) {
      setHistoryError(getErrorMessage(error));
    } finally {
      setHistoryLoading(false);
    }
  };

  const dogs = animals.filter(
    (animal) => animal.species?.toLowerCase() === "dog"
  ).length;

  const cats = animals.filter(
    (animal) => animal.species?.toLowerCase() === "cat"
  ).length;

  const filteredAnimals = useMemo(() => {
    const query = search.trim().toLowerCase();

    return animals.filter((animal) => {
      const ownerName = animal.owner?.name || "";

      const matchesSearch = [
        animal.name,
        animal.species,
        animal.breed,
        ownerName,
        String(animal.animalId || ""),
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      const matchesSpecies =
        speciesFilter === "All" || animal.species === speciesFilter;

      return matchesSearch && matchesSpecies;
    });
  }, [animals, search, speciesFilter]);

  const openAddForm = () => {
    setEditingAnimal(null);
    setFormData(emptyForm);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (animal) => {
    setEditingAnimal(animal);

    setFormData({
      name: animal.name || "",
      species: animal.species || "",
      breed: animal.breed || "",
      gender: animal.gender || "",
      dateOfBirth: animal.dateOfBirth
        ? new Date(animal.dateOfBirth).toISOString().slice(0, 10)
        : "",
      color: animal.color || "",
      weight:
        animal.weight !== undefined && animal.weight !== null
          ? String(animal.weight)
          : "",
      owner: animal.owner?.ownerId
        ? String(animal.owner.ownerId)
        : "",
    });

    setFormError("");
    setSelectedAnimal(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingAnimal(null);
    setFormData(emptyForm);
    setFormError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!editingAnimal && !formData.owner) {
      setFormError("Please select a registered pet owner.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      species: formData.species,
      breed: formData.breed.trim() || "Unknown",
      gender: formData.gender,
      color: formData.color.trim(),
    };

    if (formData.dateOfBirth) {
      payload.dateOfBirth = formData.dateOfBirth;
    }

    if (formData.weight !== "") {
      payload.weight = Number(formData.weight);
    }

    if (!editingAnimal) {
      payload.owner = Number(formData.owner);
    }

    try {
      setSaving(true);

      if (editingAnimal) {
        await api.put(`/animals/${editingAnimal.animalId}`, payload);
      } else {
        await api.post("/animals", payload);
      }

      closeForm();
      await loadData(true);
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteAnimal) return;

    try {
      setDeleting(true);

      await api.delete(`/animals/${deleteAnimal.animalId}`);

      setDeleteAnimal(null);
      await loadData(true);
    } catch (error) {
      setPageError(getErrorMessage(error));
      setDeleteAnimal(null);
    } finally {
      setDeleting(false);
    }
  };

  const stats = [
    {
      title: "Total Animals",
      value: animals.length,
      description: "Registered animals",
      icon: PawPrint,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      accent: "from-emerald-50/80",
    },
    {
      title: "Dogs",
      value: dogs,
      description: "Registered dogs",
      icon: Dog,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-700",
      accent: "from-blue-50/80",
    },
    {
      title: "Cats",
      value: cats,
      description: "Registered cats",
      icon: Cat,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-700",
      accent: "from-amber-50/80",
    },
  ];

  return (
    <div className="min-w-0 space-y-5">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E7EFE7] bg-gradient-to-br from-white via-white to-[#EFF6EF] p-5 shadow-sm sm:p-7">
        <div className="absolute -right-12 -top-16 size-48 rounded-full bg-[#DDEBDD]/40 blur-3xl" />

        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#548365]">
              Clinic Management / Animal
            </p>

            <h1 className="mt-2 text-[26px] font-bold tracking-tight text-[#173D2D] sm:text-[28px]">
              Animal Management
            </h1>

            <p className="mt-2 max-w-xl text-base leading-6 text-gray-500">
              Manage animal profiles, registration details and their
              associated pet owners.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#326849] hover:shadow-md"
          >
            <Plus size={18} />
            Register Animal
          </button>
        </div>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className={`rounded-2xl border border-gray-100 bg-gradient-to-br ${stat.accent} to-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                <div
                  className={`rounded-xl p-2.5 ${stat.iconBg} ${stat.iconColor}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#173D2D]">
                {stat.value}
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Error Message */}
      {pageError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <div className="min-w-0 flex-1">{pageError}</div>

          <button
            onClick={() => loadData(true)}
            className="shrink-0 cursor-pointer font-semibold underline transition hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Animal Directory */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#173D2D]">
              Registered Animals
            </h2>

            <p className="mt-1 text-base text-gray-500">
              Animal records and pet owner information.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex min-w-0 items-center gap-2 rounded-xl border border-gray-200 bg-[#FAFCF9] px-3 py-2.5 sm:w-72">
              <Search size={17} className="shrink-0 text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search animals, owners, ID..."
                className="w-full min-w-0 cursor-text bg-transparent text-base outline-none placeholder:text-gray-400"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-[#FAFCF9] px-3">
              <Filter size={16} className="text-gray-400" />

              <select
                value={speciesFilter}
                onChange={(event) => setSpeciesFilter(event.target.value)}
                className="min-w-0 cursor-pointer bg-transparent py-2.5 text-sm text-gray-600 outline-none"
              >
                <option value="All">All Species</option>
                <option value="Dog">Dogs</option>
                <option value="Cat">Cats</option>
                <option value="Bird">Birds</option>
                <option value="Cow">Cows</option>
                <option value="Buffalo">Buffaloes</option>
                <option value="Goat">Goats</option>
                <option value="Sheep">Sheep</option>
                <option value="Horse">Horses</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <button
              onClick={() => loadData(true)}
              disabled={refreshing}
              title="Refresh records"
              className="flex cursor-pointer items-center justify-center rounded-xl border border-gray-200 px-3 py-2.5 text-gray-500 transition duration-200 hover:-translate-y-0.5 hover:bg-gray-50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F7FAF7]">
              <tr className="text-[13px] font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3">Animal</th>
                <th className="px-4 py-3">Species / Breed</th>
                <th className="px-4 py-3">Gender</th>
                <th className="px-4 py-3">Age</th>
                <th className="px-4 py-3">Pet Owner</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-16 text-center">
                    <RefreshCw
                      size={22}
                      className="mx-auto animate-spin text-[#548365]"
                    />

                    <p className="mt-3 text-base text-gray-500">
                      Loading animal records...
                    </p>
                  </td>
                </tr>
              ) : filteredAnimals.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-16 text-center">
                    <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#EFF6EF] text-[#548365]">
                      <PawPrint size={25} />
                    </div>

                    <p className="mt-3 text-base font-semibold text-[#173D2D]">
                      No animals found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      {search || speciesFilter !== "All"
                        ? "Try changing your search or filter."
                        : "Register your first animal to get started."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAnimals.map((animal) => (
                  <tr
                    key={animal.animalId}
                    className="transition duration-200 hover:bg-[#FAFCFA]"
                  >
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2E9] text-[#326849]">
                          <PawPrint size={19} />
                        </div>

                        <div>
                          <p className="text-base font-semibold text-[#173D2D]">
                            {animal.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            Animal ID: #{animal.animalId}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <p className="text-base font-semibold text-gray-700">
                        {animal.species}
                      </p>

                      <p className="mt-1 text-sm text-gray-400">
                        {animal.breed || "Not specified"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-medium ${
                          animal.gender === "Male"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-pink-50 text-pink-700"
                        }`}
                      >
                        {animal.gender}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-2 text-base text-gray-600">
                        <CalendarDays
                          size={15}
                          className="text-[#548365]"
                        />
                        {calculateAge(animal.dateOfBirth)}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-2 text-base text-gray-600">
                        <User size={15} className="text-[#548365]" />
                        {animal.owner?.name || "Owner unavailable"}
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openAnimalDetails(animal)}
                          title="View details"
                          className={`${actionButtonClass} hover:bg-blue-50 hover:text-blue-700`}
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          onClick={() => openEditForm(animal)}
                          title="Edit animal"
                          className={`${actionButtonClass} hover:bg-green-50 hover:text-[#326849]`}
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => setDeleteAnimal(animal)}
                          title="Delete animal"
                          className={`${actionButtonClass} hover:bg-red-50 hover:text-red-600`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-400">
            Showing {filteredAnimals.length} of {animals.length} animals
          </p>

          <p className="text-sm text-gray-400">
            {owners.length} registered pet owners
          </p>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102F23]/50 p-3 backdrop-blur-sm sm:p-5">
          <div className="my-auto flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-xl font-bold text-[#173D2D]">
                  {editingAnimal ? "Edit Animal" : "Register New Animal"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {editingAnimal
                    ? `Update details for ${editingAnimal.name}.`
                    : "Enter the animal's registration details."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="cursor-pointer rounded-xl p-2 text-gray-500 transition hover:-translate-y-0.5 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="min-h-0 overflow-y-auto p-4 sm:p-5"
            >
              <div className="mb-4 rounded-xl bg-[#F3F8F2] p-4">
                <p className="text-sm font-semibold uppercase tracking-wider text-[#548365]">
                  Animal Information
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Fields marked with * are required.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Animal Name *
                  </label>

                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    minLength={2}
                    placeholder="e.g. Max"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Species *
                  </label>

                  <select
                    name="species"
                    value={formData.species}
                    onChange={handleChange}
                    required
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="">Select species</option>

                    {[
                      "Dog",
                      "Cat",
                      "Bird",
                      "Cow",
                      "Buffalo",
                      "Goat",
                      "Sheep",
                      "Horse",
                      "Other",
                    ].map((species) => (
                      <option key={species} value={species}>
                        {species}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Breed
                  </label>

                  <input
                    name="breed"
                    value={formData.breed}
                    onChange={handleChange}
                    placeholder="Enter breed"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Gender *
                  </label>

                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Date of Birth
                  </label>

                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    max={new Date().toISOString().slice(0, 10)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Weight (kg)
                  </label>

                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleChange}
                    min="0"
                    step="0.1"
                    placeholder="e.g. 12.5"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Color
                  </label>

                  <input
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="e.g. Brown"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Pet Owner *
                  </label>

                  {editingAnimal ? (
                    <div className={`${inputClass} flex items-center gap-2`}>
                      <User size={16} className="text-[#548365]" />

                      <span className="text-gray-600">
                        {editingAnimal.owner?.name || "Owner unavailable"}
                      </span>
                    </div>
                  ) : (
                    <select
                      name="owner"
                      value={formData.owner}
                      onChange={handleChange}
                      required
                      className={`${inputClass} cursor-pointer`}
                    >
                      <option value="">Select registered owner</option>

                      {owners.map((owner) => (
                        <option key={owner.ownerId} value={owner.ownerId}>
                          {owner.name} — #{owner.ownerId}
                        </option>
                      ))}
                    </select>
                  )}

                  {!editingAnimal && owners.length === 0 && (
                    <p className="mt-2 text-sm text-red-600">
                      No registered owners found. Register a pet owner first.
                    </p>
                  )}
                </div>
              </div>

              {formError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {formError}
                </div>
              )}

              <div className="mt-5 flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="cursor-pointer rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition duration-200 hover:-translate-y-0.5 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || (!editingAnimal && owners.length === 0)}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#244B35] px-6 py-3 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#326849] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : editingAnimal ? (
                    <Save size={17} />
                  ) : (
                    <Plus size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingAnimal
                      ? "Save Changes"
                      : "Register Animal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedAnimal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102F23]/50 p-3 backdrop-blur-sm">
          <div className="my-auto max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-[#173D2D]">
                  Animal Profile
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Registration details
                </p>
              </div>

              <button
                onClick={() => setSelectedAnimal(null)}
                className="cursor-pointer rounded-xl p-2 text-gray-500 transition hover:-translate-y-0.5 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex flex-col items-center rounded-2xl bg-gradient-to-br from-[#F0F7EF] to-white p-6">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-[#DDEBDD] text-[#326849]">
                  <PawPrint size={30} />
                </div>

                <h3 className="mt-3 text-xl font-bold text-[#173D2D]">
                  {selectedAnimal.name}
                </h3>

                <span className="mt-1 rounded-full bg-white px-3 py-1 text-sm font-medium text-[#548365]">
                  Animal ID: #{selectedAnimal.animalId}
                </span>
              </div>

              <div className="mt-3 space-y-4">
                {[
                  ["Species", selectedAnimal.species, PawPrint],
                  ["Breed", selectedAnimal.breed || "Not specified", Heart],
                  ["Gender", selectedAnimal.gender, User],
                  [
                    "Date of Birth",
                    formatDate(selectedAnimal.dateOfBirth),
                    CalendarDays,
                  ],
                  [
                    "Age",
                    calculateAge(selectedAnimal.dateOfBirth),
                    CalendarDays,
                  ],
                  [
                    "Weight",
                    selectedAnimal.weight
                      ? `${selectedAnimal.weight} kg`
                      : "Not specified",
                    Weight,
                  ],
                  ["Color", selectedAnimal.color || "Not specified", Palette],
                  [
                    "Pet Owner",
                    selectedAnimal.owner?.name || "Owner unavailable",
                    User,
                  ],
                  [
                    "Owner Phone",
                    selectedAnimal.owner?.phone || "Not available",
                    User,
                  ],
                ].map(([label, value, Icon]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3"
                  >
                    <span className="flex items-center gap-2 text-sm text-gray-500">
                      <Icon size={15} className="text-[#548365]" />
                      {label}
                    </span>

                    <span className="break-words text-right text-base font-semibold text-gray-700">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Medical History */}
              <div className="mt-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[#173D2D]">
                      Medical History
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      Previous veterinary visits and treatments
                    </p>
                  </div>

                  <span className="rounded-full bg-[#EAF3E9] px-3 py-1 text-sm font-semibold text-[#326849]">
                    {medicalHistory.length} Visits
                  </span>
                </div>

                {historyLoading ? (
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-gray-100 bg-[#FAFCF9] p-6 text-sm text-gray-500">
                    <RefreshCw
                      size={17}
                      className="animate-spin text-[#548365]"
                    />
                    Loading medical history...
                  </div>
                ) : historyError ? (
                  <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
                    {historyError}
                  </div>
                ) : medicalHistory.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-200 bg-[#FAFCF9] px-4 py-7 text-center">
                    <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-[#EAF3E9] text-[#548365]">
                      <Heart size={21} />
                    </div>

                    <p className="mt-3 text-base font-semibold text-gray-700">
                      No Medical Records Yet
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Medical visits for this animal will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {medicalHistory.map((visit) => (
                      <div
                        key={visit._id || visit.visitId}
                        className="rounded-xl border border-gray-100 bg-[#FAFCF9] p-4"
                      >
                        <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
                          <div className="flex items-center gap-2">
                            <CalendarDays
                              size={16}
                              className="text-[#548365]"
                            />

                            <span className="text-base font-bold text-[#244B35]">
                              {formatDate(visit.visitDate)}
                            </span>
                          </div>

                          <span className="rounded-full bg-[#EAF3E9] px-2.5 py-1 text-xs font-semibold text-[#326849]">
                            Visit #{visit.visitId || "—"}
                          </span>
                        </div>

                        <div className="mt-3 space-y-3">
                          {[
                            ["Symptoms", visit.symptoms],
                            ["Diagnosis", visit.diagnosis],
                            ["Treatment", visit.treatment],
                            [
                              "Veterinarian",
                              typeof visit.veterinarian === "object"
                                ? visit.veterinarian?.name
                                : visit.veterinarian,
                            ],
                            [
                              "Follow-up Date",
                              formatDate(visit.followUpDate),
                            ],
                          ].map(([label, value]) => (
                            <div
                              key={label}
                              className="flex flex-col gap-1"
                            >
                              <span className="text-sm font-semibold text-gray-400">
                                {label}
                              </span>

                              <span className="break-words text-base text-gray-700">
                                {value || "Not recorded"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-2">
                <button
                  onClick={() => openEditForm(selectedAnimal)}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#244B35] py-3 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#326849] hover:shadow-md"
                >
                  <Pencil size={16} />
                  Edit Animal
                </button>

                <button
                  onClick={() => setSelectedAnimal(null)}
                  className="cursor-pointer rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition duration-200 hover:-translate-y-0.5 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteAnimal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102F23]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={23} />
            </div>

            <h2 className="mt-3 text-center text-xl font-bold text-[#173D2D]">
              Delete Animal?
            </h2>

            <p className="mt-2 text-center text-base leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="text-gray-700">
                {deleteAnimal.name}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteAnimal(null)}
                disabled={deleting}
                className="flex-1 cursor-pointer rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition duration-200 hover:-translate-y-0.5 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 cursor-pointer rounded-xl bg-red-600 py-3 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Animals;
