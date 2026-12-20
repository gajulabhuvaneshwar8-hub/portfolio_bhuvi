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
  Terminal,
  UserCog,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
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
                  ? 'bg-[#EFF6FF] text-[#2563EB]'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E2E8F0] bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#E2E8F0] px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#EFF6FF] text-[#2563EB]">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#0F172A]">Portfolio Admin</p>
            <p className="truncate text-[11px] text-[#64748B]">{admin?.email}</p>
          </div>
        </div>

        {renderNavLinks(undefined)}

        <div className="space-y-2 border-t border-[#E2E8F0] p-3">
          <Link
            to="/"
            className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-medium text-[#0F172A] transition hover:bg-[#F8FAFC]"
          >
            <span>View Public Portfolio</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
          </Link>

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{loggingOut ? 'Signing out…' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          <span className="text-sm font-semibold text-[#0F172A]">Portfolio Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-expanded={sidebarOpen}
          aria-controls="admin-mobile-sidebar"
          aria-label={sidebarOpen ? 'Close admin menu' : 'Open admin menu'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A]"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {sidebarOpen && (
        <div
          id="admin-mobile-sidebar"
          className="border-b border-[#E2E8F0] bg-white lg:hidden"
        >
          {renderNavLinks(() => setSidebarOpen(false))}
          <div className="flex items-center justify-between border-t border-[#E2E8F0] px-4 py-3">
            <Link
              to="/"
              onClick={() => setSidebarOpen(false)}
              className="text-xs font-medium text-[#2563EB]"
            >
              View Public Site
            </Link>
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600"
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
