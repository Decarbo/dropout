'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Users, Calendar, AlertTriangle, CheckCircle, BookOpen,
  Clock, TrendingUp, Trophy, MessageSquare, ChevronRight,
  Sparkles
} from 'lucide-react';

import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell, ResponsiveContainer, CartesianGrid,
  XAxis, YAxis, Tooltip, Legend, BarChart, Bar, AreaChart, Area, LineChart, Line
} from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function TeacherDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/api/teachers/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data.teacher);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-400 text-xl animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  // Mock data for demonstration
  const mockSubjectPerformance = [
    { subject: 'ED', attendance: 92, assignments: 85, exams: 88 },
    { subject: 'Math', attendance: 88, assignments: 90, exams: 85 },
    { subject: 'Physics', attendance: 85, assignments: 82, exams: 80 },
    { subject: 'Chemistry', attendance: 90, assignments: 88, exams: 85 },
  ];

  // Attendance trend data
  const attendanceTrend = [
    { day: 'Mon', attendance: 85 },
    { day: 'Tue', attendance: 88 },
    { day: 'Wed', attendance: 82 },
    { day: 'Thu', attendance: 90 },
    { day: 'Fri', attendance: 87 },
    { day: 'Sat', attendance: 85 },
  ];

  // Radar chart data
  const radarData = [
    { metric: 'Total Students', value: data.totalStudents || 0 },
    { metric: 'Classes Today', value: data.classesToday || 0 },
    { metric: 'Marked Today', value: data.markedToday || 0 },
    { metric: 'Low Attendance', value: data.lowAttendanceCount || 0 },
    { metric: 'Subjects', value: data.subjects?.length || 1 },
  ];

  // Pie chart for student breakdown
  const pieData = Object.entries(data.studentBreakdown).map(([key, value]) => ({
    name: key,
    value,
  }));

  const colors = ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#ef4444'];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-orange-500/0 to-orange-600/30 rounded-2xl mx-3 mt-4 p-6 relative overflow-hidden">
        <Sparkles className="absolute right-4 top-4 h-12 w-12 text-white/40" />
        <h1 className="text-3xl font-bold">Welcome back, {data.name || 'Teacher'}</h1>
        <p className="text-white/90 text-sm">Teaching is a superpower—use it wisely today.</p>
      </div>

      {/* Main Content */}
      <div className="px-3 mt-6 pb-16 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard
            icon={<Users className="h-6 w-6 text-blue-300" />}
            title="Total Students"
            value={data.totalStudents}
            color="from-blue-600/20"
          />
          <StatCard
            icon={<Calendar className="h-6 w-6 text-emerald-300" />}
            title="Classes Today"
            value={data.classesToday}
            color="from-emerald-600/20"
          />
          <StatCard
            icon={<AlertTriangle className="h-6 w-6 text-orange-300" />}
            title="At-Risk"
            value={data.lowAttendanceCount}
            color="from-orange-600/20"
          />
          <StatCard
            icon={<CheckCircle className="h-6 w-6 text-purple-300" />}
            title="Marked Today"
            value={data.markedToday}
            color="from-purple-600/20"
          />
        </div>

    


        {/* Second Row of Charts */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Attendance Trend Chart */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2">Weekly Attendance Trend</h2>
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={attendanceTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="attendance"
                    stroke="#f97316"
                    fill="#f97316"
                    fillOpacity={0.3}
                    name="Attendance %"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
            <h2 className="text-lg font-semibold mb-2">Performance Metrics</h2>
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="metric" stroke="#cbd5e1" />
                  <PolarRadiusAxis stroke="#475569" />
                  <Radar
                    name="Metrics"
                    dataKey="value"
                    stroke="#f97316"
                    fill="#f97316"
                    fillOpacity={0.5}
                  />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Subject Details Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h2 className="text-xl font-semibold mb-4">My Subjects</h2>
          <div className="space-y-3">
            {data.subjects?.map((subject: any, index: number) => (
              <div key={index} className="flex items-center justify-between bg-white/5 p-3 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-orange-500/20">
                    <BookOpen className="h-5 w-5 text-orange-300" />
                  </div>
                  <div>
                    <p className="font-semibold">{subject.subjectName} ({subject.subjectCode})</p>
                    <p className="text-xs text-slate-400">
                      Semester {subject.semester} • Section {subject.section} • {subject.program}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{subject.totalStudents || 0} students</p>
                  <p className="text-xs text-slate-400">Batch: {subject.batch}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <QAItem
              icon={<BookOpen className="h-6 w-6 text-blue-300" />}
              title="Mark Attendance"
              subtitle="Quick access"
            />
            <QAItem
              icon={<Users className="h-6 w-6 text-emerald-300" />}
              title="View All Students"
              subtitle="Manage records"
            />
            <QAItem
              icon={<Clock className="h-6 w-6 text-purple-300" />}
              title="My Timetable"
              subtitle="Check schedule"
            />
            <QAItem
              icon={<AlertTriangle className="h-6 w-6 text-orange-300" />}
              title="At-Risk Report"
              subtitle="View details"
            />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          <ActivityItem
            icon={<Trophy className="h-6 w-6 text-yellow-300" />}
            title="100% Attendance Achieved"
            subtitle={`${data.subjects?.[0]?.subjectName || 'ED'} - ${data.subjects?.[0]?.subjectCode || 'CS501'}`}
            badge="+50 XP"
          />
          <ActivityItem
            icon={<MessageSquare className="h-6 w-6 text-blue-300" />}
            title="New Message from HOD"
            subtitle="Semester Planning"
            badge="NEW"
          />
          <ActivityItem
            icon={<CheckCircle className="h-6 w-6 text-emerald-300" />}
            title="Attendance Completed"
            subtitle="Yesterday"
            badge="DONE"
          />
        </div>
      </div>
    </div>
  );
}

/* --- SMALL UI COMPONENTS --- */

function StatCard({ icon, title, value, color }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl p-4 bg-gradient-to-br ${color} border border-white/10`}>
      <div className="flex items-center justify-between">
        <div className="p-2 rounded-lg bg-white/10">{icon}</div>
        <TrendingUp className="text-green-400 h-5 w-5" />
      </div>
      <p className="text-3xl font-bold mt-2">{value}</p>
      <p className="text-slate-400 text-sm">{title}</p>
    </motion.div>
  );
}

function QAItem({ icon, title, subtitle }: any) {
  return (
    <button className="w-full flex items-center justify-between bg-white/5 hover:bg-white/10 p-3 rounded-xl transition-colors">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-white/10">{icon}</div>
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>
      <ChevronRight className="text-slate-500 h-4 w-4" />
    </button>
  );
}

function ActivityItem({ icon, title, subtitle, badge }: any) {
  return (
    <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl mb-2 hover:bg-white/10 transition-colors">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white/10 rounded-lg">{icon}</div>
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>
      <span className="px-2 py-1 text-xs bg-white/10 rounded-lg">{badge}</span>
    </div>
  );
}
