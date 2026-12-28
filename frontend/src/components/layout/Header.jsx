
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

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
} from "lucide-react";

function Header({ onMenuClick }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const headerRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdowns when clicking outside or pressing Escape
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
  };

  const toggleProfile = () => {
    setProfileOpen((previous) => !previous);
    setSearchOpen(false);
  };

  const openSettings = () => {
    setProfileOpen(false);
    navigate("/settings");
  };

  return (
    <header
      ref={headerRef}
      className="app-header relative z-30 flex min-h-20 items-center justify-between gap-2 border-b border-gray-100 bg-white px-3 sm:gap-4 sm:px-5 md:px-8"
    >
      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-controls="vet-sidebar"
          className="mobile-menu-trigger h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-gray-100 text-[#244B35] transition hover:bg-[#F3F6F1]"
        >
          <Menu size={21} />
        </button>

        {/* Page Title */}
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

        {/* Search */}
        <div className="relative flex items-center">

          {/* Desktop Search */}
          <div className="hidden w-64 items-center gap-3 rounded-xl border border-gray-100 bg-[#F5F7F4] px-4 py-2.5 transition focus-within:border-[#9DBDA5] lg:flex">
            <Search size={18} className="flex-shrink-0 text-gray-400" />

            <input
              type="search"
              aria-label="Search"
              placeholder="Search anything..."
              className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />
          </div>

          {/* Mobile Search Button */}
          <button
            type="button"
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            onClick={toggleSearch}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-100 text-[#244B35] transition hover:bg-[#F3F6F1] lg:hidden"
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          {/* Mobile Search Input */}
          {searchOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-[min(280px,calc(100vw-24px))] rounded-xl border border-gray-100 bg-white p-3 shadow-xl lg:hidden">
              <div className="flex items-center gap-2 rounded-lg border border-gray-100 bg-[#F5F7F4] px-3 py-2.5">
                <Search
                  size={17}
                  className="flex-shrink-0 text-gray-400"
                />

                <input
                  type="search"
                  autoFocus
                  aria-label="Search anything"
                  placeholder="Search anything..."
                  className="w-full min-w-0 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-gray-100 text-[#244B35] transition hover:bg-[#F3F6F1]"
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
            className="flex items-center gap-1.5 rounded-xl p-1.5 text-left transition hover:bg-[#F7F9F6] sm:gap-2 md:gap-3"
          >
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-[#D5E6D5] bg-[#E5F0E5] text-[#244B35] sm:h-10 sm:w-10">
              <PawPrint size={20} />
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-bold text-[#142D23]">
                Clinic Admin
              </p>

              <p className="mt-0.5 text-xs text-gray-400">
                Demo Account
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`header-profile-chevron text-gray-400 transition-transform ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div
              id="profile-dropdown"
              role="menu"
              aria-label="Profile options"
              className="absolute right-0 top-full z-50 mt-3 w-56 max-w-[calc(100vw-24px)] rounded-2xl border border-gray-100 bg-white p-2 shadow-xl shadow-gray-900/10"
            >
              <div className="mb-1 border-b border-gray-100 px-3 py-3">
                <p className="text-sm font-bold text-[#142D23]">
                  Clinic Administrator
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  VetCare Pro
                </p>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-600 transition hover:bg-[#F3F6F1]"
              >
                <UserRound size={17} />
                My Profile
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={openSettings}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-600 transition hover:bg-[#F3F6F1]"
              >
                <Settings size={17} />
                Settings
              </button>

              <div className="mt-1 border-t border-gray-100 pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-400 transition hover:bg-gray-50"
                >
                  <LogOut size={17} />
                  Logout

                  <span className="ml-auto text-[10px]">
                    Coming soon
                  </span>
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
