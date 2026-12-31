
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

import {
  Search,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  PawPrint,
  Menu,
  X,
  Users,
  CalendarDays,
  Stethoscope,
  ClipboardList,
  LoaderCircle,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

// API response se records ki array nikalna
function extractRecords(response, possibleKeys = []) {
  let data = response?.data ?? response;

  for (let i = 0; i < 4; i++) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== "object") return [];

    const key = possibleKeys.find((item) => Array.isArray(data[item]));
    if (key) return data[key];

    if (data.data !== undefined) {
      data = data.data;
      continue;
    }

    if (data.results !== undefined) {
      data = data.results;
      continue;
    }

    break;
  }

  return [];
}

function getRecordName(record, type) {
  if (type === "Pet Owner") {
    return record.name || record.fullName || "Unnamed Owner";
  }

  if (type === "Animal") {
    return (
      record.name ||
      record.animalName ||
      record.petName ||
      `${record.species || "Animal"} ${record.animalId || ""}`
    );
  }

  if (type === "Appointment") {
    return (
      record.animal?.name ||
      record.animalName ||
      record.owner?.name ||
      record.reason ||
      "Appointment"
    );
  }

  if (type === "Medical Visit") {
    return (
      record.animal?.name ||
      record.animalName ||
      record.owner?.name ||
      record.diagnosis ||
      record.reason ||
      "Medical Visit"
    );
  }

  return (
    record.medicineName ||
    record.medicationName ||
    record.name ||
    record.animal?.name ||
    record.diagnosis ||
    "Prescription"
  );
}

function getRecordSubtitle(record, type) {
  if (type === "Pet Owner") {
    return [record.phone, record.city].filter(Boolean).join(" • ");
  }

  if (type === "Animal") {
    return [
      record.species,
      record.breed,
      record.owner?.name,
    ].filter(Boolean).join(" • ");
  }

  if (type === "Appointment") {
    return [
      record.owner?.name,
      record.veterinarian,
      record.reason,
    ].filter(Boolean).join(" • ");
  }

  if (type === "Medical Visit") {
    return [
      record.veterinarian,
      record.diagnosis,
      record.reason,
    ].filter(Boolean).join(" • ");
  }

  return [
    record.medicineName || record.medicationName || record.name,
    record.dosage,
    record.frequency,
  ].filter(Boolean).join(" • ");
}

function getSearchableText(record) {
  try {
    return JSON.stringify(record).toLowerCase();
  } catch {
    return "";
  }
}

