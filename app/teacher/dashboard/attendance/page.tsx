// app/(teacher)/attendance/page.tsx
'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Clock, Upload, Users, Calendar } from 'lucide-react';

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
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Fetch students from teacher's class
  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/teachers/my-students', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStudents(res.data.students || []);
      } catch (err) {
        toast.error('Failed to load students');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const handleStatusChange = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleUpload = async () => {
    if (!subjectCode.trim()) {
      toast.error('Please enter Subject Code');
      return;
    }

    const entries = Object.entries(attendance).map(([studentId, status]) => ({
      studentId,
      status,
      subjectCode: subjectCode.toUpperCase(),
      subjectName: subjectName || subjectCode,
      date: new Date().toISOString()
    }));

    if (entries.length === 0) {
      toast.error('Mark attendance for at least one student');
      return;
    }

    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/attendance/upload', entries, {
        headers: { Authorization: `Bearer ${token}` }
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

  const presentCount = Object.values(attendance).filter(s => s === 'present').length;
  const lateCount = Object.values(attendance).filter(s => s === 'late').length;
  const absentCount = Object.values(attendance).filter(s => s === 'absent').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-indigo-950 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold flex items-center gap-4">
            <Calendar className="text-cyan-400" size={40} />
            Take Attendance
          </h1>
          <p className="text-gray-400 mt-2">Mark attendance for your class today</p>
        </div>

        {/* Subject Input */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Subject Code *</label>
              <input
                type="text"
                placeholder="e.g., CS501"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:border-cyan-400 focus:outline-none text-lg"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Subject Name (optional)</label>
              <input
                type="text"
                placeholder="e.g., Database Systems"
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:border-cyan-400 focus:outline-none"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-center">
            <CheckCircle className="mx-auto text-green-400" size={32} />
            <p className="text-3xl font-bold mt-2">{presentCount}</p>
            <p className="text-sm text-gray-400">Present</p>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 text-center">
            <Clock className="mx-auto text-yellow-400" size={32} />
            <p className="text-3xl font-bold mt-2">{lateCount}</p>
            <p className="text-sm text-gray-400">Late</p>
          </div>
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
            <XCircle className="mx-auto text-red-400" size={32} />
            <p className="text-3xl font-bold mt-2">{absentCount}</p>
            <p className="text-sm text-gray-400">Absent</p>
          </div>
          <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4 text-center">
            <Users className="mx-auto text-cyan-400" size={32} />
            <p className="text-3xl font-bold mt-2">{students.length}</p>
            <p className="text-sm text-gray-400">Total</p>
          </div>
        </div>

        {/* Student List */}
        {loading ? (
          <div className="text-center py-20">
            <p className="text-xl">Loading students...</p>
          </div>
        ) : (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full">
                <thead className="bg-white/5 sticky top-0">
                  <tr>
                    <th className="px-6 py-4 text-left">Roll No</th>
                    <th className="px-6 py-4 text-left">Name</th>
                    <th className="px-6 py-4 text-center">Present</th>
                    <th className="px-6 py-4 text-center">Late</th>
                    <th className="px-6 py-4 text-center">Absent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {students.map((student) => (
                    <tr key={student._id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-medium">{student.rollNo}</td>
                      <td className="px-6 py-4">{student.name}</td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleStatusChange(student._id, 'present')}
                          className={`p-3 rounded-full transition-all ${attendance[student._id] === 'present' ? 'bg-green-500 text-white shadow-lg shadow-green-500/50' : 'bg-white/10 hover:bg-green-500/30'}`}
                        >
                          <CheckCircle size={24} />
                        </button>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleStatusChange(student._id, 'late')}
                          className={`p-3 rounded-full transition-all ${attendance[student._id] === 'late' ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/50' : 'bg-white/10 hover:bg-yellow-500/30'}`}
                        >
                          <Clock size={24} />
                        </button>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleStatusChange(student._id, 'absent')}
                          className={`p-3 rounded-full transition-all ${attendance[student._id] === 'absent' ? 'bg-red-500 text-white shadow-lg shadow-red-500/50' : 'bg-white/10 hover:bg-red-500/30'}`}
                        >
                          <XCircle size={24} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Upload Button */}
            <div className="p-6 border-t border-white/10 bg-white/5">
              <button
                onClick={handleUpload}
                disabled={uploading || Object.keys(attendance).length === 0}
                className="w-full py-5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-xl flex items-center justify-center gap-3 hover:shadow-2xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Upload size={28} />
                {uploading ? 'Uploading...' : `Upload Attendance (${Object.keys(attendance).length} marked)`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
