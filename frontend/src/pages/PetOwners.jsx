
import { useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Phone,
  Mail,
  MapPin,
  PawPrint,
  X,
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  AlertTriangle,
  Save,
} from "lucide-react";

const initialOwners = [
  {
    id: 1,
    name: "Ahmed Khan",
    email: "ahmed@gmail.com",
    phone: "03001234567",
    address: "Faisalabad",
    animals: 3,
  },
  {
    id: 2,
    name: "Sara Malik",
    email: "sara@gmail.com",
    phone: "03012345678",
    address: "Lahore",
    animals: 2,
  },
  {
    id: 3,
    name: "Usman Ali",
    email: "usman@gmail.com",
    phone: "03123456789",
    address: "Islamabad",
    animals: 1,
  },
  {
    id: 4,
    name: "Ayesha Noor",
    email: "ayesha@gmail.com",
    phone: "03214567890",
    address: "Faisalabad",
    animals: 2,
  },
  {
    id: 5,
    name: "Bilal Ahmed",
    email: "bilal@gmail.com",
    phone: "03331234567",
    address: "Multan",
    animals: 4,
  },
];

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

function PetOwners() {
  const [owners, setOwners] = useState(initialOwners);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [validationError, setValidationError] = useState("");
  const [menuId, setMenuId] = useState(null);
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [deleteOwner, setDeleteOwner] = useState(null);
  const [blockedOwner, setBlockedOwner] = useState(null);

  const totalAnimals = owners.reduce(
    (total, owner) => total + owner.animals,
    0
  );

  const newOwners = owners.filter((owner) => owner.id > 5).length;

  const filteredOwners = owners.filter((owner) => {
    const value = search.toLowerCase();

    return (
      owner.name.toLowerCase().includes(value) ||
      owner.email.toLowerCase().includes(value) ||
      owner.phone.includes(value) ||
      owner.address.toLowerCase().includes(value)
    );
  });

  const getInitials = (name) =>
    name
      .split(" ")
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setValidationError("");
    setShowForm(true);
  };

  const openEditForm = (owner) => {
    setEditingId(owner.id);
    setFormData({
      name: owner.name,
      email: owner.email,
      phone: owner.phone,
      address: owner.address,
    });
    setValidationError("");
    setMenuId(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setValidationError("");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setValidationError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.replace(/\D/g, "");

    if (
      !formData.name.trim() ||
      !email ||
      !phone ||
      !formData.address.trim()
    ) {
      setValidationError("Please fill in all fields.");
      return;
    }

    const duplicateEmail = owners.some(
      (owner) =>
        owner.id !== editingId &&
        owner.email.toLowerCase() === email
    );

    const duplicatePhone = owners.some(
      (owner) =>
        owner.id !== editingId &&
        owner.phone.replace(/\D/g, "") === phone
    );

    if (duplicateEmail) {
      setValidationError("This email address is already registered.");
      return;
    }

    if (duplicatePhone) {
      setValidationError("This phone number is already registered.");
      return;
    }

    if (editingId !== null) {
      setOwners((previous) =>
        previous.map((owner) =>
          owner.id === editingId
            ? {
                ...owner,
                name: formData.name.trim(),
                email,
                phone: formData.phone.trim(),
                address: formData.address.trim(),
              }
            : owner
        )
      );
    } else {
      const newOwner = {
        id: Date.now(),
        name: formData.name.trim(),
        email,
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        animals: 0,
      };

      setOwners((previous) => [...previous, newOwner]);
    }

    closeForm();
  };

  const handleDelete = () => {
    if (!deleteOwner) return;

    setOwners((previous) =>
      previous.filter((owner) => owner.id !== deleteOwner.id)
    );

    setDeleteOwner(null);
  };

  const requestDelete = (owner) => {
    setMenuId(null);

    if (owner.animals > 0) {
      setBlockedOwner(owner);
      return;
    }

    setDeleteOwner(owner);
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#3D8060] focus:ring-2 focus:ring-green-50";

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">

      {/* Page Heading */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#3D8060] sm:text-sm">
            Clinic Management / Owners
          </p>

          <h1 className="mt-1 text-xl font-bold text-[#173D2D] sm:text-2xl">
            Pet Owners
          </h1>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Manage pet owners and their contact information.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#24553D] sm:w-auto"
        >
          <Plus size={18} />
          Add New Owner
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-1.5 text-[#3D8060]">
              <Users size={18} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Owners</p>
              <h3 className="text-2xl font-bold text-[#173D2D]">
                {owners.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-1.5 text-blue-600">
              <PawPrint size={18} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Registered Animals</p>
              <h3 className="text-2xl font-bold text-[#173D2D]">
                {totalAnimals}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm min-[420px]:col-span-2 xl:col-span-1">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-50 p-1.5 text-amber-600">
              <UserPlus size={18} />
            </div>
            <div>
              <p className="text-xs text-gray-500">New Owners</p>
              <h3 className="text-2xl font-bold text-[#173D2D]">
                {newOwners}
              </h3>
            </div>
          </div>
        </div>

      </div>

      {/* Owners Table */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm sm:rounded-2xl">

        <div className="flex min-w-0 flex-col gap-4 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#173D2D] sm:text-lg">
              Owners Directory
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              View and manage registered pet owners.
            </p>
          </div>

          <div className="relative w-full min-w-0 lg:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search name, phone, address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={inputClass + " py-2.5 pl-10"}
            />
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-[#F5F8F4]">
              <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">Owner</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">Animals</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredOwners.map((owner) => (
                <tr
                  key={owner.id}
                  className="transition hover:bg-[#FAFCF9]"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E5F0E7] text-sm font-bold text-[#24553D]">
                        {getInitials(owner.name)}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {owner.name}
                        </p>
                        <p className="text-xs text-gray-400">
                          Owner ID: #{String(owner.id).slice(-6)}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="space-y-1.5">
                      <p className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail size={14} className="shrink-0 text-gray-400" />
                        {owner.email}
                      </p>

                      <p className="flex items-center gap-2 text-xs text-gray-500">
                        <Phone size={13} className="shrink-0 text-gray-400" />
                        {owner.phone}
                      </p>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <p className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={15} className="shrink-0 text-gray-400" />
                      {owner.address}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#34724F]">
                      <PawPrint size={13} />
                      {owner.animals} Animals
                    </span>
                  </td>

                  <td className="relative px-6 py-4 text-right">
                    <button
                      onClick={() =>
                        setMenuId(menuId === owner.id ? null : owner.id)
                      }
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-[#173D2D]"
                    >
                      <MoreHorizontal size={20} />
                    </button>

                    {menuId === owner.id && (
                      <div className="absolute right-10 top-12 z-30 w-44 rounded-xl border border-gray-100 bg-white p-1.5 text-left shadow-xl">
                        <button
                          onClick={() => {
                            setSelectedOwner(owner);
                            setMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          <Eye size={16} />
                          View Details
                        </button>

                        <button
                          onClick={() => openEditForm(owner)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          <Pencil size={16} />
                          Edit Owner
                        </button>

                        <button
                          onClick={() => requestDelete(owner)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                          Delete Owner
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {filteredOwners.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <Users className="mx-auto mb-3 text-gray-300" size={32} />
                    <p className="text-sm font-medium text-gray-600">
                      No owners found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Try another search or add a new owner.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-4 py-4 sm:px-6">
          <p className="text-xs text-gray-400">
            Showing {filteredOwners.length} of {owners.length} owners
          </p>
        </div>
      </div>

      {/* Add / Edit Owner Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4">
          <div className="my-auto flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#173D2D] sm:text-lg">
                  {editingId !== null ? "Edit Pet Owner" : "Add New Owner"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Enter the owner's information below.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="min-h-0 space-y-4 overflow-y-auto p-4 sm:p-5"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="03XXXXXXXXX"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Address / City
                </label>
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter city or address"
                  className={inputClass}
                />
              </div>

              {validationError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {validationError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={closeForm}
                  className="w-full rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24553D] sm:w-auto"
                >
                  <Save size={16} />
                  {editingId !== null ? "Update Owner" : "Save Owner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Owner Details Modal */}
      {selectedOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4">
          <div className="my-auto max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">

            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-4 sm:p-5">
              <h2 className="text-base font-bold text-[#173D2D] sm:text-lg">
                Owner Details
              </h2>

              <button
                onClick={() => setSelectedOwner(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 sm:p-6">
              <div className="mb-6 flex flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E5F0E7] text-xl font-bold text-[#24553D]">
                  {getInitials(selectedOwner.name)}
                </div>

                <h3 className="mt-3 text-lg font-bold text-gray-800">
                  {selectedOwner.name}
                </h3>

                <p className="text-xs text-gray-400">
                  Owner ID: #{String(selectedOwner.id).slice(-6)}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex min-w-0 items-start gap-3">
                  <Mail className="mt-0.5 shrink-0 text-[#3D8060]" size={18} />
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="break-all text-sm font-medium text-gray-700">
                      {selectedOwner.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 shrink-0 text-[#3D8060]" size={18} />
                  <div>
                    <p className="text-xs text-gray-400">Phone</p>
                    <p className="text-sm font-medium text-gray-700">
                      {selectedOwner.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 shrink-0 text-[#3D8060]" size={18} />
                  <div>
                    <p className="text-xs text-gray-400">Address</p>
                    <p className="break-words text-sm font-medium text-gray-700">
                      {selectedOwner.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <PawPrint className="mt-0.5 shrink-0 text-[#3D8060]" size={18} />
                  <div>
                    <p className="text-xs text-gray-400">Registered Animals</p>
                    <p className="text-sm font-medium text-gray-700">
                      {selectedOwner.animals} Animals
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedOwner(null)}
                className="mt-6 w-full rounded-xl bg-[#173D2D] py-3 text-sm font-semibold text-white hover:bg-[#24553D]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-2xl sm:p-6">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-gray-800">
              Delete Owner?
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Are you sure you want to delete{" "}
              <strong>{deleteOwner.name}</strong>? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button
                onClick={() => setDeleteOwner(null)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Linked Animals Warning */}
      {blockedOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-2xl sm:p-6">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertTriangle size={24} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-gray-800">
              Cannot Delete Owner
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              <strong>{blockedOwner.name}</strong> has{" "}
              <strong>{blockedOwner.animals} registered animals</strong>.
              Reassign or remove the linked animals before deleting this owner.
            </p>

            <button
              onClick={() => setBlockedOwner(null)}
              className="mt-6 w-full rounded-xl bg-[#173D2D] py-3 text-sm font-semibold text-white hover:bg-[#24553D]"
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
