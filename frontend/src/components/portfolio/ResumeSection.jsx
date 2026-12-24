import { Download, FileText, Eye } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import { resolveMediaUrl } from '../../lib/api';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export default function ResumeSection({
  resume,
  profile,
  skills = [],
  projects = [],
  certifications = [],
  loading = false,
}) {
  const hasFile = Boolean(resume?.has_file);
  const downloadUrl = hasFile ? resolveMediaUrl('/api/resume/download') : null;
  const previewUrl = hasFile ? resolveMediaUrl('/api/resume/view') : null;

  const fullName = profile?.full_name || 'Gajula Bhuvaneshwar';
  const title = profile?.title || 'Aspiring AI/ML Engineer';
  const topSkills = skills
    .filter((s) => s.is_enabled !== false)
    .slice(0, 10)
    .map((s) => s.name);

  return (
    <section
      id="resume"
      className="border-t border-[#E2E8F0] bg-white/80 py-20 transition-colors dark:border-slate-800/80 dark:bg-[#090E1A]/75 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Curriculum Vitae"
            title="Resume & Technical Summary"
            description="Inspect a live preview or download the latest PDF resume managed directly from the portfolio backend."
          />

          {hasFile && (
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] transition hover:border-blue-300 hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800"
              >
                <Eye className="h-4 w-4 text-[#64748B] dark:text-cyan-300" aria-hidden="true" />
                Open PDF
              </a>
              <a
                href={downloadUrl}
                download={resume?.original_filename || 'Gajula_Bhuvaneshwar_Resume.pdf'}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8] dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-500 dark:font-semibold dark:text-slate-950 dark:shadow-lab-glow dark:hover:brightness-110"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PDF
              </a>
            </div>
          )}
        </div>

        <div className="lab-card mt-10 overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC]/80 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#2563EB] dark:border-cyan-400/25 dark:bg-cyan-500/10 dark:text-cyan-300">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                  {hasFile
                    ? resume.original_filename || 'Resume.pdf'
                    : `${fullName} — Resume Summary`}
                </p>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  {hasFile
                    ? `PDF Document${resume.file_size ? ` · ${formatBytes(resume.file_size)}` : ''}${
                        resume.updated_at
                          ? ` · Updated ${new Date(resume.updated_at).toLocaleDateString()}`
                          : ''
                      }`
                    : 'Structured summary preview (PDF file can be uploaded via Admin Dashboard)'}
                </p>
              </div>
            </div>

            {hasFile && (
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                PDF Available
              </span>
            )}
          </div>

          {loading ? (
            <div className="h-64 animate-pulse p-8" />
          ) : hasFile ? (
            <div className="p-4 sm:p-6">
              <iframe
                src={previewUrl}
                title={`${fullName} Resume PDF preview`}
                className="h-[520px] w-full rounded-xl border border-[#E2E8F0] bg-white dark:border-slate-800"
              />
            </div>
          ) : (
            <div className="grid gap-8 p-6 sm:grid-cols-12 sm:p-8">
              <div className="sm:col-span-5">
                <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">{fullName}</h3>
                <p className="text-sm font-medium text-[#2563EB] dark:text-cyan-300">{title}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
                  Computer Science Engineering student specializing in Artificial Intelligence,
                  Machine Learning, Deep Learning, and full-stack software delivery.
                </p>

                {topSkills.length > 0 && (
                  <div className="mt-5">
                    <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Core Technologies
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {topSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs font-medium text-[#0F172A] dark:border-slate-700/80 dark:bg-slate-900 dark:text-cyan-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-5 border-t border-[#E2E8F0] pt-5 dark:border-slate-800 sm:col-span-7 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                <div>
                  <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Highlighted Projects ({projects.length})
                  </h4>
                  <ul className="mt-2.5 space-y-2.5">
                    {projects.slice(0, 3).map((p) => (
                      <li key={p.id} className="text-sm">
                        <span className="font-semibold text-[#0F172A] dark:text-white">
                          {p.title}:{' '}
                        </span>
                        <span className="text-[#64748B] dark:text-slate-400">
                          {p.description}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Certifications ({certifications.length})
                  </h4>
                  <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                    {certifications.map((c) => (
                      <li key={c.id} className="text-sm text-[#0F172A] dark:text-slate-200">
                        • {c.title}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
