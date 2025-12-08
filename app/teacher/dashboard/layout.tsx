'use client';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Home, Users, Clock, FileText, CalendarCheck, BookOpen,
  AlertTriangle, TrendingUp, LogOut, Menu, X, ChevronLeft, ChevronRight, Bell, Loader2
} from 'lucide-react';

const teacherMenuItems = [
  { href: '/teacher/dashboard', label: 'Dashboard', icon: Home },
  { href: '/teacher/dashboard/attendance', label: 'Attendance', icon: Clock },
  { href: '/teacher/dashboard/student', label: 'All Students', icon: Users },
  // { href: '/teacher/low-attendance', label: 'Low Attendance', icon: AlertTriangle },
  { href: '/teacher/dashboard/timetable', label: 'My Timetable', icon: CalendarCheck },
  // { href: '/teacher/reports', label: 'Reports', icon: FileText },
  { href: '/teacher/dashboard/assignments', label: 'Assignments', icon: BookOpen },
  // { href: '/teacher/analytics', label: 'Analytics', icon: TrendingUp },
];

export default function TeacherDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null); // null = checking

  // Check authentication on mount and route change
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');

      if (!token || !user) {
        router.replace('/login');
        return;
      }

      try {
        const parsedUser = JSON.parse(user);
        if (parsedUser.role !== 'Teacher' && parsedUser.role !== 'HOD') {
          router.replace('/login');
          return;
        }
        setIsAuthenticated(true);
      } catch (err) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.replace('/login');
      }
    };

    checkAuth();
  }, [router, pathname]);

  const isActive = (href: string) => pathname === href;

  // Show loading while checking auth
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-purple-400 mx-auto" size={48} />
          <p className="text-xl text-gray-400 mt-4">Verifying access...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, don't render anything (redirect already triggered)
  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      <div className="font-montserrat min-h-screen bg-slate-950 text-white flex">
        {/* Desktop Sidebar */}
        <aside className={`fixed inset-y-0 left-0 z-50 bg-slate-900/95 backdrop-blur-xl border-r border-white/10 transition-all duration-300 lg:relative lg:translate-x-0 ${sidebarOpen ? 'w-64' : 'w-20'} ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/20 rounded-xl">
                    <Users size={28} className="text-purple-400" />
                  </div>
                  {sidebarOpen && (
                    <div>
                      <h1 className="font-bold text-xl">DropoutGuard</h1>
                      <p className="text-xs text-gray-400">Faculty Portal</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="hidden lg:block p-1 hover:bg-white/10 rounded-lg transition"
                >
                  {sidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
                </button>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-2">
              {teacherMenuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all group relative ${
                      active
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50 shadow-lg shadow-purple-500/10'
                        : 'hover:bg-white/10 text-gray-300'
                    }`}
                  >
                    <Icon size={22} />
                    {sidebarOpen && <span className="font-medium">{item.label}</span>}
                    {!sidebarOpen && (
                      <span className="absolute left-full ml-4 px-3 py-1 bg-slate-800 text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        {item.label}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-white/10">
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  router.push('/login');
                }}
                className="flex items-center gap-4 w-full px-4 py-3 rounded-xl hover:bg-red-500/20 text-red-400 transition"
              >
                <LogOut size={22} />
                {sidebarOpen && <span className="font-medium">Logout</span>}
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Top Bar */}
          <header className="bg-slate-900/50 px-6 backdrop-blur-xl border-b border-white/10 sticky top-0 z-40">
            <div className="flex items-center justify-between py-4">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 hover:bg-white/10 rounded-lg"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <h2 className="text-2xl font-bold capitalize">
                {teacherMenuItems.find(i => i.href === pathname)?.label || 'Dashboard'}
              </h2>
              <div className="flex items-center gap-4">
                <button className="p-2 hover:bg-white/10 rounded-lg relative">
                  <Bell size={22} />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center font-bold">
                  {JSON.parse(localStorage.getItem('user') || '{}').name?.[0] || 'T'}
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 ">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}
    </>
  );
}
