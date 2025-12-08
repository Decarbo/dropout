'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Users, Clock, AlertTriangle, CheckCircle, TrendingUp, Calendar, BarChart3, UserCheck } from 'lucide-react';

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
			<div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
				<div className="text-white text-2xl">Loading Dashboard...</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-[#0f172a] text-white">
			{/* Header */}
			<header className="border-b border-white/10 backdrop-blur-xl bg-black/30">
				<div className=" mx-auto px-6 py-4 flex items-center justify-between">
					<div className="flex items-center gap-4">
						<div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
							<UserCheck size={28} />
						</div>
						<div>
							<h1 className="text-2xl font-bold">Teacher Dashboard</h1>
							<p className="text-gray-400">Prof. {data.name}</p>
						</div>
					</div>
				</div>
			</header>

			<div className=" mx-auto p-6 space-y-8">
				{/* Stats Cards */}
				<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
					<motion.div
						initial={{ y: 20, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
						<div className="flex items-center justify-between mb-4">
							<Users
								className="text-purple-400"
								size={32}
							/>
							<span className="text-4xl font-bold">{data.totalStudents}</span>
						</div>
						<p className="text-gray-300">Total Students</p>
						<p className="text-green-400 text-sm mt-2">+12% from last month</p>
					</motion.div>

					<motion.div
						initial={{ y: 20, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						transition={{ delay: 0.1 }}
						className="bg-gradient-to-br from-blue-600/20 to-cyan-600/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
						<div className="flex items-center justify-between mb-4">
							<Calendar
								className="text-cyan-400"
								size={32}
							/>
							<span className="text-4xl font-bold">{data.classesToday}</span>
						</div>
						<p className="text-gray-300">Classes Today</p>
						<p className="text-green-400 text-sm mt-2">{data.pendingMarking} pending</p>
					</motion.div>

					<motion.div
						initial={{ y: 20, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						transition={{ delay: 0.2 }}
						className="bg-gradient-to-br from-orange-600/20 to-red-600/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
						<div className="flex items-center justify-between mb-4">
							<AlertTriangle
								className="text-orange-400"
								size={32}
							/>
							<span className="text-4xl font-bold">{data.lowAttendanceCount}</span>
						</div>
						<p className="text-gray-300">At-Risk Students</p>
						<p className="text-red-400 text-sm mt-2">Needs attention</p>
					</motion.div>

					<motion.div
						initial={{ y: 20, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						transition={{ delay: 0.3 }}
						className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
						<div className="flex items-center justify-between mb-4">
							<CheckCircle
								className="text-green-400"
								size={32}
							/>
							<span className="text-4xl font-bold">{data.markedToday}</span>
						</div>
						<p className="text-gray-300">Attendance Marked</p>
						<p className="text-green-400 text-sm mt-2">Today</p>
					</motion.div>
				</div>

				{/* Top Subjects */}
				<div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
					<h2 className="text-2xl font-bold mb-6">Your Subjects</h2>
					<div className="space-y-6">
						{data.subjects.map((sub: any, i: number) => (
							<div
								key={i}
								className="flex items-center justify-between">
								<div className="flex items-center gap-4">
									<div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center font-bold">{i + 1}</div>
									<div>
										<p className="font-semibold text-lg">{sub.subjectName}</p>
										<p className="text-gray-400 text-sm">
											{sub.subjectCode} • Sem {sub.semester} • Sec {sub.section}
										</p>
									</div>
								</div>
								<div className="flex items-center gap-8">
									<div className="w-64 bg-white/10 rounded-full h-3">
										<div
											className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full"
											style={{ width: `${Math.min(100, (sub.totalStudents || 60) * 1.5)}%` }}
										/>
									</div>
									<span className="text-purple-400 font-bold w-16 text-right">{sub.totalStudents || 60}%</span>
								</div>
							</div>
						))}
					</div>
				</div>

				{/* Charts Row */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{/* Attendance Trend */}
					<div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
						<h2 className="text-2xl font-bold mb-6">Attendance Trend</h2>
						<div className="h-64 bg-gradient-to-b from-purple-900/20 to-transparent rounded-xl flex items-end justify-between px-6 pb-6 gap-3">
							{[85, 78, 92, 88, 95, 82, 90].map((val, i) => (
								<motion.div
									key={i}
									initial={{ height: 0 }}
									animate={{ height: `${val}%` }}
									transition={{ delay: i * 0.1 }}
									className="w-full bg-gradient-to-t from-purple-500 to-pink-500 rounded-t-lg relative group">
									<span className="absolute -top-8 left-1/2 -translate-x-1/2 text-sm opacity-0 group-hover:opacity-100 transition">{val}%</span>
								</motion.div>
							))}
						</div>
						<div className="flex justify-between mt-4 text-gray-400 text-sm">
							{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
								<span key={day}>{day}</span>
							))}
						</div>
					</div>

					<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
						{/* 1. Today's Schedule */}
						<div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
							<h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
								<Calendar className="text-purple-400" />
								Today's Classes ({data.todaySchedule.length})
							</h2>
							{data.todaySchedule.length > 0 ? (
								<div className="space-y-4">
									{data.todaySchedule.map((cls: any, i: number) => (
										<motion.div
											key={i}
											initial={{ x: -50, opacity: 0 }}
											animate={{ x: 0, opacity: 1 }}
											transition={{ delay: i * 0.1 }}
											className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-2xl p-6">
											<div className="flex justify-between items-center">
												<div>
													<p className="text-xl font-bold">{cls.subjectCode}</p>
													<p className="text-gray-300">{cls.subjectName}</p>
													<p className="text-sm text-purple-300">
														Sem {cls.semester} • Sec {cls.section}
													</p>
												</div>
												<div className="text-right">
													<p className="text-2xl font-bold text-cyan-400">{cls.time}</p>
													<p className="text-sm text-gray-400">Room {cls.room || 'TBA'}</p>
												</div>
											</div>
										</motion.div>
									))}
								</div>
							) : (
								<p className="text-gray-400 text-center py-12">No classes scheduled today. Enjoy your break!</p>
							)}
						</div>

						{/* 2. Quick Stats */}
						<div className="space-y-6">
							<div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6">
								<h3 className="text-xl font-bold mb-6">Quick Stats</h3>
								<div className="space-y-5">
									<div className="flex justify-between">
										<span className="text-gray-400">Total Subjects</span>
										<span className="font-bold text-purple-400">{data.subjects.length}</span>
									</div>
									<div className="flex justify-between">
										<span className="text-gray-400">Active Batches</span>
										<span className="font-bold text-cyan-400">{[...new Set(data.subjects.map((s: any) => s.batch))].length}</span>
									</div>
									<div className="flex justify-between">
										<span className="text-gray-400">Sections Taught</span>
										<span className="font-bold text-pink-400">{[...new Set(data.subjects.map((s: any) => s.section))].join(', ')}</span>
									</div>
									<div className="flex justify-between">
										<span className="text-gray-400">Years Active</span>
										<span className="font-bold text-green-400">{new Date().getFullYear() - 2015}+</span>
									</div>
								</div>
							</div>

							{/* 3. Risk Level Gauge */}
							<div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center">
								<h3 className="text-xl font-bold mb-6">Risk Level</h3>
								<div className="relative w-48 h-48 mx-auto">
									<svg className="w-48 h-48 transform -rotate-90">
										<circle
											cx="96"
											cy="96"
											r="80"
											stroke="#334155"
											strokeWidth="16"
											fill="none"
										/>
										<circle
											cx="96"
											cy="96"
											r="80"
											stroke={data.lowAttendanceCount === 0 ? '#10b981' : data.lowAttendanceCount < 10 ? '#3b82f6' : '#ef4444'}
											strokeWidth="16"
											fill="none"
											strokeDasharray="502"
											strokeDashoffset={502 - 502 * (1 - data.lowAttendanceCount / 50)}
											className="transition-all duration-1000"
										/>
									</svg>
									<div className="absolute inset-0 flex items-center justify-center">
										<div>
											<p className="text-4xl font-bold">{data.lowAttendanceCount === 0 ? 'SAFE' : data.lowAttendanceCount < 10 ? 'LOW' : 'HIGH'}</p>
											<p className="text-gray-400">{data.lowAttendanceCount} at risk</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
