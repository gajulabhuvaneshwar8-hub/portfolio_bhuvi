import { Award, Calendar, ExternalLink } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import { resolveMediaUrl } from '../../lib/api';

export default function CertificationsSection({ certifications = [], loading = false }) {
  const sorted = [...certifications].sort(
    (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
  );

  return (
    <section id="certifications" className="border-t border-[#E2E8F0] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Credentials"
          title="Certifications & Achievements"
          description="Verified coursework, technical certifications, and engineering achievements."
        />

        {loading ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-40 animate-pulse rounded-xl border border-[#E2E8F0] bg-white"
              />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
            No certifications published yet.
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {sorted.map((cert) => {
              const imageUrl = resolveMediaUrl(cert.image_url);
              return (
                <article
                  key={cert.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-card transition hover:border-[#CBD5E1] hover:shadow-card-hover sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#EFF6FF] text-[#2563EB]">
                        <Award className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#0F172A]">
                          {cert.title}
                        </h3>
                        {cert.issuer && (
                          <p className="text-xs font-medium text-[#64748B]">
                            {cert.issuer}
                          </p>
                        )}
                      </div>
                    </div>

                    {cert.description && (
                      <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                        {cert.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {cert.issue_date && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#64748B]">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {cert.issue_date}
                        </span>
                      )}

                      {cert.credential_url && (
                        <a
                          href={cert.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] transition hover:text-[#1D4ED8]"
                        >
                          View Credential
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  {imageUrl && (
                    <a
                      href={imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-24 w-full shrink-0 overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] sm:w-32"
                      aria-label={`View ${cert.title} certificate image`}
                    >
                      <img
                        src={imageUrl}
                        alt={`${cert.title} certificate`}
                        width={128}
                        height={96}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
