export type OnboardingSelection = {
  countryId: string | null;
  industryId: string | null;
  levelId: string | null;
};

/** Pass the clicked selection explicitly; React state may still hold the old value. */
export async function saveOnboardingStep(
  selection: OnboardingSelection,
  nextStep: number,
  save: (selection: OnboardingSelection, nextStep: number) => Promise<{ error: unknown }>,
) {
  const result = await save({ ...selection }, nextStep);
  if (result.error) throw new Error("Onboarding save failed");
  return nextStep;
}