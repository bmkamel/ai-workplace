import { BMK_CAREER_SIMULATION_LOGO } from "@/assets/bmk-career-simulation-logo";

/**
 * Owner-approved BMK Career Simulation logo (2026-12-18).
 * Transparent background with padding on all sides and gold outer letter
 * outlines; scales responsively instead of being cropped into a circle.
 */
export function BmkLogo({ variant = "header" }: { variant?: "header" | "footer" | "certificate" }) {
  const className =
    variant === "footer"
      ? "h-16 w-auto max-w-[180px] object-contain sm:h-20 sm:max-w-[220px]"
      : variant === "certificate"
        ? "relative mx-auto mb-4 h-28 w-auto max-w-[260px] object-contain sm:h-36 sm:max-w-[320px]"
        : "h-10 w-auto max-w-[92px] shrink-0 object-contain sm:h-12 sm:max-w-[120px] lg:max-w-[140px]";
  return (
    <img
      src={BMK_CAREER_SIMULATION_LOGO}
      alt="BMK Career Simulation — Business, Management, Knowledge"
      width={900}
      height={725}
      className={className}
    />
  );
}
