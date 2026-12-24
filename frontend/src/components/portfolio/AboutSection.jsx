import { BookOpen, Cpu, GraduationCap, Layers } from 'lucide-react';
import SectionHeading from '../SectionHeading';

const PILLARS = [
  {
    icon: GraduationCap,
    title: 'Computer Science Foundation',
    description:
      'Computer Science Engineering student grounded in algorithms, data structures, software engineering, and clean system architecture.',
  },
  {
    icon: Cpu,
    title: 'AI, ML & Deep Learning',
    description:
      'Hands-on focus on Artificial Intelligence, supervised & unsupervised Machine Learning, and Convolutional / Recurrent Neural Networks.',
  },
  {
    icon: Layers,
    title: 'Practical Full-Stack Delivery',
    description:
      'Passionate about turning trained models into usable applications backed by FastAPI APIs and responsive React interfaces.',
  },
  {
    icon: BookOpen,
    title: 'Continuous Learning',
    description:
      'Committed to iterative experimentation, benchmarking, clean evaluation metrics, and disciplined engineering problem-solving.',
  },
];

export default function AboutSection({ profile }) {
  const bio =
    profile?.about_bio ||
    'I am a Computer Science Engineering student with a deep interest in Artificial Intelligence, Machine Learning, and Deep Learning. My goal is to bridge model experimentation and production software engineering—building reliable, practical applications that solve real-world problems through continuous learning and structured problem-solving.';

  return (
    <section
      id="about"
      className="border-t border-[#E2E8F0] bg-white/80 py-20 transition-colors dark:border-slate-800/80 dark:bg-[#090E1A]/75 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="About Me"
              title="Engineering intelligent systems from model to interface"
              description={bio}
            />

            {profile?.location && (
              <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#64748B] dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                <span className="text-[#0F172A] dark:text-slate-200">Location:</span>
                <span>{profile.location}</span>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="lab-card rounded-xl p-6 transition hover:-translate-y-0.5 hover:border-blue-300 dark:hover:border-cyan-400/35"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#EFF6FF] text-[#2563EB] dark:border-cyan-400/25 dark:bg-cyan-500/10 dark:text-cyan-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#0F172A] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
