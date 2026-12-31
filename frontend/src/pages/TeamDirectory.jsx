
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  UserRound,
  RefreshCw,
  Stethoscope,
  BriefcaseBusiness,
  FlaskConical,
  Pill,
  ShieldCheck,
  Building2,
} from "lucide-react";

import api from "../api/axios";

const roleLabels = {
  veterinarian: "Veterinarian",
  receptionist: "Receptionist",
  staff: "Staff Member",
  lab_technician: "Lab Technician",
  pharmacist: "Pharmacist",
  assistant: "Assistant",
  accountant: "Accountant",
  security_guard: "Security Guard",
  cleaner: "Cleaner",
  office_boy: "Office Boy",
  driver: "Driver",
  cook: "Cook",
  store_keeper: "Store Keeper",
  other: "Other",
};

const getRoleIcon = (role) => {
  if (role === "veterinarian") return Stethoscope;
  if (role === "lab_technician") return FlaskConical;
  if (role === "pharmacist") return Pill;
  if (role === "security_guard") return ShieldCheck;
  return BriefcaseBusiness;
};

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

function TeamDirectory() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/staff/directory");

      setEmployees(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load team directory. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const filteredEmployees = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) return employees;

    return employees.filter((employee) => {
      const name = employee.name?.toLowerCase() || "";
      const role = roleLabels[employee.role]?.toLowerCase() || "";
      const department = employee.department?.toLowerCase() || "";

      return (
        name.includes(searchText) ||
        role.includes(searchText) ||
        department.includes(searchText)
      );
    });
  }, [employees, search]);

  return (
    <div className="min-h-screen bg-[#F3F6F1] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#68866C]">
              <Users size={16} />
              <span>CLINIC ORGANIZATION</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#244B35] sm:text-3xl">
              Team Directory
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#718174]">
              Meet the people behind your clinic. View employee names,
              professional roles and departments.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchEmployees}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE7D9] bg-white px-4 py-3 text-sm font-semibold text-[#315A3C] shadow-sm transition hover:bg-[#F7FAF5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#E1EAE0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#77877A]">
                  Active Team Members
                </p>

                <p className="mt-2 text-3xl font-bold text-[#244B35]">
                  {loading ? "—" : employees.length}
                </p>

                <p className="mt-1 text-xs text-[#91A092]">
                  Approved clinic employees
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF3E8] text-[#47734C]">
                <Users size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E1EAE0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#77877A]">
                  Departments Represented
                </p>

                <p className="mt-2 text-3xl font-bold text-[#244B35]">
                  {loading
                    ? "—"
                    : new Set(
                        employees.map((employee) => employee.department)
                      ).size}
                </p>

                <p className="mt-1 text-xs text-[#91A092]">
                  Across the clinic team
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0F1E5] text-[#78804A]">
                <Building2 size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6 rounded-2xl border border-[#E1EAE0] bg-white p-4 shadow-sm">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91A092]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, role or department..."
              className="w-full rounded-xl border border-[#E3EAE1] bg-[#FAFCF9] py-3 pl-12 pr-4 text-sm text-[#244B35] outline-none transition placeholder:text-[#A0ADA0] focus:border-[#7C9D80] focus:ring-4 focus:ring-[#7C9D80]/10"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#E1EAE0] bg-white">
            <div className="text-center">
              <RefreshCw
                size={30}
                className="mx-auto animate-spin text-[#47734C]"
              />

              <p className="mt-3 text-sm font-medium text-[#68816C]">
                Loading clinic team...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="font-semibold text-red-700">{error}</p>

            <button
              type="button"
              onClick={fetchEmployees}
              className="mt-4 rounded-lg bg-[#244B35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#315C40]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Employee Cards */}
        {!loading && !error && filteredEmployees.length > 0 && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#244B35]">
                Our People
              </h2>

              <p className="text-xs font-medium text-[#859486]">
                {filteredEmployees.length} employees
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredEmployees.map((employee) => {
                const RoleIcon = getRoleIcon(employee.role);

                return (
                  <div
                    key={employee._id}
                    className="group rounded-2xl border border-[#E1EAE0] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#C5D8C2] hover:shadow-lg"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2E8] text-lg font-bold text-[#315B3C] ring-1 ring-[#DCE8D9]">
                        {getInitials(employee.name)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-bold text-[#244B35]">
                          {employee.name}
                        </h3>

                        <p className="mt-1 text-xs font-medium text-[#849285]">
                          Clinic Team Member
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#F2F6EF] p-2.5 text-[#527653]">
                        <RoleIcon size={19} />
                      </div>
                    </div>

                    <div className="mt-5 border-t border-[#EDF1EB] pt-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-[#8A998B]">
                          Professional Role
                        </span>

                        <span className="text-right text-sm font-semibold text-[#365B3D]">
                          {roleLabels[employee.role] || employee.role}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-[#8A998B]">
                          Department
                        </span>

                        <span className="text-right text-sm font-semibold text-[#365B3D]">
                          {employee.department || "Not assigned"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#F5F8F3] px-3 py-2.5">
                      <UserRound size={15} className="text-[#739076]" />

                      <span className="text-xs font-medium text-[#708273]">
                        Verified clinic team member
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Empty State */}
        {!loading && !error && filteredEmployees.length === 0 && (
          <div className="rounded-2xl border border-[#E1EAE0] bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF4EB] text-[#648369]">
              <Users size={30} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[#244B35]">
              No team members found
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-[#849285]">
              {search
                ? "Try another name, role or department."
                : "Approved clinic employees will appear here."}
            </p>
          </div>
        )}

        <div className="mt-8 flex items-center gap-2 rounded-xl border border-[#E1EAE0] bg-[#EDF4EA] px-4 py-3">
          <ShieldCheck size={17} className="shrink-0 text-[#527653]" />

          <p className="text-xs leading-5 text-[#617B63]">
            Employee privacy protected. Contact details and salary
            information are not displayed in the team directory.
          </p>
        </div>

      </div>
    </div>
  );
}

export default TeamDirectory;
