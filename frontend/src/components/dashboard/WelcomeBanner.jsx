
import {
  PawPrint,
  CalendarPlus,
  ArrowUpRight,
  Activity,
  ShieldCheck,
} from "lucide-react";

function WelcomeBanner() {
  return (
    <section className="relative min-w-0 overflow-hidden rounded-2xl bg-gradient-to-r from-[#142D23] via-[#204B35] to-[#326849] px-4 py-6 text-white shadow-lg shadow-green-950/10 sm:rounded-3xl sm:px-6 sm:py-7 lg:px-9 lg:py-8">

      {/* Background Decorations */}
      <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10 sm:h-80 sm:w-80" />
      <div className="pointer-events-none absolute -bottom-36 right-10 h-64 w-64 rounded-full border border-white/10 sm:right-16 sm:h-80 sm:w-80" />
      <div className="pointer-events-none absolute right-1/3 top-0 h-40 w-40 rounded-full bg-emerald-300/5 blur-3xl" />

      <div className="relative z-10 flex min-w-0 flex-col justify-between gap-6 lg:flex-row lg:items-center lg:gap-8">

        {/* Left Content */}
        <div className="min-w-0 max-w-xl">

          <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[11px] text-[#DDEBDD] sm:text-xs">
            <Activity size={14} className="shrink-0 text-emerald-300" />
            <span>Your Clinic, One Smart Platform</span>
          </div>

          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
            Welcome to{" "}
            <span className="text-[#B7D3B5]">VetCare Pro</span>
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#DDEBDD] sm:text-base">
            A smarter way to manage your veterinary clinic.
            Organize appointments, patient records, laboratory
            tests and billing — all in one place.
          </p>

          {/* Quick Actions */}
          <div className="mt-5 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap sm:mt-6">

            <button
              type="button"
              onClick={() => (window.location.href = "/appointments")}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#142D23] shadow-lg shadow-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#DDEBDD] sm:px-5"
            >
              <CalendarPlus size={18} />
              New Appointment
              <ArrowUpRight size={15} />
            </button>

            <button
              type="button"
              onClick={() => (window.location.href = "/animals")}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-medium text-white transition-all duration-200 hover:bg-white/20 sm:px-5"
            >
              <PawPrint size={18} />
              View Animals
            </button>

          </div>
        </div>

        {/* Right Visual */}
        <div className="relative hidden h-48 w-52 shrink-0 items-center justify-center lg:flex">

          <div className="absolute h-44 w-44 rounded-full border border-white/10 bg-white/5" />

          <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-white/10 bg-white/10">
            <PawPrint
              size={68}
              strokeWidth={1.2}
              className="text-[#B7D3B5]"
            />
          </div>

          {/* Floating Badge */}
          <div className="absolute right-0 top-2 flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 text-[#244B35] shadow-xl">
            <ShieldCheck size={19} className="shrink-0 text-[#3D8060]" />
            <div>
              <p className="whitespace-nowrap text-[11px] font-bold">
                Smart Management
              </p>
              <p className="text-[9px] text-gray-400">
                All in one place
              </p>
            </div>
          </div>

          <div className="absolute bottom-1 left-0 rounded-xl bg-[#B7D3B5] p-3 text-[#142D23] shadow-lg">
            <Activity size={22} />
          </div>

        </div>
      </div>
    </section>
  );
}

export default WelcomeBanner;
