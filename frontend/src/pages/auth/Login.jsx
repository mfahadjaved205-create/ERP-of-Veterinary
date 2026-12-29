
import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import {
  PawPrint,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Login() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F6F1]">
        <p className="font-medium text-[#244B35]">
          Loading VetCare Pro...
        </p>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to login. Please check your connection."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F3F6F1]">

      {/* Left Branding Panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#142D23] p-12 text-white lg:flex">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-32 h-[500px] w-[500px] rounded-full border border-white/10" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6A85F] text-[#142D23]">
            <PawPrint size={26} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide">
              VetCare Pro
            </h1>
            <p className="text-xs text-white/60">
              Veterinary Management System
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-[#D6A85F]">
            <Stethoscope size={16} />
            Smart Veterinary Care
          </div>

          <h2 className="text-5xl font-semibold leading-tight tracking-tight">
            Better Care.
            <br />
            Smarter Management.
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-white/65">
            Manage your veterinary clinic with one powerful platform.
            Keep patient records, appointments, medical visits and
            clinic operations organized.
          </p>

          <div className="mt-10 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
              <ShieldCheck className="text-[#D6A85F]" size={22} />
            </div>

            <div>
              <p className="text-sm font-semibold">
                Secure Clinic Management
              </p>
              <p className="text-xs text-white/50">
                Your clinic information in one place
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} VetCare Pro. All rights reserved.
        </p>
      </div>

      {/* Login Form */}
      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2 lg:px-16">

        <div className="w-full max-w-md">

          <div className="mb-10 flex items-center gap-3 lg:hidden">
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

          <div className="mb-9">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#3D8060]">
              Welcome Back
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-[#142D23] sm:text-4xl">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Enter your clinic account credentials to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                Email Address
              </label>

              <div className="flex items-center rounded-xl border border-[#DCE5DA] bg-white px-4 transition focus-within:border-[#3D8060] focus-within:ring-4 focus-within:ring-[#3D8060]/10">
                <Mail size={18} className="shrink-0 text-gray-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                  className="w-full border-0 bg-transparent px-3 py-4 text-sm text-[#142D23] outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#244B35]">
                Password
              </label>

              <div className="flex items-center rounded-xl border border-[#DCE5DA] bg-white px-4 transition focus-within:border-[#3D8060] focus-within:ring-4 focus-within:ring-[#3D8060]/10">
                <LockKeyhole size={18} className="shrink-0 text-gray-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full border-0 bg-transparent px-3 py-4 text-sm text-[#142D23] outline-none placeholder:text-gray-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 transition hover:text-[#244B35]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#244B35] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#244B35]/15 transition hover:bg-[#173D2D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In"}

              {!submitting && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#E1E9DE] bg-[#EAF1E7] p-4">
            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-[#3D8060]" />
            <p className="text-xs leading-5 text-[#526B57]">
              Your account is protected by secure authentication.
              Only authorized clinic users can access the dashboard.
            </p>
          </div>

          <p className="mt-8 text-center text-xs text-gray-400">
            VetCare Pro · Veterinary Clinic Management
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
