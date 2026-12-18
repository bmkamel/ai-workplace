import { BMK_CAREER_SIMULATION_LOGO } from "@/assets/bmk-career-simulation-logo";

/**
 * Owner-approved BMK Career Simulation logo (2026-12-18).
 * The artwork is wide with a white ground, so it sits on a white rounded
 * plate and scales responsively instead of being cropped into a circle.
 */
export function BmkLogo({ variant = "header" }: { variant?: "header" | "footer" | "certificate" }) {
  const className =
    variant === "footer"
      ? "h-16 w-auto max-w-[180px] rounded-lg bg-white object-contain p-1 sm:h-20 sm:max-w-[220px]"
      : variant === "certificate"
        ? "relative mx-auto mb-4 h-28 w-auto max-w-[260px] rounded-xl bg-white object-contain p-2 sm:h-36 sm:max-w-[320px]"
        : "h-10 w-auto max-w-[92px] shrink-0 rounded-md bg-white object-contain p-0.5 sm:h-12 sm:max-w-[120px] lg:max-w-[140px]";
  return (
    <img
      src={BMK_CAREER_SIMULATION_LOGO}
      alt="BMK Career Simulation — Business, Management, Knowledge"
      width={900}
      height={718}
      className={className}
    />
  );
}
