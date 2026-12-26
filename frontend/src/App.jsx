
import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";

import Dashboard from "./pages/Dashboard.jsx";
import Appointments from "./pages/Appointments.jsx";
import PetOwners from "./pages/PetOwners.jsx";
import Animals from "./pages/Animals.jsx";
import MedicalVisits from "./pages/MedicalVisits.jsx";
import Prescriptions from "./pages/Prescriptions.jsx";
import Pharmacy from "./pages/Pharmacy.jsx";
import Laboratory from "./pages/Laboratory.jsx";
import Purchases from "./pages/Purchases.jsx";
import Billing from "./pages/Billing.jsx";
import StaffManagement from "./pages/StaffManagement.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";

import "./AppLayout.css";

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <BrowserRouter>
      <div className="app-shell flex min-h-screen bg-[#F3F6F1]">

        <Sidebar
          mobileMenuOpen={mobileMenuOpen}
          onClose={closeMobileMenu}
        />

        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            className="mobile-sidebar-overlay"
            onClick={closeMobileMenu}
          />
        )}

        <div className="app-main-column min-w-0 flex-1">

          <Header
            onMenuClick={() => setMobileMenuOpen(true)}
          />

          <main className="app-main">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/appointments" element={<Appointments />} />
              <Route path="/owners" element={<PetOwners />} />
              <Route path="/animals" element={<Animals />} />
              <Route path="/visits" element={<MedicalVisits />} />
              <Route path="/prescriptions" element={<Prescriptions />} />
              <Route path="/pharmacy" element={<Pharmacy />} />
              <Route path="/laboratory" element={<Laboratory />} />
              <Route path="/purchases" element={<Purchases />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/staff" element={<StaffManagement />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>

        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
