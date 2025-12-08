'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Upload,
  CalendarDays,
  Clock,
  FileText,
  Link2,
  Users,
  Download,
  Edit,
  Trash2,
  Share2,
  Eye,
  BookOpen,
  Layers,
  AlertCircle,
  CheckCircle,
  ChevronRight,
} from 'lucide-react';

// Dummy Assignments
const dummyAssignments = [
  {
    id: '1',
    title: 'Database Systems Assignment',
    subject: 'Database Systems',
    subjectCode: 'CS501',
    classSection: 'CSE 5th Sem - A',
    dueDate: '2025-12-20',
    timeRequired: '10',
    difficulty: 'Hard',
    description: 'Design an ER diagram and implement a full database for an online bookstore using MySQL.',
    links: ['https://dev.mysql.com/doc/', 'https://www.geeksforgeeks.org/dbms/'],
    files: ['assignment-brief.pdf', 'schema-template.docx'],
    submissions: 48,
    totalStudents: 60,
    status: 'Active',
  },
  {
    id: '2',
    title: 'Machine Learning Assignment #2',
    subject: 'Machine Learning',
    subjectCode: 'CS601',
    classSection: 'CSE 7th Sem - B',
    dueDate: '2025-12-15',
    timeRequired: '8',
    difficulty: 'Medium',
    description: 'Implement KNN and Decision Tree classifiers from scratch on the IRIS dataset.',
    links: ['https://scikit-learn.org'],
    files: ['ML_Assignment2.pdf'],
    submissions: 42,
    totalStudents: 55,
    status: 'Active',
  },
  {
    id: '3',
    title: 'Web Development Lab Task',
    subject: 'Web Development',
    subjectCode: 'IT404',
    classSection: 'IT 4th Sem - C',
    dueDate: '2025-12-10',
    timeRequired: '6',
    difficulty: 'Easy',
    description: 'Build a responsive portfolio using React + Tailwind CSS.',
    links: [],
    files: ['requirements.pdf'],
    submissions: 50,
    totalStudents: 50,
    status: 'Completed',
  },
];