function Header({ onMenuClick }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const headerRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const ownerName = user?.name || user?.fullName || "Clinic Owner";
  const ownerEmail = user?.email || "Owner Account";

  // Global search
  useEffect(() => {
    const query = searchQuery.trim();

    if (query.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      setSearchError("");

      const endpoints = [
        {
          path: "/owners",
          type: "Pet Owner",
          route: "/owners",
          keys: ["owners"],
        },
        {
          path: "/animals",
          type: "Animal",
          route: "/animals",
          keys: ["animals"],
        },
        {
          path: "/appointments",
          type: "Appointment",
          route: "/appointments",
          keys: ["appointments"],
        },
        {
          path: "/visits",
          type: "Medical Visit",
          route: "/visits",
          keys: ["visits", "medicalVisits"],
        },
        {
          path: "/prescriptions",
          type: "Prescription",
          route: "/prescriptions",
          keys: ["prescriptions"],
        },
      ];

      try {
        const responses = await Promise.allSettled(
          endpoints.map((item) => api.get(item.path))
        );

        if (cancelled) return;

        const allResults = [];

        responses.forEach((response, index) => {
          if (response.status !== "fulfilled") return;

          const config = endpoints[index];

          const records = extractRecords(
            response.value,
            config.keys
          );

          records.forEach((record, recordIndex) => {
            const searchableText = getSearchableText(record);

            if (!searchableText.includes(query.toLowerCase())) {
              return;
            }

            const id =
              record._id ||
              record.id ||
              record.ownerId ||
              record.animalId ||
              record.appointmentId ||
              record.visitId ||
              record.prescriptionId ||
              recordIndex;

            allResults.push({
              id: `${config.type}-${id}`,
              type: config.type,
              title: getRecordName(record, config.type),
              subtitle: getRecordSubtitle(record, config.type),
              route: config.route,
            });
          });
        });

        setSearchResults(allResults.slice(0, 10));

        if (responses.every((item) => item.status === "rejected")) {
          setSearchError("Search data could not be loaded.");
        }
      } catch {
        if (!cancelled) {
          setSearchError("Something went wrong. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setSearchLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  // Outside click and Escape
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
        setSearchOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setSearchOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleSearch = () => {
    setSearchOpen((previous) => !previous);
    setProfileOpen(false);
    setTimeout(() => mobileSearchRef.current?.focus(), 50);
  };

  const toggleProfile = () => {
    setProfileOpen((previous) => !previous);
    setSearchOpen(false);
  };

  const openSearchResult = (result) => {
    setSearchQuery("");
    setSearchOpen(false);
    navigate(result.route);
  };

  const openMyProfile = () => {
    setProfileOpen(false);
    navigate("/my-profile");
  };

  const openSettings = () => {
    setProfileOpen(false);
    navigate("/settings");
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setProfileOpen(false);

    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
      setLoggingOut(false);
    }
  };

  const showSearchResults =
    searchQuery.trim().length >= 2;

  const SearchResults = () => (
    <div className="absolute right-0 top-full z-[60] mt-0 w-[380px] max-w-[calc(100vw-24px)] overflow-hidden rounded-b-2xl rounded-t-none border border-t-0 border-gray-100 bg-white shadow-xl shadow-gray-900/10">
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
          Search Results
        </p>
        <span className="text-xs text-gray-400">
          {searchLoading
            ? "Searching..."
            : `${searchResults.length} found`}
        </span>
      </div>

      {searchLoading && (
        <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-gray-500">
          <LoaderCircle size={17} className="animate-spin" />
          Searching clinic records...
        </div>
      )}

      {!searchLoading && searchError && (
        <p className="px-4 py-5 text-center text-sm text-red-500">
          {searchError}
        </p>
      )}

      {!searchLoading &&
        !searchError &&
        searchResults.length === 0 && (
          <div className="px-4 py-7 text-center">
            <Search size={23} className="mx-auto mb-2 text-gray-300" />
            <p className="text-sm font-semibold text-gray-600">
              No records found
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Try another name, phone or keyword.
            </p>
          </div>
        )}

      {!searchLoading && searchResults.length > 0 && (
        <div className="max-h-[360px] overflow-y-auto p-2">
          {searchResults.map((result) => (
            <button
              key={result.id}
              type="button"
              onClick={() => openSearchResult(result)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[#F3F6F1]"
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#EAF2E9] text-[#244B35]">
                {result.type === "Pet Owner" && <Users size={19} />}
                {result.type === "Animal" && <PawPrint size={19} />}
                {result.type === "Appointment" && <CalendarDays size={19} />}
                {result.type === "Medical Visit" && <Stethoscope size={19} />}
                {result.type === "Prescription" && <ClipboardList size={19} />}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#142D23]">
                  {result.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-gray-500">
                  {result.type}
                  {result.subtitle ? ` • ${result.subtitle}` : ""}
                </p>
              </div>

              <ArrowUpRight
                size={16}
                className="flex-shrink-0 text-gray-400"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <header
      ref={headerRef}
      className="app-header relative z-30 flex min-h-20 items-center justify-between gap-2 border-b border-gray-100 bg-white px-3 sm:gap-4 sm:px-5 md:px-8"
    >
      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-controls="vet-sidebar"
          className="mobile-menu-trigger h-10 w-10 flex-shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-100 text-[#244B35] transition hover:bg-[#F3F6F1]"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-[11px] text-gray-400 sm:text-xs">
            <span>Workspace</span>
            <span>/</span>
            <span className="font-medium text-[#3D8060]">
              Dashboard
            </span>
          </div>

          <h2 className="header-title truncate text-base font-bold text-[#142D23] sm:text-lg md:text-xl">
            Dashboard Overview
          </h2>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex flex-shrink-0 items-center gap-2 sm:gap-3 md:gap-5">

        {/* Desktop Search */}
        <div
          ref={desktopSearchRef}
          className="relative hidden items-center lg:flex"
        >
          <div className="flex w-[380px] items-center gap-3 rounded-xl border border-gray-100 bg-[#F5F7F4] px-4 py-2.5 transition focus-within:border-[#9DBCA3] focus-within:ring-2 focus-within:ring-[#EAF2E9]">
            <Search size={18} className="flex-shrink-0 text-gray-400" />

            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search clinic records"
              placeholder="Search anything..."
              className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />

            {searchLoading && (
              <LoaderCircle
                size={16}
                className="animate-spin text-[#3D8060]"
              />
            )}
          </div>

          {showSearchResults && <SearchResults />}
        </div>

        {/* Mobile Search */}
        <div className="relative flex items-center lg:hidden">
          <button
            type="button"
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            onClick={toggleSearch}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-gray-100 text-[#244B35] transition hover:bg-[#F3F6F1]"
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          {searchOpen && (
           <div className="absolute right-0 top-full z-50 mt-0 w-[min(380px,calc(100vw-24px))]">
              <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-3 py-3 shadow-lg focus-within:border-[#9DBCA3]">
                <Search size={17} className="flex-shrink-0 text-gray-400" />

                <input
                  ref={mobileSearchRef}
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Search clinic records"
                  placeholder="Search anything..."
                  className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
                />

                {searchLoading && (
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-[#3D8060]"
                  />
                )}
              </div>

              {showSearchResults && <SearchResults />}
            </div>
          )}
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 flex-shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-100 text-[#244B35] transition hover:bg-[#F3F6F1]"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-[#D66B55]" />
        </button>

        {/* Profile */}
        <div className="relative border-l border-gray-100 pl-2 sm:pl-3 md:pl-5">
          <button
            type="button"
            onClick={toggleProfile}
            aria-expanded={profileOpen}
            aria-haspopup="true"
            aria-controls="profile-dropdown"
            className="flex cursor-pointer items-center gap-1.5 rounded-xl p-1.5 text-left transition hover:bg-[#F7F9F6] sm:gap-2 md:gap-3"
          >
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-[#D5E6D5] bg-[#E5F0E5] text-[#244B35] sm:h-10 sm:w-10">
              <PawPrint size={20} />
            </div>

            <div className="hidden max-w-36 sm:block">
              <p className="truncate text-sm font-bold text-[#142D23]">
                {ownerName}
              </p>
              <p className="mt-0.5 truncate text-xs text-gray-400">
                Clinic Owner
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`text-gray-400 transition-transform ${profileOpen ? "rotate-180" : ""
                }`}
            />
          </button>

          {profileOpen && (
            <div
              id="profile-dropdown"
              role="menu"
              aria-label="Profile options"
              className="absolute right-0 top-full z-50 mt-3 w-60 max-w-[calc(100vw-24px)] rounded-2xl border border-gray-100 bg-white p-2 shadow-xl shadow-gray-900/10"
            >
              <div className="mb-1 border-b border-gray-100 px-3 py-3">
                <p className="truncate text-sm font-bold text-[#142D23]">
                  {ownerName}
                </p>
                <p className="mt-1 truncate text-xs text-gray-400">
                  {ownerEmail}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#3D8060]">
                  Clinic Owner
                </p>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={openMyProfile}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-600 transition hover:bg-[#F3F6F1]"
              >
                <UserRound size={17} />
                My Profile
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={openSettings}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-600 transition hover:bg-[#F3F6F1]"
              >
                <Settings size={17} />
                Settings
              </button>

              <div className="mt-1 border-t border-gray-100 pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogOut size={17} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
