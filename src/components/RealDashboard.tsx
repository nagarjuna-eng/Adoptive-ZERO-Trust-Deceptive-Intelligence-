import React, { useEffect, useState } from "react";
import { 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  Clock, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  LogOut, 
  Network, 
  Send, 
  UserCheck, 
  Database,
  Search,
  Plus,
  Trash2,
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface RealDashboardProps {
  session: any;
  onLogout: () => void;
}

export default function RealDashboard({ session, onLogout }: RealDashboardProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Interactive features
  const [tasks, setTasks] = useState([
    { id: 101, title: "Review standard firewall port mappings (Lab 3)", completed: true },
    { id: 102, title: "Submit Cryptography II homework", completed: false },
    { id: 103, title: "Download guest seminar slides (Zero-Trust Deception)", completed: false },
    { id: 104, title: "Complete system security training certification", completed: true }
  ]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  
  // Custom courses list with interactivity
  const [courses, setCourses] = useState([
    { code: "SEC-401", name: "Network Infrastructure Security", schedule: "Mon/Wed 10:00 AM", status: "Registered" },
    { code: "CYB-350", name: "Intro to Deception Technologies", schedule: "Tue/Thu 2:30 PM", status: "Registered" },
    { code: "MTH-410", name: "Advanced Cryptographic Algorithms", schedule: "Wed 4:00 PM", status: "Pending" }
  ]);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [addCourseCode, setAddCourseCode] = useState("");
  const [addCourseName, setAddCourseName] = useState("");
  const [addCourseSchedule, setAddCourseSchedule] = useState("");

  // Feedback form state
  const [feedbackCategory, setFeedbackCategory] = useState("Academic Portal");
  const [feedbackText, setFeedbackText] = useState("");
  const [submittedFeedbacks, setSubmittedFeedbacks] = useState<{ id: string; category: string; text: string; date: string }[]>([]);
  const [showFeedbackToast, setShowFeedbackToast] = useState(false);

  useEffect(() => {
    async function fetchRealData() {
      try {
        const res = await fetch(`/api/real/dashboard/${session.id}`);
        const json = await res.json();
        if (json.status === "success") {
          setData(json.data);
        }
      } catch (err) {
        console.error("Failed to load real dashboard data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchRealData();
  }, [session.id]);

  const handleToggleTask = (taskId: number) => {
    setTasks(prev => 
      prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
    );
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask = {
      id: Date.now(),
      title: newTaskTitle.trim(),
      completed: false
    };
    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle("");
  };

  const handleDeleteTask = (id: number) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addCourseCode || !addCourseName) return;
    const newCourse = {
      code: addCourseCode.toUpperCase(),
      name: addCourseName,
      schedule: addCourseSchedule || "TBD",
      status: "Registered"
    };
    setCourses(prev => [...prev, newCourse]);
    setAddCourseCode("");
    setAddCourseName("");
    setAddCourseSchedule("");
    setShowAddCourse(false);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    
    const newFeedback = {
      id: "fdb_" + Math.random().toString(36).substring(2, 8),
      category: feedbackCategory,
      text: feedbackText.trim(),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setSubmittedFeedbacks(prev => [newFeedback, ...prev]);
    setFeedbackText("");
    setShowFeedbackToast(true);
    setTimeout(() => {
      setShowFeedbackToast(false);
    }, 3000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-stone-500 gap-3">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="font-mono text-xs text-stone-500">Connecting to secure campus terminal...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 text-stone-700" id="real-dashboard-view">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {showFeedbackToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 z-50 text-xs font-bold font-mono"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            SUCCESS: CAMPUS FEEDBACK TRANSMITTED SECURELY
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern High-End Header */}
      <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-center text-orange-600 shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <p className="text-[10px] font-mono font-bold tracking-widest text-emerald-700 uppercase">Authenticated Legitimate Connection</p>
            </div>
            <h1 className="text-2xl font-black text-stone-900 tracking-tight">Sai Vidya Institute of Technology Student Portal</h1>
            <p className="text-xs text-stone-600 mt-0.5">
              Profile: <span className="font-mono underline text-stone-800 font-semibold">{session.username}</span> | Enrollment ID: <span className="font-mono text-emerald-700 font-bold">SVIT_2026_9201</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end md:self-auto">
          <div className="text-right hidden lg:block border-r border-orange-100 pr-4">
            <p className="text-[9px] text-stone-500 uppercase tracking-wider font-mono">Authorization Token</p>
            <p className="text-xs font-mono text-orange-700 bg-orange-50/55 px-2 py-0.5 rounded border border-orange-100/60">{session.id}</p>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95"
          >
            <LogOut className="w-4 h-4" />
            Secure Logout
          </button>
        </div>
      </div>

      {/* Grid: Bento Academic widgets */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* GPA & Academy Progress Bento Card */}
        <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-6 md:col-span-4 flex flex-col justify-between gap-5 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-200/5 rounded-full blur-2xl pointer-events-none"></div>
          
          <div className="flex items-center gap-2.5 border-b border-orange-100 pb-3.5">
            <UserCheck className="w-4 h-4 text-orange-500" />
            <h2 className="font-bold text-sm text-stone-800 uppercase tracking-wider font-mono">Academic Metrics</h2>
          </div>

          <div className="flex items-center justify-around py-2">
            <div className="text-center relative">
              <div className="w-20 h-20 rounded-full border-4 border-orange-100 border-t-orange-500 flex items-center justify-center font-mono font-black text-xl text-stone-900">
                7.82
              </div>
              <p className="text-[10px] text-stone-500 mt-2 font-mono uppercase tracking-wide">Cumulative CGPA</p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <span className="text-stone-500 block text-[10px] font-mono font-semibold">COMPLETED CREDITS</span>
                <span className="font-bold text-stone-800">104 / 120 Units</span>
              </div>
              <div>
                <span className="text-stone-500 block text-[10px] font-mono font-semibold">ACADEMIC STANDING</span>
                <span className="font-bold text-emerald-700 uppercase">First Class Honors</span>
              </div>
            </div>
          </div>

          <div className="bg-[#fbf9f5] border border-orange-100/60 p-3 rounded-xl space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-stone-500 font-mono text-[10px]">Zero-Trust Network Access:</span>
              <span className="font-semibold text-emerald-700 font-bold">UNRESTRICTED</span>
            </div>
            <div className="w-full h-1.5 bg-orange-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: "100%" }}></div>
            </div>
          </div>
        </div>

        {/* Academic Course List & Custom Scheduler */}
        <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-6 md:col-span-8 space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b border-orange-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-4 h-4 text-orange-500" />
              <h2 className="font-bold text-sm text-stone-800 uppercase tracking-wider font-mono">Current Course Schedule</h2>
            </div>

            <button
              onClick={() => setShowAddCourse(!showAddCourse)}
              className="flex items-center gap-1 px-2.5 py-1 bg-orange-50 hover:bg-orange-100 text-[10px] font-bold rounded-lg border border-orange-200 text-orange-700 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Register Course
            </button>
          </div>

          {showAddCourse && (
            <motion.form 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleAddCourse}
              className="p-4 bg-[#fcfbf8] border border-orange-100 rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs shadow-sm"
            >
              <div className="space-y-1">
                <label className="text-stone-500 font-mono text-[10px]">COURSE CODE</label>
                <input
                  type="text"
                  required
                  value={addCourseCode}
                  onChange={(e) => setAddCourseCode(e.target.value)}
                  placeholder="SEC-490"
                  className="w-full bg-white border border-orange-150 rounded-lg p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-stone-500 font-mono text-[10px]">COURSE NAME</label>
                <input
                  type="text"
                  required
                  value={addCourseName}
                  onChange={(e) => setAddCourseName(e.target.value)}
                  placeholder="Defensive Cyber Ops"
                  className="w-full bg-white border border-orange-150 rounded-lg p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-400"
                />
              </div>
              <div className="space-y-1 flex flex-col justify-end">
                <button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 rounded-lg cursor-pointer transition-colors shadow-sm"
                >
                  Confirm Registration
                </button>
              </div>
            </motion.form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-orange-100/60">
              <thead>
                <tr className="text-stone-500 uppercase tracking-wider font-mono text-[10px]">
                  <th className="font-medium pb-2">Code</th>
                  <th className="font-medium pb-2">Course Name</th>
                  <th className="font-medium pb-2">Schedule Period</th>
                  <th className="font-medium pb-2 text-right">Enrollment Posture</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100/40">
                {courses.map((course, idx) => (
                  <tr key={idx} className="text-stone-700 hover:bg-orange-50/40 transition-colors">
                    <td className="py-3 font-mono font-bold text-emerald-700">{course.code}</td>
                    <td className="py-3 font-semibold text-stone-800">{course.name}</td>
                    <td className="py-3 text-stone-600">{course.schedule}</td>
                    <td className="py-3 text-right">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                        course.status === "Registered" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}>
                        {course.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Grid: Checklists vs Feedback Submissions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Interactive Checklist Area */}
        <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b border-orange-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4.5 h-4.5 text-orange-500" />
              <h2 className="font-bold text-sm text-stone-800 uppercase tracking-wider font-mono">Assigned Lab Checklists</h2>
            </div>
            <span className="text-[10px] bg-orange-50 border border-orange-100 px-2 py-0.5 rounded font-mono text-stone-600">
              {tasks.filter(t => t.completed).length} / {tasks.length} Done
            </span>
          </div>

          <form onSubmit={handleAddTask} className="flex gap-2 text-xs">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add custom laboratory milestone..."
              className="flex-1 bg-white border border-orange-150 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-400 text-stone-800 placeholder-stone-400"
            />
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors shadow-sm"
            >
              Add
            </button>
          </form>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {tasks.map((task) => (
              <div 
                key={task.id} 
                className="flex items-center justify-between p-2.5 bg-[#fcfbf9] rounded-xl border border-orange-100/60 hover:border-orange-200 transition-all"
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleTask(task.id)}
                    className="mt-0.5 rounded border-orange-200 text-orange-600 focus:ring-orange-500/20 w-4 h-4 cursor-pointer bg-white"
                  />
                  <span className={`text-xs ${task.completed ? "line-through text-stone-400" : "text-stone-700 font-medium"}`}>
                    {task.title}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="text-stone-400 hover:text-rose-600 transition-colors p-1 cursor-pointer"
                  title="Remove"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Campus Support Feedback System */}
        <div className="bg-[#fffdfb] border border-orange-100 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2.5 border-b border-orange-100 pb-3.5">
            <FileText className="w-4.5 h-4.5 text-orange-500" />
            <h2 className="font-bold text-sm text-stone-800 uppercase tracking-wider font-mono">Academic Feedback Gate</h2>
          </div>

          <form onSubmit={handleFeedbackSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-stone-500 font-mono text-[9px] uppercase font-semibold">Category</label>
                <select
                  value={feedbackCategory}
                  onChange={(e) => setFeedbackCategory(e.target.value)}
                  className="w-full bg-white border border-orange-150 rounded-lg p-2 text-stone-800 focus:outline-none"
                >
                  <option value="Academic Portal">Academic Portal</option>
                  <option value="Laboratory Access">Laboratory Access</option>
                  <option value="Network Infrastructure">Network Infrastructure</option>
                  <option value="Curriculum Inquiry">Curriculum Inquiry</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-stone-500 font-mono text-[9px] uppercase font-semibold">Terminal Status</label>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 text-emerald-700 font-mono font-bold">
                  ● LINK ENCRYPTED
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-stone-500 font-mono text-[9px] uppercase font-semibold">Message Body</label>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Submit encrypted inquiries or academic concerns directly to the course instructors..."
                rows={3}
                className="w-full bg-white border border-orange-150 rounded-lg p-2.5 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-400 text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black rounded-lg hover:from-orange-600 hover:to-amber-600 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <Send className="w-3.5 h-3.5" /> Submit Encrypted Inquiry
            </button>
          </form>

          {/* List of submitted tickets */}
          {submittedFeedbacks.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest">In-Session Ticket Transmissions</p>
              <div className="space-y-1.5 max-h-[100px] overflow-y-auto pr-1">
                {submittedFeedbacks.map((item) => (
                  <div key={item.id} className="p-2 bg-[#fcfbf9] rounded-lg border border-orange-100/60 flex justify-between items-start text-[11px] shadow-sm">
                    <div className="truncate pr-2">
                      <span className="font-bold text-emerald-700 font-mono">[{item.category}]</span>{" "}
                      <span className="text-stone-700">{item.text}</span>
                    </div>
                    <span className="text-[9px] text-stone-500 shrink-0 font-mono">{item.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
