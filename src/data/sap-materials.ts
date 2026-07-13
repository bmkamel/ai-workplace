// Realistic SAP-style material master catalog for autofill in ME21N / MIGO.
// Prices in USD; tax_rate is default input VAT %.
export type SapMaterial = {
  code: string;
  en: string;
  ar: string;
  unit_price: number;
  tax_rate: number;
  gl_code: string; // suggested G/L account code (matches erp_accounts.code)
};

export const SAP_MATERIALS: SapMaterial[] = [
  { code: "MAT-1001", en: "Dell Latitude 5540 Laptop",       ar: "لابتوب Dell Latitude 5540",     unit_price: 1250,  tax_rate: 15, gl_code: "1200" },
  { code: "MAT-1002", en: "HP LaserJet Pro Printer",         ar: "طابعة HP LaserJet Pro",         unit_price: 380,   tax_rate: 15, gl_code: "1200" },
  { code: "MAT-1003", en: "Office Desk 160cm",               ar: "مكتب 160 سم",                   unit_price: 220,   tax_rate: 15, gl_code: "1200" },
  { code: "MAT-1004", en: "Ergonomic Office Chair",          ar: "كرسي مكتب مريح",                unit_price: 185,   tax_rate: 15, gl_code: "1200" },
  { code: "MAT-2001", en: "A4 Photocopy Paper (Ream)",       ar: "ورق تصوير A4 (رزمة)",           unit_price: 6.5,   tax_rate: 15, gl_code: "6200" },
  { code: "MAT-2002", en: "Toner Cartridge Black",           ar: "خرطوشة حبر أسود",               unit_price: 95,    tax_rate: 15, gl_code: "6200" },
  { code: "MAT-3001", en: "Steel Rebar 12mm (Ton)",          ar: "حديد تسليح 12 مم (طن)",         unit_price: 720,   tax_rate: 15, gl_code: "1200" },
  { code: "MAT-3002", en: "Portland Cement (Bag 50kg)",      ar: "أسمنت بورتلاندي (كيس 50 كجم)",  unit_price: 8.5,   tax_rate: 15, gl_code: "1200" },
  { code: "MAT-4001", en: "Consulting Services (Hour)",      ar: "خدمات استشارية (ساعة)",         unit_price: 150,   tax_rate: 15, gl_code: "6300" },
  { code: "MAT-4002", en: "IT Support Contract (Month)",     ar: "عقد دعم فني (شهر)",             unit_price: 850,   tax_rate: 15, gl_code: "6300" },
  { code: "MAT-5001", en: "Cisco Catalyst 9200 Switch",      ar: "سويتش Cisco Catalyst 9200",     unit_price: 2400,  tax_rate: 15, gl_code: "1200" },
  { code: "MAT-5002", en: "APC Smart-UPS 3000VA",            ar: "APC Smart-UPS 3000VA",          unit_price: 1150,  tax_rate: 15, gl_code: "1200" },
  { code: "MAT-6001", en: "Cleaning Services (Month)",       ar: "خدمات نظافة (شهر)",             unit_price: 420,   tax_rate: 15, gl_code: "6100" },
  { code: "MAT-6002", en: "Office Rent (Month)",             ar: "إيجار مكتب (شهر)",              unit_price: 3500,  tax_rate: 0,  gl_code: "6400" },
];
