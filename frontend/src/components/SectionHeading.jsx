export default function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-2xl ${alignment}`}>
      {eyebrow && (
        <p className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#2563EB] dark:border-cyan-400/25 dark:bg-cyan-500/10 dark:text-cyan-300">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#2563EB] dark:bg-cyan-400"
            aria-hidden="true"
          />
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-white sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-base leading-relaxed text-[#64748B] dark:text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}
