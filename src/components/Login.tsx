import React, { useState } from "react";
import { Shield, KeyRound, User, AlertCircle, RefreshCw, Eye, EyeOff, Settings, Info, Server, Network, ShieldCheck, Cpu } from "lucide-react";
import { motion } from "motion/react";

interface LoginProps {
  onLoginSuccess: (session: any) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Custom interactive configs
  const [showConfig, setShowConfig] = useState(false);
  const [bruteForceThreshold, setBruteForceThreshold] = useState(3);
  const [activeMfaMethod, setActiveMfaMethod] = useState<"totp" | "biometric">("totp");
  const [gatewayStatus, setGatewayStatus] = useState<"optimal" | "restricted" | "monitored">("optimal");
  const [activeExplainTab, setActiveExplainTab] = useState<"overview" | "policy" | "architecture">("overview");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username) {
      setError("Authorization identifier is required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Credential verification failed. Please try again.");
      } else if (data.status === "success" && data.session) {
        onLoginSuccess(data.session);
      } else {
        setError("Invalid gateway handshaking. Contact network admins.");
      }
    } catch (err: any) {
      setError("Gateway sync timeout. Confirm telemetry server status.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError(null);
  };

  return (
    <div className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 py-12 overflow-hidden bg-[#faf6f0] text-stone-800" id="login-container">
      {/* Visual background ambient layers */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-orange-200/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-10 left-1/4 w-[300px] h-[300px] bg-amber-200/10 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 z-10" id="login-layout-grid">
        
        {/* LEFT COLUMN: Highly Polished Academic/University Explanation panel */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-7 flex flex-col justify-between bg-[#fffdfb] border border-orange-100 rounded-2xl p-8 shadow-sm backdrop-blur-md"
          id="login-explain-panel"
        >
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-amber-500 rounded-lg flex items-center justify-center text-white font-black shadow">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold tracking-wider text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-100 uppercase">
                  Sai Vidya Institute of Technology
                </span>
                <h2 className="text-xl font-bold tracking-tight text-stone-900">
                  Zero-Trust Deception Gateway
                </h2>
              </div>
            </div>

            <p className="text-sm text-stone-600 leading-relaxed">
              Welcome to the <strong>Adaptive Honeypot & Deception Security Sandbox</strong>. This system defends network clusters by silently diverting suspicious actors into a simulated high-fidelity shadow filesystem while genuine students and staff proceed normally.
            </p>

            {/* Explanatory Mini Tabs */}
            <div className="bg-[#f4efe8]/80 p-1.5 rounded-lg border border-orange-100/60 flex gap-1">
              {(["overview", "policy", "architecture"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveExplainTab(tab)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-semibold tracking-wide capitalize transition-all cursor-pointer ${
                    activeExplainTab === tab
                      ? "bg-orange-500 text-white shadow-sm"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab content area */}
            <div className="bg-[#fdfcf9] border border-orange-100/70 rounded-xl p-5 min-h-[160px] flex flex-col justify-between">
              {activeExplainTab === "overview" && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider font-mono flex items-center gap-2">
                    <Info className="w-3.5 h-3.5 text-orange-500" />
                    Interactive Lab Demonstration
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    This dual-sided simulator lets you analyze cyber forensics. Real users enter a clean portal. Suspicious brute force bots or compromised credential attempts are immediately, quietly shifted into a simulated honeypot terminal and sandbox.
                  </p>
                  <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] font-mono text-stone-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      Standard MFA Enforced
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-orange-500"></span>
                      Active Policy Engine
                    </div>
                  </div>
                </div>
              )}

              {activeExplainTab === "policy" && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider font-mono flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 text-orange-500" />
                    Adaptive Security Postures
                  </h4>
                  <ul className="space-y-2.5 text-xs text-stone-600">
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold shrink-0">✓</span>
                      <span><strong>Genuine Identity:</strong> `employee@company.com` accesses legitimate student/faculty resources.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-500 font-bold shrink-0">⚠</span>
                      <span><strong>Honey Credential:</strong> Accounts like `admin@corporate.sec` immediately trigger a deceptive route.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-rose-500 font-bold shrink-0">⚡</span>
                      <span><strong>Brute Force:</strong> Logging in {bruteForceThreshold} times with wrong details forces a silent bypass successful login redirect.</span>
                    </li>
                  </ul>
                </div>
              )}

              {activeExplainTab === "architecture" && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider font-mono flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-orange-500" />
                    System Topology & Telemetry
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Every keystroke, terminal command, search query, and wire transfer performed inside the deception environment emits real-time telemetry events directly to our SecOps Admin Dashboard via standard Server-Sent Events (SSE).
                  </p>
                  <p className="text-[11px] font-mono text-stone-400 italic">
                    Decoupled telemetry protocol: Active | In-Memory Database state: Persistent
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats bar at bottom */}
          <div className="border-t border-orange-100 pt-6 mt-6 flex justify-between items-center text-[11px] font-mono text-stone-500" id="login-explain-footer">
            <span className="flex items-center gap-1.5 text-stone-600">
              <Network className="w-3.5 h-3.5 text-orange-500" />
              Gateway Status: <span className="text-orange-600 uppercase font-semibold">{gatewayStatus}</span>
            </span>
            <span>MFA Node: SHA-256</span>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: The Sleek Login Card & Configuration Toggles */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-5 flex flex-col gap-5"
          id="login-card-panel"
        >
          {/* Main Credentials Gate */}
          <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl shadow-sm p-6 relative overflow-hidden" id="login-card-box">
            
            <div className="flex justify-between items-start mb-6">
              <div>
                <h1 className="text-lg font-black tracking-tight text-stone-900 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-orange-500" />
                  MFA Secure Sign-In
                </h1>
                <p className="text-xs text-stone-500 mt-1">
                  Authenticate into Core Corporate Systems
                </p>
              </div>
              
              {/* Interactive Gateway Settings Cog */}
              <button
                type="button"
                onClick={() => setShowConfig(!showConfig)}
                className={`p-2 rounded-lg border border-orange-150 text-stone-500 hover:text-stone-800 hover:bg-orange-50/50 transition-colors cursor-pointer ${showConfig ? "bg-orange-50 border-orange-200 text-orange-600" : "bg-[#faf6f0]"}`}
                title="Gateway Configuration Toggles"
              >
                <Settings className={`w-4 h-4 ${showConfig ? "animate-spin" : ""}`} />
              </button>
            </div>

            {/* Dynamic configuration area */}
            {showConfig && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mb-5 p-4 bg-[#fbf9f6] border border-orange-100 rounded-xl space-y-3.5 text-xs text-stone-700"
                id="login-config-panel"
              >
                <h4 className="font-bold text-stone-800 uppercase tracking-wider font-mono text-[10px]">
                  🔬 Gate Security Tuning Console
                </h4>
                
                {/* Adjust brute force thresholds */}
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-stone-600 font-medium">Brute-Force Threshold</label>
                    <span className="font-semibold text-orange-600 font-mono">{bruteForceThreshold} tries</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={bruteForceThreshold}
                    onChange={(e) => setBruteForceThreshold(parseInt(e.target.value))}
                    className="w-full h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                  />
                  <p className="text-[10px] text-stone-400 italic">Redirection triggers automatically on {bruteForceThreshold} failures.</p>
                </div>

                {/* Simulated MFA method */}
                <div className="space-y-1">
                  <label className="text-stone-600 block mb-1 font-medium">Simulated MFA Checkpoint</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveMfaMethod("totp")}
                      className={`py-1.5 rounded border font-mono text-[10px] cursor-pointer transition-all ${activeMfaMethod === "totp" ? "bg-orange-50 border-orange-300 text-orange-700 font-bold" : "bg-stone-50 border-stone-200 text-stone-500 hover:text-stone-800"}`}
                    >
                      TOTP Token
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveMfaMethod("biometric")}
                      className={`py-1.5 rounded border font-mono text-[10px] cursor-pointer transition-all ${activeMfaMethod === "biometric" ? "bg-orange-50 border-orange-300 text-orange-700 font-bold" : "bg-stone-50 border-stone-200 text-stone-500 hover:text-stone-800"}`}
                    >
                      Biometric Key
                    </button>
                  </div>
                </div>

                {/* Gateway load level */}
                <div className="space-y-1">
                  <label className="text-stone-600 block mb-1 font-medium">Gateway Fire Posture</label>
                  <div className="flex bg-[#f3eae0] p-0.5 rounded border border-orange-100">
                    {(["optimal", "restricted", "monitored"] as const).map((posture) => (
                      <button
                        key={posture}
                        type="button"
                        onClick={() => setGatewayStatus(posture)}
                        className={`flex-1 py-1 rounded text-[9px] uppercase font-bold tracking-wider cursor-pointer transition-all ${gatewayStatus === posture ? "bg-white text-orange-600 shadow-sm" : "text-stone-500 hover:text-stone-800"}`}
                      >
                        {posture}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs flex items-start gap-2.5 rounded-lg border border-red-200" id="login-error-box">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" id="login-form">
              {/* Username field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">Identifier Email / Profile ID</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-stone-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="identity@company.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-orange-150 rounded-xl text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-400 transition-all font-sans"
                    disabled={loading}
                    id="login-username-input"
                  />
                </div>
              </div>

              {/* Password field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">Confidential Keyphrase</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-stone-400">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-white border border-orange-150 rounded-xl text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-400 transition-all font-mono"
                    disabled={loading}
                    id="login-password-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-stone-400 hover:text-stone-700 focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              {/* Auth button */}
              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm hover:shadow active:scale-[0.98] disabled:opacity-50"
                disabled={loading}
                id="login-btn"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Checking Credentials...
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4" />
                    Verify & Authenticate
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Demonstration Quick fill guidelines (Real interaction) */}
          <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-5 space-y-4 shadow-sm" id="testing-guide-box">
            <div>
              <h3 className="text-xs font-bold text-stone-800 uppercase tracking-widest font-mono">
                🧪 Interactive Testing Lab
              </h3>
              <p className="text-[11px] text-stone-500 mt-1">
                Load the presets to demonstrate the zero-trust diversion strategies:
              </p>
            </div>

            <div className="space-y-2.5">
              {/* Presets 1 */}
              <div className="bg-[#fbf9f5] border border-orange-100/60 p-3 rounded-xl flex flex-col justify-between gap-2.5 hover:border-orange-200 transition-all shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-emerald-700 font-mono">🟢 Posture A: Genuine User</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill("employee@company.com", "password123")}
                    className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[10px] text-emerald-700 transition-colors cursor-pointer font-semibold"
                  >
                    Load Credentials
                  </button>
                </div>
                <p className="text-[11px] text-stone-600 leading-relaxed">
                  Grants access to standard University Student Portal. Completely clean baseline logging.
                </p>
              </div>

              {/* Presets 2 */}
              <div className="bg-[#fbf9f5] border border-orange-100/60 p-3 rounded-xl flex flex-col justify-between gap-2.5 hover:border-orange-200 transition-all shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-amber-700 font-mono">🟠 Posture B: Leaked Secret Trap</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill("admin@corporate.sec", "leakedPass99!")}
                    className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg text-[10px] text-amber-700 transition-colors cursor-pointer font-semibold"
                  >
                    Load Credentials
                  </button>
                </div>
                <p className="text-[11px] text-stone-600 leading-relaxed">
                  Known leaked root keys. Triggers immediate, silent redirection into the shadow honeypot.
                </p>
              </div>

              {/* Presets 3 */}
              <div className="bg-[#fbf9f5] border border-orange-100/60 p-3 rounded-xl flex flex-col justify-between gap-2.5 hover:border-orange-200 transition-all shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-rose-700 font-mono">🔴 Posture C: Brute Force Stuffing</span>
                  <button
                    type="button"
                    onClick={() => handleQuickFill("attacker@recon.net", "adminPass9912")}
                    className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg text-[10px] text-rose-700 transition-colors cursor-pointer font-semibold"
                  >
                    Load Credentials
                  </button>
                </div>
                <p className="text-[11px] text-stone-600 leading-relaxed">
                  Try submitting this incorrect preset {bruteForceThreshold} times. On the final attempt, the faked bypass triggers and traps them.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
