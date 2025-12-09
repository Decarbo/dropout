'use client';

import { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Plus, Trash2, Upload, CheckCircle, Loader2 } from 'lucide-react';

interface SubjectInput {
	subjectName: string;
	subjectCode: string;
	credits: number;
	grade: string;
	marks: number;
}

export default function MarksUploadPage() {
	const [rollNo, setRollNo] = useState('');
	const [semester, setSemester] = useState('');
	const [subjects, setSubjects] = useState<SubjectInput[]>([{ subjectName: '', subjectCode: '', credits: 0, grade: '', marks: 0 }]);

	const [loading, setLoading] = useState(false);
	const [success, setSuccess] = useState<string | null>(null);

	const addSubject = () => {
		setSubjects([...subjects, { subjectName: '', subjectCode: '', credits: 0, grade: '', marks: 0 }]);
	};

	const removeSubject = (idx: number) => {
		setSubjects(subjects.filter((_, i) => i !== idx));
	};

	const updateSubject = (idx: number, field: keyof SubjectInput, value: any) => {
		const updated = [...subjects];
		updated[idx][field] = value;
		setSubjects(updated);
	};

	const uploadMarks = async () => {
		setLoading(true);
		setSuccess(null);

		try {
			const res = await axios.post('/api/marks/upload', {
				rollNo,
				semester: Number(semester),
				subjects,
			});

			setSuccess(res.data.message);
		} catch (err: any) {
			console.error(err);
			setSuccess('Error uploading marks');
		} finally {
			setLoading(false);
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 40 }}
			animate={{ opacity: 1, y: 0 }}
			className="p-6 max-w-4xl mx-auto text-slate-200">
			<h1 className="text-3xl font-bold mb-6 text-blue-400">Upload Marks</h1>

			<div className="bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-700 space-y-4">
				{/* Roll No Input */}
				<div>
					<label className="block text-slate-400 mb-1">Roll Number</label>
					<input
						className="w-full p-3 rounded-xl bg-slate-800 border border-slate-600"
						value={rollNo}
						onChange={(e) => setRollNo(e.target.value)}
						placeholder="Enter roll number"
					/>
				</div>

				{/* Semester Input */}
				<div>
					<label className="block text-slate-400 mb-1">Semester</label>
					<input
						className="w-full p-3 rounded-xl bg-slate-800 border border-slate-600"
						value={semester}
						onChange={(e) => setSemester(e.target.value)}
						placeholder="Enter semester number"
					/>
				</div>

				{/* Subjects Section */}
				<div>
					<h2 className="text-xl mb-2 text-emerald-300">Subjects</h2>

					{subjects.map((subj, index) => (
						<div
							key={index}
							className="bg-slate-800 p-4 rounded-xl mb-4 border border-slate-700">
							<div className="grid grid-cols-1 md:grid-cols-5 gap-3">
								<input
									className="p-3 rounded-lg bg-slate-900 border border-slate-700"
									placeholder="Subject Name"
									value={subj.subjectName}
									onChange={(e) => updateSubject(index, 'subjectName', e.target.value)}
								/>

								<input
									className="p-3 rounded-lg bg-slate-900 border border-slate-700"
									placeholder="Subject Code"
									value={subj.subjectCode}
									onChange={(e) => updateSubject(index, 'subjectCode', e.target.value)}
								/>

								<input
									type="number"
									className="p-3 rounded-lg bg-slate-900 border border-slate-700"
									placeholder="Credits"
									value={subj.credits}
									onChange={(e) => updateSubject(index, 'credits', Number(e.target.value))}
								/>

								<input
									className="p-3 rounded-lg bg-slate-900 border border-slate-700"
									placeholder="Grade (A, B, C...)"
									value={subj.grade}
									onChange={(e) => updateSubject(index, 'grade', e.target.value)}
								/>

								<input
									type="number"
									className="p-3 rounded-lg bg-slate-900 border border-slate-700"
									placeholder="Marks"
									value={subj.marks}
									onChange={(e) => updateSubject(index, 'marks', Number(e.target.value))}
								/>
							</div>

							{/* Delete Button */}
							{subjects.length > 1 && (
								<button
									onClick={() => removeSubject(index)}
									className="mt-3 flex items-center gap-2 text-red-400 hover:text-red-300">
									<Trash2 size={18} /> Remove
								</button>
							)}
						</div>
					))}

					<button
						onClick={addSubject}
						className="mt-3 px-4 py-2 bg-emerald-700 hover:bg-emerald-600 rounded-xl flex items-center gap-2">
						<Plus size={18} /> Add Subject
					</button>
				</div>

				{/* Upload Button */}
				<button
					onClick={uploadMarks}
					disabled={loading}
					className="w-full py-3 rounded-xl bg-blue-700 hover:bg-blue-600 flex items-center justify-center gap-2 text-white">
					{loading ? <Loader2 className="animate-spin" /> : <Upload />}
					{loading ? 'Uploading...' : 'Upload Marks'}
				</button>

				{success && (
					<div className="mt-4 p-3 bg-slate-800 border border-slate-600 rounded-xl flex items-center gap-2">
						<CheckCircle className="text-emerald-400" />
						{success}
					</div>
				)}
			</div>
		</motion.div>
	);
}
