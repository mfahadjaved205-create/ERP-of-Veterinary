
import { useState } from "react";
import {
  PawPrint,
  Plus,
  Search,
  X,
  User,
  Calendar,
  Dog,
  MoreHorizontal,
  ArrowRightLeft,
  Eye,
  Pencil,
  Save,
} from "lucide-react";

const initialOwners = [
  "Ahmed Khan",
  "Sara Malik",
  "Usman Ali",
  "Ayesha Noor",
  "Bilal Ahmed",
];

const initialAnimals = [
  {
    id: 1,
    name: "Max",
    species: "Dog",
    breed: "German Shepherd",
    gender: "Male",
    age: "3 Years",
    owner: "Ahmed Khan",
  },
  {
    id: 2,
    name: "Luna",
    species: "Cat",
    breed: "Persian",
    gender: "Female",
    age: "2 Years",
    owner: "Sara Malik",
  },
  {
    id: 3,
    name: "Rocky",
    species: "Dog",
    breed: "Labrador",
    gender: "Male",
    age: "1 Year",
    owner: "Usman Ali",
  },
  {
    id: 4,
    name: "Coco",
    species: "Bird",
    breed: "Cockatiel",
    gender: "Female",
    age: "8 Months",
    owner: "Ayesha Noor",
  },
];

const emptyForm = {
  name: "",
  species: "",
  breed: "",
  gender: "",
  age: "",
  owner: "",
};