export default function AssignmentManagement() {
  const [viewMode, setViewMode] = useState<'view' | 'upload'>('view');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-orange-500 flex items-center gap-3">
              <FileText size={32} className="text-orange-400" />
              Your Assignments
            </h2>
            <p className="text-slate-400 text-sm mt-1">Upload, track, and manage student assignments</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setViewMode('view')}
              className={`px-6 py-3 rounded-xl font-bold transition-all ${
                viewMode === 'view'
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/30'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              View All
            </button>
            <button
              onClick={() => setViewMode('upload')}
              className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${
                viewMode === 'upload'
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/30'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Upload size={18} />
              Upload New
            </button>
          </div>
        </div>

        {/* VIEW MODE */}
        {viewMode === 'view' && (
          <div className="space-y-5">
            {dummyAssignments.map((assignment, index) => (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative bg-slate-900 border border-slate-800 rounded-2xl p-6 overflow-hidden hover:border-orange-500/40 transition-all"
              >
                {/* Background Icon */}
                <div className="absolute right-4 top-4 opacity-10">
                  <FileText size={120} className="text-orange-600" />
                </div>

                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-orange-400">{assignment.title}</h3>
                      <p className="text-blue-400 text-sm font-medium">{assignment.subjectCode} • {assignment.subject}</p>
                    </div>
                    <span
                      className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 border ${
                        assignment.status === 'Active'
                          ? 'text-emerald-400 bg-emerald-900/20 border-emerald-800/50'
                          : 'text-slate-400 bg-slate-800/50 border-slate-700'
                      }`}
                    >
                      {assignment.status === 'Active' ? <CheckCircle size={14} /> : null}
                      {assignment.status}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-slate-300 mb-5 leading-relaxed">{assignment.description}</p>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <span className="flex items-center gap-2">
                      <Users size={16} className="text-purple-400" />
                      {assignment.classSection}
                    </span>
                    <span className="flex items-center gap-2">
                      <CalendarDays size={16} className="text-orange-400" />
                      Due: {new Date(assignment.dueDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock size={16} className="text-blue-400" />
                      {assignment.timeRequired} hours
                    </span>
                    <span className={`flex items-center gap-2 font-bold ${
                      assignment.difficulty === 'Hard' ? 'text-red-400' :
                      assignment.difficulty === 'Medium' ? 'text-yellow-400' : 'text-green-400'
                    }`}>
                      <AlertCircle size={16} />
                      {assignment.difficulty}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Submissions</span>
                      <span className="text-orange-400 font-bold">
                        {assignment.submissions} / {assignment.totalStudents}
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(assignment.submissions / assignment.totalStudents) * 100}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-6">
                    <button className="px-5 py-2.5 bg-blue-600/20 hover:bg-blue-600/40 rounded-xl flex items-center gap-2 text-blue-300 font-medium transition">
                      <Eye size={18} /> View Details
                    </button>
                    <button className="px-5 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/40 rounded-xl flex items-center gap-2 text-emerald-300 font-medium transition">
                      <Users size={18} /> Submissions ({assignment.submissions})
                    </button>
                    <button className="px-5 py-2.5 bg-purple-600/20 hover:bg-purple-600/40 rounded-xl flex items-center gap-2 text-purple-300 font-medium transition">
                      <Share2 size={18} /> Share Link
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* UPLOAD MODE */}
        {viewMode === 'upload' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-8"
          >
            <h3 className="text-2xl font-bold text-orange-400 mb-8 flex items-center gap-3">
              <Upload size={28} className="text-orange-400" />
              Upload New Assignment
            </h3>

            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="text-sm text-slate-400 mb-2 block">Assignment Title</label>
                  <input
                    type="text"
                    placeholder="e.g., Database Systems Assignment"
                    className="w-full mt-2 px-5 py-4 bg-slate-800/70 border border-slate-700 rounded-xl focus:border-orange-500 outline-none transition"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Subject</label>
                  <div className="relative">
                    <BookOpen className="absolute left-4 top-5 h-5 w-5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g., Database Systems"
                      className="w-full pl-12 pr-5 py-4 bg-slate-800/70 border border-slate-700 rounded-xl focus:border-orange-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Class / Section</label>
                  <input
                    type="text"
                    placeholder="e.g., CSE 5th Sem - A"
                    className="w-full px-5 py-4 bg-slate-800/70 border border-slate-700 rounded-xl focus:border-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Due Date</label>
                  <div className="relative">
                    <CalendarDays className="absolute left-4 top-5 h-5 w-5 text-slate-500" />
                    <input
                      type="date"
                      className="w-full pl-12 pr-5 py-4 bg-slate-800/70 border border-slate-700 rounded-xl focus:border-orange-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-2 block">Estimated Time (hrs)</label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-5 h-5 w-5 text-slate-500" />
                    <input
                      type="number"
                      placeholder="8"
                      className="w-full pl-12 pr-5 py-4 bg-slate-800/70 border border-slate-700 rounded-xl focus:border-orange-500 outline-none"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm text-slate-400 mb-2 block">Description</label>
                  <textarea
                    rows={5}
                    placeholder="Provide detailed instructions..."
                    className="w-full p-5 bg-slate-800/70 border border-slate-700 rounded-xl focus:border-orange-500 outline-none resize-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-sm text-slate-400 mb-3 block">Upload Files (PDF, Docs, etc.)</label>
                  <div className="border-2 border-dashed border-slate-700 rounded-xl p-10 text-center hover:border-orange-500/50 transition cursor-pointer bg-slate-800/30">
                    <Upload size={48} className="mx-auto text-orange-400 mb-4" />
                    <p className="text-lg">Drop files here or click to browse</p>
                  </div>
                </div>

                <div className="md:col-span-2 flex justify-end">
                  <button className="px-8 py-4 bg-gradient-to-r from-orange-600 to-orange-500 text-white font-bold rounded-xl hover:scale-105 transition flex items-center gap-3 shadow-lg shadow-orange-900/30">
                    <FileText size={20} />
                    Upload Assignment
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
}
