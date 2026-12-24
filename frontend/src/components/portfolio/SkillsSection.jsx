import { useMemo, useState } from 'react';
import SectionHeading from '../SectionHeading';

const DEFAULT_CATEGORY_ORDER = [
  'Programming Languages',
  'Machine Learning',
  'Deep Learning',
  'Web Development',
  'Frameworks and Libraries',
  'Developer Tools',
];

export default function SkillsSection({ skills = [], loading = false }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const activeSkills = useMemo(
    () => skills.filter((s) => s.is_enabled !== false),
    [skills]
  );

  const grouped = useMemo(() => {
    const map = new Map();
    for (const cat of DEFAULT_CATEGORY_ORDER) {
      map.set(cat, []);
    }
    for (const skill of activeSkills) {
      const cat = skill.category || 'Developer Tools';
      if (!map.has(cat)) {
        map.set(cat, []);
      }
      map.get(cat).push(skill);
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
    }
    return Array.from(map.entries()).filter(([, items]) => items.length > 0);
  }, [activeSkills]);

  const categories = useMemo(
    () => ['All', ...grouped.map(([category]) => category)],
    [grouped]
  );

  const visibleGroups =
    selectedCategory === 'All'
      ? grouped
      : grouped.filter(([category]) => category === selectedCategory);

  return (
    <section
      id="skills"
      className="border-t border-[#E2E8F0] py-20 transition-colors dark:border-slate-800/80 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Skills & Stack"
            title="Technical capabilities across AI/ML and web engineering"
            description="Dynamically curated capabilities spanning languages, neural architectures, backend APIs, and frontend engineering."
          />

          {categories.length > 1 && (
            <div
              role="group"
              aria-label="Filter skills by category"
              className="flex flex-wrap gap-2"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-[#2563EB] bg-[#2563EB] text-white dark:border-cyan-400/50 dark:bg-cyan-500/15 dark:text-cyan-200'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-blue-300 hover:text-[#0F172A] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="lab-card h-36 animate-pulse rounded-xl p-6"
              />
            ))}
          </div>
        ) : visibleGroups.length === 0 ? (
          <div className="lab-card mt-10 rounded-xl border-dashed p-10 text-center text-sm text-[#64748B] dark:text-slate-400">
            No skills published yet.
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleGroups.map(([category, items]) => (
              <article
                key={category}
                className="lab-card rounded-xl p-6 transition hover:-translate-y-0.5 hover:border-blue-300 dark:hover:border-cyan-400/35"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3 dark:border-slate-800">
                  <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">
                    {category}
                  </h3>
                  <span className="font-mono text-xs text-[#64748B] dark:text-cyan-300">
                    {items.length}
                  </span>
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <li
                      key={skill.id}
                      className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0F172A] transition hover:border-blue-300 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-cyan-400/40 dark:hover:text-cyan-200"
                    >
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
