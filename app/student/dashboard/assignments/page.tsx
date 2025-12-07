'use client';

import { useState } from 'react';
import { format, isPast, isToday, isTomorrow } from 'date-fns';
import {
  BookOpen,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Upload,
  Filter,
} from 'lucide-react';

export default function AssignmentsPage() {
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'overdue'>('all');

  const assignments = [
    {
      id: 1,
      subject: 'Database Management Systems',
      title: 'SQL Query Optimization Assignment',
      dueDate: new Date('2025-12-08'),
      submitted: true,
      marks: '92/100',
      status: 'graded',
    },
    {
      id: 2,
      subject: 'Operating Systems',
      title: 'Process Scheduling Algorithms',
      dueDate: new Date('2025-12-05'),
      submitted: true,
      marks: 'Pending',
      status: 'submitted',
    },
    {
      id: 3,
      subject: 'Machine Learning',
      title: 'Implement Linear Regression from Scratch',
      dueDate: new Date('2025-12-10'),
      submitted: false,
      marks: null,
      status: 'pending',
    },
    {
      id: 4,
      subject: 'Computer Networks',
      title: 'Subnetting & Routing Table Design',
      dueDate: new Date('2025-12-01'),
      submitted: false,
      marks: null,
      status: 'overdue',
    },
    {
      id: 5,
      subject: 'Compiler Design',
      title: 'Lexical Analyzer using Flex',
      dueDate: new Date('2025-12-15'),
      submitted: false,
      marks: null,
      status: 'upcoming',
    },
  ];

  const filteredAssignments = assignments.filter((a) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return !a.submitted && !isPast(a.dueDate);
    if (filter === 'submitted') return a.submitted;
    if (filter === 'overdue') return !a.submitted && isPast(a.dueDate);
    return true;
  });

  const getDueStatus = (dueDate: Date) => {
    if (isPast(dueDate) && dueDate.getDate() !== new Date().getDate()) return { text: 'Overdue', color: 'text-red-400' };
    if (isToday(dueDate)) return { text: 'Due Today', color: 'text-orange-400' };
    if (isTomorrow(dueDate)) return { text: 'Due Tomorrow', color: 'text-yellow-400' };
    return { text: format(dueDate, 'dd MMM'), color: 'text-gray-400' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950  text-white">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <BookOpen size={32} className="text-cyan-400" />
            <div>
              <h1 className="text-2xl font-bold">Assignments</h1>
              <p className="text-sm text-gray-400">Stay on top of your submissions</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-cyan-500/20 border border-cyan-500/50 rounded-lg hover:bg-cyan-500/30 transition text-sm">
            <Upload size={16} />
            Upload New
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
            <p className="text-gray-400 text-xs">Total</p>
            <p className="text-2xl font-bold">{assignments.length}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
            <p className="text-gray-400 text-xs">Pending</p>
            <p className="text-2xl font-bold text-yellow-400">
              {assignments.filter(a => !a.submitted && !isPast(a.dueDate)).length}
            </p>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
            <p className="text-gray-400 text-xs">Submitted</p>
            <p className="text-2xl font-bold text-green-400">
              {assignments.filter(a => a.submitted).length}
            </p>
          </div>
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <p className="text-gray-400 text-xs">Overdue</p>
            <p className="text-2xl font-bold text-red-400">
              {assignments.filter(a => !a.submitted && isPast(a.dueDate)).length}
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {(['all', 'pending', 'submitted', 'overdue'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm capitalize transition whitespace-nowrap ${
                filter === f
                  ? 'bg-cyan-500/20 border border-cyan-400 text-cyan-300'
                  : 'bg-white/5 border border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              <Filter size={14} />
              {f === 'all' ? 'All Assignments' : f}
            </button>
          ))}
        </div>

        {/* Assignments List */}
        <div className="space-y-4">
          {filteredAssignments.map((assignment) => {
            const due = getDueStatus(assignment.dueDate);
            return (
              <div
                key={assignment.id}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 hover:bg-white/10 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{assignment.title}</h3>
                      {assignment.submitted ? (
                        <span className="flex items-center gap-1 text-green-400 text-xs">
                          <CheckCircle2 size={14} />
                          Submitted
                        </span>
                      ) : isPast(assignment.dueDate) ? (
                        <span className="flex items-center gap-1 text-red-400 text-xs">
                          <AlertCircle size={14} />
                          Overdue
                        </span>
                      ) : null}
                    </div>
                    <p className="text-gray-400 text-sm mb-3">{assignment.subject}</p>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="flex items-center gap-1 text-gray-400">
                        <Calendar size={14} />
                        Due: <span className={due.color}>{due.text}</span>
                      </span>
                      {assignment.marks && (
                        <span className="font-medium text-cyan-300">Score: {assignment.marks}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {assignment.submitted ? (
                      <button className="p-2 bg-green-500/20 rounded-lg hover:bg-green-500/30 transition">
                        <Download size={18} />
                      </button>
                    ) : (
                      <button className="px-4 py-2 bg-cyan-500 rounded-lg hover:bg-cyan-400 transition text-sm flex items-center gap-2">
                        <Upload size={16} />
                        Submit
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredAssignments.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <FileText size={64} className="mx-auto mb-4 opacity-30" />
            <p>No assignments found</p>
          </div>
        )}
      </div>
    </div>
  );
}
