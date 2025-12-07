// app/(student)/dashboard/page.tsx
'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, Clock, Shield, DollarSign, AlertCircle, Award, Target, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

interface StudentData {
  name: string;
  rollNo: string;
  semester: number;
  cgpa: number;
  attendancePercentage: number;
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  currentBacklogs: number;
  feePending: boolean;
  warnings: { reason: string }[];
}

export default function StudentDashboard() {
  const [student, setStudent] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          window.location.href = '/login';
          return;
        }

        // Call your backend to get current logged-in student
        const res = await axios.get('http://localhost:5000/api/students/me', {
          headers: { Authorization: `Bearer ${token}` }
        });

        setStudent(res.data.student);
      } catch (err: any) {
        console.error(err);
        toast.error(err.response?.data?.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, []);

  const getRiskLevel = (level: string) => {
    switch (level) {
      case 'Low': return { label: 'Low Risk', color: 'text-green-400', bg: 'bg-green-500/20', ring: 'ring-green-500/30' };
      case 'Medium': return { label: 'Medium Risk', color: 'text-yellow-400', bg: 'bg-yellow-500/20', ring: 'ring-yellow-500/30' };
      case 'High': return { label: 'High Risk', color: 'text-orange-400', bg: 'bg-orange-500/20', ring: 'ring-orange-500/30' };
      case 'Critical': return { label: 'Critical Risk', color: 'text-red-400', bg: 'bg-red-500/20', ring: 'ring-red-500/30' };
      default: return { label: 'Low Risk', color: 'text-green-400', bg: 'bg-green-500/20', ring: 'ring-green-500/30' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 to-indigo-950 flex items-center justify-center">
        <div className="text-white text-2xl">Loading your dashboard...</div>
      </div>
    );
  }

  if (!student) {
    return <div className="text-white">No student data found</div>;
  }

  const risk = getRiskLevel(student.riskLevel);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold">Welcome back, {student.name.split(' ')[0]}!</h1>
          <p className="text-gray-400 mt-2">Here's your academic overview • Semester {student.semester}</p>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* CGPA */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="text-green-400" size={32} />
              <span className="text-3xl font-bold">{student.cgpa.toFixed(2)}</span>
            </div>
            <p className="text-gray-400">Current CGPA</p>
            <p className="text-sm text-green-400 mt-1">Keep it up!</p>
          </div>

          {/* Attendance */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
            <div className="flex items-center justify-between mb-4">
              <Clock className={student.attendancePercentage >= 75 ? 'text-green-400' : 'text-red-400'} size={32} />
              <span className="text-3xl font-bold">{Math.round(student.attendancePercentage)}%</span>
            </div>
            <p className="text-gray-400">Attendance</p>
            <p className={`text-sm mt-1 ${student.attendancePercentage >= 75 ? 'text-green-400' : 'text-red-400'}`}>
              {student.attendancePercentage >= 75 ? 'Above 75%' : 'Below minimum!'}
            </p>
          </div>

          {/* Risk Score */}
          <div className={`bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all ring-4 ${risk.ring}`}>
            <div className="flex items-center justify-between mb-4">
              <Shield className={risk.color} size={32} />
              <span className={`text-3xl font-bold ${risk.color}`}>{student.riskScore}</span>
            </div>
            <p className="text-gray-400">Dropout Risk Score</p>
            <p className={`text-xl font-bold mt-2 ${risk.color}`}>{risk.label}</p>
          </div>

          {/* Fees */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
            <div className="flex items-center justify-between mb-4">
              <DollarSign className={student.feePending ? 'text-red-400' : 'text-green-400'} size={32} />
              <span className={`text-3xl font-bold ${student.feePending ? 'text-red-400' : 'text-green-400'}`}>
                {student.feePending ? 'Pending' : 'Clear'}
              </span>
            </div>
            <p className="text-gray-400">Fee Status</p>
            {student.feePending ? (
              <p className="text-sm text-red-400 mt-1">Clear fees to avoid issues</p>
            ) : (
              <p className="text-sm text-green-400 mt-1">All paid!</p>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${student.currentBacklogs === 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
              <AlertCircle className={student.currentBacklogs === 0 ? 'text-green-400' : 'text-red-400'} size={28} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Backlogs</p>
              <p className="text-2xl font-bold">{student.currentBacklogs}</p>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex items-center gap-4">
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <Award className="text-purple-400" size={28} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Warnings</p>
              {/* <p className="text-2xl font-bold">{student.warnings.length}</p> */}
              {/* {student.warnings.length > 0 && (
                <p className="text-xs text-orange-400 mt-1">Talk to your mentor</p>
              )} */}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex items-center gap-4">
            <div className="p-3 bg-cyan-500/20 rounded-xl">
              <Target className="text-cyan-400" size={28} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Goal This Week</p>
              <p className="text-lg font-semibold">Maintain 85%+ attendance</p>
            </div>
          </div>
        </div>

        {/* Motivational Message */}
        <div className={`rounded-2xl p-10 text-center border ${risk.label.includes('Low') ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-orange-500/10 border-orange-500/30'}`}>
          <h2 className="text-3xl font-bold mb-4">
            {risk.label.includes('Low') ? (
              <>You're in the <span className="text-green-400">Safe Zone</span>!</>
            ) : risk.label.includes('Medium') ? (
              <>You're doing okay — but let's improve!</>
            ) : (
              <>Warning: High Risk — Please meet your mentor soon</>
            )}
          </h2>
          <p className="text-xl text-gray-300">
            {risk.label.includes('Low')
              ? "Excellent performance! Keep this momentum going!"
              : "Small improvements now can change everything. You're not alone."}
          </p>
        </div>
      </div>
    </div>
  );
}
