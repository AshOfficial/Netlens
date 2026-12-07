import { ShieldCheck } from "lucide-react";

const Navbar = ({ onRunDemo }) => {
  return (
    <header className="bg-slate-900 text-slate-100 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
      {/* Left Side: Logo & Title */}
      <div className="flex items-center gap-3">
        <ShieldCheck className="w-7 h-7 text-emerald-400" />
        <div>
          <h1 className="text-lg font-bold text-white">
            Net<span className="text-emerald-400">Lens</span>
          </h1>
          <p className="text-xs text-slate-400">API Security Auditor</p>
        </div>
      </div>

      {/* Right Side: Quick Demo Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onRunDemo('vulnerable')}
          className="px-3 py-1.5 text-xs bg-rose-500/10 text-rose-300 border border-rose-500/30 rounded-md hover:bg-rose-500/20 cursor-pointer"
        >
          Demo: Vulnerable API
        </button>

        <button
          type="button"
          onClick={() => onRunDemo('secure')}
          className="px-3 py-1.5 text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 rounded-md hover:bg-emerald-500/20 cursor-pointer"
        >
          Demo: Secure API
        </button>
      </div>
    </header>
  );
};

export default Navbar;