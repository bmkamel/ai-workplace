// 8 site design themes — palette + font + motion pattern.
// Applied via CSS variables (--th-bg, --th-fg, --th-accent, --th-alt, --th-muted, --th-soft, --th-font)
// plus a "motion" key that selects an animated background layer.

export type SiteThemeId =
  | "editorial-clay"
  | "midnight-neon"
  | "aurora-glass"
  | "sunset-brutalist"
  | "emerald-royal"
  | "vapor-y2k"
  | "arctic-swiss"
  | "desert-mirage";

export type MotionKind =
  | "blobs"
  | "grid"
  | "aurora"
  | "marquee-strips"
  | "orbits"
  | "chromatic"
  | "lines"
  | "waves";

export type SiteTheme = {
  id: SiteThemeId;
  nameAr: string;
  nameEn: string;
  descAr: string;
  bg: string;      // page background
  fg: string;      // primary text / ink
  accent: string;  // highlight
  alt: string;     // secondary accent
  muted: string;   // soft surface
  soft: string;    // secondary surface (cards)
  font: string;    // font stack
  motion: MotionKind;
};

export const SITE_THEMES: SiteTheme[] = [
  {
    id: "editorial-clay",
    nameAr: "التحريري الطيني",
    nameEn: "Editorial Clay",
    descAr: "دافئ، تحريري، برتقالي طيني — الافتراضي الحالي.",
    bg: "#F2EEE5", fg: "#0E0E0E", accent: "#FF5B22", alt: "#143A2E",
    muted: "#E4DDCD", soft: "#FFFFFF",
    font: "'Fira Sans','IBM Plex Sans Arabic',sans-serif",
    motion: "blobs",
  },
  {
    id: "midnight-neon",
    nameAr: "الليل النيوني",
    nameEn: "Midnight Neon",
    descAr: "أسود عميق مع شبكة نيون خضراء نابضة — تكنو مستقبلي.",
    bg: "#0A0A0F", fg: "#EDEDF2", accent: "#73FFB8", alt: "#7C5CFF",
    muted: "#151521", soft: "#111119",
    font: "'Space Grotesk','IBM Plex Sans Arabic',sans-serif",
    motion: "grid",
  },
  {
    id: "aurora-glass",
    nameAr: "شفق زجاجي",
    nameEn: "Aurora Glass",
    descAr: "زجاجي شفاف بألوان الشفق القطبي المتدفقة.",
    bg: "#0D0F1E", fg: "#F1F5FF", accent: "#67E8F9", alt: "#A78BFA",
    muted: "#1A1D33", soft: "#161933",
    font: "'Sora','IBM Plex Sans Arabic',sans-serif",
    motion: "aurora",
  },
  {
    id: "sunset-brutalist",
    nameAr: "غروب برتالي",
    nameEn: "Sunset Brutalist",
    descAr: "تباين حاد، تقسيمات ضخمة، لون واحد صارخ.",
    bg: "#FFFFFF", fg: "#0A0A0A", accent: "#FF5722", alt: "#FFEB3B",
    muted: "#F2F2F2", soft: "#FAFAFA",
    font: "'Archivo Black','Cairo',sans-serif",
    motion: "marquee-strips",
  },
  {
    id: "emerald-royal",
    nameAr: "الزمرد الملكي",
    nameEn: "Emerald Royal",
    descAr: "أخضر زمردي فاخر مع ذهبي — هيبة خليجية.",
    bg: "#062A22", fg: "#F5F0E0", accent: "#C9A84C", alt: "#4ADE80",
    muted: "#0A3D31", soft: "#08362C",
    font: "'DM Serif Display','Tajawal',serif",
    motion: "orbits",
  },
  {
    id: "vapor-y2k",
    nameAr: "فيبور Y2K",
    nameEn: "Vapor Y2K",
    descAr: "بيستيل معدني إيريدسنت — طيف Y2K.",
    bg: "#F4F0FF", fg: "#1B1140", accent: "#FF3EA5", alt: "#67E8F9",
    muted: "#E7DFFF", soft: "#FFFFFF",
    font: "'Syne','Cairo',sans-serif",
    motion: "chromatic",
  },
  {
    id: "arctic-swiss",
    nameAr: "قطبي سويسري",
    nameEn: "Arctic Swiss",
    descAr: "أبيض قطبي، تايبوغرافي سويسري صارم، حركة خطوط دقيقة.",
    bg: "#F7F8FA", fg: "#0B1220", accent: "#2E6B8A", alt: "#0F172A",
    muted: "#E5EAF0", soft: "#FFFFFF",
    font: "'Inter','IBM Plex Sans Arabic',sans-serif",
    motion: "lines",
  },
  {
    id: "desert-mirage",
    nameAr: "سراب الصحراء",
    nameEn: "Desert Mirage",
    descAr: "رمال ذهبية وطين خليجي — موجات هادئة.",
    bg: "#F5EAD2", fg: "#3B1F0B", accent: "#B4531E", alt: "#8B6F3E",
    muted: "#EADFC0", soft: "#FBF4E0",
    font: "'Tajawal','Cairo',sans-serif",
    motion: "waves",
  },
];

export const DEFAULT_THEME: SiteThemeId = "editorial-clay";

export function getTheme(id: string | null | undefined): SiteTheme {
  return SITE_THEMES.find((t) => t.id === id) ?? SITE_THEMES[0];
}
