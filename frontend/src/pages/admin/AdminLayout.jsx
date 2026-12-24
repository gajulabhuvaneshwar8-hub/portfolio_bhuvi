import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  Terminal,
  UserCog,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../components/ToastContainer';

const SIDEBAR_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/dashboard/skills', label: 'Manage Skills', icon: Wrench },
  { to: '/admin/dashboard/projects', label: 'Manage Projects', icon: FolderKanban },
  { to: '/admin/dashboard/certifications', label: 'Manage Certifications', icon: Award },
  { to: '/admin/dashboard/resume', label: 'Manage Resume', icon: FileText },
  { to: '/admin/dashboard/profile', label: 'Manage Profile', icon: UserCog },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      showToast('Signed out cleanly.', 'success');
      navigate('/admin/login', { replace: true });
    } catch {
      showToast('Signed out.', 'info');
      navigate('/admin/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNavLinks = (onNavigate) => (
    <nav aria-label="Admin sidebar navigation" className="flex-1 space-y-1 px-3 py-4">
      {SIDEBAR_LINKS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-[#EFF6FF] text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] transition-colors dark:bg-[#050816] dark:text-slate-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E2E8F0] bg-white dark:border-slate-800/80 dark:bg-[#090E1A] lg:flex">
        <div className="flex h-16 items-center justify-between gap-2 border-b border-[#E2E8F0] px-4 dark:border-slate-800/80">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#EFF6FF] text-[#2563EB] dark:border-cyan-400/30 dark:bg-cyan-500/10 dark:text-cyan-300">
              <Terminal className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-white">
                Portfolio Admin
              </p>
              <p className="truncate text-[11px] text-[#64748B] dark:text-slate-400">
                {admin?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] transition hover:border-blue-300 dark:border-slate-700/80 dark:bg-slate-900 dark:text-cyan-300"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>

        {renderNavLinks(undefined)}

        <div className="space-y-2 border-t border-[#E2E8F0] p-3 dark:border-slate-800/80">
          <Link
            to="/"
            className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-medium text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:text-slate-200 dark:hover:bg-slate-800/70"
          >
            <span>View Public Portfolio</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#64748B] dark:text-slate-400" aria-hidden="true" />
          </Link>

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{loggingOut ? 'Signing out…' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 dark:border-slate-800/80 dark:bg-[#090E1A] lg:hidden">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[#2563EB] dark:text-cyan-400" aria-hidden="true" />
          <span className="text-sm font-semibold text-[#0F172A] dark:text-white">
            Portfolio Admin
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] dark:border-slate-700/80 dark:text-cyan-300"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-expanded={sidebarOpen}
            aria-controls="admin-mobile-sidebar"
            aria-label={sidebarOpen ? 'Close admin menu' : 'Open admin menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] dark:border-slate-700/80 dark:text-slate-100"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {sidebarOpen && (
        <div
          id="admin-mobile-sidebar"
          className="border-b border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#090E1A] lg:hidden"
        >
          {renderNavLinks(() => setSidebarOpen(false))}
          <div className="flex items-center justify-between border-t border-[#E2E8F0] px-4 py-3 dark:border-slate-800">
            <Link
              to="/"
              onClick={() => setSidebarOpen(false)}
              className="text-xs font-medium text-[#2563EB] dark:text-cyan-300"
            >
              View Public Site
            </Link>
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
