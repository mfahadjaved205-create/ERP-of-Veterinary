import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  PawPrint, UserRound, Mail, Phone, LockKeyhole,
  Eye, EyeOff, ArrowRight, ShieldCheck, KeyRound
} from "lucide-react";
import api from "../../api/axios";

export default function StaffRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    registrationCode: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!form.registrationCode.trim()) {
      setError("Please enter your clinic registration code.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/auth/register-staff", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        registrationCode: form.registrationCode.trim().toUpperCase(),
      });

      setSuccess(
        response.data.message ||
        "Registration submitted. Please wait for owner approval."
      );

      setTimeout(() => navigate("/login", { replace: true }), 2200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit registration. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-[#DCE5DA] bg-white px-4 py-3.5 text-sm text-[#142D23] outline-none transition focus:border-[#3D8060] focus:ring-4 focus:ring-[#3D8060]/10";

  return (
    <div className="flex min-h-screen bg-[#F3F6F1]">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#142D23] p-12 text-white lg:flex">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-32 h-[500px] w-[500px] rounded-full border border-white/10" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6A85F] text-[#142D23]">
            <PawPrint size={26} />
          </div>
          <div>
            <h1 className="text-xl font-bold">VetCare Pro</h1>
            <p className="text-xs text-white/60">Veterinary Management System</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-[#D6A85F]">
            <ShieldCheck size={16} />
            Staff Account Registration
          </div>

          <h2 className="text-5xl font-semibold leading-tight">
            Join Your
            <br />
            Clinic Team.
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-white/65">
            Register with your clinic's invitation code. Once the clinic
            owner approves your request, you can access your staff account.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Secure clinic-based registration",
              "Owner-approved staff accounts",
              "Access according to assigned role",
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

      <div className="flex w-full items-center justify-center px-5 py-10 lg:w-1/2 lg:px-12">
        <div className="w-full max-w-lg">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#244B35] text-white">
              <PawPrint size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#142D23]">VetCare Pro</h1>
              <p className="text-xs text-gray-500">Veterinary Management System</p>
            </div>
          </div>

          <div className="mb-7">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-[#3D8060]">
              Staff Registration
            </p>
            <h2 className="text-3xl font-bold text-[#142D23] sm:text-4xl">
              Create your account
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              Enter your details and the registration code provided by your clinic owner.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-sm font-semibold text-[#244B35]">
              Full Name
              <div className="mt-2 flex items-center rounded-xl border border-[#DCE5DA] bg-white px-4">
                <UserRound size={18} className="shrink-0 text-gray-400" />
                <input
                  name="name"
                  value={form.name}
                  onChange={update}
                  placeholder="Enter your full name"
                  minLength={2}
                  required
                  autoComplete="name"
                  className="w-full border-0 bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </label>

            <label className="block text-sm font-semibold text-[#244B35]">
              Email Address
              <div className="mt-2 flex items-center rounded-xl border border-[#DCE5DA] bg-white px-4">
                <Mail size={18} className="shrink-0 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={update}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full border-0 bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </label>

            <label className="block text-sm font-semibold text-[#244B35]">
              Phone Number
              <div className="mt-2 flex items-center rounded-xl border border-[#DCE5DA] bg-white px-4">
                <Phone size={18} className="shrink-0 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={update}
                  placeholder="03XX XXXXXXX"
                  required
                  autoComplete="tel"
                  className="w-full border-0 bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </label>

            <label className="block text-sm font-semibold text-[#244B35]">
              Clinic Registration Code
              <div className="mt-2 flex items-center rounded-xl border border-[#DCE5DA] bg-white px-4">
                <KeyRound size={18} className="shrink-0 text-gray-400" />
                <input
                  name="registrationCode"
                  value={form.registrationCode}
                  onChange={update}
                  placeholder="Enter code from clinic owner"
                  required
                  className="w-full border-0 bg-transparent px-3 py-4 text-sm uppercase outline-none"
                />
              </div>
            </label>

            <label className="block text-sm font-semibold text-[#244B35]">
              Password
              <div className="mt-2 flex items-center rounded-xl border border-[#DCE5DA] bg-white px-4">
                <LockKeyhole size={18} className="shrink-0 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={update}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                  autoComplete="new-password"
                  className="w-full border-0 bg-transparent px-3 py-4 text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-gray-400 hover:text-[#244B35]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>

            <label className="block text-sm font-semibold text-[#244B35]">
              Confirm Password
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={update}
                placeholder="Re-enter your password"
                required
                autoComplete="new-password"
                className={`${fieldClass} mt-2`}
              />
            </label>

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

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#244B35] px-5 py-4 text-sm font-semibold text-white shadow-lg transition hover:bg-[#173D2D] disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Registration"}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-[#244B35] hover:text-[#3D8060]">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}