
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Phone,
  MapPin,
  PawPrint,
  X,
  Plus,
  Pencil,
  Trash2,
  Eye,
  AlertTriangle,
  Save,
  LoaderCircle,
  RefreshCw,
  ChevronRight,
  ShieldCheck,
  Filter,
  CalendarDays,
  ArrowUpRight,
  UserRound,
} from "lucide-react";
import api from "../api/axios";

const emptyForm = {
  name: "",
  phone: "",
  city: "",
  address: "",
};

function PetOwners() {
  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [validationError, setValidationError] = useState("");
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [deleteOwner, setDeleteOwner] = useState(null);
  const [blockedOwner, setBlockedOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  const getErrorMessage = (error) =>
    error.response?.data?.message ||
    error.response?.data?.errors?.[0]?.message ||
    error.message ||
    "Something went wrong. Please try again.";

  const loadOwners = async () => {
    try {
      setLoading(true);
      setPageError("");

      const [ownersResponse, animalsResponse] = await Promise.all([
        api.get("/owners"),
        api.get("/animals"),
      ]);

      const ownersData = ownersResponse.data?.data || [];
      const animalsData = animalsResponse.data?.data || [];

      const animalCounts = {};

      animalsData.forEach((animal) => {
        const ownerId = animal.owner?.ownerId;

        if (ownerId !== undefined && ownerId !== null) {
          animalCounts[ownerId] = (animalCounts[ownerId] || 0) + 1;
        }
      });

      const formattedOwners = ownersData.map((owner) => ({
        ...owner,
        id: owner.ownerId,
        animals: animalCounts[owner.ownerId] || 0,
        phone: owner.phone || "",
        city: owner.city || "",
        address: owner.address || "",
      }));

      setOwners(formattedOwners);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOwners();
  }, []);

  const totalAnimals = owners.reduce(
    (total, owner) => total + owner.animals,
    0
  );

  const newOwners = owners.filter((owner) => {
    if (!owner.createdAt) return false;

    const createdDate = new Date(owner.createdAt);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    return createdDate >= thirtyDaysAgo;
  }).length;

  const ownersWithAnimals = owners.filter(
    (owner) => owner.animals > 0
  ).length;

  const filteredOwners = useMemo(() => {
    const value = search.trim().toLowerCase();

    return owners.filter((owner) => {
      const matchesSearch = [
        owner.name,
        owner.phone,
        owner.city,
        owner.address,
        String(owner.ownerId),
      ].some((item) => String(item || "").toLowerCase().includes(value));

      const matchesFilter =
        filter === "all"
          ? true
          : filter === "withAnimals"
          ? owner.animals > 0
          : owner.animals === 0;

      return matchesSearch && matchesFilter;
    });
  }, [owners, search, filter]);

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setValidationError("");
    setShowForm(true);
  };

  const openEditForm = (owner) => {
    setEditingId(owner.ownerId);

    setFormData({
      name: owner.name || "",
      phone: owner.phone || "",
      city: owner.city || "",
      address: owner.address || "",
    });

    setValidationError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setValidationError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const phone = formData.phone.trim();
    const city = formData.city.trim();
    const address = formData.address.trim();

    if (!name || !phone) {
      setValidationError("Owner name and phone number are required.");
      return;
    }

    if (name.length < 2) {
      setValidationError("Name must contain at least 2 characters.");
      return;
    }

    if (phone.replace(/\D/g, "").length < 7) {
      setValidationError("Please enter a valid phone number.");
      return;
    }

    const duplicatePhone = owners.some(
      (owner) =>
        owner.ownerId !== editingId &&
        owner.phone?.replace(/\D/g, "") === phone.replace(/\D/g, "")
    );

    if (duplicatePhone) {
      setValidationError("This phone number is already registered.");
      return;
    }

    const payload = {
      name,
      phone,
      city,
      address,
    };

    try {
      setSaving(true);
      setValidationError("");

      if (editingId !== null) {
        await api.put(`/owners/${editingId}`, payload);
      } else {
        await api.post("/owners", payload);
      }

      closeForm();
      await loadOwners();
    } catch (error) {
      setValidationError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteOwner) return;

    try {
      setSaving(true);

      await api.delete(`/owners/${deleteOwner.ownerId}`);

      setDeleteOwner(null);
      await loadOwners();
    } catch (error) {
      setPageError(getErrorMessage(error));
      setDeleteOwner(null);
    } finally {
      setSaving(false);
    }
  };

  const requestDelete = (owner) => {
    if (owner.animals > 0) {
      setBlockedOwner(owner);
      return;
    }

    setDeleteOwner(owner);
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-700 outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#3D8060] focus:ring-4 focus:ring-[#3D8060]/10";

  const actionButton =
    "inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition duration-200 hover:-translate-y-0.5";

  const statCards = [
    {
      label: "Total Owners",
      value: owners.length,
      description: "Registered pet owners",
      icon: Users,
      iconBg: "bg-[#E7F1E9]",
      iconColor: "text-[#34724F]",
      accent: "from-[#EAF4EC] to-white",
    },
    {
      label: "Registered Animals",
      value: totalAnimals,
      description: "Animals linked to owners",
      icon: PawPrint,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      accent: "from-blue-50 to-white",
    },
    {
      label: "New Owners",
      value: newOwners,
      description: "Added in the last 30 days",
      icon: UserPlus,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      accent: "from-amber-50 to-white",
    },
  ];

  return (
    <div className="pet-owners-page min-w-0 space-y-4 pb-8">

      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E3EDE4] bg-gradient-to-r from-white via-[#FAFCF9] to-[#EDF5EE] p-4 sm:p-5">
        <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-[#DCEBDD]/50 blur-3xl" />
        <div className="absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-[#C7DDCB]/30 blur-3xl" />

        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#4B8060]">
              <span>Clinic Management</span>
              <ChevronRight size={15} />
              <span className="text-[#173D2D]">Pet Owners</span>
            </div>

            <h1 className="text-[28px] font-bold tracking-tight text-[#173D2D]">
              Pet Owners
            </h1>

            <p className="mt-2 max-w-lg text-base leading-6 text-gray-500">
              Manage your clinic's pet owners, contact information and
              registered animals from one place.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9E9DC] bg-white/80 px-3 py-1.5 text-sm font-medium text-[#34724F]">
                <ShieldCheck size={15} />
                Owner Management
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/80 px-3 py-1.5 text-sm font-medium text-gray-500">
                <Users size={15} />
                {loading ? "Loading..." : `${owners.length} registered owners`}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              onClick={loadOwners}
              disabled={loading}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-[#BCD3C0] hover:bg-[#F7FAF7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openAddForm}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#173D2D]/15 transition hover:-translate-y-0.5 hover:bg-[#24553D] hover:shadow-xl sm:flex-none"
            >
              <Plus size={19} />
              Add New Owner
            </button>
          </div>
        </div>
      </div>

      {/* API Error */}
      {pageError && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-base text-red-700">
          <p>{pageError}</p>
          <button
            onClick={loadOwners}
            className="shrink-0 cursor-pointer font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 min-[500px]:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className={`group relative overflow-hidden rounded-2xl border border-gray-100 bg-gradient-to-br ${card.accent} p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg`}
            >
              <div className="absolute -right-7 -top-7 h-24 w-24 rounded-full bg-white/60 transition duration-300 group-hover:scale-125" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-base font-medium text-gray-500">
                    {card.label}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#173D2D]">
                    {loading ? "..." : card.value}
                  </h3>

                  <p className="mt-2 text-sm text-gray-400">
                    {card.description}
                  </p>
                </div>

                <div className={`rounded-2xl p-3 ${card.iconBg} ${card.iconColor}`}>
                  <Icon size={23} />
                </div>
              </div>

              <div className="relative mt-4 flex items-center justify-between border-t border-gray-200/70 pt-3">
                <span className="text-xs font-medium text-gray-400"></span>
                <ArrowUpRight size={16} className="text-[#6A9A77]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Directory */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* Directory Header */}
        <div className="border-b border-gray-100 p-4 sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="rounded-xl bg-[#EAF3EB] p-2 text-[#34724F]">
                  <Users size={20} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[#173D2D]">
                    Owners Directory
                  </h2>
                  <p className="mt-0.5 text-sm text-gray-400">
                    Complete list of registered pet owners
                  </p>
                </div>
              </div>
            </div>

            <div className="relative w-full xl:max-w-sm">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search name, phone, city or ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className={inputClass + " py-3 pl-10"}
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-gray-400 hover:bg-gray-100"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-1.5 text-sm font-semibold text-gray-400">
              <Filter size={15} />
              Filter:
            </span>

            {[
              { value: "all", label: "All Owners", count: owners.length },
              {
                value: "withAnimals",
                label: "With Animals",
                count: ownersWithAnimals,
              },
              {
                value: "noAnimals",
                label: "No Animals",
                count: owners.length - ownersWithAnimals,
              },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                  filter === item.value
                    ? "border-[#C8DDCC] bg-[#EAF3EB] text-[#24553D]"
                    : "border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                {item.label}
                <span
                  className={`rounded-md px-1.5 py-0.5 text-xs ${
                    filter === item.value
                      ? "bg-white text-[#34724F]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-[#F7F9F6]">
              <tr className="text-[13px] font-bold uppercase tracking-wider text-gray-400">
                <th className="px-6 py-4">Owner Information</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Registered Animals</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <LoaderCircle
                      className="mx-auto mb-3 animate-spin text-[#3D8060]"
                      size={31}
                    />
                    <p className="text-base font-semibold text-gray-600">
                      Loading owners...
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Fetching information from database
                    </p>
                  </td>
                </tr>
              ) : (
                filteredOwners.map((owner) => (
                  <tr
                    key={owner.ownerId}
                    className="group transition-colors duration-200 hover:bg-[#FAFCFA]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DDEBDD] to-[#F0F6F0] text-base font-bold text-[#24553D] ring-1 ring-[#D8E7DA]">
                          {getInitials(owner.name) || <UserRound size={19} />}
                        </div>

                        <div>
                          <p className="text-base font-bold text-gray-800 transition group-hover:text-[#24553D]">
                            {owner.name}
                          </p>

                          <p className="mt-1 text-sm text-gray-400">
                            Owner ID: #{owner.ownerId}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="rounded-lg bg-gray-50 p-2 text-gray-400">
                          <Phone size={15} />
                        </div>

                        <span className="text-base font-medium text-gray-600">
                          {owner.phone || "Not provided"}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2.5">
                        <div className="mt-0.5 rounded-lg bg-gray-50 p-2 text-gray-400">
                          <MapPin size={15} />
                        </div>

                        <div>
                          <p className="text-base font-semibold text-gray-700">
                            {owner.city || "City not provided"}
                          </p>

                          <p className="mt-1 max-w-[190px] truncate text-sm text-gray-400">
                            {owner.address || "No address added"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-col items-start gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold ${
                            owner.animals > 0
                              ? "bg-[#EAF3EB] text-[#34724F]"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          <PawPrint size={15} />
                          {owner.animals} Animals
                        </span>

                        <span className="text-xs text-gray-400">
                          {owner.animals > 0
                            ? "Linked to this owner"
                            : "No animals registered"}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setSelectedOwner(owner)}
                          title="View Details"
                          className={`${actionButton} border-blue-100 bg-white text-blue-600 hover:border-blue-200 hover:bg-blue-50`}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => openEditForm(owner)}
                          title="Edit Owner"
                          className={`${actionButton} border-[#DCEBDD] bg-white text-[#34724F] hover:border-[#BBD6C0] hover:bg-[#EAF3EB]`}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => requestDelete(owner)}
                          title="Delete Owner"
                          className={`${actionButton} border-red-100 bg-white text-red-500 hover:border-red-200 hover:bg-red-50`}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {!loading && filteredOwners.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3F7F3] text-[#8BAE91]">
                      <Users size={28} />
                    </div>

                    <p className="text-base font-bold text-gray-700">
                      No owners found
                    </p>

                    <p className="mx-auto mt-1 max-w-xs text-sm leading-5 text-gray-400">
                      Try changing your search or filter, or register a new
                      pet owner.
                    </p>

                    {search && (
                      <button
                        onClick={() => {
                          setSearch("");
                          setFilter("all");
                        }}
                        className="mt-4 cursor-pointer text-sm font-bold text-[#34724F] hover:underline"
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="flex flex-col gap-2 border-t border-gray-100 bg-[#FCFDFC] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-gray-400">
            Showing{" "}
            <span className="font-bold text-gray-600">
              {filteredOwners.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-gray-600">{owners.length}</span>{" "}
            owners
          </p>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10271C]/50 p-3 backdrop-blur-sm sm:p-4">
          <div className="my-auto flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/50 bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 bg-gradient-to-r from-[#F5F9F5] to-white p-4 sm:p-5">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#4B8060]">
                  <Users size={15} />
                  Owner Management
                </div>

                <h2 className="text-xl font-bold text-[#173D2D]">
                  {editingId !== null ? "Edit Pet Owner" : "Register New Owner"}
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  {editingId !== null
                    ? "Update the owner's information."
                    : "Enter the owner's contact information."}
                </p>
              </div>

              <button
                onClick={closeForm}
                className="cursor-pointer rounded-xl border border-gray-200 bg-white p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-5"
            >
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-600">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter owner's full name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-gray-600">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="03XXXXXXXXX"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-gray-600">
                  City
                </label>
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-gray-600">
                  Complete Address
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="House number, street, area..."
                  rows={3}
                  className={inputClass + " resize-none"}
                />
              </div>

              {validationError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-base text-red-600">
                  <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                  <p>{validationError}</p>
                </div>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="cursor-pointer rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#173D2D]/10 transition hover:bg-[#24553D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Owner"
                    : "Save Owner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Owner Details Modal */}
      {selectedOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#10271C]/50 p-3 backdrop-blur-sm sm:p-4">
          <div className="my-auto max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/50 bg-white shadow-2xl">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#173D2D] to-[#32664A] px-6 pb-7 pt-6 text-white">
              <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[20px] border-white/5" />

              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white/60">
                    OWNER PROFILE
                  </p>
                  <h2 className="mt-1 text-xl font-bold">Owner Details</h2>
                </div>

                <button
                  onClick={() => setSelectedOwner(null)}
                  className="cursor-pointer rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="relative mt-6 flex items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-xl font-bold text-white">
                  {getInitials(selectedOwner.name)}
                </div>

                <div>
                  <h3 className="text-xl font-bold">
                    {selectedOwner.name}
                  </h3>
                  <p className="mt-1 text-sm text-white/60">
                    Owner ID: #{selectedOwner.ownerId}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white">
                    <ShieldCheck size={13} />
                    Registered Owner
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              {[
                {
                  icon: Phone,
                  label: "Phone Number",
                  value: selectedOwner.phone || "Not provided",
                },
                {
                  icon: MapPin,
                  label: "City",
                  value: selectedOwner.city || "Not provided",
                },
                {
                  icon: MapPin,
                  label: "Complete Address",
                  value: selectedOwner.address || "Not provided",
                },
                {
                  icon: PawPrint,
                  label: "Registered Animals",
                  value: `${selectedOwner.animals} Animals`,
                },
                {
                  icon: CalendarDays,
                  label: "Registration Date",
                  value: formatDate(selectedOwner.createdAt),
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-xl border border-gray-100 bg-[#FCFDFC] p-3.5"
                  >
                    <div className="rounded-lg bg-[#EAF3EB] p-2 text-[#34724F]">
                      <Icon size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        {item.label}
                      </p>
                      <p className="mt-1 break-words text-base font-semibold text-gray-700">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}

              <button
                onClick={() => setSelectedOwner(null)}
                className="mt-2 w-full cursor-pointer rounded-xl bg-[#173D2D] py-3 text-sm font-bold text-white transition hover:bg-[#24553D]"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10271C]/50 p-3 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/50 bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={26} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-800">
              Delete Owner?
            </h2>

            <p className="mt-2 text-base leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="text-gray-700">{deleteOwner.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-2">
              <button
                onClick={() => setDeleteOwner(null)}
                disabled={saving}
                className="flex-1 cursor-pointer rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={saving}
                className="flex-1 cursor-pointer rounded-xl bg-red-600 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Deleting..." : "Delete Owner"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Linked Animals Warning */}
      {blockedOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10271C]/50 p-3 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/50 bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle size={27} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-800">
              Cannot Delete Owner
            </h2>

            <p className="mt-2 text-base leading-6 text-gray-500">
              <strong className="text-gray-700">{blockedOwner.name}</strong>{" "}
              has{" "}
              <strong className="text-[#34724F]">
                {blockedOwner.animals} registered animals
              </strong>
              . Reassign or remove the linked animals before deleting this
              owner.
            </p>

            <button
              onClick={() => setBlockedOwner(null)}
              className="mt-6 w-full cursor-pointer rounded-xl bg-[#173D2D] py-3 text-sm font-bold text-white transition hover:bg-[#24553D]"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default PetOwners;
