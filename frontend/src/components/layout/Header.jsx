
import { useState } from "react";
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

  return (
    <header className="app-header relative z-30 min-h-20 bg-white border-b border-gray-100 px-3 sm:px-5 md:px-8 flex items-center justify-between gap-2 sm:gap-4">

      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="mobile-menu-trigger flex-shrink-0 w-10 h-10 items-center justify-center rounded-xl border border-gray-100 text-[#244B35] hover:bg-[#F3F6F1] transition"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-gray-400 mb-1">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-[#3D8060] font-medium">
              Dashboard
            </span>
          </div>

          <h2 className="header-title text-base sm:text-lg md:text-xl font-bold text-[#142D23] truncate">
            Dashboard Overview
          </h2>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex flex-shrink-0 items-center gap-2 sm:gap-3 md:gap-5">

        {/* Search */}
        <div className="relative flex items-center">

          {/* Desktop Search */}
          <div className="hidden lg:flex items-center gap-3 bg-[#F5F7F4] border border-gray-100 px-4 py-2.5 rounded-xl w-64 focus-within:border-[#9DBDA5] transition">
            <Search size={18} className="text-gray-400" />

            <input
              type="text"
              placeholder="Search anything..."
              className="bg-transparent outline-none text-sm w-full text-gray-700 placeholder:text-gray-400"
            />
          </div>

          {/* Mobile Search Button */}
          <button
            type="button"
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen(!searchOpen)}
            className="lg:hidden w-10 h-10 rounded-xl border border-gray-100 flex items-center justify-center text-[#244B35] hover:bg-[#F3F6F1] transition"
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          {/* Mobile Search Input */}
          {searchOpen && (
            <div className="absolute right-0 top-full mt-3 w-[min(280px,calc(100vw-24px))] bg-white p-3 rounded-xl border border-gray-100 shadow-xl z-50 lg:hidden">
              <div className="flex items-center gap-2 bg-[#F5F7F4] border border-gray-100 px-3 py-2.5 rounded-lg">
                <Search
                  size={17}
                  className="text-gray-400 flex-shrink-0"
                />

                <input
                  type="text"
                  autoFocus
                  placeholder="Search anything..."
                  className="bg-transparent outline-none text-sm w-full min-w-0 text-gray-700 placeholder:text-gray-400"
                />
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex-shrink-0 w-10 h-10 rounded-xl border border-gray-100 flex items-center justify-center text-[#244B35] hover:bg-[#F3F6F1] transition"
        >
          <Bell size={19} />

          <span className="absolute top-2 right-2 w-2 h-2 bg-[#D66B55] rounded-full border-2 border-white" />
        </button>

        {/* Profile */}
        <div className="relative border-l border-gray-100 pl-2 sm:pl-3 md:pl-5">

          <button
            type="button"
            onClick={() => {
              setProfileOpen(!profileOpen);
              setSearchOpen(false);
            }}
            aria-expanded={profileOpen}
            className="flex items-center gap-1.5 sm:gap-2 md:gap-3 text-left rounded-xl hover:bg-[#F7F9F6] p-1.5 transition"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E5F0E5] border border-[#D5E6D5] flex items-center justify-center text-[#244B35] flex-shrink-0">
              <PawPrint size={20} />
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-bold text-[#142D23]">
                Clinic Admin
              </p>

              <p className="text-xs text-gray-400 mt-0.5">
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
            <div className="absolute right-0 top-full mt-3 w-56 max-w-[calc(100vw-24px)] bg-white rounded-2xl border border-gray-100 shadow-xl shadow-gray-900/10 p-2 z-50">

              <div className="px-3 py-3 border-b border-gray-100 mb-1">
                <p className="text-sm font-bold text-[#142D23]">
                  Clinic Administrator
                </p>

                <p className="text-xs text-gray-400 mt-1">
                  VetCare Pro
                </p>
              </div>

              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-[#F3F6F1] transition"
              >
                <UserRound size={17} />
                My Profile
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  window.location.href = "/settings";
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-[#F3F6F1] transition"
              >
                <Settings size={17} />
                Settings
              </button>

              <div className="border-t border-gray-100 mt-1 pt-1">
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:bg-gray-50 transition"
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
