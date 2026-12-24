import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail, Lock } from 'lucide-react';

export default function Footer({ profile }) {
  const name = profile?.full_name || 'Gajula Bhuvaneshwar';
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E2E8F0] bg-white transition-colors dark:border-slate-800/80 dark:bg-[#050816]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{name}</p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            © {year} {name}. Engineered with React, Tailwind CSS, and FastAPI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {profile?.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] transition hover:border-[#CBD5E1] hover:text-[#0F172A] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-cyan-400/40 dark:hover:text-cyan-300"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {profile?.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] transition hover:border-[#CBD5E1] hover:text-[#0F172A] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-cyan-400/40 dark:hover:text-cyan-300"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {profile?.email && (
            <a
              href={`mailto:${profile.email}`}
              aria-label="Send email"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] transition hover:border-[#CBD5E1] hover:text-[#0F172A] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-cyan-400/40 dark:hover:text-cyan-300"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#64748B] transition hover:border-[#CBD5E1] hover:text-[#0F172A] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-cyan-400/40 dark:hover:text-cyan-300"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
