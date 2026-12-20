import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import BackgroundGrid from '../components/BackgroundGrid';

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-16 text-[#0F172A]">
      <BackgroundGrid />

      <main className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-blue-200 bg-[#EFF6FF] text-[#2563EB]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="mt-5 font-mono text-xs font-medium uppercase tracking-wider text-[#2563EB]">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A]">
          This route does not exist
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
          The page you requested could not be found. Return to the main portfolio to explore
          projects, skills, certifications, and resume details.
        </p>

        <div className="mt-7 flex justify-center">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1D4ED8]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Portfolio
          </Link>
        </div>
      </main>
    </div>
  );
}
