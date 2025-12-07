'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, TrendingUp, AlertCircle, Calendar } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Donut Component (same as yours)
function Donut({ value }: { value: number }) {
	const radius = 60;
	const circ = 2 * Math.PI * radius;
	const offset = circ - (value / 100) * circ;
	const color = value >= 85 ? '#10b981' : value >= 75 ? '#f59e0b' : '#ef4444';

	return (
		<div className="relative w-40 h-40 mx-auto">
			<svg className="w-full h-full -rotate-90">
				<circle
					cx="80"
					cy="80"
					r={radius}
					stroke="#1e293b"
					strokeWidth="14"
					fill="none"
				/>
				<circle
					cx="80"
					cy="80"
					r={radius}
					stroke={color}
					strokeWidth="14"
					fill="none"
					strokeDasharray={circ}
					strokeDashoffset={offset}
					strokeLinecap="round"
					className="transition-all duration-1000"
				/>
			</svg>
			<div className="absolute inset-0 flex flex-col items-center justify-center">
				<span className="text-4xl font-bold">{value}%</span>
				<span className="text-xs text-gray-400">Overall</span>
			</div>
		</div>
	);
}

export default function AttendancePage() {
	const [data, setData] = useState<any>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const token = localStorage.getItem('token');
				const res = await axios.get(`${API_URL}/api/attendance/my-history`, {
					headers: { Authorization: `Bearer ${token}` },
				});
				setData(res.data.data);
			} catch (err) {
				console.error('Failed to load attendance:', err);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, []);

	if (loading) {
		return (
			<div className="flex items-center justify-center h-96">
				<div className="animate-spin rounded-full h-16 w-16 border-t-4 border-cyan-400"></div>
			</div>
		);
	}

	if (!data) {
		return <div className="text-center py-20 text-red-400">Failed to load attendance data</div>;
	}

	const { summary, dailyHistory, monthlyTrend } = data;
	const overall = summary.overall;

	// Calculate subject-wise attendance
	const subjectMap = new Map<string, { present: number; total: number }>();
	dailyHistory.forEach((day: any) => {
		day.subjects.forEach((sub: any) => {
			const code = sub.subjectCode || 'General';
			if (!subjectMap.has(code)) {
				subjectMap.set(code, { present: 0, total: 0 });
			}
			const stats = subjectMap.get(code)!;
			stats.total += 1;
			if (sub.status === 'present' || sub.status === 'late') stats.present += 1;
		});
	});

	const subjects = Array.from(subjectMap.entries())
		.map(([code, stats]) => ({
			name: dailyHistory.flatMap((d: any) => d.subjects).find((s: any) => s.subjectCode === code)?.subjectName || code,
			percent: Math.round((stats.present / stats.total) * 100),
		}))
		.sort((a, b) => b.percent - a.percent);

	// Generate 90-day heatmap
	const heatmapDays = 90;
	const heatmap = Array.from({ length: heatmapDays }, (_, i) => {
		const date = new Date();
		date.setDate(date.getDate() - (heatmapDays - 1 - i));
		const dateStr = date.toISOString().split('T')[0];

		const dayData = dailyHistory.find((d: any) => d.date === dateStr);
		if (!dayData) return { date: dateStr, value: 0 };

		const attended = dayData.present + dayData.late * 0.5;
		const value = dayData.total > 0 ? attended / dayData.total : 0;
		return { date: dateStr, value };
	});

	return (
		<div className="space-y-6 pb-10">
			{/* Header */}
			<div className="flex items-center gap-4">
				<Clock
					className="text-cyan-400"
					size={36}
				/>
				<div>
					<h1 className="text-3xl font-bold">Attendance Overview</h1>
					<p className="text-gray-400">
						Welcome back, <span className="text-cyan-300 font-medium">{summary.name}</span> • {summary.rollNo}
					</p>
				</div>
			</div>

			{/* Donut + Stats */}
			<div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur">
				<div className="flex flex-col md:flex-row items-center justify-between gap-8">
					<Donut value={overall.attendancePercentage} />

					<div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full">
						{[
							{ label: 'Total Classes', value: overall.totalClasses, icon: Calendar, color: 'text-blue-400' },
							{ label: 'Present', value: overall.present, icon: TrendingUp, color: 'text-green-400' },
							{ label: 'Late', value: overall.late, icon: AlertCircle, color: 'text-yellow-400' },
							{ label: 'Absent', value: overall.absent, icon: AlertCircle, color: 'text-red-400' },
						].map((stat, i) => (
							<div
								key={i}
								className="bg-white/5 p-5 rounded-xl border border-white/10 text-center">
								<stat.icon
									size={32}
									className={`${stat.color} mx-auto mb-3`}
								/>
								<p className="text-2xl font-bold">{stat.value}</p>
								<p className="text-gray-400 text-sm">{stat.label}</p>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Subject-wise */}
			{subjects.length > 0 && (
				<div className="bg-white/5 border border-white/10 rounded-2xl p-6">
					<h2 className="text-xl font-semibold mb-4">Subject-wise Attendance</h2>
					<div className="space-y-4">
						{subjects.map((sub) => {
							const color = sub.percent >= 90 ? 'bg-green-500' : sub.percent >= 75 ? 'bg-yellow-500' : 'bg-red-500';
							return (
								<div key={sub.name}>
									<div className="flex justify-between text-sm mb-1">
										<span className="text-gray-300">{sub.name}</span>
										<span className="font-medium">{sub.percent}%</span>
									</div>
									<div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
										<div
											className={`h-full ${color} rounded-full transition-all duration-700`}
											style={{ width: `${sub.percent}%` }}
										/>
									</div>
								</div>
							);
						})}
					</div>
				</div>
			)}

			{/* Heatmap */}
			<div className="bg-white/5 border border-white/10 rounded-2xl p-6">
				<h2 className="text-xl font-semibold mb-4">Last 90 Days Activity</h2>
				<div className="overflow-x-auto">
					<div className="grid grid-cols-7 gap-1 min-w-[600px] max-w-3xl mx-auto">
						{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
							<div
								key={d}
								className="text-xs text-center text-gray-500 font-medium">
								{d}
							</div>
						))}
						{heatmap.map((d, i) => {
							const intensity = d.value >= 0.9 ? 'bg-green-500' : d.value >= 0.7 ? 'bg-green-400' : d.value >= 0.4 ? 'bg-yellow-500' : d.value > 0 ? 'bg-orange-500' : 'bg-red-800/50';

							return (
								<div
									key={i}
									className={`w-8 h-8 rounded-md ${intensity} hover:ring-2 ring-cyan-400 transition-all cursor-help`}
									title={`${d.date}: ${d.value === 0 ? 'No class' : Math.round(d.value * 100) + '% present'}`}
								/>
							);
						})}
					</div>
				</div>
				<div className="flex justify-center gap-8 mt-6 text-xs text-gray-400">
					<span>Less</span>
					<div className="flex gap-2">
						<div className="w-4 h-4 bg-red-800/50 rounded"></div>
						<div className="w-4 h-4 bg-orange-500 rounded"></div>
						<div className="w-4 h-4 bg-yellow-500 rounded"></div>
						<div className="w-4 h-4 bg-green-400 rounded"></div>
						<div className="w-4 h-4 bg-green-500 rounded"></div>
					</div>
					<span>More</span>
				</div>
			</div>
		</div>
	);
}
