'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  User,
  Users,
  BookOpen,
  Calendar,
  AlertCircle,
  TrendingUp,
  Mail,
  Phone,
  GraduationCap,
  Hash,
  Clock,
  Target,
  Award,
  Filter,
  X,
  Eye,
  CheckCircle,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Student {
  _id: string;
  name: string;
  email: string;
  rollNo: string;
  department: string;
  program: string;
  batch: string;
  semester: number;
  section: string;
  totalClasses: number;
  attendedClasses: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  attendancePercentage: number;
  cgpa: number;
  currentBacklogs: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  isAtRisk: boolean;
  feePending: boolean;
}

export default function AllStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);

  useEffect(() => {
    fetchStudents();
  }, [page, search]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Please login');

      const params = { page, limit: 20, search: search || undefined };
      const res = await axios.get(`${API_URL}/api/students/all`, {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        const fetchedStudents = res.data.data.students.map((s: any) => ({
          ...s,
          attendancePercentage: s.totalClasses > 0
            ? Math.round((s.attendedClasses / s.totalClasses) * 100)
            : 0,
        }));
        setStudents(fetchedStudents);
        setTotalPages(res.data.data.pagination.pages || 1);
        setTotalStudents(res.data.data.pagination.total || 0);
      }
    } catch (err) {
      console.error('Failed to fetch students:', err);
      alert('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/api/students/export`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `students-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Export failed');
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-emerald-400 bg-emerald-900/20 border-emerald-800/50';
      case 'Medium': return 'text-yellow-400 bg-yellow-900/20 border-yellow-800/50';
      case 'High': return 'text-red-400 bg-red-900/20 border-red-800/50';
      default: return 'text-slate-400 bg-slate-800/50 border-slate-700';
    }
  };

  const getAttendanceColor = (percentage: number) => {
    if (percentage >= 85) return 'from-emerald-500 to-emerald-400';
    if (percentage >= 75) return 'from-yellow-500 to-amber-400';
    return 'from-red-500 to-pink-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="text-orange-500"
        >
          <Users size={48} />
        </motion.div>
        <p className="ml-4 text-xl text-slate-400">Loading students...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-5">
            <div className="rounded-2xl bg-gradient-to-br from-orange-600 to-pink-600 p-4 shadow-lg shadow-orange-900/30">
              <Users className="h-12 w-12 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">
                All Students
              </h1>
              <p className="text-slate-400 mt-1">
                {totalStudents} students enrolled • {students.length} shown
              </p>
            </div>
          </div>

          <button
            onClick={exportToCSV}
            className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-orange-600 to-pink-600 rounded-2xl font-bold text-white hover:scale-105 transition shadow-lg shadow-orange-900/30"
          >
            <Download className="h-5 w-5" />
            Export CSV
          </button>
        </motion.div>

        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-2xl">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-500" />
            <input
              type="text"
              placeholder="Search by name, roll no, email, batch..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-14 pr-6 py-5 rounded-2xl bg-slate-900/70 border border-slate-800 focus:border-orange-500 outline-none text-lg backdrop-blur-sm transition"
            />
          </div>
        </div>

        {/* Students Grid - Card Style (Modern & Rich) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {students.map((student, index) => (
            <motion.div
              key={student._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 hover:border-orange-500/50 transition-all duration-300 overflow-hidden"
            >
              {/* Background Icon */}
              <div className="absolute right-0 top-0 opacity-5 pointer-events-none">
                <GraduationCap size={140} className="text-orange-600" />
              </div>

              {/* Header */}
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
                    {student.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{student.name}</h3>
                    <p className="text-orange-400 font-mono text-sm">{student.rollNo}</p>
                  </div>
                </div>

                {/* Risk Badge */}
                <div className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 ${getRiskColor(student.riskLevel)}`}>
                  {student.riskLevel === 'High' && <AlertCircle size={14} />}
                  {student.riskLevel === 'Medium' && <AlertCircle size={14} />}
                  {student.riskLevel === 'Low' && <Target size={14} />}
                  {student.riskLevel}
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div className="flex items-center gap-3">
                  <Hash className="h-5 w-5 text-slate-500" />
                  <div>
                    <p className="text-slate-400">Batch</p>
                    <p className="font-semibold">{student.batch}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-emerald-400" />
                  <div>
                    <p className="text-slate-400">Semester</p>
                    <p className="font-semibold">Sem {student.semester} • Sec {student.section}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-blue-400" />
                  <div>
                    <p className="text-slate-400">Email</p>
                    <p className="font-mono text-xs text-slate-300">{student.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <GraduationCap className="h-5 w-5 text-purple-400" />
                  <div>
                    <p className="text-slate-400">Program</p>
                    <p className="font-semibold">{student.program} - {student.department}</p>
                  </div>
                </div>
              </div>

              {/* Attendance Section */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-slate-400 flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Attendance
                  </span>
                  <span className="text-2xl font-bold text-orange-400">
                    {student.attendancePercentage}%
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-4 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${student.attendancePercentage}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className={`h-full rounded-full bg-gradient-to-r ${getAttendanceColor(student.attendancePercentage)}`}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-500 mt-2">
                  <span>{student.presentCount} Present</span>
                  <span>{student.lateCount} Late</span>
                  <span>{student.absentCount} Absent</span>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                  <Award className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{student.cgpa.toFixed(2)}</p>
                  <p className="text-xs text-slate-400">CGPA</p>
                </div>
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                  <AlertCircle className="h-6 w-6 text-red-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold">{student.currentBacklogs}</p>
                  <p className="text-xs text-slate-400">Backlogs</p>
                </div>
                <div className="bg-slate-800/50 rounded-xl p-4 border ${student.feePending ? 'border-red-500/50' : 'border-emerald-500/50'}">
                  {student.feePending ? (
                    <AlertCircle className="h-6 w-6 text-red-400 mx-auto mb-2" />
                  ) : (
                    <CheckCircle className="h-6 w-6 text-emerald-400 mx-auto mb-2" />
                  )}
                  <p className="text-lg font-bold ${student.feePending ? 'text-red-400' : 'text-emerald-400'}">
                    {student.feePending ? 'Fee Due' : 'Paid'}
                  </p>
                  <p className="text-xs text-slate-400">Fee Status</p>
                </div>
              </div>

              {/* Action Button */}
              <button className="mt-6 w-full py-3 bg-gradient-to-r from-orange-600/20 to-pink-600/20 hover:from-orange-600/40 hover:to-pink-600/40 rounded-xl font-medium transition flex items-center justify-center gap-2 text-orange-300">
                <Eye size={18} />
                View Profile
              </button>
            </motion.div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-4">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-4 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 disabled:opacity-50 transition"
            >
              <ChevronLeft size={24} />
            </button>
            <span className="px-8 py-4 bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-900/30">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-4 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 disabled:opacity-50 transition"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
