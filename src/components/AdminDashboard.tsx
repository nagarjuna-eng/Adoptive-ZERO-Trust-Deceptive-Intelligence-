import React, { useEffect, useState, useRef } from "react";
import {
  ShieldAlert,
  Activity,
  UserCheck,
  Users,
  AlertTriangle,
  FileSearch,
  Zap,
  Terminal,
  RefreshCw,
  Cpu,
  TrendingUp,
  FileText,
  Clock,
  Download,
  Trash2,
  ShieldCheck,
  Play,
  FileSpreadsheet,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Session, Alert, DashboardStats } from "../types.js";

// A simple, bulletproof Markdown-to-HTML parser for rendering the Gemini AI intent report
function renderMarkdown(markdown: string) {
  if (!markdown) return null;
  
  const lines = markdown.split("\n");
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    
    // Header 3
    if (trimmed.startsWith("###")) {
      return (
        <h3 key={idx} className="text-xs font-bold text-stone-900 mt-4 mb-2 uppercase tracking-wide border-b border-orange-100 pb-1 flex items-center gap-2 font-mono">
          {trimmed.replace("###", "").trim()}
        </h3>
      );
    }
    // Header 4
    if (trimmed.startsWith("####")) {
      return (
        <h4 key={idx} className="text-xs font-bold text-orange-600 mt-3 mb-1.5 uppercase font-mono">
          {trimmed.replace("####", "").trim()}
        </h4>
      );
    }
    // Header 2
    if (trimmed.startsWith("##")) {
      return (
        <h2 key={idx} className="text-sm font-bold text-stone-900 mt-5 mb-2.5 pb-1 border-b border-orange-100 font-mono">
          {trimmed.replace("##", "").trim()}
        </h2>
      );
    }
    // Header 1
    if (trimmed.startsWith("#")) {
      return (
        <h1 key={idx} className="text-base font-black text-stone-900 mt-6 mb-3 font-mono">
          {trimmed.replace("#", "").trim()}
        </h1>
      );
    }
    // Bullet list items
    if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      const content = trimmed.substring(2);
      return (
        <li key={idx} className="text-xs text-stone-600 ml-4 list-disc mb-1.5 leading-relaxed">
          {renderInlineFormatting(content)}
        </li>
      );
    }
    // Number list items
    if (/^\d+\.\s/.test(trimmed)) {
      const content = trimmed.replace(/^\d+\.\s/, "");
      return (
        <li key={idx} className="text-xs text-stone-600 ml-4 list-decimal mb-1.5 leading-relaxed">
          {renderInlineFormatting(content)}
        </li>
      );
    }
    // Empty line
    if (!trimmed) {
      return <div key={idx} className="h-2"></div>;
    }
    // Regular paragraph
    return (
      <p key={idx} className="text-xs text-stone-600 leading-relaxed mb-2.5">
        {renderInlineFormatting(line)}
      </p>
    );
  });
}

// Render bold (`**`) and inline code (`` ` ``)
function renderInlineFormatting(text: string) {
  const parts = [];
  let currentStr = text;
  
  while (currentStr.length > 0) {
    const boldIndex = currentStr.indexOf("**");
    const codeIndex = currentStr.indexOf("`");
    
    if (boldIndex === -1 && codeIndex === -1) {
      parts.push(currentStr);
      break;
    }
    
    if (codeIndex === -1 || (boldIndex !== -1 && boldIndex < codeIndex)) {
      parts.push(currentStr.substring(0, boldIndex));
      const endBold = currentStr.indexOf("**", boldIndex + 2);
      if (endBold === -1) {
        parts.push(currentStr.substring(boldIndex));
        break;
      }
      parts.push(
        <strong key={currentStr.length} className="font-semibold text-stone-950">
          {currentStr.substring(boldIndex + 2, endBold)}
        </strong>
      );
      currentStr = currentStr.substring(endBold + 2);
    } else {
      parts.push(currentStr.substring(0, codeIndex));
      const endCode = currentStr.indexOf("`", codeIndex + 1);
      if (endCode === -1) {
        parts.push(currentStr.substring(codeIndex));
        break;
      }
      parts.push(
        <code key={currentStr.length} className="bg-[#fbf9f5] border border-orange-100/60 px-1 py-0.5 rounded text-[10px] text-orange-600 font-mono">
          {currentStr.substring(codeIndex + 1, endCode)}
        </code>
      );
      currentStr = currentStr.substring(endCode + 1);
    }
  }
  
  return parts.length > 0 ? parts : text;
}

