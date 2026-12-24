import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import BackgroundGrid from '../components/BackgroundGrid';

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-16 text-[#0F172A] dark:text-[#F8FAFC]">
      <BackgroundGrid />

      <main className="lab-card w-full max-w-md rounded-2xl p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-blue-200 bg-[#EFF6FF] text-[#2563EB] dark:border-cyan-400/30 dark:bg-cyan-500/10 dark:text-cyan-300">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="mt-5 font-mono text-xs font-medium uppercase tracking-wider text-[#2563EB] dark:text-cyan-300">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-white">
          This route does not exist
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
          The page you requested could not be found. Return to the main portfolio to explore
          projects, skills, certifications, and resume details.
        </p>

        <div className="mt-7 flex justify-center">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1D4ED8] dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-500 dark:font-semibold dark:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Portfolio
          </Link>
        </div>
      </main>
    </div>
  );
}
