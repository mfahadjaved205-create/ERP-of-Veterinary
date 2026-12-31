
import { useEffect, useState } from "react";
import {
  UserRound,
  Building2,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Save,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function MyProfile() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [clinic, setClinic] = useState(null);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [ownerResponse, clinicResponse] = await Promise.all([
          api.get("/auth/me"),
          api.get(`/clinics/${user.clinicId}`),
        ]);

        const owner = ownerResponse.data.data;

        setProfile({
          name: owner.name || "",
          email: owner.email || "",
          phone: owner.phone || "",
        });

        setClinic(clinicResponse.data.data);
        updateUser(owner);

      } catch (error) {
        setMessage({
          type: "error",
          text:
            error.response?.data?.message ||
            "Unable to load profile information",
        });
      } finally {
        setLoading(false);
      }
    };

    if (user?.clinicId) {
      loadProfile();
    } else {
      setLoading(false);
    }
  }, [user?.clinicId]);

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await api.put("/auth/profile", profile);

      updateUser(response.data.data);

      setMessage({
        type: "success",
        text: "Your profile has been updated successfully.",
      });

    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to update profile",
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setChangingPassword(true);
    setMessage(null);

    try {
      const response = await api.put(
        "/auth/change-password",
        passwords
      );

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setMessage({
        type: "success",
        text: response.data.message,
      });

    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to change password",
      });
    } finally {
      setChangingPassword(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E1E9DF] bg-[#FAFCF9] px-4 py-3 text-sm text-[#173D2D] outline-none transition focus:border-[#3D8060] focus:ring-2 focus:ring-[#3D8060]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#34483B]";

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="animate-spin text-[#3D8060]" size={32} />
      </div>
    );
  }

  return (
    <div className="w-full max-w-none space-y-6 pb-10">

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="mb-3 flex cursor-pointer items-center gap-2 text-sm font-medium text-[#568066] hover:text-[#173D2D]"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>

          <h1 className="text-2xl font-bold text-[#173D2D]">
            My Profile
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your personal account and security information.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-[#DCEADD] bg-[#EAF2E9] px-4 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6E8D6] text-[#244B35]">
            <ShieldCheck size={21} />
          </div>

          <div>
            <p className="text-sm font-bold text-[#244B35]">
              Clinic Owner
            </p>
            <p className="text-xs text-[#63816A]">
              Administrator Account
            </p>
          </div>
        </div>
      </div>

      {/* Feedback */}
      {message && (
        <div
          className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${
            message.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <AlertCircle size={19} />
          )}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Personal Profile */}
        <section className="rounded-2xl border border-[#E4EBE1] bg-white p-5 shadow-sm sm:p-7 lg:col-span-2">
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2E9] text-[#244B35]">
              <UserRound size={22} />
            </div>

            <div>
              <h2 className="font-bold text-[#173D2D]">
                Personal Information
              </h2>
              <p className="text-xs text-gray-400">
                Your owner account details
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div>
              <label className={labelClass}>Full Name</label>
              <div className="relative">
                <UserRound className="absolute left-3 top-3.5 text-gray-400" size={18} />
                <input
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  className={`${inputClass} pl-10`}
                  placeholder="Enter your full name"
                  required
                  minLength={2}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  className={`${inputClass} pl-10`}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3.5 text-gray-400" size={18} />
                <input
                  name="phone"
                  value={profile.phone}
                  onChange={handleProfileChange}
                  className={`${inputClass} pl-10`}
                  placeholder="Enter your phone number"
                  required
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#F5F8F3] p-4">
              <p className="text-xs text-gray-500">Account Role</p>
              <p className="mt-1 font-semibold text-[#244B35]">
                Clinic Owner / Administrator
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173D2D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        {/* Clinic Information */}
        <section className="rounded-2xl border border-[#E4EBE1] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2E9] text-[#244B35]">
              <Building2 size={22} />
            </div>

            <div>
              <h2 className="font-bold text-[#173D2D]">
                My Clinic
              </h2>
              <p className="text-xs text-gray-400">
                Registered clinic details
              </p>
            </div>
          </div>

          {clinic ? (
            <div className="space-y-5">
              <div>
                <p className="mb-1 text-xs text-gray-400">Clinic Name</p>
                <p className="font-semibold text-[#173D2D]">
                  {clinic.name}
                </p>
              </div>

              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-gray-400">
                  <Mail size={14} /> Clinic Email
                </p>
                <p className="break-all text-sm text-gray-700">
                  {clinic.email}
                </p>
              </div>

              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-gray-400">
                  <Phone size={14} /> Clinic Phone
                </p>
                <p className="text-sm text-gray-700">
                  {clinic.phone}
                </p>
              </div>

              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-gray-400">
                  <MapPin size={14} /> Address
                </p>
                <p className="text-sm text-gray-700">
                  {clinic.address}
                </p>
              </div>

              <div className="rounded-xl bg-[#F5F8F3] p-4">
                <p className="text-xs text-gray-400">Clinic ID</p>
                <p className="mt-1 font-bold text-[#244B35]">
                  {clinic.clinicId}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/settings")}
                className="w-full cursor-pointer rounded-xl border border-[#D7E5D6] px-4 py-3 text-sm font-semibold text-[#244B35] transition hover:bg-[#F3F6F1]"
              >
                Manage Clinic Settings
              </button>
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              Clinic information is unavailable.
            </p>
          )}
        </section>

        {/* Password */}
        <section className="rounded-2xl border border-[#E4EBE1] bg-white p-5 shadow-sm sm:p-7 lg:col-span-2">
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2E9] text-[#244B35]">
              <LockKeyhole size={22} />
            </div>

            <div>
              <h2 className="font-bold text-[#173D2D]">
                Change Password
              </h2>
              <p className="text-xs text-gray-400">
                Keep your owner account secure
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-5">
            {[
              ["currentPassword", "Current Password"],
              ["newPassword", "New Password"],
              ["confirmPassword", "Confirm New Password"],
            ].map(([field, label]) => (
              <div key={field}>
                <label className={labelClass}>{label}</label>

                <div className="relative">
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={passwords[field]}
                    onChange={(e) =>
                      setPasswords({
                        ...passwords,
                        [field]: e.target.value,
                      })
                    }
                    className={`${inputClass} pr-12`}
                    placeholder={`Enter ${label.toLowerCase()}`}
                    minLength={field === "currentPassword" ? undefined : 8}
                    required
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPasswords(!showPasswords)}
                    className="absolute right-3 top-3 cursor-pointer text-gray-400 hover:text-[#244B35]"
                    aria-label="Toggle password visibility"
                  >
                    {showPasswords ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>
            ))}

            <p className="text-xs text-gray-400">
              New password must contain at least 8 characters.
            </p>

            <button
              type="submit"
              disabled={changingPassword}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#244B35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173D2D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {changingPassword ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <LockKeyhole size={18} />
              )}
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>

      </div>
    </div>
  );
}

export default MyProfile;