export default function AdminDashboard() {
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [alertsList, setAlertsList] = useState<Alert[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [simAlertSuccess, setSimAlertSuccess] = useState(false);
  const alertsEndRef = useRef<HTMLDivElement>(null);

  // Dynamic students admin state
  const [studentsList, setStudentsList] = useState<{ username: string; password?: string }[]>([]);
  const [newStudentEmail, setNewStudentEmail] = useState("");
  const [newStudentPassword, setNewStudentPassword] = useState("");
  const [studentError, setStudentError] = useState<string | null>(null);
  const [studentSuccess, setStudentSuccess] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);

  // Load Initial Datasets
  const fetchAllData = async () => {
    try {
      const [sessRes, alertRes, statRes, studentRes] = await Promise.all([
        fetch("/api/admin/sessions"),
        fetch("/api/admin/alerts"),
        fetch("/api/admin/stats"),
        fetch("/api/admin/students")
      ]);

      const [sessData, alertData, statData, studentData] = await Promise.all([
        sessRes.json(),
        alertRes.json(),
        statRes.json(),
        studentRes.json()
      ]);

      if (sessData.status === "success") setActiveSessions(sessData.sessions);
      if (alertData.status === "success") setAlertsList(alertData.alerts);
      if (statData.status === "success") setStats(statData.stats);
      if (studentData.status === "success") setStudentsList(studentData.students);
    } catch (err) {
      console.error("Failed to fetch initial admin data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentEmail || !newStudentPassword) {
      setStudentError("Both email and password are required.");
      return;
    }

    setRegistering(true);
    setStudentError(null);
    setStudentSuccess(null);

    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newStudentEmail, password: newStudentPassword })
      });
      const data = await res.json();
      if (data.status === "success") {
        setStudentSuccess(data.message || "Student registered successfully!");
        setNewStudentEmail("");
        setNewStudentPassword("");
        // Refresh students list
        const refreshedRes = await fetch("/api/admin/students");
        const refreshedData = await refreshedRes.json();
        if (refreshedData.status === "success") {
          setStudentsList(refreshedData.students);
        }
      } else {
        setStudentError(data.message || "Failed to register student.");
      }
    } catch (err) {
      console.error(err);
      setStudentError("A network error occurred. Please try again.");
    } finally {
      setRegistering(false);
    }
  };

  useEffect(() => {
    fetchAllData();

    // Establish SSE Connection for real-time logs / telemetry stream
    const eventSource = new EventSource("/api/admin/events");

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        const { type, data } = payload;

        if (type === "new_alert") {
          setAlertsList(prev => [data, ...prev]);
          refreshStats();
        } else if (type === "session_update") {
          setActiveSessions(prev => {
            const index = prev.findIndex(s => s.id === data.id);
            if (index !== -1) {
              const updated = [...prev];
              updated[index] = data;
              return updated;
            } else {
              return [data, ...prev];
            }
          });
          refreshStats();
        } else if (type === "session_deleted") {
          setActiveSessions(prev => prev.filter(s => s.id !== data));
          if (selectedSessionId === data) {
            setSelectedSessionId(null);
          }
          refreshStats();
        }
      } catch (err) {
        console.error("Error parsing SSE event payload", err);
      }
    };

    return () => {
      eventSource.close();
    };
  }, [selectedSessionId]);

  const refreshStats = () => {
    fetch("/api/admin/stats")
      .then(res => res.json())
      .then(json => { if (json.status === "success") setStats(json.stats); });
  };

  // Trigger automated brute force infiltration scan
  const handleSimulateBrute = async () => {
    setSimulating(true);
    try {
      const res = await fetch("/api/admin/simulate/brute", { method: "POST" });
      const data = await res.json();
      if (data.status === "success" && data.session) {
        setSelectedSessionId(data.session.id);
        fetchAllData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSimulating(false);
    }
  };

  // Trigger simulated posture warnings
  const handleSimulateCritical = async () => {
    setSimAlertSuccess(true);
    try {
      await fetch("/api/admin/simulate/critical", { method: "POST" });
      fetchAllData();
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setSimAlertSuccess(false), 3000);
    }
  };

  // Trigger real CSV telemetry report download
  const handleDownloadCsv = (sessId: string) => {
    window.open(`/api/admin/download-report/${sessId}`, "_blank");
  };

  // Request AI Attacker summary
  const handleGenerateSummary = async (sessionId: string) => {
    // Update local state temporarily to show generating status
    setActiveSessions(prev =>
      prev.map(s => (s.id === sessionId ? { ...s, generatingSummary: true } : s))
    );

    try {
      const res = await fetch(`/api/admin/summary/${sessionId}`, { method: "POST" });
      const data = await res.json();
      if (data.status === "success") {
        setActiveSessions(prev =>
          prev.map(s => (s.id === sessionId ? { ...s, aiSummary: data.summary, generatingSummary: false } : s))
        );
      }
    } catch (err) {
      console.error(err);
      setActiveSessions(prev =>
        prev.map(s => (s.id === sessionId ? { ...s, generatingSummary: false } : s))
      );
    }
  };

  const handleEndSession = async (sessionId: string) => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId })
      });
    } catch (e) {
      console.error(e);
    }
  };

  const selectedSession = activeSessions.find(s => s.id === selectedSessionId);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-stone-500 gap-3">
        <div className="w-8 h-8 border-4 border-stone-200 border-t-orange-500 rounded-full animate-spin"></div>
        <span className="font-mono text-xs text-stone-400">Retrieving intelligence feeds...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6 text-stone-750 font-sans" id="admin-hub-view">
      
      {/* Upper header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center border-b border-orange-100 pb-5 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5 bg-orange-50 px-2.5 py-1 rounded-full text-xs font-semibold text-orange-600 w-fit border border-orange-100 font-mono">
            <Cpu className="w-3.5 h-3.5 animate-pulse" />
            Adaptive Deception Security Research Operations
          </div>
          <h1 className="text-2xl font-black text-stone-900 tracking-tight">
            Aegis Zero Trust SOC Analytics Cockpit
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Real-time honeypot timeline, adaptive rules scoring, and plain-English reports powered by Google Gemini.
          </p>
        </div>

        {/* Dynamic Intrusion Simulation Controllers */}
        <div className="flex flex-wrap items-center gap-2.5">
          {simAlertSuccess && (
            <span className="text-[10px] bg-red-50 border border-red-100 text-red-600 font-mono font-bold px-2 py-1 rounded-lg">
              ALARM INJECTED
            </span>
          )}
          
          <button
            onClick={handleSimulateBrute}
            disabled={simulating}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-bold rounded-lg border border-orange-200 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            title="Simulate automated bot attack to test honeypot"
          >
            <Play className="w-3.5 h-3.5 text-orange-500" />
            Simulate Bot Attack
          </button>

          <button
            onClick={handleSimulateCritical}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-lg border border-red-100 transition-all cursor-pointer active:scale-95"
            title="Trigger mock security critical alert"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            Trigger Posture Alarm
          </button>

          <button
            onClick={fetchAllData}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#fffdfb] hover:bg-orange-50 text-xs font-bold rounded-lg border border-orange-150 transition-colors cursor-pointer text-stone-700 shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync Feed
          </button>
        </div>
      </div>

      {/* Analytics Bento Grid Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="admin-bento-metrics">
        {/* Widget 1 */}
        <div className="bg-[#fffdfb] border border-orange-100 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-stone-500 uppercase tracking-widest">Active Connected Users</p>
            <p className="text-2xl font-extrabold text-stone-900 font-mono">{stats?.totalSessions || 0}</p>
          </div>
          <Users className="w-7 h-7 text-stone-300" />
        </div>

        {/* Widget 2 */}
        <div className="bg-[#fffdfb] border border-orange-100 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-stone-500 uppercase tracking-widest">In Shadow Sandbox</p>
            <p className="text-2xl font-extrabold text-orange-600 font-mono">{stats?.activeDeception || 0}</p>
          </div>
          <ShieldAlert className="w-7 h-7 text-orange-500/20 animate-pulse" />
        </div>

        {/* Widget 3 */}
        <div className="bg-[#fffdfb] border border-orange-100 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-stone-500 uppercase tracking-widest">Genuine Postures</p>
            <p className="text-2xl font-extrabold text-emerald-600 font-mono">{stats?.activeGenuine || 0}</p>
          </div>
          <UserCheck className="w-7 h-7 text-emerald-500/20" />
        </div>

        {/* Widget 4 */}
        <div className="bg-[#fffdfb] border border-orange-100 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-stone-500 uppercase tracking-widest">Average Threat Score</p>
            <p className={`text-2xl font-extrabold font-mono ${
              (stats?.avgThreatScore || 0) > 60 ? "text-red-600" : (stats?.avgThreatScore || 0) > 30 ? "text-orange-600" : "text-emerald-600"
            }`}>
              {stats?.avgThreatScore || 0} / 100
            </p>
          </div>
          <Activity className="w-7 h-7 text-stone-300" />
        </div>
      </div>

      {/* Main split dashboard view */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Active sessions list & metrics charts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Active Sessions */}
          <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-orange-100/60 pb-3">
              <h2 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-500" />
                Active Sessions Monitor
              </h2>
              <span className="text-[10px] bg-[#fbf9f5] border border-orange-100/40 px-2 py-0.5 rounded font-mono text-stone-500">
                {activeSessions.length} total
              </span>
            </div>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {activeSessions.length === 0 ? (
                <div className="text-center py-8 text-stone-450 space-y-2">
                  <ShieldCheck className="w-8 h-8 text-stone-200 mx-auto" />
                  <p className="text-xs font-mono">No active connected sessions found.</p>
                </div>
              ) : (
                activeSessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => setSelectedSessionId(session.id)}
                    className={`w-full text-left p-3.5 border rounded-xl transition-all cursor-pointer flex justify-between items-center gap-3 ${
                      selectedSessionId === session.id
                        ? "bg-orange-50/75 border-orange-300 shadow-sm"
                        : "bg-[#fbf9f5]/45 border-orange-100/60 hover:border-orange-200"
                    }`}
                  >
                    <div className="space-y-1.5 truncate">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${session.status === "Deception" ? "bg-orange-500 animate-pulse" : "bg-emerald-600"}`}></span>
                        <p className="text-xs font-bold text-stone-800 truncate">{session.username}</p>
                      </div>
                      <p className="text-[10px] text-stone-400 font-mono truncate">IP: {session.ip}</p>
                      <p className={`text-[9px] font-bold font-mono tracking-wide px-2 py-0.5 rounded w-fit uppercase ${
                        session.status === "Deception" ? "bg-orange-50 text-orange-700 border border-orange-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                      }`}>
                        {session.status === "Deception" ? "Shadow Sandbox" : "Genuine User"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] text-stone-400 uppercase tracking-widest font-mono text-[8px]">Threat</p>
                      <p className={`text-base font-black font-mono ${
                        session.threatScore >= 70 ? "text-red-600" : session.threatScore >= 35 ? "text-orange-600" : "text-emerald-600"
                      }`}>
                        {session.threatScore}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Student Access Registry */}
          <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-orange-100/60 pb-3">
              <h2 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-orange-500" />
                Student Access Registry
              </h2>
              <span className="text-[10px] bg-[#fbf9f5] border border-orange-100/40 px-2 py-0.5 rounded font-mono text-stone-500">
                {studentsList.length} registered
              </span>
            </div>

            <form onSubmit={handleRegisterStudent} className="space-y-3">
              <p className="text-[11px] text-stone-500 leading-relaxed">
                Add student access credentials manually below. Students registered here can log in successfully to the <strong>Sai Vidya Institute of Technology Student Portal</strong> without triggering the honey-pot deception.
              </p>
              
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-stone-500 uppercase tracking-wider block">Student Email</label>
                <input
                  type="email"
                  required
                  value={newStudentEmail}
                  onChange={(e) => setNewStudentEmail(e.target.value)}
                  placeholder="e.g. student@svit.edu"
                  className="w-full bg-[#fbf9f5] border border-orange-150 rounded-lg p-2 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-stone-500 uppercase tracking-wider block">Access Password</label>
                <input
                  type="text"
                  required
                  value={newStudentPassword}
                  onChange={(e) => setNewStudentPassword(e.target.value)}
                  placeholder="e.g. password123"
                  className="w-full bg-[#fbf9f5] border border-orange-150 rounded-lg p-2 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
                />
              </div>

              {studentError && (
                <div className="text-[11px] text-red-600 bg-red-50 border border-red-100 px-2.5 py-1.5 rounded-lg font-mono">
                  {studentError}
                </div>
              )}

              {studentSuccess && (
                <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1.5 rounded-lg font-mono">
                  {studentSuccess}
                </div>
              )}

              <button
                type="submit"
                disabled={registering}
                className="w-full py-2 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                {registering ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Adding Student...
                  </>
                ) : (
                  "Provision Student Account"
                )}
              </button>
            </form>

            {/* List of Registered Students with passwords */}
            <div className="space-y-2 pt-2 border-t border-orange-100/40">
              <h3 className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500">
                Registered Student Accounts
              </h3>
              
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                {studentsList.map((stud, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs p-2 bg-[#fbf9f5] rounded-lg border border-orange-100/30">
                    <span className="font-medium text-stone-700 truncate max-w-[170px]" title={stud.username}>
                      {stud.username}
                    </span>
                    <span className="font-mono text-[10px] bg-orange-50/60 border border-orange-100/50 text-orange-700 px-1.5 py-0.5 rounded shrink-0">
                      {stud.password}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Asset access bar charts (custom crafted) */}
          <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-5 space-y-4 shadow-sm">
            <h2 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              Target Deception Asset Access
            </h2>
            
            <div className="space-y-3.5">
              {stats?.resourceAccessCounts && stats.resourceAccessCounts.length > 0 ? (
                stats.resourceAccessCounts.map((res: any, idx: number) => {
                  const maxCount = stats.resourceAccessCounts[0]?.count || 1;
                  const percent = Math.min(100, Math.round((res.count / maxCount) * 100));
                  return (
                    <div key={idx} className="space-y-1 text-xs">
                      <div className="flex justify-between text-[11px] text-stone-500">
                        <span className="truncate max-w-[190px] font-mono text-[10px]">{res.name}</span>
                        <span className="font-semibold text-stone-700 font-mono">{res.count} hits</span>
                      </div>
                      <div className="w-full h-2 bg-[#fbf9f5] rounded-full overflow-hidden border border-orange-100/40">
                        <div
                          className="h-full bg-gradient-to-r from-orange-500 to-orange-400 rounded-full"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-stone-400 font-mono text-center py-6">No asset accesses logged yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* MID/RIGHT COLUMN: Session inspection details, logs timeline & Gemini analysis */}
        <div className="lg:col-span-8 space-y-6">
          
          {selectedSession ? (
            <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-6 space-y-6 shadow-md">
              
              {/* Session Summary header details */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-orange-100/60 pb-4 gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-stone-900 tracking-tight">
                    Inspecting Actor: <span className="underline text-orange-600 font-mono">{selectedSession.username}</span>
                  </h2>
                  <p className="text-xs text-stone-450 mt-1 font-mono">
                    Session Tunnel ID: {selectedSession.id} | Connection: {new Date(selectedSession.loginTime).toLocaleTimeString()}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  {/* Real functioning download button */}
                  <button
                    onClick={() => handleDownloadCsv(selectedSession.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#fffdfb] hover:bg-orange-50 text-stone-700 border border-orange-150 rounded-xl text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-sm"
                    title="Export logs list to real CSV file download"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Export CSV Report
                  </button>

                  <button
                    onClick={() => handleEndSession(selectedSession.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-150 rounded-xl text-xs font-semibold cursor-pointer transition-all active:scale-95 shadow-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Force Terminate
                  </button>
                </div>
              </div>

              {/* Threat score bar indicator */}
              <div className="bg-[#fbf9f5] border border-orange-100/60 p-4 rounded-xl space-y-2 shadow-inner">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-stone-500 font-mono text-[10px] uppercase tracking-wider">Adaptive Posture Risk Metrics</span>
                  <span className={`font-mono font-bold ${
                    selectedSession.threatScore >= 75 ? "text-red-600" : selectedSession.threatScore >= 40 ? "text-orange-600" : "text-emerald-600"
                  }`}>
                    {selectedSession.threatScore} / 100
                  </span>
                </div>
                <div className="w-full h-3 bg-[#fffdfb] rounded-full overflow-hidden border border-orange-150 flex">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      selectedSession.threatScore >= 75 ? "bg-red-500 animate-pulse" : selectedSession.threatScore >= 40 ? "bg-orange-500" : "bg-emerald-600"
                    }`}
                    style={{ width: `${selectedSession.threatScore}%` }}
                  ></div>
                </div>
                <p className="text-[10px] text-stone-500 font-mono">
                  Adaptive Policy Mode: {selectedSession.threatScore >= 75 ? "🔴 Automated Quarantined containment active" : selectedSession.threatScore >= 40 ? "🟡 High suspicion honeypot divert in-effect" : "🟢 Baseline exploratory logs tracker"}
                </p>
              </div>

              {/* Grid block: logs timeline vs AI report */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                
                {/* Timeline activity stream */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                    <Clock className="w-4 h-4 text-orange-500" />
                    Interactive Behavior Timeline
                  </h3>
                  
                  <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
                    {selectedSession.logs.length === 0 ? (
                      <p className="text-xs text-stone-400 font-mono">No actions recorded yet.</p>
                    ) : (
                      selectedSession.logs.map((log) => (
                        <div key={log.id} className="relative pl-5 border-l-2 border-orange-100 space-y-1 pb-1">
                          <div className={`absolute -left-[5px] top-1 w-2 h-2 rounded-full ${
                            log.threatPoints >= 25 ? "bg-red-500 animate-pulse" : log.threatPoints >= 15 ? "bg-orange-500" : "bg-stone-300"
                          }`}></div>
                          
                          <div className="flex justify-between items-center text-[10px] text-stone-400">
                            <span className="font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            <span className={`font-mono ${log.threatPoints > 0 ? "text-orange-600 font-semibold" : "text-stone-400"}`}>
                              +{log.threatPoints} threat
                            </span>
                          </div>
                          
                          <p className="text-xs font-bold text-stone-800">{log.action}</p>
                          <p className="text-[11px] text-stone-600 leading-relaxed font-sans">{log.details}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* AI generated Summary block */}
                <div className="bg-[#fbf9f5] border border-orange-100/60 rounded-2xl p-5 space-y-4 min-h-[300px] flex flex-col justify-between shadow-inner">
                  <div>
                    <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                      <Cpu className="w-4 h-4 text-orange-500" />
                      Gemini AI Cognitive Report Card
                    </h3>
                    <p className="text-[10px] text-stone-500 mt-0.5 leading-relaxed">
                      Translates telemetry streams dynamically into plain-English cyber threat assessments using server-side Gemini AI API.
                    </p>
                  </div>

                  <div className="flex-1 mt-3">
                    {selectedSession.generatingSummary ? (
                      <div className="h-full flex flex-col items-center justify-center text-xs text-stone-500 gap-3 py-12">
                        <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="font-mono text-[10px] text-orange-600 font-medium">Gemini model analyzing timeline intent...</span>
                      </div>
                    ) : selectedSession.aiSummary ? (
                      <div className="max-h-[350px] overflow-y-auto pr-1 text-stone-800 space-y-1">
                        {renderMarkdown(selectedSession.aiSummary)}
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-xs text-stone-400 text-center py-12 gap-2">
                        <FileText className="w-8 h-8 text-stone-200" />
                        <span>No threat analysis compiled for this session. Click below to begin.</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleGenerateSummary(selectedSession.id)}
                    disabled={selectedSession.generatingSummary}
                    className="w-full py-2 bg-[#fffdfb] hover:bg-orange-50 border border-orange-150 hover:border-orange-200 rounded-xl text-xs font-bold text-stone-700 transition-colors flex items-center justify-center gap-2 cursor-pointer mt-3 disabled:opacity-50 shadow-sm"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${selectedSession.generatingSummary ? "animate-spin text-orange-500" : ""}`} />
                    {selectedSession.aiSummary ? "Re-generate Threat Card" : "Inquire Gemini AI Report"}
                  </button>
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-8 text-center text-stone-500 space-y-2 flex flex-col items-center justify-center min-h-[450px] shadow-sm">
              <FileSearch className="w-12 h-12 text-stone-200 mb-1" />
              <h3 className="font-semibold text-stone-700">Awaiting Target Selection</h3>
              <p className="text-xs text-stone-500 max-w-sm leading-relaxed">
                Choose a connected actor session in the active monitor panel to inspect live system activity, trace out-of-sequence threat scores, and compile cognitive intelligence summaries.
              </p>
            </div>
          )}

          {/* Real-time raw alerts monitor panel */}
          <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-5 space-y-4 shadow-sm">
            <h2 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-500" />
              Live Posture Security Alerts Stream
            </h2>
            <div className="space-y-2 bg-[#fbf9f5] border border-orange-100/60 rounded-xl p-3.5 max-h-[160px] overflow-y-auto font-mono text-[10px] divide-y divide-orange-100/30 shadow-inner">
              {alertsList.length === 0 ? (
                <p className="text-stone-400 text-center py-3">Security stream silent. Waiting for triggers...</p>
              ) : (
                alertsList.map((alert) => (
                  <div key={alert.id} className="py-2 flex items-start justify-between gap-3 first:pt-0 last:pb-0">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          alert.type === "critical" ? "bg-red-500 animate-pulse" : alert.type === "warning" ? "bg-orange-500" : "bg-sky-500"
                        }`}></span>
                        <span className={`font-bold uppercase ${
                          alert.type === "critical" ? "text-red-600" : alert.type === "warning" ? "text-orange-600" : "text-sky-600"
                        }`}>
                          [{alert.type}]
                        </span>
                        <span className="text-stone-400">@{new Date(alert.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-stone-700 leading-relaxed font-sans text-[11px]">{alert.message}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={alertsEndRef} />
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
