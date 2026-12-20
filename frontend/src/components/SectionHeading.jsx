export default function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';

  return (
    <div className={`max-w-2xl ${alignment}`}>
      {eyebrow && (
        <p className="mb-2 inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-wider text-[#2563EB]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-base leading-relaxed text-[#64748B]">
          {description}
        </p>
      )}
    </div>
  );
}
