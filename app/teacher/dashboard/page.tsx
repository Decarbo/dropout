'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import {
  Users, CalendarCheck, AlertTriangle, CheckCircle,
  TrendingUp, Clock, UserCheck, BookOpen, Shield
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function TeacherDashboardOverview() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_URL}/api/teachers/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data.teacher);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-purple-500 mx-auto mb-4"></div>
          <p className="text-xl text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-red-400 text-xl">
        Failed to load dashboard data
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome Header */}
      <div className="text-center lg:text-left">
        <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Welcome back, {data.name.split(' ')[1] || data.name}!
        </h1>
        <p className="text-xl text-gray-400 mt-3">
          {data.role === 'HOD' ? 'Head of Department' : 'Faculty Member'} • {data.department}
        </p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Students with Hover Breakdown */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <Users className="text-cyan-400" size={36} />
            <span className="text-5xl font-bold text-cyan-300">{data.totalStudents}</span>
          </div>
          <p className="text-gray-300 text-lg">Total Students</p>
          <p className="text-sm text-gray-500">Under your guidance</p>

          <div className="mt-6 space-y-3">
            {Object.entries(data.studentBreakdown || {}).map(([key, count]: [string, any], i) => (
              <div
                key={key}
                className="flex justify-between items-center py-3 px-4 bg-white/10 rounded-xl border border-white/20 opacity-0 group-hover:opacity-100 transition-all duration-700"
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <span className="text-gray-300 text-sm font-medium">{key}</span>
                <span className="text-cyan-300 font-bold text-lg">{count}</span>
              </div>
            ))}
          </div>
          <p className="absolute bottom-3 left-0 right-0 text-center text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
            Section-wise breakdown
          </p>
        </div>

        {/* Classes Today */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
          <div className="flex items-center justify-between mb-4">
            <CalendarCheck className="text-purple-400" size={36} />
            <span className="text-5xl font-bold text-purple-300">{data.classesToday}</span>
          </div>
          <p className="text-gray-300 text-lg">Classes Today</p>
          {data.pendingMarking > 0 ? (
            <p className="text-orange-400 font-semibold">{data.pendingMarking} pending</p>
          ) : (
            <p className="text-green-400 font-semibold">All marked!</p>
          )}
        </div>

        {/* Low Attendance Alert */}
        <div className="bg-gradient-to-br from-orange-600/20 to-red-600/20 backdrop-blur-xl border border-orange-500/30 rounded-2xl p-6 ring-4 ring-orange-500/20">
          <div className="flex items-center justify-between mb-4">
            <AlertTriangle className="text-orange-400" size={36} />
            <span className="text-5xl font-bold text-orange-300">{data.lowAttendanceCount}</span>
          </div>
          <p className="text-gray-300 text-lg">At-Risk Students</p>
          <p className="text-xl font-bold text-orange-400 mt-2">Need Your Attention</p>
        </div>

        {/* Attendance Marked Today */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
          <div className="flex items-center justify-between mb-4">
            <CheckCircle className="text-green-400" size={36} />
            <span className="text-5xl font-bold text-green-300">{data.markedToday}</span>
          </div>
          <p className="text-gray-300 text-lg">Marked Today</p>
          <p className="text-green-400 font-semibold">Great work!</p>
        </div>
      </div>

      {/* Today's Schedule */}
      {data.todaySchedule && data.todaySchedule.length > 0 && (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <Clock className="text-cyan-400" />
            Today's Schedule
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.todaySchedule.map((cls: any, i: number) => (
              <div key={i} className="bg-white/10 p-4 rounded-xl border border-white/20">
                <p className="font-semibold text-lg">{cls.subjectCode}</p>
                <p className="text-gray-400">{cls.subjectName || 'Lecture'}</p>
                <p className="text-sm text-cyan-300 mt-2">{cls.time || 'Time not set'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/teacher/mark-attendance">
          <div className="group bg-gradient-to-br from-purple-600 to-pink-600 p-8 rounded-2xl hover:scale-105 transition-all cursor-pointer shadow-2xl">
            <UserCheck size={48} className="mb-4 text-white/90" />
            <h3 className="text-2xl font-bold text-white">Mark Attendance</h3>
            <p className="text-white/80 mt-3 text-lg">
              {data.pendingMarking > 0
                ? `${data.pendingMarking} classes pending`
                : 'All up to date!'}
            </p>
          </div>
        </Link>

        <Link href="/teacher/low-attendance">
          <div className="group bg-gradient-to-br from-orange-600 to-red-600 p-8 rounded-2xl hover:scale-105 transition-all cursor-pointer shadow-2xl">
            <AlertTriangle size={48} className="mb-4 text-white/90" />
            <h3 className="text-2xl font-bold text-white">Help At-Risk Students</h3>
            <p className="text-white/80 mt-3 text-lg">
              {data.lowAttendanceCount} students need support
            </p>
          </div>
        </Link>

        <Link href="/teacher/analytics">
          <div className="group bg-gradient-to-br from-cyan-600 to-blue-600 p-8 rounded-2xl hover:scale-105 transition-all cursor-pointer shadow-2xl">
            <TrendingUp size={48} className="mb-4 text-white/90" />
            <h3 className="text-2xl font-bold text-white">View Analytics</h3>
            <p className="text-white/80 mt-3 text-lg">
              Track performance trends
            </p>
          </div>
        </Link>
      </div>

      {/* Motivational Footer */}
      <div className="text-center py-10 px-8 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-3xl border border-purple-500/30">
        <h2 className="text-4xl font-bold mb-4">
          You're Making a Difference
        </h2>
        <p className="text-xl text-gray-300 max-w-4xl mx-auto">
          {data.lowAttendanceCount === 0
            ? "Outstanding! All your students have excellent attendance. Your dedication shows!"
            : `Helping ${data.lowAttendanceCount} student(s) improve today can change their tomorrow. Keep inspiring!`}
        </p>
        <p className="text-2xl text-purple-300 mt-6 font-semibold">
          Thank you, {data.name.split(' ')[1] || data.name}
        </p>
      </div>
    </div>
  );
}
