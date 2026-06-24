import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="hero-gradient border-b border-border/30">
      <div className="mx-auto max-w-5xl px-4 lg:px-8 py-20 text-center">
        {eyebrow && (
          <p className="inline-block rounded-full border border-gold/40 px-3 py-1 text-xs font-medium text-gold mb-5 tracking-wider uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-4xl md:text-5xl font-bold text-cream leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-5 text-lg text-cream/75 leading-relaxed max-w-3xl mx-auto">
            {subtitle}
          </p>
        )}
        <div className="gold-divider mt-10 mx-auto max-w-xs" />
      </div>
    </section>
  );
}

export function Section({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`mx-auto max-w-7xl px-4 lg:px-8 py-16 ${className}`}>
      {children}
    </section>
  );
}

export function SectionHeading({
  title,
  subtitle,
  align = "start",
}: {
  title: string;
  subtitle?: string;
  align?: "start" | "center";
}) {
  return (
    <div className={`mb-10 ${align === "center" ? "text-center" : ""}`}>
      <h2 className="font-display text-3xl md:text-4xl font-bold text-cream">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-cream/70 max-w-3xl leading-relaxed">
          {subtitle}
        </p>
      )}
      <div className={`gold-divider mt-5 max-w-[6rem] ${align === "center" ? "mx-auto" : ""}`} />
    </div>
  );
}

export function FeatureCard({
  title,
  children,
  icon,
}: {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="card-elevated p-6 transition-all hover:border-gold/60 hover:translate-y-[-2px]">
      {icon && (
        <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-md bg-gold/15 text-gold">
          {icon}
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-cream">{title}</h3>
      <div className="mt-2 text-sm text-cream/70 leading-relaxed">{children}</div>
    </div>
  );
}

export function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((it) => (
        <li key={it} className="flex gap-2 items-start text-cream/80">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
          <span className="leading-relaxed">{it}</span>
        </li>
      ))}
    </ul>
  );
}
