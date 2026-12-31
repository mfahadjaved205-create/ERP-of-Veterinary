
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  PawPrint,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Building2,
  MapPin,
  Stethoscope,
} from "lucide-react";

import api from "../../api/axios";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    clinicName: "",
    clinicEmail: "",
    clinicPhone: "",
    address: "",
    clinicType: "clinic",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.name.trim().length < 2) {
      setError("Owner name must be at least 2 characters.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.clinicName.trim().length < 2) {
      setError("Please enter a valid clinic name.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/auth/register-owner", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        clinicName: formData.clinicName.trim(),
        clinicEmail: formData.clinicEmail.trim(),
        clinicPhone: formData.clinicPhone.trim(),
        address: formData.address.trim(),
        clinicType: formData.clinicType,
      });

      setSuccess(
        response.data.message ||
          "Clinic and owner account created successfully!"
      );

      setTimeout(() => {
        navigate("/login", {
          state: { registered: true },
          replace: true,
        });
      }, 1500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create clinic account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full border-0 bg-transparent px-3 py-4 text-sm text-[#142D23] outline-none placeholder:text-gray-400";

  const fieldClass =
    "flex items-center rounded-xl border border-[#DCE5DA] bg-white px-4 transition focus-within:border-[#3D8060] focus-within:ring-4 focus-within:ring-[#3D8060]/10";

  const sectionTitle =
    "mb-4 flex items-center gap-2 border-b border-[#E5EBE2] pb-3 text-base font-bold text-[#244B35]";

  return (
    <div className="flex min-h-screen bg-[#F3F6F1]">

      {/* Branding Panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#142D23] p-12 text-white lg:flex">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-32 h-[500px] w-[500px] rounded-full border border-white/10" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6A85F] text-[#142D23]">
            <PawPrint size={26} />
          </div>

          <div>
            <h1 className="text-xl font-bold">VetCare Pro</h1>
            <p className="text-xs text-white/60">
              Veterinary Management System
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-[#D6A85F]">
            <ShieldCheck size={16} />
            Smart Veterinary Care
          </div>

          <h2 className="text-5xl font-semibold leading-tight">
            Your Clinic.
            <br />
            Your Management.
            <br />
            Your Growth.
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-white/65">
            Create your clinic and owner account to manage
            appointments, patients, treatments and daily
            veterinary operations in one place.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Organize your clinic operations",
              "Manage veterinary patients and records",
              "Keep your clinic team connected",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-white/75">
                <ShieldCheck size={17} className="text-[#D6A85F]" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} VetCare Pro. All rights reserved.
        </p>
      </div>

      {/* Registration Form */}
      <div className="flex w-full items-center justify-center px-5 py-10 lg:w-1/2 lg:px-12">

        <div className="w-full max-w-xl">

          {/* Mobile Branding */}
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#244B35] text-white">
              <PawPrint size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-[#142D23]">
                VetCare Pro
              </h1>
              <p className="text-xs text-gray-500">
                Veterinary Management System
              </p>
            </div>
          </div>

          <div className="mb-7">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-[#3D8060]">
              Initial Setup
            </p>

            <h2 className="text-3xl font-bold text-[#142D23] sm:text-4xl">
              Register your clinic
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Create your owner account and register your
              veterinary clinic to get started.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">

            {/* Owner Information */}
            <section>
              <h3 className={sectionTitle}>
                <UserRound size={19} />
                Owner Information
              </h3>

              <div className="space-y-4">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Full Name
                  </label>

                  <div className={fieldClass}>
                    <UserRound size={18} className="shrink-0 text-gray-400" />
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter owner full name"
                      required
                      minLength={2}
                      autoComplete="name"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Owner Email
                  </label>

                  <div className={fieldClass}>
                    <Mail size={18} className="shrink-0 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="owner@example.com"
                      required
                      autoComplete="email"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Owner Phone
                  </label>

                  <div className={fieldClass}>
                    <Phone size={18} className="shrink-0 text-gray-400" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="03XX XXXXXXX"
                      required
                      autoComplete="tel"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Password
                  </label>

                  <div className={fieldClass}>
                    <LockKeyhole size={18} className="shrink-0 text-gray-400" />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Minimum 8 characters"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-gray-400 hover:text-[#244B35]"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Confirm Password
                  </label>

                  <div className={fieldClass}>
                    <LockKeyhole size={18} className="shrink-0 text-gray-400" />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your password"
                      required
                      autoComplete="new-password"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="text-gray-400 hover:text-[#244B35]"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

              </div>
            </section>

            {/* Clinic Information */}
            <section>
              <h3 className={sectionTitle}>
                <Building2 size={19} />
                Clinic Information
              </h3>

              <div className="space-y-4">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Clinic Name
                  </label>

                  <div className={fieldClass}>
                    <Building2 size={18} className="shrink-0 text-gray-400" />
                    <input
                      name="clinicName"
                      value={formData.clinicName}
                      onChange={handleChange}
                      placeholder="Enter clinic name"
                      required
                      minLength={2}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Clinic Email
                  </label>

                  <div className={fieldClass}>
                    <Mail size={18} className="shrink-0 text-gray-400" />
                    <input
                      type="email"
                      name="clinicEmail"
                      value={formData.clinicEmail}
                      onChange={handleChange}
                      placeholder="clinic@example.com"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Clinic Phone
                  </label>

                  <div className={fieldClass}>
                    <Phone size={18} className="shrink-0 text-gray-400" />
                    <input
                      type="tel"
                      name="clinicPhone"
                      value={formData.clinicPhone}
                      onChange={handleChange}
                      placeholder="03XX XXXXXXX"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Clinic Address
                  </label>

                  <div className={fieldClass}>
                    <MapPin size={18} className="shrink-0 self-start mt-4 text-gray-400" />
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Enter complete clinic address"
                      required
                      minLength={5}
                      rows={3}
                      className="w-full resize-none border-0 bg-transparent px-3 py-4 text-sm text-[#142D23] outline-none placeholder:text-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                    Clinic Type
                  </label>

                  <div className={fieldClass}>
                    <Stethoscope size={18} className="shrink-0 text-gray-400" />

                    <select
                      name="clinicType"
                      value={formData.clinicType}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="clinic">Veterinary Clinic</option>
                      <option value="hospital">Veterinary Hospital</option>
                    </select>
                  </div>
                </div>

              </div>
            </section>

            {/* Messages */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {success}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#244B35] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#244B35]/15 transition hover:bg-[#173D2D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Registering Clinic..." : "Create Clinic Account"}
              {!submitting && <ArrowRight size={18} />}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#244B35] hover:text-[#3D8060]"
            >
              Sign In
            </Link>
          </p>

          <p className="mt-6 text-center text-xs text-gray-400">
            VetCare Pro · Veterinary Clinic Management
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;
