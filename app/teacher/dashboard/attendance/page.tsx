'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock3, Upload, Users, Calendar, BookOpen, Loader2, UserCheck, UserX } from 'lucide-react';

interface Student {
	_id: string;
	name: string;
	rollNo: string;
}

export default function AttendancePage() {
	const [students, setStudents] = useState<Student[]>([]);
	const [attendance, setAttendance] = useState<Record<string, 'present' | 'absent' | 'late'>>({});
	const [subjectCode, setSubjectCode] = useState('');
	const [subjectName, setSubjectName] = useState('');
	const [loading, setLoading] = useState(true);
	const [uploading, setUploading] = useState(false);

	useEffect(() => {
		fetchStudents();
	}, []);

	const fetchStudents = async () => {
		setLoading(true);
		try {
			const token = localStorage.getItem('token');
			if (!token) throw new Error('Please login again');

			const res = await axios.get('http://localhost:5000/api/teachers/my-students', {
				headers: { Authorization: `Bearer ${token}` },
			});

			if (res.data.success) {
				setStudents(res.data.students || []);
			} else {
				toast.error(res.data.message || 'Failed to load students');
			}
		} catch (err: any) {
			toast.error(err.response?.data?.message || 'Failed to load students');
		} finally {
			setLoading(false);
		}
	};

	const markAll = (status: 'present' | 'absent' | 'late') => {
		const newAttendance: Record<string, 'present' | 'absent' | 'late'> = {};
		students.forEach((s) => {
			newAttendance[s._id] = status;
		});
		setAttendance(newAttendance);
	};

	const handleUpload = async () => {
		if (!subjectCode.trim()) {
			toast.error('Please enter Subject Code');
			return;
		}

		const markedCount = Object.keys(attendance).length;
		if (markedCount === 0) {
			toast.error('Mark attendance for at least one student');
			return;
		}

		const entries = Object.entries(attendance).map(([studentId, status]) => ({
			studentId,
			status,
			subjectCode: subjectCode.toUpperCase(),
			subjectName: subjectName || subjectCode,
			date: new Date().toISOString(),
		}));

		setUploading(true);
		try {
			const token = localStorage.getItem('token');
			await axios.post('http://localhost:5000/api/attendance/upload', entries, {
				headers: { Authorization: `Bearer ${token}` },
			});

			toast.success(`Attendance uploaded for ${entries.length} students!`);
			setAttendance({});
			setSubjectCode('');
			setSubjectName('');
		} catch (err: any) {
			toast.error(err.response?.data?.message || 'Upload failed');
		} finally {
			setUploading(false);
		}
	};

	const presentCount = Object.values(attendance).filter((s) => s === 'present').length;
	const lateCount = Object.values(attendance).filter((s) => s === 'late').length;
	const absentCount = Object.values(attendance).filter((s) => s === 'absent').length;

	return (
		<div className="min-h-screen bg-slate-950 text-slate-200 p-8">
			<div className="mx-auto max-w-7xl space-y-10">
				{/* HEADER */}
				<motion.div
					initial={{ opacity: 0, y: -15 }}
					animate={{ opacity: 1, y: 0 }}
					className="flex items-center gap-5">
					<div className="rounded-2xl bg-gradient-to-br from-orange-600 to-pink-600 p-4 shadow-lg shadow-orange-900/40">
						<Calendar className="h-10 w-10 text-white" />
					</div>
					<div>
						<h1 className="text-4xl font-bold text-orange-500">Attendance Panel</h1>
						<p className="text-slate-400 mt-1 text-sm tracking-wide">
							{new Date().toLocaleDateString('en-US', {
								weekday: 'long',
								year: 'numeric',
								month: 'long',
								day: 'numeric',
							})}
						</p>
					</div>
				</motion.div>

				{/* SUBJECT CARD */}
				<div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800 rounded-2xl p-8 shadow-xl shadow-black/20">
					<h3 className="text-xl font-bold mb-6 flex items-center gap-3">
						<BookOpen className="h-6 w-6 text-orange-400" />
						Subject Details
					</h3>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<input
							type="text"
							placeholder="Subject Code (Required)"
							value={subjectCode}
							onChange={(e) => setSubjectCode(e.target.value)}
							className="px-5 py-4 bg-slate-800/70 border border-slate-700 rounded-xl focus:border-orange-500 outline-none"
						/>

						<input
							type="text"
							placeholder="Subject Name (Optional)"
							value={subjectName}
							onChange={(e) => setSubjectName(e.target.value)}
							className="px-5 py-4 bg-slate-800/70 border border-slate-700 rounded-xl focus:border-orange-500 outline-none"
						/>
					</div>
				</div>

				{/* SUMMARY STATS */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-6">
					<div className="bg-slate-900/70 p-6 rounded-2xl border border-slate-800 text-center">
						<UserCheck className="mx-auto h-9 w-9 text-emerald-400 mb-3" />
						<div className="text-3xl font-bold">{presentCount}</div>
						<p className="text-emerald-300 text-sm mt-1">Present</p>
					</div>

					<div className="bg-slate-900/70 p-6 rounded-2xl border border-slate-800 text-center">
						<Clock3 className="mx-auto h-9 w-9 text-yellow-400 mb-3" />
						<div className="text-3xl font-bold">{lateCount}</div>
						<p className="text-yellow-300 text-sm mt-1">Late</p>
					</div>

					<div className="bg-slate-900/70 p-6 rounded-2xl border border-slate-800 text-center">
						<UserX className="mx-auto h-9 w-9 text-red-400 mb-3" />
						<div className="text-3xl font-bold">{absentCount}</div>
						<p className="text-red-300 text-sm mt-1">Absent</p>
					</div>

					<div className="bg-slate-900/70 p-6 rounded-2xl border border-slate-800 text-center">
						<Users className="mx-auto h-9 w-9 text-orange-400 mb-3" />
						<div className="text-3xl font-bold">{students.length}</div>
						<p className="text-orange-300 text-sm mt-1">Total</p>
					</div>
				</div>

				{/* QUICK ACTIONS */}
				<div className="flex justify-end gap-4">
					<button
						onClick={() => markAll('present')}
						className="px-5 py-3 bg-emerald-600/20 hover:bg-emerald-600/40 rounded-xl text-emerald-300 flex gap-2 items-center transition">
						<CheckCircle size={18} /> Mark All Present
					</button>

					<button
						onClick={() => markAll('absent')}
						className="px-5 py-3 bg-red-600/20 hover:bg-red-600/40 rounded-xl text-red-300 flex gap-2 items-center transition">
						<XCircle size={18} /> Mark All Absent
					</button>
				</div>

				{/* STUDENT LIST + STICKY FOOTER */}
				<div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
					{loading ? (
						<div className="py-24 text-center">
							<Loader2 className="mx-auto h-16 w-16 text-orange-500 animate-spin" />
							<p className="mt-4 text-lg text-slate-400">Loading students…</p>
						</div>
					) : students.length === 0 ? (
						<div className="py-24 text-center">
							<Users className="mx-auto h-16 w-16 text-slate-600 mb-4" />
							<p className="text-lg text-slate-400">No students assigned</p>
						</div>
					) : (
						<>
							<div className="max-h-[450px] overflow-y-auto">
								{students.map((student, index) => {
									const status = attendance[student._id];

									return (
										<motion.div
											key={student._id}
											initial={{ opacity: 0, x: -15 }}
											animate={{ opacity: 1, x: 0 }}
											transition={{ delay: index * 0.025 }}
											className="px-8 py-5 border-b border-slate-800 hover:bg-slate-800/40 transition-all">
											<div className="flex items-center justify-between">
												<div className="flex items-center gap-5">
													<p className="font-mono text-orange-400 font-bold text-lg">{student.rollNo}</p>
													<p className="font-semibold text-lg">{student.name}</p>
												</div>

												<div className="flex items-center gap-4">
													<button
														onClick={() => handleStatusChange(student._id, 'present')}
														className={`p-4 rounded-2xl transition-all ${status === 'present' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/40' : 'bg-slate-800 hover:bg-emerald-600/20'}`}>
														<CheckCircle size={26} />
													</button>

													<button
														onClick={() => handleStatusChange(student._id, 'late')}
														className={`p-4 rounded-2xl transition-all ${status === 'late' ? 'bg-yellow-600 text-white shadow-lg shadow-yellow-600/40' : 'bg-slate-800 hover:bg-yellow-600/20'}`}>
														<Clock3 size={26} />
													</button>

													<button
														onClick={() => handleStatusChange(student._id, 'absent')}
														className={`p-4 rounded-2xl transition-all ${status === 'absent' ? 'bg-red-600 text-white shadow-lg shadow-red-600/40' : 'bg-slate-800 hover:bg-red-600/20'}`}>
														<XCircle size={26} />
													</button>
												</div>
											</div>
										</motion.div>
									);
								})}
							</div>

							{/* STICKY FOOTER */}
							<div className="p-8 border-t border-slate-800 bg-slate-900/90 backdrop-blur-sm sticky bottom-0">
								<button
									onClick={handleUpload}
									disabled={uploading || Object.keys(attendance).length === 0}
									className="w-full py-5 bg-gradient-to-r from-orange-600 to-pink-600 rounded-2xl text-white font-bold text-lg flex items-center justify-center gap-4 shadow-xl shadow-orange-900/40 disabled:opacity-40">
									{uploading ? (
										<>
											<Loader2 className="animate-spin h-6 w-6" />
											Uploading…
										</>
									) : (
										<>
											<Upload size={26} />
											Upload Attendance ({Object.keys(attendance).length})
										</>
									)}
								</button>
							</div>
						</>
					)}
				</div>
			</div>
		</div>
	);
}
