import { useEffect, useState } from 'react';
import { ArrowDownRight, Download, Github, Linkedin, Sparkles } from 'lucide-react';
import { resolveMediaUrl } from '../../lib/api';
import { useToast } from '../ToastContainer';

const DEFAULT_HERO_INTRO =
  "I'm a Computer Science Engineering student passionate about Artificial Intelligence, Machine Learning and Deep Learning. I enjoy building intelligent applications and solving real-world problems using Python and modern technologies.";

export default function HeroSection({ profile, resume, featuredCount = 0, skillCount = 0 }) {
  const { showToast } = useToast();
  const fullName = profile?.full_name || 'Gajula Bhuvaneshwar';
  const title = profile?.title || 'Aspiring AI/ML Engineer';
  const intro = profile?.hero_intro || DEFAULT_HERO_INTRO;
  const availability = profile?.availability || 'Open to AI/ML Internships & Engineering Roles';

  const uploadedPhotoUrl = resolveMediaUrl(profile?.avatar_url);
  const resumeDownloadUrl = resume?.has_file ? resolveMediaUrl('/api/resume/download') : null;
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [uploadedPhotoUrl]);

  const showPhoto = Boolean(uploadedPhotoUrl) && !imgError;

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'GB';

  const handlePendingResumeClick = () => {
    showToast('Resume PDF has not been uploaded yet — viewing summary below.', 'info');
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden pb-20 pt-14 sm:pb-28 sm:pt-20"
    >
      {/* Cinematic dark navy backdrop with subtle blue & cyan lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div
          className="absolute inset-0 opacity-60 dark:opacity-100"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 78% 35%, rgba(6, 182, 212, 0.14), transparent 65%), radial-gradient(ellipse 60% 50% at 15% 20%, rgba(37, 99, 235, 0.16), transparent 65%)',
          }}
        />
        <div className="hidden h-full w-full bg-gradient-to-b from-[#050816]/40 via-[#070D1F]/55 to-transparent dark:block" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="animate-fade-up lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#64748B] shadow-card backdrop-blur-md dark:border-cyan-400/25 dark:bg-slate-900/70 dark:text-cyan-200">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 dark:bg-cyan-400" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-cyan-400" />
              </span>
              <span>{availability}</span>
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
              {fullName}
            </h1>

            <p className="mt-3.5 flex items-center gap-2.5 text-lg font-semibold sm:text-xl">
              <Sparkles
                className="h-5 w-5 shrink-0 text-[#2563EB] dark:text-cyan-400"
                aria-hidden="true"
              />
              <span className="bg-gradient-to-r from-[#2563EB] to-[#0891B2] bg-clip-text text-transparent dark:from-blue-400 dark:to-cyan-300">
                {title}
              </span>
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#64748B] dark:text-slate-300 sm:text-lg">
              {intro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8] dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-500 dark:font-semibold dark:text-slate-950 dark:shadow-lab-glow dark:hover:brightness-110"
              >
                View Projects
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              {resumeDownloadUrl ? (
                <a
                  href={resumeDownloadUrl}
                  download={resume?.original_filename || 'Gajula_Bhuvaneshwar_Resume.pdf'}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white/90 px-5 py-2.5 text-sm font-medium text-[#0F172A] backdrop-blur-md transition hover:border-blue-300 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800/80"
                >
                  <Download className="h-4 w-4 text-[#2563EB] dark:text-cyan-400" aria-hidden="true" />
                  Download Resume
                </a>
              ) : (
                <a
                  href="#resume"
                  onClick={handlePendingResumeClick}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white/90 px-5 py-2.5 text-sm font-medium text-[#0F172A] backdrop-blur-md transition hover:border-blue-300 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800/80"
                >
                  <Download className="h-4 w-4 text-[#2563EB] dark:text-cyan-400" aria-hidden="true" />
                  Download Resume
                </a>
              )}

              {profile?.github_url ? (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white/90 px-4 py-2.5 text-sm font-medium text-[#0F172A] backdrop-blur-md transition hover:border-blue-300 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800/80"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  GitHub
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="GitHub URL can be configured in Admin → Manage Profile"
                  className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  GitHub
                </button>
              )}

              {profile?.linkedin_url ? (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white/90 px-4 py-2.5 text-sm font-medium text-[#0F172A] backdrop-blur-md transition hover:border-blue-300 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800/80"
                >
                  <Linkedin className="h-4 w-4 text-[#2563EB] dark:text-cyan-400" aria-hidden="true" />
                  LinkedIn
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="LinkedIn URL can be configured in Admin → Manage Profile"
                  className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  LinkedIn
                </button>
              )}
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6 dark:border-slate-800/80">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Focus
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                  ML & Deep Learning
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Core Stack
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                  Python · FastAPI · React
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Portfolio
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#0F172A] dark:text-cyan-300">
                  {skillCount} Skills · {featuredCount} Featured
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm">
              {/* Outer ambient blue/cyan halo around glassmorphism frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-5 rounded-[2rem] opacity-40 blur-2xl dark:opacity-90"
                style={{
                  background:
                    'radial-gradient(circle at 25% 20%, rgba(59, 130, 246, 0.30), transparent 60%), radial-gradient(circle at 80% 80%, rgba(34, 211, 238, 0.28), transparent 60%)',
                }}
              />

              {/* Premium Glassmorphism Frame */}
              <div className="relative rounded-3xl border border-white/80 bg-white/75 p-3.5 shadow-card-hover ring-1 ring-blue-500/10 backdrop-blur-xl transition dark:border-cyan-400/25 dark:bg-slate-900/55 dark:shadow-lab-glow dark:ring-cyan-400/15 sm:p-4">
                <div className="relative aspect-[4/4.2] overflow-hidden rounded-2xl border border-[#E2E8F0]/90 bg-[#F8FAFC] dark:border-slate-700/70 dark:bg-[#070D1F]">
                  {showPhoto ? (
                    <img
                      src={uploadedPhotoUrl}
                      alt={`${fullName} — ${title}`}
                      width={420}
                      height={440}
                      decoding="async"
                      fetchPriority="high"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="bg-tech-dots flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white/90 font-mono text-2xl font-bold tracking-tight text-[#2563EB] shadow-card backdrop-blur-md dark:border-cyan-400/30 dark:bg-slate-900/80 dark:text-cyan-300">
                        {initials}
                      </div>
                      <p className="mt-4 text-sm font-semibold text-[#0F172A] dark:text-white">
                        {fullName}
                      </p>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        Upload photo in Admin → Manage Profile
                      </p>
                    </div>
                  )}

                  {/* Subtle glass edge sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/40 dark:ring-cyan-300/15"
                  />

                  {/* Technical corner reticles */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 border-l-2 border-t-2 border-[#2563EB]/70 dark:border-cyan-400/80"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-3 h-3.5 w-3.5 border-r-2 border-t-2 border-[#2563EB]/70 dark:border-cyan-400/80"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-3 h-3.5 w-3.5 border-b-2 border-l-2 border-[#2563EB]/70 dark:border-cyan-400/80"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 right-3 h-3.5 w-3.5 border-b-2 border-r-2 border-[#2563EB]/70 dark:border-cyan-400/80"
                  />
                </div>

                <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-[#E2E8F0]/90 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-950/65">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Discipline
                    </p>
                    <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-white">
                      Computer Science & AI
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md border border-blue-200 bg-[#EFF6FF] px-2.5 py-1 font-mono text-xs font-medium text-[#2563EB] dark:border-cyan-400/30 dark:bg-cyan-500/10 dark:text-cyan-300">
                    B.Tech CSE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
