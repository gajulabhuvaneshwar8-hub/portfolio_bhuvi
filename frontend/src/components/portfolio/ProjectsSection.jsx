import { useMemo, useState } from 'react';
import { Code2, ExternalLink, Github, Star } from 'lucide-react';
import SectionHeading from '../SectionHeading';
import { resolveMediaUrl } from '../../lib/api';

const DEFAULT_PROJECT_IMAGES = {
  'modellab ai': '/images/project-modellab.svg',
  'ai resume analyzer and job matcher': '/images/project-resume-analyzer.svg',
  'cat vs dog image classification': '/images/project-cat-dog.svg',
};

function getDefaultProjectImage(title = '') {
  return DEFAULT_PROJECT_IMAGES[title.trim().toLowerCase()] || '';
}

export default function ProjectsSection({ projects = [], loading = false }) {
  const [filter, setFilter] = useState('all');

  const sortedProjects = useMemo(
    () =>
      [...projects].sort((a, b) => {
        if (Boolean(a.is_featured) !== Boolean(b.is_featured)) {
          return a.is_featured ? -1 : 1;
        }
        return (a.display_order ?? 0) - (b.display_order ?? 0);
      }),
    [projects]
  );

  const hasFeatured = sortedProjects.some((p) => p.is_featured);
  const visibleProjects =
    filter === 'featured' ? sortedProjects.filter((p) => p.is_featured) : sortedProjects;

  return (
    <section
      id="projects"
      className="border-t border-[#E2E8F0] bg-white/80 py-20 transition-colors dark:border-slate-800/80 dark:bg-[#090E1A]/75 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Selected Work"
            title="AI/ML Platforms & Engineering Projects"
            description="End-to-end machine learning systems, deep learning classifiers, and full-stack applications."
          />

          {hasFeatured && (
            <div
              role="group"
              aria-label="Filter projects"
              className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-slate-900/80"
            >
              <button
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  filter === 'all'
                    ? 'bg-white text-[#0F172A] shadow-card dark:bg-slate-800 dark:text-cyan-200'
                    : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                All ({sortedProjects.length})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'featured'}
                onClick={() => setFilter('featured')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  filter === 'featured'
                    ? 'bg-white text-[#0F172A] shadow-card dark:bg-slate-800 dark:text-cyan-200'
                    : 'text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Featured
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="lab-card h-[430px] animate-pulse rounded-xl"
              />
            ))}
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="lab-card mt-10 rounded-xl border-dashed p-10 text-center text-sm text-[#64748B] dark:text-slate-400">
            No projects published yet.
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project) => {
              const imageUrl =
                resolveMediaUrl(project.image_url) || getDefaultProjectImage(project.title);
              const technologies = Array.isArray(project.technologies)
                ? project.technologies
                : [];

              return (
                <article
                  key={project.id}
                  className="lab-card group flex h-full flex-col overflow-hidden rounded-xl transition duration-200 hover:-translate-y-1 hover:border-blue-300 dark:hover:border-cyan-400/45 dark:hover:shadow-lab-glow"
                >
                  <div className="relative aspect-[16/9] shrink-0 overflow-hidden border-b border-[#E2E8F0] bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0B1120]">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={`${project.title} preview`}
                        width={640}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="bg-tech-dots flex h-full w-full flex-col items-center justify-center p-6 text-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#2563EB] dark:border-cyan-400/30 dark:bg-slate-900 dark:text-cyan-300">
                          <Code2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <p className="mt-3 font-mono text-xs font-medium text-[#64748B] dark:text-slate-400">
                          {project.title}
                        </p>
                      </div>
                    )}

                    {project.is_featured && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#2563EB] dark:border-cyan-400/35 dark:bg-slate-950/85 dark:text-cyan-300 dark:backdrop-blur-md">
                        <Star
                          className="h-3 w-3 fill-[#2563EB] dark:fill-cyan-300"
                          aria-hidden="true"
                        />
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-semibold tracking-tight text-[#0F172A] transition group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-cyan-300">
                      {project.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-4 flex-1 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
                      {project.description}
                    </p>

                    {technologies.length > 0 && (
                      <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies used">
                        {technologies.map((tech) => (
                          <li
                            key={tech}
                            className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] font-medium text-[#0F172A] dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-cyan-200/90"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#E2E8F0] pt-4 dark:border-slate-800/80">
                      {project.github_url ? (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-blue-300 hover:bg-[#F8FAFC] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          GitHub
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          title="GitHub URL can be added in Admin → Manage Projects"
                          className="inline-flex min-h-[36px] cursor-not-allowed items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          GitHub
                        </button>
                      )}

                      {project.live_demo_url && (
                        <a
                          href={project.live_demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#1D4ED8] dark:bg-gradient-to-r dark:from-blue-600 dark:to-cyan-500 dark:font-semibold dark:text-slate-950 dark:hover:brightness-110"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          Live Demo
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
