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

  const photoUrl = resolveMediaUrl(profile?.avatar_url) || '/images/profile-avatar.svg';
  const resumeDownloadUrl = resume?.has_file ? resolveMediaUrl('/api/resume/download') : null;

  const handlePendingResumeClick = () => {
    showToast('Resume PDF has not been uploaded yet — viewing summary below.', 'info');
  };

  return (
    <section id="home" className="relative pb-20 pt-14 sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="animate-fade-up lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-medium text-[#64748B]">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>{availability}</span>
            </div>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#0F172A] sm:text-5xl">
              {fullName}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-lg font-semibold text-[#2563EB] sm:text-xl">
              <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{title}</span>
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#64748B] sm:text-lg">
              {intro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1D4ED8]"
              >
                View Projects
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              {resumeDownloadUrl ? (
                <a
                  href={resumeDownloadUrl}
                  download={resume?.original_filename || 'Gajula_Bhuvaneshwar_Resume.pdf'}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                >
                  <Download className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  Download Resume
                </a>
              ) : (
                <a
                  href="#resume"
                  onClick={handlePendingResumeClick}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                >
                  <Download className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  Download Resume
                </a>
              )}

              {profile?.github_url ? (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                >
                  <Github className="h-4 w-4 text-[#0F172A]" aria-hidden="true" />
                  GitHub
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="GitHub URL can be configured in Admin → Manage Profile"
                  className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#64748B]"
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
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                >
                  <Linkedin className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  LinkedIn
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  title="LinkedIn URL can be configured in Admin → Manage Profile"
                  className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#64748B]"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  LinkedIn
                </button>
              )}
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6">
              <div>
                <dt className="text-xs font-medium text-[#64748B]">Focus</dt>
                <dd className="mt-1 text-sm font-semibold text-[#0F172A]">ML & Deep Learning</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748B]">Core Stack</dt>
                <dd className="mt-1 text-sm font-semibold text-[#0F172A]">Python · FastAPI · React</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748B]">Catalog</dt>
                <dd className="mt-1 text-sm font-semibold text-[#0F172A]">
                  {skillCount} Skills · {featuredCount} Featured
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-card">
              <div className="relative aspect-square overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <img
                  src={photoUrl}
                  alt={`${fullName} portrait`}
                  width={400}
                  height={400}
                  decoding="async"
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-medium text-[#64748B]">Discipline</p>
                  <p className="text-sm font-semibold text-[#0F172A]">Computer Science & AI</p>
                </div>
                <span className="rounded-md border border-blue-200 bg-[#EFF6FF] px-2.5 py-1 font-mono text-xs font-medium text-[#2563EB]">
                  B.Tech CSE
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
