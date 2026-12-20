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
    <section id="resume" className="border-t border-[#E2E8F0] bg-white py-20 sm:py-24">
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
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] shadow-card transition hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
              >
                <Eye className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                Open PDF
              </a>
              <a
                href={downloadUrl}
                download={resume?.original_filename || 'Gajula_Bhuvaneshwar_Resume.pdf'}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white shadow-card transition hover:bg-[#1D4ED8]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PDF
              </a>
            </div>
          )}
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB]">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  {hasFile
                    ? resume.original_filename || 'Resume.pdf'
                    : `${fullName} — Resume Summary`}
                </p>
                <p className="text-xs text-[#64748B]">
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
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                PDF Available
              </span>
            )}
          </div>

          {loading ? (
            <div className="h-64 animate-pulse bg-white p-8" />
          ) : hasFile ? (
            <div className="bg-white p-4 sm:p-6">
              <iframe
                src={previewUrl}
                title={`${fullName} Resume PDF preview`}
                className="h-[520px] w-full rounded-xl border border-[#E2E8F0]"
              />
            </div>
          ) : (
            <div className="grid gap-8 bg-white p-6 sm:grid-cols-12 sm:p-8">
              <div className="sm:col-span-5">
                <h3 className="text-lg font-bold text-[#0F172A]">{fullName}</h3>
                <p className="text-sm font-medium text-[#2563EB]">{title}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                  Computer Science Engineering student specializing in Artificial Intelligence,
                  Machine Learning, Deep Learning, and full-stack software delivery.
                </p>

                {topSkills.length > 0 && (
                  <div className="mt-5">
                    <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-[#64748B]">
                      Core Technologies
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {topSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-xs font-medium text-[#0F172A]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-5 border-t border-[#E2E8F0] pt-5 sm:col-span-7 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                <div>
                  <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-[#64748B]">
                    Highlighted Projects ({projects.length})
                  </h4>
                  <ul className="mt-2.5 space-y-2.5">
                    {projects.slice(0, 3).map((p) => (
                      <li key={p.id} className="text-sm">
                        <span className="font-semibold text-[#0F172A]">{p.title}: </span>
                        <span className="text-[#64748B]">{p.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-mono text-xs font-medium uppercase tracking-wider text-[#64748B]">
                    Certifications ({certifications.length})
                  </h4>
                  <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                    {certifications.map((c) => (
                      <li key={c.id} className="text-sm text-[#0F172A]">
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
