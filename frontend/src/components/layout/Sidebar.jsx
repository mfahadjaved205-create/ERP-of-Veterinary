
import { useEffect } from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  PawPrint,
  CalendarDays,
  Stethoscope,
  ClipboardList,
  Pill,
  FlaskConical,
  ShoppingCart,
  Receipt,
  UsersRound,
  BarChart3,
  Settings,
  X,
} from "lucide-react";

import "./Sidebar.css";

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [
       { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    ],
  },
  {
    title: "CLINIC MANAGEMENT",
    items: [
      { name: "Pet Owners", icon: Users, path: "/owners" },
      { name: "Animals", icon: PawPrint, path: "/animals" },
      { name: "Appointments", icon: CalendarDays, path: "/appointments" },
      { name: "Medical Visits", icon: Stethoscope, path: "/visits" },
      { name: "Prescriptions", icon: ClipboardList, path: "/prescriptions" },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      { name: "Pharmacy", icon: Pill, path: "/pharmacy" },
      { name: "Laboratory", icon: FlaskConical, path: "/laboratory" },
      { name: "Purchases", icon: ShoppingCart, path: "/purchases" },
      { name: "Billing", icon: Receipt, path: "/billing" },
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      { name: "Staff Management", icon: UsersRound, path: "/staff" },
      { name: "Reports", icon: BarChart3, path: "/reports" },
      { name: "Settings", icon: Settings, path: "/settings" },
    ],
  },
];

function Sidebar({ mobileMenuOpen, onClose }) {
  // Close sidebar with Escape key
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen, onClose]);

  return (
    <aside
      className={`vet-sidebar ${
        mobileMenuOpen ? "mobile-sidebar-open" : ""
      }`}
      aria-label="Clinic navigation"
      aria-hidden={!mobileMenuOpen ? undefined : false}
      id="vet-sidebar"
    >
      {/* Mobile Header */}
      <div className="vet-mobile-header">
        <div className="flex items-center gap-3">
          <div className="vet-brand-mark">
            <PawPrint size={23} />
          </div>

          <div className="vet-brand-copy">
            <h1>VetCare Pro</h1>
            <p>Veterinary Management</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="vet-mobile-close"
          aria-label="Close sidebar"
        >
          <X size={21} />
        </button>
      </div>

      {/* Desktop Brand */}
      <div className="vet-sidebar-brand">
        <div className="vet-brand-mark">
          <PawPrint size={25} />
        </div>

        <div className="vet-brand-copy">
          <h1>VetCare Pro</h1>
          <p>Veterinary Management</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="vet-navigation" aria-label="Main navigation">
        {menuGroups.map((group) => (
          <div className="vet-nav-group" key={group.title}>
            <p className="vet-nav-heading">{group.title}</p>

            <div className="vet-nav-items">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    end={item.path === "/"}
                    title={item.name}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `vet-nav-item${isActive ? " is-active" : ""}`
                    }
                  >
                    <Icon size={19} aria-hidden="true" />

                    <span className="vet-nav-label">
                      {item.name}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="vet-sidebar-footer">
        <p>VetCare Pro</p>

        <p className="vet-sidebar-caption">
          Veterinary Clinic Software
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
