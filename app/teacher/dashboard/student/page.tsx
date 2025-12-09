'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Search, Download, ChevronLeft, ChevronRight, Users, GraduationCap, Hash, BookOpen, Mail, Calendar, AlertCircle, Award, Eye, X, UserPlus, Phone, User, Check, TrendingUp, Clock, Target, Filter } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface BasicStudent {
	_id: string;
	name: string;
	email: string;
	rollNo: string;
	department: string;
	program: string;
	batch: string;
	semester: number;
	section: string;
	attendancePercentage: number;
	cgpa: number;
	currentBacklogs: number;
	riskLevel: 'Low' | 'Medium' | 'High';
	isAtRisk: boolean;
	feePending: boolean;
	mentor?: {
		name: string;
		phone: string;
	};
}

interface FullStudent extends BasicStudent {
	phone?: string;
	familyIncome?: number;
	distanceFromCollege?: number;
	scholarship?: boolean;
	totalClasses: number;
	attendedClasses: number;
	presentCount: number;
	lateCount: number;
	absentCount: number;
	warnings: Array<{
		reason: string;
		givenBy: { name: string };
	}>;
	attendanceSummary: {
		present: number;
		absent: number;
		late: number;
		total: number;
	};
	riskScore: number;
}

export default function AllStudentsPage() {
	const [students, setStudents] = useState<BasicStudent[]>([]);
	const [loading, setLoading] = useState(true);
	const [search, setSearch] = useState('');
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [totalStudents, setTotalStudents] = useState(0);

	// Modal state
	const [selectedStudent, setSelectedStudent] = useState<FullStudent | null>(null);
	const [loadingDetails, setLoadingDetails] = useState(false);
	const [mentorName, setMentorName] = useState('');
	const [mentorPhone, setMentorPhone] = useState('');
	const [assigning, setAssigning] = useState(false);
	const [successMsg, setSuccessMsg] = useState('');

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
				setStudents(res.data.data.students);
				setTotalPages(res.data.data.pagination.pages || 1);
				setTotalStudents(res.data.data.pagination.total || 0);
			}
		} catch (err) {
			console.error(err);
			alert('Failed to load students');
		} finally {
			setLoading(false);
		}
	};

	const fetchStudentDetails = async (studentId: string) => {
		setLoadingDetails(true);
		try {
			const token = localStorage.getItem('token');
			const res = await axios.get(`${API_URL}/api/teachers/students/${studentId}`, {
				headers: { Authorization: `Bearer ${token}` },
			});

			if (res.data.success) {
				setSelectedStudent(res.data.student);
			}
		} catch (err: any) {
			alert(err.response?.data?.message || 'Failed to load student details');
		} finally {
			setLoadingDetails(false);
		}
	};

	const handleViewProfile = async (student: BasicStudent) => {
		await fetchStudentDetails(student._id);
	};

	const assignMentor = async () => {
		if (!selectedStudent || !mentorName.trim() || !mentorPhone.trim()) {
			alert('Please enter mentor name and phone');
			return;
		}

		setAssigning(true);
		try {
			const token = localStorage.getItem('token');
			const res = await axios.put(`${API_URL}/api/teachers/assign-mentor/${selectedStudent._id}`, { name: mentorName.trim(), phone: mentorPhone.trim() }, { headers: { Authorization: `Bearer ${token}` } });

			if (res.data.success) {
				setSuccessMsg('Mentor assigned successfully!');
				// Update local state
				if (selectedStudent) {
					selectedStudent.mentor = { name: mentorName.trim(), phone: mentorPhone.trim() };
					setSelectedStudent({ ...selectedStudent });
				}
				setTimeout(() => {
					setSuccessMsg('');
				}, 3000);
			}
		} catch (err: any) {
			alert(err.response?.data?.message || 'Failed to assign mentor');
		} finally {
			setAssigning(false);
		}
	};

	const getRiskColor = (level: string) => {
		switch (level) {
			case 'Low':
				return 'text-emerald-400 bg-emerald-900/30 border-emerald-800/50';
			case 'Medium':
				return 'text-yellow-400 bg-yellow-900/30 border-yellow-800/50';
			case 'High':
				return 'text-red-400 bg-red-900/30 border-red-800/50';
			default:
				return 'text-slate-400 bg-slate-800/50 border-slate-700';
		}
	};

	const getAttendanceColor = (p: number) => {
		if (p >= 85) return 'from-emerald-500 to-emerald-400';
		if (p >= 75) return 'from-yellow-500 to-amber-400';
		return 'from-red-500 to-pink-500';
	};

	if (loading) {
		return (
			<div className="min-h-screen bg-slate-950 flex items-center justify-center">
				<motion.div
					animate={{ rotate: 360 }}
					transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
					className="text-orange-500">
					<Users size={48} />
				</motion.div>
				<p className="ml-4 text-xl text-slate-400">Loading students...</p>
			</div>
		);
	}

	return (
		<>
			<div className="min-h-screen bg-slate-950 text-slate-200 p-6">
				<div className="mx-auto max-w-7xl">
					{/* Header */}
					<motion.div
						initial={{ opacity: 0, y: -20 }}
						animate={{ opacity: 1, y: 0 }}
						className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex items-center gap-5">
							<div className="rounded-2xl bg-gradient-to-br from-orange-600 to-pink-600 p-4 shadow-lg shadow-orange-900/30">
								<Users className="h-12 w-12 text-white" />
							</div>
							<div>
								<h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">All Students</h1>
								<p className="text-slate-400 mt-1">
									{totalStudents} students enrolled • {students.length} shown
								</p>
							</div>
						</div>
						<button
							onClick={() => {
								/* exportToCSV function here if needed */
							}}
							className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-orange-600 to-pink-600 rounded-2xl font-bold text-white hover:scale-105 transition shadow-lg shadow-orange-900/30">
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

					{/* Students Grid */}
					<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
						{students.map((student, index) => (
							<motion.div
								key={student._id}
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: index * 0.05 }}
								className="group relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 hover:border-orange-500/50 transition-all duration-300 overflow-hidden">
								{/* Background Icon */}
								<div className="absolute right-0 top-0 opacity-5 pointer-events-none">
									<GraduationCap
										size={140}
										className="text-orange-600"
									/>
								</div>
								{/* Header */}
								<div className="flex items-start justify-between mb-5">
									<div className="flex items-center gap-4">
										<div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
											{student.name
												.split(' ')
												.map((n) => n[0])
												.join('')
												.toUpperCase()}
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
											<p className="font-semibold">
												Sem {student.semester} • Sec {student.section}
											</p>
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
											<p className="font-semibold">
												{student.program} - {student.department}
											</p>
										</div>
									</div>
								</div>
								{/* Attendance Section */}
								<div className="mb-6">
									<div className="flex justify-between items-center mb-3">
										<span className="text-slate-400 flex items-center gap-2">
											<Calendar className="h-4 w-4" /> Attendance
										</span>
										<span className="text-2xl font-bold text-orange-400">{student.attendancePercentage}%</span>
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
										<span>P: {student.attendancePercentage > 0 ? Math.round(student.attendancePercentage * 0.8) : 0}</span>
										<span>L: 2</span>
										<span>A: {student.attendancePercentage > 0 ? Math.round(student.attendancePercentage * 0.2) : 0}</span>
									</div>
								</div>
								{/* Stats Row */}
								<div className="grid grid-cols-3 gap-4 text-center">
									<div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
										<Award className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
										<p className="text-2xl font-bold">{student.cgpa?.toFixed(2) || 'N/A'}</p>
										<p className="text-xs text-slate-400">CGPA</p>
									</div>
									<div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
										<AlertCircle className="h-6 w-6 text-red-400 mx-auto mb-2" />
										<p className="text-2xl font-bold">{student.currentBacklogs}</p>
										<p className="text-xs text-slate-400">Backlogs</p>
									</div>
									<div className={`bg-slate-800/50 rounded-xl p-4 border ${student.feePending ? 'border-red-500/50' : 'border-emerald-500/50'}`}>
										{student.feePending ? <AlertCircle className="h-6 w-6 text-red-400 mx-auto mb-2" /> : <Check className="h-6 w-6 text-emerald-400 mx-auto mb-2" />}
										<p className={`text-lg font-bold ${student.feePending ? 'text-red-400' : 'text-emerald-400'}`}>{student.feePending ? 'Fee Due' : 'Paid'}</p>
										<p className="text-xs text-slate-400">Fee Status</p>
									</div>
								</div>
								{/* Action Button */}
								<button
									onClick={() => handleViewProfile(student)}
									className="mt-6 w-full py-3 bg-gradient-to-r from-orange-600/20 to-pink-600/20 hover:from-orange-600/40 hover:to-pink-600/40 rounded-xl font-medium transition flex items-center justify-center gap-2 text-orange-300">
									<Eye size={18} />
									View Full Profile
								</button>
							</motion.div>
						))}
					</div>

					{/* Pagination */}
					{totalPages > 1 && (
						<div className="mt-12 flex items-center justify-center gap-4">
							<button
								onClick={() => setPage((p) => Math.max(1, p - 1))}
								disabled={page === 1}
								className="p-4 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 disabled:opacity-50 transition">
								<ChevronLeft size={24} />
							</button>
							<span className="px-8 py-4 bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-900/30">
								Page {page} of {totalPages}
							</span>
							<button
								onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
								disabled={page === totalPages}
								className="p-4 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 disabled:opacity-50 transition">
								<ChevronRight size={24} />
							</button>
						</div>
					)}
				</div>
			</div>

			{/* Full Student Details & Mentor Assignment Modal */}
			{selectedStudent && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
					onClick={() => !loadingDetails && !assigning && setSelectedStudent(null)}>
					<motion.div
						initial={{ scale: 0.9, opacity: 0, y: 20 }}
						animate={{ scale: 1, opacity: 1, y: 0 }}
						onClick={(e) => e.stopPropagation()}
						className="max-w-4xl w-full max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl">
						{/* Header */}
						<div className="sticky top-0 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800 p-6 z-10">
							<div className="flex justify-between items-center">
								<div className="flex items-center gap-4">
									<div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
										{selectedStudent.name
											.split(' ')
											.map((n) => n[0])
											.join('')
											.toUpperCase()}
									</div>
									<div>
										<h2 className="text-2xl font-bold text-white">{selectedStudent.name}</h2>
										<p className="text-orange-400 font-mono text-sm">{selectedStudent.rollNo}</p>
									</div>
								</div>
								<button
									onClick={() => setSelectedStudent(null)}
									disabled={loadingDetails || assigning}
									className="text-slate-500 hover:text-white transition disabled:opacity-50">
									<X size={28} />
								</button>
							</div>
						</div>

						<div className="p-6 space-y-8">
							{/* Loading Spinner */}
							{loadingDetails && (
								<div className="flex items-center justify-center py-12">
									<motion.div
										animate={{ rotate: 360 }}
										transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
										className="text-orange-500 mr-4">
										<Users size={32} />
									</motion.div>
									<p className="text-slate-400">Loading details...</p>
								</div>
							)}

							{/* Student Basic Info */}
							{!loadingDetails && (
								<>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
										<div className="space-y-4">
											<div className="flex items-center gap-3">
												<BookOpen className="h-5 w-5 text-emerald-400" />
												<div>
													<p className="text-slate-400 text-sm">Academic Details</p>
													<p className="font-semibold">
														{selectedStudent.program} - {selectedStudent.department}
													</p>
													<p className="text-sm text-slate-300">
														Batch: {selectedStudent.batch} • Sem {selectedStudent.semester} • Sec {selectedStudent.section}
													</p>
												</div>
											</div>
											<div className="flex items-center gap-3">
												<Mail className="h-5 w-5 text-blue-400" />
												<div>
													<p className="text-slate-400 text-sm">Contact</p>
													<p className="font-mono text-sm">{selectedStudent.email}</p>
													{selectedStudent.phone && <p className="text-sm text-slate-300">{selectedStudent.phone}</p>}
												</div>
											</div>
											<div className="flex items-center gap-3">
												<Award className="h-5 w-5 text-yellow-400" />
												<div>
													<p className="text-slate-400 text-sm">Performance</p>
													<p className="font-semibold">CGPA: {selectedStudent?.cgpa ? Number(selectedStudent.cgpa).toFixed(2) : 'N/A'}</p>
													<p className="text-sm text-slate-300">Backlogs: {selectedStudent.currentBacklogs}</p>
												</div>
											</div>
										</div>
										<div className="space-y-4">
											<div className="flex items-center gap-3">
												<Calendar className="h-5 w-5 text-orange-400" />
												<div>
													<p className="text-slate-400 text-sm">Attendance</p>
													<p className="font-semibold">{selectedStudent.attendancePercentage}%</p>
													<div className="w-full bg-slate-800 rounded-full h-2 mt-1">
														<motion.div
															initial={{ width: 0 }}
															animate={{ width: `${selectedStudent.attendancePercentage}%` }}
															className={`h-full rounded-full bg-gradient-to-r ${getAttendanceColor(selectedStudent.attendancePercentage)}`}
														/>
													</div>
													<p className="text-xs text-slate-500 mt-1">
														P: {selectedStudent.attendanceSummary?.present || 0} | L: {selectedStudent.attendanceSummary?.late || 0} | A: {selectedStudent.attendanceSummary?.absent || 0}
													</p>
												</div>
											</div>
											<div className={`p-3 rounded-xl ${getRiskColor(selectedStudent.riskLevel)}`}>
												<p className="font-semibold flex items-center gap-2">
													<TrendingUp className="h-5 w-5" />
													Risk Level: {selectedStudent.riskLevel}
												</p>
												<p className="text-xs mt-1">Score: {selectedStudent.riskScore || 0}</p>
												{selectedStudent.isAtRisk && <p className="text-xs">⚠️ At Risk</p>}
											</div>
											<div className="flex items-center gap-3">
												<Clock className="h-5 w-5 text-purple-400" />
												<div>
													<p className="text-slate-400 text-sm">Socio-Economic</p>
													<p className="text-sm text-slate-300">Income: ₹{selectedStudent.familyIncome?.toLocaleString() || 'N/A'}</p>
													<p className="text-sm text-slate-300">Distance: {selectedStudent.distanceFromCollege || 'N/A'} km</p>
													<p className={`text-sm ${selectedStudent.scholarship ? 'text-emerald-400' : 'text-slate-400'}`}>Scholarship: {selectedStudent.scholarship ? 'Yes' : 'No'}</p>
												</div>
											</div>
										</div>
									</div>

									{/* Fee & Warnings */}
									<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
										<div className={`p-4 rounded-xl border ${selectedStudent.feePending ? 'border-red-500/50 bg-red-900/20' : 'border-emerald-500/50 bg-emerald-900/20'}`}>
											<p className="font-semibold text-lg">{selectedStudent.feePending ? '💸 Fee Pending' : '✅ Fee Paid'}</p>
											<p className={`text-sm mt-2 ${selectedStudent.feePending ? 'text-red-400' : 'text-emerald-400'}`}>Status: {selectedStudent.feePending ? 'Overdue' : 'Current'}</p>
										</div>
										{selectedStudent.warnings && selectedStudent.warnings.length > 0 && (
											<div className="p-4 rounded-xl border border-yellow-500/50 bg-yellow-900/20">
												<p className="font-semibold text-lg flex items-center gap-2">
													<AlertCircle className="text-yellow-400" />
													Warnings ({selectedStudent.warnings.length})
												</p>
												<ul className="mt-2 space-y-1 text-sm text-yellow-300">
													{selectedStudent.warnings.slice(0, 3).map((w, i) => (
														<li
															key={i}
															className="flex items-center gap-2">
															• {w.reason} (by {w.givenBy?.name || 'Staff'})
														</li>
													))}
													{selectedStudent.warnings.length > 3 && <li className="text-xs text-yellow-400">... and {selectedStudent.warnings.length - 3} more</li>}
												</ul>
											</div>
										)}
									</div>

									{/* Current Mentor */}
									{selectedStudent.mentor && (
										<div className="p-4 bg-emerald-900/20 border border-emerald-800/50 rounded-xl">
											<p className="text-sm font-semibold text-emerald-400 flex items-center gap-2 mb-2">
												<User className="h-4 w-4" />
												Current Mentor
											</p>
											<p className="font-medium">{selectedStudent.mentor.name}</p>
											<p className="text-sm text-emerald-300">{selectedStudent.mentor.phone}</p>
										</div>
									)}

									{/* Assign New Mentor Form */}
									<div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
										<h3 className="text-xl font-bold text-orange-400 mb-4 flex items-center gap-2">
											<UserPlus className="h-5 w-5" />
											Assign / Update Mentor
										</h3>
										<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
											<div>
												<label className="block text-sm font-medium text-slate-300 mb-2">Mentor Name</label>
												<input
													type="text"
													value={mentorName}
													onChange={(e) => setMentorName(e.target.value)}
													placeholder="e.g., Dr. Rajesh Kumar"
													className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl focus:border-orange-500 outline-none transition text-sm"
													disabled={assigning}
												/>
											</div>
											<div>
												<label className="block text-sm font-medium text-slate-300 mb-2">Phone Number</label>
												<input
													type="tel"
													value={mentorPhone}
													onChange={(e) => setMentorPhone(e.target.value)}
													placeholder="e.g., +91 98765 43210"
													className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl focus:border-orange-500 outline-none transition text-sm"
													disabled={assigning}
												/>
											</div>
										</div>

										{successMsg && (
											<motion.p
												initial={{ opacity: 0, y: 10 }}
												animate={{ opacity: 1, y: 0 }}
												className="mt-4 p-3 bg-emerald-900/30 border border-emerald-700 rounded-xl text-emerald-400 text-center font-medium">
												{successMsg}
											</motion.p>
										)}

										<div className="flex flex-col sm:flex-row gap-4 mt-6">
											<button
												onClick={() => setSelectedStudent(null)}
												disabled={assigning}
												className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition font-medium disabled:opacity-50">
												Close
											</button>
											<button
												onClick={assignMentor}
												disabled={assigning || !mentorName.trim() || !mentorPhone.trim()}
												className="flex-1 py-3 bg-gradient-to-r from-orange-600 to-pink-600 text-white font-bold rounded-xl hover:scale-105 transition disabled:opacity-70 flex items-center justify-center gap-2">
												{assigning ? (
													<motion.div
														animate={{ rotate: 360 }}
														transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
														className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full"
													/>
												) : (
													<>
														<UserPlus className="h-5 w-5" />
														Assign Mentor
													</>
												)}
											</button>
										</div>
									</div>
								</>
							)}
						</div>
					</motion.div>
				</motion.div>
			)}
		</>
	);
}
