import React, { useState, useEffect } from "react";
import { ShieldAlert, Terminal, Eye, Cpu, Database, Network } from "lucide-react";
import Login from "./components/Login.tsx";
import RealDashboard from "./components/RealDashboard.tsx";
import DeceptionDashboard from "./components/DeceptionDashboard.tsx";
import AdminDashboard from "./components/AdminDashboard.tsx";

export default function App() {
  const [activePanel, setActivePanel] = useState<"client" | "soc">("client");
  const [session, setSession] = useState<any>(null);

  // Restore session from localStorage if present
  useEffect(() => {
    const saved = localStorage.getItem("active_security_session");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Verify with server if session is still valid
        fetch(`/api/session/${parsed.id}`)
          .then((res) => res.json())
          .then((data) => {
            if (data.status === "success" && data.session) {
              setSession(data.session);
            } else {
              localStorage.removeItem("active_security_session");
            }
          })
          .catch(() => {
            // Offline or server restart fallback
            setSession(parsed);
          });
      } catch (e) {
        localStorage.removeItem("active_security_session");
      }
    }
  }, []);

  const handleLoginSuccess = (newSession: any) => {
    setSession(newSession);
    localStorage.setItem("active_security_session", JSON.stringify(newSession));
  };

  const handleLogout = async () => {
    if (session) {
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session.id })
        });
      } catch (e) {
        console.warn("Logout request failed", e);
      }
    }
    setSession(null);
    localStorage.removeItem("active_security_session");
  };

  return (
    <div className="min-h-screen bg-[#faf6f0] flex flex-col justify-between text-stone-800 antialiased font-sans" id="app-root">
      
      {/* Dynamic Header Switcher */}
      <header className="bg-[#fffdfb] border-b border-orange-100 text-stone-800 shadow-sm sticky top-0 z-50 py-3.5 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-amber-500 rounded-lg flex items-center justify-center text-white shadow font-extrabold text-sm tracking-tighter">
              ZT
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight flex items-center gap-1.5 text-stone-900">
                Adaptive Zero Trust Deception Core
                <span className="text-[10px] bg-orange-100 px-2 py-0.5 rounded text-orange-700 border border-orange-200/40 uppercase tracking-widest font-bold">
                  Academic Prototype
                </span>
              </h1>
              <p className="text-[10px] text-stone-500 font-mono mt-0.5">Dual-Sided Simulation & Posture Lab</p>
            </div>
          </div>

          {/* Tab buttons switcher */}
          <div className="flex bg-[#f3eae0] p-1 rounded-lg border border-orange-100/70">
            <button
              onClick={() => setActivePanel("client")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activePanel === "client"
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              1. Security Gateway
            </button>
            <button
              onClick={() => setActivePanel("soc")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activePanel === "soc"
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              2. Admin SOC Monitor
            </button>
          </div>

        </div>
      </header>

      {/* Main Sandbox Area */}
      <main className="flex-1 min-h-[80vh]">
        {activePanel === "client" ? (
          <div>
            {!session ? (
              <Login onLoginSuccess={handleLoginSuccess} />
            ) : session.status === "Deception" ? (
              <DeceptionDashboard session={session} onLogout={handleLogout} />
            ) : (
              <RealDashboard session={session} onLogout={handleLogout} />
            )}
          </div>
        ) : (
          <div className="bg-[#faf6f0] min-h-[85vh]">
            <AdminDashboard />
          </div>
        )}
      </main>

      {/* Research Project Footnotes Footer */}
      <footer className="bg-[#fffdfb] border-t border-orange-100 py-6 px-4 text-center text-stone-500 text-xs">
        <div className="max-w-4xl mx-auto space-y-2">
          <p className="font-semibold text-stone-600 uppercase tracking-widest text-[9px] font-mono">
            Zero-Trust Adaptive Deception Security Model — Theoretical Framework
          </p>
          <p className="leading-relaxed max-w-2xl mx-auto text-stone-500 font-sans text-[11px]">
            This prototype demonstrates an **Adaptive Policy Engine** where high failed authentication thresholds and trap triggers result in immediate, silent **Shadow Service Redirects**. Suspicious activity triggers no user-facing warnings, allowing secure, silent monitoring inside sandbox honeypots while harvesting threat vectors.
          </p>
          <div className="pt-2 flex justify-center gap-6 font-mono text-[10px] text-stone-400">
            <span>Core Node: Active</span>
            <span>API Gateway Tunnel: Online</span>
            <span>Deception Decryption: Enforced</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
