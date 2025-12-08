'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, Clock, Shield, CheckCircle, AlertCircle, Trophy, Target, Calendar, UserCheck, ChevronRight, BookOpen, Users } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface StudentData {
  name: string;
  rollNo: string;
  department: string;
  semester: number;
  batch: string;
  cgpa: number;
  attendancePercentage: number;
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  currentBacklogs: number;
  feePending: boolean;
  totalClasses: number;
  attendedClasses: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function StudentDashboard() {
  const [student, setStudent] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/api/students/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStudent(res.data.student);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading || !student) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 text-xl animate-pulse">Loading your dashboard...</div>
      </div>
    );
  }

  // Risk styling
  const risk = student.riskLevel === 'Low'
    ? { color: 'text-emerald-400', bg: 'from-emerald-600/20', border: 'border-emerald-600/40' }
    : student.riskLevel === 'Medium'
    ? { color: 'text-yellow-400', bg: 'from-yellow-600/20', border: 'border-yellow-600/40' }
    : student.riskLevel === 'High'
    ? { color: 'text-orange-400', bg: 'from-orange-600/20', border: 'border-orange-600/40' }
    : { color: 'text-red-400', bg: 'from-red-600/20', border: 'border-red-600/40' };

  // Radar Chart Data
  const radarData = [
    { metric: 'Attendance', value: Math.round(student.attendancePercentage) },
    { metric: 'CGPA', value: student.cgpa * 10 }, // Scale to 0–100
    { metric: 'Classes Attended', value: student.attendedClasses },
    { metric: 'Risk Score', value: 100 - student.riskScore }, // Invert for positive visualization
  ];

  // Pie Chart: Attendance Breakdown
  const pieData = [
    { name: 'Present', value: student.presentCount, color: '#10b981' },
    { name: 'Late', value: student.lateCount, color: '#f59e0b' },
    { name: 'Absent', value: student.absentCount, color: '#ef4444' },
  ].filter(item => item.value > 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-orange-600/20 to-pink-600/30 rounded-2xl mx-3 mt-4 p-6 relative overflow-hidden">
        <Sparkles className="absolute right-4 top-4 h-12 w-12 text-white/40" />
        <h1 className="text-3xl font-bold">Welcome back, {student.name.split(' ')[0]}!</h1>
        <p className="text-white/90 text-sm mt-1">
          {student.rollNo} • {student.department} • Semester {student.semester}
        </p>
      </div>

      {/* Main Content */}
      <div className="px-3 mt-6 pb-20 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard
            icon={<Users className="h-6 w-6 text-blue-300" />}
            title="CGPA"
            value={student.cgpa.toFixed(2)}
            color="from-blue-600/20"
            trend={student.cgpa >= 8 ? '+ Great!' : student.cgpa >= 6 ? 'Steady' : 'Improve'}
          />
          <StatCard
            icon={<Clock className="h-6 w-6 text-emerald-300" />}
            title="Attendance"
            value={`${Math.round(student.attendancePercentage)}%`}
            color="from-emerald-600/20"
            trend={student.attendancePercentage >= 75 ? 'Safe' : 'Warning'}
          />
          <StatCard
            icon={<Shield className={`h-6 w-6 ${risk.color}`} />}
            title="Risk Level"
            value={student.riskLevel}
            color={risk.bg}
          />
          <StatCard
            icon={student.feePending ? <AlertCircle className="h-6 w-6 text-red-300" /> : <CheckCircle className="h-6 w-6 text-emerald-300" />}
            title="Fee Status"
            value={student.feePending ? 'Pending' : 'Paid'}
            color={student.feePending ? 'from-red-600/20' : 'from-emerald-600/20'}
          />
        </div>

        {/* Charts Section */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Radar Chart */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-3 text-orange-300">Your Performance Radar</h2>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="metric" stroke="#cbd5e1" fontSize={12} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#475569" />
                <Radar
                  name="Performance"
                  dataKey="value"
                  stroke="#f97316"
                  fill="#f97316"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart - Attendance Breakdown */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-3 text-orange-300">Attendance Breakdown</h2>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={5}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-4">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-slate-400">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InfoCard
            icon={<Trophy className="h-8 w-8 text-yellow-300" />}
            title="Current Backlogs"
            value={student.currentBacklogs}
            subtitle="Keep it at zero!"
          />
          <InfoCard
            icon={<Calendar className="h-8 w-8 text-cyan-300" />}
            title="Batch Year"
            value={student.batch}
            subtitle="Your journey"
          />
          <InfoCard
            icon={<Target className="h-8 w-8 text-purple-300" />}
            title="Total Classes"
            value={student.totalClasses}
            subtitle={`${student.attendedClasses} attended`}
          />
        </div>

        {/* Motivational Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={`rounded-2xl p-8 text-center bg-gradient-to-br ${risk.bg} border ${risk.border} relative overflow-hidden`}
        >
          <Sparkles className={`mx-auto h-16 w-16 ${risk.color} mb-4`} />
          <h2 className="text-3xl font-bold mb-3">
            {student.riskLevel === 'Low' && "You're Crushing It!"}
            {student.riskLevel === 'Medium' && "Good Progress — Keep Pushing!"}
            {student.riskLevel === 'High' && "High Risk — Time to Act!"}
            {student.riskLevel === 'Critical' && "Critical Risk — Seek Help Now!"}
          </h2>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            {student.riskLevel === 'Low'
              ? "Outstanding performance! You're in the top tier. Keep shining!"
              : "Every champion was once a contender who refused to give up."}
          </p>
        </motion.div>

        {/* Quick Actions */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <QAItem icon={<BookOpen className="h-6 w-6 text-blue-300" />} title="View Timetable" subtitle="Check today's classes" />
            <QAItem icon={<Users className="h-6 w-6 text-emerald-300" />} title="My Teachers" subtitle="Contact faculty" />
            <QAItem icon={<Target className="h-6 w-6 text-purple-300" />} title="Academic Progress" subtitle="View detailed report" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* Reusable Components (Same as Teacher Dashboard) */
function StatCard({ icon, title, value, color, trend }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl p-4 bg-gradient-to-br ${color} border border-white/10`}
    >
      <div className="flex items-center justify-between">
        <div className="p-2 rounded-lg bg-white/10">{icon}</div>
        {trend && <TrendingUp className="text-green-400 h-5 w-5" />}
      </div>
      <p className="text-3xl font-bold mt-2">{value}</p>
      <p className="text-slate-400 text-sm">{title}</p>
      {trend && <p className="text-xs text-green-400 mt-1">{trend}</p>}
    </motion.div>
  );
}

function InfoCard({ icon, title, value, subtitle }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      className="bg-white/5 border border-white/10 rounded-2xl p-5 flex items-center gap-4"
    >
      <div className="p-3 rounded-xl bg-white/10">{icon}</div>
      <div>
        <p className="text-slate-400 text-sm">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
    </motion.div>
  );
}

function QAItem({ icon, title, subtitle }: any) {
  return (
    <button className="w-full flex items-center justify-between bg-white/5 hover:bg-white/10 p-4 rounded-xl transition">
      <div className="flex items-center gap-4">
        <div className="p-2 rounded-lg bg-white/10">{icon}</div>
        <div className="text-left">
          <p className="font-semibold">{title}</p>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>
      <ChevronRight className="text-slate-500 h-5 w-5" />
    </button>
  );
}
