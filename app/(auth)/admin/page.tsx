// src/app/dashboard/admin/page.tsx
'use client';
import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { UserPlus, Users, LogOut, ArrowLeft } from 'lucide-react';

export default function AdminDashboard() {
	const [activeTab, setActiveTab] = useState<'home' | 'teacher' | 'student'>('home');

	const [teacher, setTeacher] = useState({
		employeeId: '',
		name: '',
		email: '',
		password: '',
		department: '',
		role: 'Teacher',
	});

	const [student, setStudent] = useState({
		name: '',
		email: '',
		rollNo: '',
		department: '',
		program: 'B.Tech',
		batch: '2024-2028',
		semester: 1,
		section: 'A',
	});

	const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

	const handleTeacherSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await axios.post('http://localhost:5000/api/auth/teacher/register', teacher, {
				headers: { Authorization: `Bearer ${token}` },
			});
			toast.success('Teacher registered successfully!');
			setTeacher({ ...teacher, employeeId: '', name: '', email: '', password: '', department: '' });
		} catch (err: any) {
			toast.error(err.response?.data?.message || 'Registration failed');
		}
	};

	const handleStudentSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await axios.post('http://localhost:5000/api/auth/student/register', student, {
				headers: { Authorization: `Bearer ${token}` },
			});
			toast.success('Student registered successfully!');
			setStudent({ ...student, name: '', email: '', rollNo: '', department: '' });
		} catch (err: any) {
			toast.error(err.response?.data?.message || 'Registration failed');
		}
	};

	const logout = () => {
		localStorage.clear();
		window.location.href = '/admin/login';
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-6">
			<div className="max-w-7xl mx-auto space-y-10">
				{/* Premium Header
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex justify-between items-center shadow-2xl">
          <div>
            <h1 className="text-4xl font-bold">Admin Portal</h1>
            <p className="text-gray-400 mt-1">Secure management dashboard</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-6 py-3 bg-red-500/20 border border-red-500/40 rounded-xl
                       hover:bg-red-500/30 hover:border-red-400 transition-all duration-300 font-medium"
          >
            <LogOut size={22} />
            Logout
          </button>
        </div>

        {/* HOME - Action Selection */}
				{activeTab === 'home' && (
					<div className="text-center py-20">
						<h2 className="text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400">Welcome back, Admin</h2>
						<p className="text-xl text-gray-300 mb-16">Select an action to begin</p>

						<div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
							{/* Register Teacher Card */}
							<button
								onClick={() => setActiveTab('teacher')}
								className="group relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-14
                         hover:bg-white/10 hover:scale-105 hover:ring-4 hover:ring-blue-500/30
                         transition-all duration-500 overflow-hidden shadow-2xl">
								<div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
								<UserPlus
									size={100}
									className="mx-auto mb-8 text-blue-400 drop-shadow-2xl"
								/>
								<h3 className="text-4xl font-bold mb-4">Register Teacher</h3>
								<p className="text-lg text-gray-300">Add new faculty members</p>
							</button>

							{/* Register Student Card */}
							<button
								onClick={() => setActiveTab('student')}
								className="group relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-14
                         hover:bg-white/10 hover:scale-105 hover:ring-4 hover:ring-purple-500/30
                         transition-all duration-500 overflow-hidden shadow-2xl">
								<div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 to-pink-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
								<Users
									size={100}
									className="mx-auto mb-8 text-purple-400 drop-shadow-2xl"
								/>
								<h3 className="text-4xl font-bold mb-4">Register Student</h3>
								<p className="text-lg text-gray-300">Enroll new students</p>
							</button>
						</div>
					</div>
				)}

				{/* TEACHER REGISTRATION FORM */}
				{activeTab === 'teacher' && (
					<div className="max-w-2xl mx-auto">
						<button
							onClick={() => setActiveTab('home')}
							className="flex items-center gap-3 text-blue-400 hover:text-blue-300 mb-8 text-lg font-semibold">
							<ArrowLeft size={24} /> Back to Dashboard
						</button>

						<div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl ring-4 ring-blue-500/20">
							<h2 className="text-4xl font-bold text-center mb-4 text-blue-400">Register New Teacher</h2>
							<p className="text-center text-gray-400 mb-10">Enter faculty details below</p>

							<form
								onSubmit={handleTeacherSubmit}
								className="space-y-6">
								{['employeeId', 'name', 'email', 'password', 'department'].map((field) => (
									<input
										key={field}
										type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
										placeholder={field === 'employeeId' ? 'Employee ID' : field === 'rollNo' ? 'Roll Number' : field.charAt(0).toUpperCase() + field.slice(1)}
										required
										className="w-full px-6 py-5 rounded-2xl bg-white/10 border border-white/20 text-white text-lg
                               placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-500/50
                               focus:border-blue-400 transition-all duration-300"
										value={teacher[field as keyof typeof teacher]}
										onChange={(e) => setTeacher({ ...teacher, [field]: e.target.value })}
									/>
								))}

								<button
									type="submit"
									className="w-full py-5 rounded-2xl font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600
                             hover:from-blue-500 hover:to-purple-500 shadow-2xl hover:shadow-blue-500/50
                             transform hover:scale-[1.02] transition-all duration-300">
									Register Teacher
								</button>
							</form>
						</div>
					</div>
				)}

				{/* STUDENT REGISTRATION FORM */}
				{activeTab === 'student' && (
					<div className="max-w-2xl mx-auto">
						<button
							onClick={() => setActiveTab('home')}
							className="flex items-center gap-3 text-purple-400 hover:text-purple-300 mb-8 text-lg font-semibold">
							<ArrowLeft size={24} /> Back to Dashboard
						</button>

						<div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl ring-4 ring-purple-500/20">
							<h2 className="text-4xl font-bold text-center mb-4 text-purple-400">Register New Student</h2>
							<p className="text-center text-gray-400 mb-10">Enter student information</p>

							<form
								onSubmit={handleStudentSubmit}
								className="space-y-6">
								{['name', 'email', 'rollNo', 'department'].map((field) => (
									<input
										key={field}
										type={field === 'email' ? 'email' : 'text'}
										placeholder={field === 'rollNo' ? 'Roll Number' : field.charAt(0).toUpperCase() + field.slice(1)}
										required
										className="w-full px-6 py-5 rounded-2xl bg-white/10 border border-white/20 text-white text-lg
                               placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-purple-500/50
                               focus:border-purple-400 transition-all duration-300"
										value={student[field as keyof typeof student]}
										onChange={(e) => setStudent({ ...student, [field]: e.target.value })}
									/>
								))}

								<button
									type="submit"
									className="w-full py-5 rounded-2xl font-bold text-xl bg-gradient-to-r from-purple-600 to-pink-600
                             hover:from-purple-500 hover:to-pink-500 shadow-2xl hover:shadow-purple-500/50
                             transform hover:scale-[1.02] transition-all duration-300">
									Register Student
								</button>
							</form>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
