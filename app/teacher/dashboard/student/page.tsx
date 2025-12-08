'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Download, Filter, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { motion } from 'framer-motion';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AllStudentsPage() {
	const [students, setStudents] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState('');
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [totalStudents, setTotalStudents] = useState(0);
	const [filters, setFilters] = useState('');

	useEffect(() => {
		fetchStudents();
	}, [page, search]);

	// const fetchStudents = async () => {
	// 	setLoading(true);
	// 	try {
	// 		const token = localStorage.getItem('token');
	// 		const params = { page, limit: 20, search };
	// 		const res = await axios.get(`${API_URL}/api/students/my-students`, {
	// 			params,
	// 			headers: { Authorization: `Bearer ${token}` },
	// 		});

	// 		setStudents(res.data.data.students);
	// 		setTotalPages(res.data.data.pagination.pages);
	// 		setTotalStudents(res.data.data.pagination.total);
	// 		setFilters(res.data.data.filters);
	// 	} catch (err) {
	// 		console.error('Failed to fetch students:', err);
	// 	} finally {
	// 		setLoading(false);
	// 	}
	// };
	const fetchStudents = async () => {
		setLoading(true);
		try {
			const token = localStorage.getItem('token');
			if (!token) throw new Error('Please login');

			const params = {
				page,
				limit: 20,
				search: search || undefined,
			};

			const res = await axios.get(`${API_URL}/api/students/all`, {
				params,
				headers: { Authorization: `Bearer ${token}` },
			});

			console.log('Students loaded:', res.data); // Debug

			if (res.data.success) {
				setStudents(res.data.data.students);
				setTotalPages(res.data.data.pagination.pages);
				setTotalStudents(res.data.data.pagination.total);
				setFilters(res.data.data.filters || 'All Students');
			}
		} catch (err: any) {
			console.error('Failed to fetch students:', err);
			toast.error(err.response?.data?.message || 'Failed to load students');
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
		} catch (err) {
			alert('Export failed');
		}
	};

	if (loading) {
		return (
			<div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
				<div className="text-white text-2xl animate-pulse">Loading students...</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-[#0f172a] text-white">
			{/* Header */}
			<div className="border-b border-white/10 backdrop-blur-xl bg-black/30">
				<div className="max-w-7xl mx-auto px-6 py-6">
					<div className="flex items-center justify-between">
						<div>
							<h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">All Students</h1>
							<p className="text-gray-400 mt-2">
								{totalStudents} students • {filters}
							</p>
						</div>
						<button
							onClick={exportToCSV}
							className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:scale-105 transition">
							<Download size={20} />
							Export CSV
						</button>
					</div>
				</div>
			</div>

			<div className="max-w-7xl mx-auto p-6">
				{/* Search & Filters */}
				<div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-8">
					<div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
						<div className="relative flex-1 max-w-md">
							<Search
								className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
								size={20}
							/>
							<input
								type="text"
								placeholder="Search by name, roll no, email..."
								value={search}
								onChange={(e) => {
									setSearch(e.target.value);
									setPage(1);
								}}
								className="w-full pl-12 pr-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-lg focus:border-purple-500 outline-none transition"
							/>
						</div>
						<div className="flex items-center gap-4">
							<div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl text-sm">
								<Filter size={16} />
								{filters}
							</div>
							<button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition">
								<Filter size={20} />
							</button>
						</div>
					</div>
				</div>

				{/* Students Table */}
				<div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
					<div className="overflow-x-auto">
						<table className="w-full">
							<thead className="bg-gradient-to-r from-purple-600/30 to-pink-600/30">
								<tr>
									<th className="px-8 py-6 text-left font-bold text-lg">Roll No</th>
									<th className="px-8 py-6 text-left font-bold text-lg">Student Name</th>
									<th className="px-8 py-6 text-left font-bold text-lg">Email</th>
									<th className="px-8 py-6 text-center font-bold text-lg">Semester</th>
									<th className="px-8 py-6 text-center font-bold text-lg">Section</th>
									<th className="px-8 py-6 text-center font-bold text-lg">Attendance</th>
									<th className="px-8 py-6 text-center font-bold text-lg">Status</th>
								</tr>
							</thead>
							<tbody>
								{students.map((student, index) => (
									<motion.tr
										key={student._id}
										initial={{ opacity: 0, x: -20 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ delay: index * 0.05 }}
										className="border-t border-white/10 hover:bg-white/10 transition-colors">
										<td className="px-8 py-6 font-mono font-bold">{student.rollNo}</td>
										<td className="px-8 py-6">
											<div className="flex items-center gap-3">
												<div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-sm font-bold">
													{student.name
														.split(' ')
														.map((n) => n[0])
														.join('')}
												</div>
												<div>
													<p className="font-semibold">{student.name}</p>
													<p className="text-gray-400 text-sm">{student.batch}</p>
												</div>
											</div>
										</td>
										<td className="px-8 py-6 text-gray-300">{student.email}</td>
										<td className="px-8 py-6 text-center">
											<span className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm font-semibold">Sem {student.semester}</span>
										</td>
										<td className="px-8 py-6 text-center">
											<span className="px-3 py-1 bg-cyan-500/20 text-cyan-300 rounded-full text-sm font-semibold">{student.section}</span>
										</td>
										<td className="px-8 py-6 text-center">
											<div className="flex items-center justify-center gap-2">
												<div className="w-24 bg-white/10 rounded-full h-3 overflow-hidden">
													<motion.div
														className="h-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
														initial={{ width: 0 }}
														animate={{ width: `${student.attendancePercentage}%` }}
														transition={{ duration: 1 }}
													/>
												</div>
												<span className="font-bold text-lg">{student.attendancePercentage}%</span>
											</div>
										</td>
										<td className="px-8 py-6 text-center">
											<span className={`px-4 py-2 rounded-full text-sm font-semibold ${student.attendancePercentage >= 85 ? 'bg-green-500/20 text-green-400 border border-green-500/30' : student.attendancePercentage >= 75 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>{student.attendancePercentage >= 85 ? 'Excellent' : student.attendancePercentage >= 75 ? 'Good' : 'Needs Help'}</span>
										</td>
									</motion.tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				{/* Pagination */}
				{totalPages > 1 && (
					<div className="flex items-center justify-between mt-8">
						<div className="text-gray-400">
							Showing {(page - 1) * 20 + 1} to {Math.min(page * 20, totalStudents)} of {totalStudents} students
						</div>
						<div className="flex items-center gap-2">
							<button
								disabled={page === 1}
								onClick={() => setPage(page - 1)}
								className="p-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 transition">
								<ChevronLeft size={20} />
							</button>
							<span className="px-6 py-3 bg-white/10 rounded-xl font-semibold">
								Page {page} of {totalPages}
							</span>
							<button
								disabled={page === totalPages}
								onClick={() => setPage(page + 1)}
								className="p-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 transition">
								<ChevronRight size={20} />
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
