export default function BackgroundGrid() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Base grid */}
      <div
        className="bg-tech-grid absolute inset-0"
        style={{
          maskImage:
            'radial-gradient(ellipse 85% 65% at 50% 0%, #000 60%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 65% at 50% 0%, #000 60%, transparent 100%)',
        }}
      />

      {/* Atmospheric blue/cyan research lab radial glow */}
      <div
        className="absolute -top-40 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full opacity-50 blur-3xl dark:opacity-100"
        style={{
          background:
            'radial-gradient(circle at 35% 45%, rgba(37, 99, 235, 0.16), transparent 60%), radial-gradient(circle at 70% 40%, rgba(6, 182, 212, 0.14), transparent 55%)',
        }}
      />

      {/* Subtle bottom-right ambient cyan wash in dark mode */}
      <div
        className="absolute -bottom-48 right-[-10%] hidden h-[420px] w-[420px] rounded-full blur-3xl dark:block"
        style={{
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.10), transparent 70%)',
        }}
      />

      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#CBD5E1] to-transparent dark:via-cyan-400/35" />
    </div>
  );
}
