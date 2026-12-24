import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Check,
  FileText,
  FolderKanban,
  Mail,
  Star,
  Trash2,
  Wrench,
} from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useToast } from '../../components/ToastContainer';
import { apiRequest } from '../../lib/api';

export default function DashboardOverview() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, messagesRes] = await Promise.all([
        apiRequest('/api/admin/stats'),
        apiRequest('/api/contact'),
      ]);
      setStats(statsRes);
      setMessages(Array.isArray(messagesRes) ? messagesRes : []);
    } catch (err) {
      showToast(err.message || 'Failed to load dashboard overview.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleRead = async (msg) => {
    try {
      const updated = await apiRequest(
        `/api/contact/${msg.id}/read?is_read=${!msg.is_read}`,
        { method: 'PATCH' }
      );
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
      setStats((prev) =>
        prev
          ? {
              ...prev,
              unread_messages: prev.unread_messages + (updated.is_read ? -1 : 1),
            }
          : prev
      );
    } catch (err) {
      showToast(err.message || 'Unable to update message status.', 'error');
    }
  };

  const confirmDeleteMessage = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/contact/${deleteTarget.id}`, { method: 'DELETE' });
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      if (!deleteTarget.is_read) {
        setStats((prev) =>
          prev ? { ...prev, unread_messages: Math.max(0, prev.unread_messages - 1) } : prev
        );
      }
      showToast('Message deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete message.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const statCards = [
    {
      label: 'Total Skills',
      value: stats?.total_skills ?? '—',
      sub: stats ? `${stats.enabled_skills} enabled publicly` : '',
      icon: Wrench,
      to: '/admin/dashboard/skills',
    },
    {
      label: 'Total Projects',
      value: stats?.total_projects ?? '—',
      sub: 'Portfolio engineering work',
      icon: FolderKanban,
      to: '/admin/dashboard/projects',
    },
    {
      label: 'Featured Projects',
      value: stats?.featured_projects ?? '—',
      sub: 'Highlighted on portfolio',
      icon: Star,
      to: '/admin/dashboard/projects',
    },
    {
      label: 'Total Certifications',
      value: stats?.total_certifications ?? '—',
      sub: 'Credentials & achievements',
      icon: Award,
      to: '/admin/dashboard/certifications',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-white">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
            Monitor portfolio content metrics and manage incoming contact inquiries.
          </p>
        </div>

        <Link
          to="/admin/dashboard/resume"
          className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] shadow-card transition hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-cyan-400/40"
        >
          <FileText className="h-4 w-4 text-[#2563EB] dark:text-cyan-400" aria-hidden="true" />
          Resume: {stats?.has_resume ? 'PDF Active' : 'Not Uploaded'}
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="lab-card rounded-xl p-5 transition hover:border-blue-300 dark:hover:border-cyan-400/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">{card.label}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] dark:border-cyan-400/25 dark:bg-cyan-500/10 dark:text-cyan-300">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-white">
                {loading ? '…' : card.value}
              </p>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Contact Messages */}
      <section className="lab-card rounded-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 text-[#2563EB] dark:text-cyan-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
              Contact Messages
            </h2>
            {stats && stats.unread_messages > 0 && (
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300">
                {stats.unread_messages} unread
              </span>
            )}
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-[#64748B] dark:text-slate-400">Loading messages…</div>
        ) : messages.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B] dark:text-slate-400">
            No contact messages received yet.
          </div>
        ) : (
          <ul className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {messages.map((msg) => (
              <li key={msg.id} className="px-6 py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#0F172A] dark:text-white">
                        {msg.subject}
                      </span>
                      {!msg.is_read && (
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-medium text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                      From <span className="font-medium text-[#0F172A] dark:text-slate-200">{msg.name}</span> (
                      {msg.email}) · {new Date(msg.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleRead(msg)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Check className="h-3.5 w-3.5 text-[#2563EB] dark:text-cyan-400" aria-hidden="true" />
                      {msg.is_read ? 'Mark unread' : 'Mark read'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(msg)}
                      aria-label={`Delete message from ${msg.name}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 dark:border-slate-700/80 dark:text-rose-400 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#334155] dark:text-slate-300">
                  {msg.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete contact message?"
        message={
          deleteTarget
            ? `Are you sure you want to delete the message "${deleteTarget.subject}" from ${deleteTarget.name}?`
            : ''
        }
        confirmLabel="Delete message"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteMessage}
      />
    </div>
  );
}