function Animals() {
  const [animals, setAnimals] = useState(initialAnimals);
  const [owners] = useState(initialOwners);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [menuId, setMenuId] = useState(null);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [transferAnimal, setTransferAnimal] = useState(null);
  const [newOwner, setNewOwner] = useState("");
  const [transferError, setTransferError] = useState("");

  const inputClass =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-[#FAFCF9] px-4 py-3 text-sm outline-none transition focus:border-[#3D8060] focus:ring-2 focus:ring-green-50";

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (animal) => {
    setEditingId(animal.id);

    setFormData({
      name: animal.name,
      species: animal.species,
      breed: animal.breed,
      gender: animal.gender,
      age: animal.age,
      owner: animal.owner,
    });

    setMenuId(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId !== null) {
      setAnimals((previous) =>
        previous.map((animal) =>
          animal.id === editingId
            ? { ...animal, ...formData }
            : animal
        )
      );
    } else {
      const newAnimal = {
        id: Date.now(),
        ...formData,
      };

      setAnimals((previous) => [newAnimal, ...previous]);
    }

    closeForm();
  };

  const openTransfer = (animal) => {
    setTransferAnimal(animal);
    setNewOwner(animal.owner);
    setTransferError("");
    setMenuId(null);
  };

  const handleTransfer = (e) => {
    e.preventDefault();

    if (!newOwner) {
      setTransferError("Please select an owner.");
      return;
    }

    if (newOwner === transferAnimal.owner) {
      setTransferError("This animal already belongs to this owner.");
      return;
    }

    setAnimals((previous) =>
      previous.map((animal) =>
        animal.id === transferAnimal.id
          ? { ...animal, owner: newOwner }
          : animal
      )
    );

    setTransferAnimal(null);
    setNewOwner("");
    setTransferError("");
  };

  const filteredAnimals = animals.filter((animal) =>
    [
      animal.name,
      animal.species,
      animal.breed,
      animal.owner,
    ].some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    )
  );

  const dogs = animals.filter(
    (animal) => animal.species === "Dog"
  ).length;

  const cats = animals.filter(
    (animal) => animal.species === "Cat"
  ).length;

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">

      {/* Page Heading */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#3D8060] sm:text-sm">
            Clinic Management / Animals
          </p>

          <h1 className="mt-1 text-xl font-bold text-[#142D23] sm:text-2xl">
            Animals
          </h1>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Manage registered animals and their information.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#326849] sm:w-auto"
        >
          <Plus size={18} />
          Add New Animal
        </button>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-500 sm:text-sm">
              Total Animals
            </p>
            <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700">
              <PawPrint size={18} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-[#142D23]">
            {animals.length}
          </h2>
          <p className="text-xs text-gray-400">Registered animals</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-500 sm:text-sm">
              Dogs
            </p>
            <div className="rounded-lg bg-blue-50 p-1.5 text-blue-700">
              <Dog size={18} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-[#142D23]">
            {dogs}
          </h2>
          <p className="text-xs text-gray-400">Registered dogs</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm min-[420px]:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-500 sm:text-sm">
              Cats
            </p>
            <div className="rounded-lg bg-amber-50 p-1.5 text-amber-700">
              <PawPrint size={18} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-[#142D23]">
            {cats}
          </h2>
          <p className="text-xs text-gray-400">Registered cats</p>
        </div>

      </section>

      {/* Animals Table */}
      <section className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm sm:rounded-2xl">

        <div className="flex min-w-0 flex-col gap-4 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#142D23] sm:text-lg">
              Registered Animals
            </h2>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              View and manage animal records.
            </p>
          </div>

          <div className="flex w-full min-w-0 items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 lg:max-w-xs">
            <Search size={18} className="shrink-0 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search animals or owners..."
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F8FAF7]">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Animal</th>
                <th className="px-5 py-4">Species / Breed</th>
                <th className="px-5 py-4">Gender</th>
                <th className="px-5 py-4">Age</th>
                <th className="px-5 py-4">Pet Owner</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredAnimals.map((animal) => (
                <tr
                  key={animal.id}
                  className="transition hover:bg-[#F8FAF7]"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2E9] text-[#326849]">
                        <PawPrint size={19} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#142D23]">
                          {animal.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Animal ID: #{animal.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="text-sm font-semibold text-gray-700">
                      {animal.species}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {animal.breed || "Not specified"}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                    {animal.gender}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar size={15} className="shrink-0 text-[#3D8060]" />
                      {animal.age || "Not specified"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="flex items-center gap-2 text-sm text-gray-600">
                      <User size={15} className="shrink-0 text-[#3D8060]" />
                      {animal.owner}
                    </span>
                  </td>

                  <td className="relative px-5 py-4 text-right">
                    <button
                      onClick={() =>
                        setMenuId(menuId === animal.id ? null : animal.id)
                      }
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
                    >
                      <MoreHorizontal size={20} />
                    </button>

                    {menuId === animal.id && (
                      <div className="absolute right-10 top-12 z-30 w-48 rounded-xl border border-gray-100 bg-white p-1.5 text-left shadow-xl">

                        <button
                          onClick={() => {
                            setSelectedAnimal(animal);
                            setMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                        >
                          <Eye size={16} />
                          View Details
                        </button>

                        <button
                          onClick={() => openEditForm(animal)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-green-50 hover:text-[#24553D]"
                        >
                          <Pencil size={16} />
                          Edit Animal
                        </button>

                        <button
                          onClick={() => openTransfer(animal)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-green-50 hover:text-[#24553D]"
                        >
                          <ArrowRightLeft size={16} />
                          Transfer Owner
                        </button>

                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {filteredAnimals.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-sm text-gray-500">
                    No animals found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-4 py-4 sm:px-5">
          <p className="text-xs text-gray-400">
            Showing {filteredAnimals.length} of {animals.length} animals.
          </p>
        </div>

      </section>

      {/* Add / Edit Animal Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102F23]/50 p-3 backdrop-blur-sm sm:p-4">
          <div className="my-auto flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">

            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#142D23] sm:text-xl">
                  {editingId !== null ? "Edit Animal" : "Register New Animal"}
                </h2>
                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                  {editingId !== null
                    ? "Update the animal's information below."
                    : "Enter the animal's details below."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="shrink-0 rounded-xl p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:gap-6">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Animal Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter animal name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Species *
                  </label>
                  <select
                    name="species"
                    required
                    value={formData.species}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select species</option>
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Bird">Bird</option>
                    <option value="Cow">Cow</option>
                    <option value="Buffalo">Buffalo</option>
                    <option value="Goat">Goat</option>
                    <option value="Sheep">Sheep</option>
                    <option value="Horse">Horse</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Breed
                  </label>
                  <input
                    type="text"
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
                    required
                    value={formData.gender}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Age
                  </label>
                  <input
                    type="text"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="e.g. 2 Years"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Pet Owner *
                  </label>
                  <select
                    name="owner"
                    required
                    value={formData.owner}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select pet owner</option>
                    {owners.map((owner) => (
                      <option key={owner} value={owner}>
                        {owner}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              <div className="mt-6 flex flex-col-reverse gap-2 border-t border-gray-100 pt-5 sm:mt-8 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={closeForm}
                  className="w-full rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#244B35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#326849] sm:w-auto"
                >
                  {editingId !== null ? <Save size={17} /> : <Plus size={17} />}
                  {editingId !== null ? "Save Changes" : "Register Animal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Owner Modal */}
      {transferAnimal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102F23]/50 p-3 backdrop-blur-sm sm:p-4">
          <div className="my-auto max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">

            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-4 sm:p-5">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#142D23]">
                  Transfer Animal
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Change the registered owner.
                </p>
              </div>

              <button
                onClick={() => setTransferAnimal(null)}
                className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleTransfer} className="space-y-5 p-4 sm:p-5">

              <div className="rounded-xl bg-[#F5F8F4] p-4">
                <p className="text-xs text-gray-500">Animal</p>
                <p className="mt-1 font-semibold text-[#173D2D]">
                  {transferAnimal.name}
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  Current owner: {transferAnimal.owner}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Select New Owner
                </label>

                <select
                  value={newOwner}
                  onChange={(e) => {
                    setNewOwner(e.target.value);
                    setTransferError("");
                  }}
                  className={inputClass}
                >
                  <option value="">Choose an owner</option>
                  {owners.map((owner) => (
                    <option key={owner} value={owner}>
                      {owner}
                    </option>
                  ))}
                </select>
              </div>

              {transferError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {transferError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setTransferAnimal(null)}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#244B35] py-3 text-sm font-semibold text-white hover:bg-[#326849]"
                >
                  <ArrowRightLeft size={16} />
                  Transfer
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Animal Details Modal */}
      {selectedAnimal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102F23]/50 p-3 backdrop-blur-sm sm:p-4">
          <div className="my-auto max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">

            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-4 sm:p-5">
              <h2 className="text-lg font-bold text-[#142D23]">
                Animal Details
              </h2>

              <button
                onClick={() => setSelectedAnimal(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              <div className="flex flex-col items-center text-center">
                <div className="flex size-16 items-center justify-center rounded-full bg-[#EAF2E9] text-[#326849]">
                  <PawPrint size={30} />
                </div>
                <h3 className="mt-3 text-xl font-bold text-[#173D2D]">
                  {selectedAnimal.name}
                </h3>
                <p className="text-xs text-gray-400">
                  Animal ID: #{selectedAnimal.id}
                </p>
              </div>

              {[
                ["Species", selectedAnimal.species],
                ["Breed", selectedAnimal.breed || "Not specified"],
                ["Gender", selectedAnimal.gender],
                ["Age", selectedAnimal.age || "Not specified"],
                ["Pet Owner", selectedAnimal.owner],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3"
                >
                  <span className="shrink-0 text-sm text-gray-500">
                    {label}
                  </span>
                  <span className="break-words text-right text-sm font-semibold text-gray-700">
                    {value}
                  </span>
                </div>
              ))}

              <button
                onClick={() => setSelectedAnimal(null)}
                className="w-full rounded-xl bg-[#244B35] py-3 text-sm font-semibold text-white hover:bg-[#326849]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Animals;
