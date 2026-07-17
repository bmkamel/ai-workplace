import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * BMK Seed Engine — realistic MENA-native training data for 7 sectors.
 * Every function is idempotent: re-running against the same user is a no-op
 * for rows whose natural key already exists (vendor.code, customer.code,
 * inventory.sku, asset.asset_code, treasury account name, invoice doc_number).
 */

type Ctx = { supabase: SupabaseClient; userId: string };

type SectorPack = {
  vendors: Array<{ code: string; name: string; tax_id?: string; country: string; payment_terms: string }>;
  customers: Array<{ code: string; name: string; tax_id?: string; country: string; credit_limit: number }>;
  inventory: Array<{ sku: string; name: string; category: string; unit_cost: number; quantity: number; reorder_level: number; warehouse?: string }>;
  assets: Array<{ asset_code: string; name: string; category: string; cost: number; useful_life_years: number; salvage_value: number }>;
  treasury: Array<{ name: string; bank: string; currency: string; opening_balance: number }>;
};

// ═══ SECTOR DATA PACKS ═══════════════════════════════════════════════════

const MANUFACTURING: SectorPack = {
  vendors: [
    { code: "MFG-V001", name: "Emirates Steel Arkan", tax_id: "100112223300003", country: "AE", payment_terms: "NET60" },
    { code: "MFG-V002", name: "SABIC Riyadh", tax_id: "300088776600003", country: "SA", payment_terms: "NET45" },
    { code: "MFG-V003", name: "Ezz Steel Egypt", tax_id: "EG204778811", country: "EG", payment_terms: "NET30" },
    { code: "MFG-V004", name: "Qatar Petrochemical (QAPCO)", tax_id: "QA100234567", country: "QA", payment_terms: "NET45" },
    { code: "MFG-V005", name: "Schneider Electric ME", tax_id: "FR31542048574", country: "FR", payment_terms: "NET30" },
    { code: "MFG-V006", name: "Siemens Middle East", tax_id: "DE129273398", country: "AE", payment_terms: "NET60" },
    { code: "MFG-V007", name: "Al-Watania Poultry Feeds", tax_id: "300044556600003", country: "SA", payment_terms: "NET30" },
    { code: "MFG-V008", name: "Julphar Pharmaceuticals", tax_id: "100223344500003", country: "AE", payment_terms: "NET45" },
    { code: "MFG-V009", name: "Kuwait Cable Industries", tax_id: "KW100223344", country: "KW", payment_terms: "NET30" },
    { code: "MFG-V010", name: "Jordan Petroleum Refinery", tax_id: "JO100112233", country: "JO", payment_terms: "NET45" },
    { code: "MFG-V011", name: "Al-Zamil Industrial", tax_id: "300077665500003", country: "SA", payment_terms: "NET30" },
    { code: "MFG-V012", name: "ABB Middle East FZE", tax_id: "100556677800003", country: "AE", payment_terms: "NET45" },
    { code: "MFG-V013", name: "Bosch Rexroth MENA", tax_id: "DE129273400", country: "AE", payment_terms: "NET60" },
    { code: "MFG-V014", name: "Al-Rajhi Steel", tax_id: "300033445500003", country: "SA", payment_terms: "NET30" },
    { code: "MFG-V015", name: "Oman Cables Industry", tax_id: "OM100334455", country: "OM", payment_terms: "NET45" },
  ],
  customers: [
    { code: "MFG-C001", name: "Emaar Construction PJSC", tax_id: "100987654300003", country: "AE", credit_limit: 2_000_000 },
    { code: "MFG-C002", name: "Aramco Trading Company", tax_id: "300055443300003", country: "SA", credit_limit: 5_000_000 },
    { code: "MFG-C003", name: "Orascom Construction", tax_id: "EG204321987", country: "EG", credit_limit: 1_500_000 },
    { code: "MFG-C004", name: "Qatar Rail", tax_id: "QA100445566", country: "QA", credit_limit: 3_000_000 },
    { code: "MFG-C005", name: "DP World Jebel Ali", tax_id: "100334455600003", country: "AE", credit_limit: 2_500_000 },
    { code: "MFG-C006", name: "Saudi Electricity Co.", tax_id: "300066554400003", country: "SA", credit_limit: 4_000_000 },
    { code: "MFG-C007", name: "Kahramaa (Qatar Utilities)", tax_id: "QA100223311", country: "QA", credit_limit: 3_500_000 },
    { code: "MFG-C008", name: "Egyptian Iron & Steel", tax_id: "EG204665544", country: "EG", credit_limit: 800_000 },
    { code: "MFG-C009", name: "DEWA (Dubai Electricity)", tax_id: "100889977600003", country: "AE", credit_limit: 4_500_000 },
    { code: "MFG-C010", name: "OQ Oman", tax_id: "OM100556677", country: "OM", credit_limit: 2_800_000 },
    { code: "MFG-C011", name: "Kuwait Oil Company", tax_id: "KW100667788", country: "KW", credit_limit: 3_200_000 },
    { code: "MFG-C012", name: "Jordan Phosphate Mines", tax_id: "JO100889900", country: "JO", credit_limit: 1_200_000 },
    { code: "MFG-C013", name: "ADNOC Distribution", tax_id: "100112211200003", country: "AE", credit_limit: 3_800_000 },
    { code: "MFG-C014", name: "Ma'aden Aluminium", tax_id: "300099001100003", country: "SA", credit_limit: 2_600_000 },
    { code: "MFG-C015", name: "Al-Kharafi Group", tax_id: "KW100998877", country: "KW", credit_limit: 1_800_000 },
  ],
  inventory: [
    { sku: "RAW-STEEL-001", name: "Hot-Rolled Steel Coil 3mm", category: "Raw Materials", unit_cost: 2850, quantity: 480, reorder_level: 100, warehouse: "WH-Jebel Ali" },
    { sku: "RAW-ALUM-002", name: "Aluminium Ingot Grade 6063", category: "Raw Materials", unit_cost: 9200, quantity: 120, reorder_level: 30, warehouse: "WH-Jebel Ali" },
    { sku: "RAW-COPPER-003", name: "Copper Rod 8mm", category: "Raw Materials", unit_cost: 34500, quantity: 55, reorder_level: 15, warehouse: "WH-Dammam" },
    { sku: "COMP-BEARING-004", name: "SKF Ball Bearing 6205", category: "Components", unit_cost: 42, quantity: 850, reorder_level: 200, warehouse: "WH-Jebel Ali" },
    { sku: "COMP-MOTOR-005", name: "Siemens 3-Phase Motor 5.5kW", category: "Components", unit_cost: 1780, quantity: 34, reorder_level: 10, warehouse: "WH-Dammam" },
    { sku: "PKG-BOX-006", name: "Corrugated Carton 60x40x40", category: "Packaging", unit_cost: 4.5, quantity: 12000, reorder_level: 2000 },
    { sku: "FG-PIPE-007", name: "Galvanized Steel Pipe 4in x 6m", category: "Finished Goods", unit_cost: 385, quantity: 240, reorder_level: 60, warehouse: "WH-Jebel Ali" },
    { sku: "FG-CABLE-008", name: "XLPE Power Cable 4x16mm²", category: "Finished Goods", unit_cost: 620, quantity: 180, reorder_level: 40, warehouse: "WH-Sharjah" },
    { sku: "FG-VALVE-009", name: "Gate Valve DN100 PN16", category: "Finished Goods", unit_cost: 890, quantity: 95, reorder_level: 25 },
    { sku: "SPARE-BELT-010", name: "V-Belt B-Section 1800mm", category: "Spare Parts", unit_cost: 68, quantity: 220, reorder_level: 50 },
    { sku: "SPARE-FILTER-011", name: "Hydraulic Oil Filter HF6317", category: "Spare Parts", unit_cost: 145, quantity: 78, reorder_level: 20 },
    { sku: "CHEM-LUBE-012", name: "Shell Omala S2 Gear Oil 208L", category: "Consumables", unit_cost: 2100, quantity: 24, reorder_level: 6 },
    { sku: "CHEM-PAINT-013", name: "Jotun Epoxy Primer Grey 20L", category: "Consumables", unit_cost: 780, quantity: 45, reorder_level: 12 },
    { sku: "TOOL-DRILL-014", name: "Hilti TE 30-A36 Rotary Hammer", category: "Tools", unit_cost: 5400, quantity: 8, reorder_level: 2 },
    { sku: "SAFETY-PPE-015", name: "3M Safety Helmet H-701R White", category: "Safety", unit_cost: 95, quantity: 340, reorder_level: 80 },
    { sku: "RAW-CEMENT-016", name: "OPC Type I 50kg Bag", category: "Raw Materials", unit_cost: 22, quantity: 2400, reorder_level: 500 },
    { sku: "COMP-PLC-017", name: "Siemens SIMATIC S7-1200 CPU", category: "Components", unit_cost: 4850, quantity: 12, reorder_level: 3 },
    { sku: "FG-PROFILE-018", name: "Aluminium Profile 6063-T6 Anodised", category: "Finished Goods", unit_cost: 165, quantity: 620, reorder_level: 150, warehouse: "WH-Sharjah" },
  ],
  assets: [
    { asset_code: "MFG-FA-0001", name: "CNC Turning Center — Mazak Quick Turn 250", category: "Production Equipment", cost: 685_000, useful_life_years: 10, salvage_value: 68_500 },
    { asset_code: "MFG-FA-0002", name: "Injection Moulding Machine 350T", category: "Production Equipment", cost: 420_000, useful_life_years: 12, salvage_value: 42_000 },
    { asset_code: "MFG-FA-0003", name: "Overhead Crane 10T Span 20m", category: "Material Handling", cost: 285_000, useful_life_years: 15, salvage_value: 28_500 },
    { asset_code: "MFG-FA-0004", name: "Reach Forklift Toyota 8FBRE16", category: "Material Handling", cost: 148_000, useful_life_years: 8, salvage_value: 14_800 },
    { asset_code: "MFG-FA-0005", name: "Industrial Compressor Atlas Copco GA75", category: "Utilities", cost: 92_000, useful_life_years: 10, salvage_value: 9_200 },
    { asset_code: "MFG-FA-0006", name: "Powder Coating Line Nordson", category: "Production Equipment", cost: 540_000, useful_life_years: 12, salvage_value: 54_000 },
    { asset_code: "MFG-FA-0007", name: "Factory Building — Industrial Zone Plot 87", category: "Buildings", cost: 4_200_000, useful_life_years: 40, salvage_value: 420_000 },
    { asset_code: "MFG-FA-0008", name: "Truck — Isuzu FVR 12T", category: "Vehicles", cost: 245_000, useful_life_years: 7, salvage_value: 24_500 },
    { asset_code: "MFG-FA-0009", name: "Warehouse Racking System — 800 pallet positions", category: "Warehouse Equipment", cost: 178_000, useful_life_years: 15, salvage_value: 17_800 },
    { asset_code: "MFG-FA-0010", name: "SAP S/4HANA Perpetual License", category: "Software", cost: 380_000, useful_life_years: 5, salvage_value: 0 },
    { asset_code: "MFG-FA-0011", name: "Laser Cutting Machine TRUMPF TruLaser 3030", category: "Production Equipment", cost: 780_000, useful_life_years: 10, salvage_value: 78_000 },
    { asset_code: "MFG-FA-0012", name: "Diesel Generator FG Wilson 500kVA", category: "Utilities", cost: 165_000, useful_life_years: 12, salvage_value: 16_500 },
    { asset_code: "MFG-FA-0013", name: "Assembly Line Conveyor System 45m", category: "Production Equipment", cost: 220_000, useful_life_years: 10, salvage_value: 22_000 },
    { asset_code: "MFG-FA-0014", name: "Office Furniture — Executive Floor", category: "Furniture", cost: 68_000, useful_life_years: 8, salvage_value: 6_800 },
    { asset_code: "MFG-FA-0015", name: "Quality Lab Equipment — Zwick Roell", category: "Lab Equipment", cost: 195_000, useful_life_years: 10, salvage_value: 19_500 },
  ],
  treasury: [
    { name: "Emirates NBD — Operating AED", bank: "Emirates NBD", currency: "AED", opening_balance: 1_850_000 },
    { name: "Emirates NBD — Payroll AED", bank: "Emirates NBD", currency: "AED", opening_balance: 420_000 },
    { name: "HSBC — USD Trade Finance", bank: "HSBC Middle East", currency: "USD", opening_balance: 680_000 },
    { name: "Al Rajhi Bank — SAR Operating", bank: "Al Rajhi Bank", currency: "SAR", opening_balance: 2_100_000 },
  ],
};

const REAL_ESTATE: SectorPack = {
  vendors: [
    { code: "RE-V001", name: "Arabtec Construction LLC", tax_id: "100223344500003", country: "AE", payment_terms: "NET45" },
    { code: "RE-V002", name: "Saudi Binladin Group", tax_id: "300112233400003", country: "SA", payment_terms: "NET60" },
    { code: "RE-V003", name: "ALEC Engineering", tax_id: "100334455600003", country: "AE", payment_terms: "NET45" },
    { code: "RE-V004", name: "Depa Interiors", tax_id: "100445566700003", country: "AE", payment_terms: "NET30" },
    { code: "RE-V005", name: "Orascom Construction Egypt", tax_id: "EG204321987", country: "EG", payment_terms: "NET45" },
    { code: "RE-V006", name: "Al-Futtaim Engineering & Technologies", tax_id: "100556677800003", country: "AE", payment_terms: "NET30" },
    { code: "RE-V007", name: "Jotun Paints ME", tax_id: "100667788900003", country: "AE", payment_terms: "NET30" },
    { code: "RE-V008", name: "Duravit Middle East", tax_id: "DE129273401", country: "AE", payment_terms: "NET45" },
    { code: "RE-V009", name: "Kone Elevators", tax_id: "FI129273402", country: "AE", payment_terms: "NET60" },
    { code: "RE-V010", name: "Carrier Air Conditioning", tax_id: "100778899000003", country: "AE", payment_terms: "NET45" },
    { code: "RE-V011", name: "RAK Ceramics", tax_id: "100889900100003", country: "AE", payment_terms: "NET30" },
    { code: "RE-V012", name: "Kirby Building Systems", tax_id: "KW100889900", country: "KW", payment_terms: "NET45" },
    { code: "RE-V013", name: "SNC-Lavalin Fayez", tax_id: "300223344500003", country: "SA", payment_terms: "NET60" },
    { code: "RE-V014", name: "Al-Naboodah Contracting", tax_id: "100990011200003", country: "AE", payment_terms: "NET45" },
    { code: "RE-V015", name: "Bin Quraya Contracting", tax_id: "300334455600003", country: "SA", payment_terms: "NET30" },
  ],
  customers: [
    { code: "RE-C001", name: "Mohammed Al-Mansoori (Villa Buyer)", country: "AE", credit_limit: 3_500_000 },
    { code: "RE-C002", name: "Sarah Al-Qahtani (Apartment 12B)", country: "SA", credit_limit: 1_200_000 },
    { code: "RE-C003", name: "Khalid Investment Holdings", tax_id: "100112233400003", country: "AE", credit_limit: 25_000_000 },
    { code: "RE-C004", name: "Faisal & Sons Real Estate Fund", tax_id: "300445566700003", country: "SA", credit_limit: 18_000_000 },
    { code: "RE-C005", name: "Standard Chartered Tenant — Floors 12-15", country: "AE", credit_limit: 6_500_000 },
    { code: "RE-C006", name: "Deloitte ME — Retail Podium Lease", country: "AE", credit_limit: 4_200_000 },
    { code: "RE-C007", name: "Amal Al-Sabah (Penthouse Marina)", country: "KW", credit_limit: 2_800_000 },
    { code: "RE-C008", name: "GCC Family Office — Bulk Purchase", country: "QA", credit_limit: 32_000_000 },
    { code: "RE-C009", name: "Ahmed Farouk (Office Suite 401)", country: "EG", credit_limit: 850_000 },
    { code: "RE-C010", name: "Emirates NBD Branch Lease", country: "AE", credit_limit: 1_400_000 },
    { code: "RE-C011", name: "Nadia Hassan (Duplex A-707)", country: "AE", credit_limit: 1_650_000 },
    { code: "RE-C012", name: "Al-Rashed Holdings (Retail Block)", tax_id: "KW100112233", country: "KW", credit_limit: 9_800_000 },
    { code: "RE-C013", name: "PwC — HQ Lease Renewal", country: "SA", credit_limit: 5_200_000 },
    { code: "RE-C014", name: "Youssef Mansour (Villa 22)", country: "EG", credit_limit: 780_000 },
    { code: "RE-C015", name: "Al-Habtoor Family Trust", country: "AE", credit_limit: 14_000_000 },
  ],
  inventory: [
    { sku: "RE-MAT-CEM-001", name: "OPC Cement Type I 50kg", category: "Building Materials", unit_cost: 22, quantity: 5400, reorder_level: 1000, warehouse: "Site A" },
    { sku: "RE-MAT-REBAR-002", name: "Deformed Steel Bar 16mm x 12m", category: "Building Materials", unit_cost: 165, quantity: 820, reorder_level: 200, warehouse: "Site A" },
    { sku: "RE-MAT-BLOCK-003", name: "AAC Block 600x200x200", category: "Building Materials", unit_cost: 8.5, quantity: 12000, reorder_level: 2500, warehouse: "Site B" },
    { sku: "RE-MAT-TILE-004", name: "Porcelain Tile 60x60 Beige", category: "Finishing", unit_cost: 45, quantity: 3800, reorder_level: 800 },
    { sku: "RE-MAT-PAINT-005", name: "Jotun Jotashield Emulsion 18L", category: "Finishing", unit_cost: 285, quantity: 240, reorder_level: 50 },
    { sku: "RE-MAT-DOOR-006", name: "Solid Wood Door 210x90 Walnut", category: "Joinery", unit_cost: 1_450, quantity: 68, reorder_level: 15 },
    { sku: "RE-MAT-WINDOW-007", name: "Aluminium Window Frame 180x120", category: "Joinery", unit_cost: 890, quantity: 42, reorder_level: 10 },
    { sku: "RE-MAT-CABLE-008", name: "Copper Wire 2.5mm² x 100m", category: "MEP", unit_cost: 220, quantity: 180, reorder_level: 40 },
    { sku: "RE-MAT-PIPE-009", name: "PPR Pipe 25mm x 4m", category: "MEP", unit_cost: 42, quantity: 520, reorder_level: 100 },
    { sku: "RE-MAT-AC-010", name: "Split AC Unit 1.5T Inverter", category: "MEP", unit_cost: 1_680, quantity: 34, reorder_level: 8 },
    { sku: "RE-MAT-LIFT-011", name: "Elevator Motor Assembly Kone 630kg", category: "MEP", unit_cost: 42_000, quantity: 3, reorder_level: 1 },
    { sku: "RE-MAT-MARBLE-012", name: "Carrara Marble Slab 300x150cm", category: "Finishing", unit_cost: 3_200, quantity: 28, reorder_level: 6 },
    { sku: "RE-MAT-SAND-013", name: "Washed Sand — Ton", category: "Building Materials", unit_cost: 55, quantity: 480, reorder_level: 100 },
    { sku: "RE-MAT-GRAVEL-014", name: "Aggregate 20mm — Ton", category: "Building Materials", unit_cost: 62, quantity: 380, reorder_level: 100 },
    { sku: "RE-MAT-FIX-015", name: "Grohe Bathroom Mixer Chrome", category: "Sanitaryware", unit_cost: 685, quantity: 92, reorder_level: 20 },
    { sku: "RE-MAT-LIGHT-016", name: "LED Downlight 12W Warm White", category: "MEP", unit_cost: 68, quantity: 420, reorder_level: 100 },
    { sku: "RE-MAT-GLASS-017", name: "Tempered Glass 12mm 2.5x1.5m", category: "Finishing", unit_cost: 1_150, quantity: 44, reorder_level: 10 },
    { sku: "RE-MAT-KITCH-018", name: "Modular Kitchen Cabinet Set", category: "Joinery", unit_cost: 8_400, quantity: 22, reorder_level: 5 },
  ],
  assets: [
    { asset_code: "RE-FA-0001", name: "Land — Marina Development Plot 42", category: "Land", cost: 14_500_000, useful_life_years: 999, salvage_value: 0 },
    { asset_code: "RE-FA-0002", name: "Marina Tower A — Structural Shell", category: "Buildings (WIP)", cost: 32_800_000, useful_life_years: 40, salvage_value: 3_280_000 },
    { asset_code: "RE-FA-0003", name: "Tower Crane Liebherr 280 EC-H", category: "Construction Equipment", cost: 1_240_000, useful_life_years: 12, salvage_value: 124_000 },
    { asset_code: "RE-FA-0004", name: "Concrete Mixer Truck Volvo FM 12m³", category: "Vehicles", cost: 385_000, useful_life_years: 8, salvage_value: 38_500 },
    { asset_code: "RE-FA-0005", name: "Site Office Prefab — 3 Modules", category: "Site Facilities", cost: 148_000, useful_life_years: 10, salvage_value: 14_800 },
    { asset_code: "RE-FA-0006", name: "JCB Backhoe Loader 3CX", category: "Construction Equipment", cost: 285_000, useful_life_years: 8, salvage_value: 28_500 },
    { asset_code: "RE-FA-0007", name: "Sales Gallery Fit-Out — Marina Showroom", category: "Buildings", cost: 620_000, useful_life_years: 10, salvage_value: 62_000 },
    { asset_code: "RE-FA-0008", name: "Aconex Project Management License", category: "Software", cost: 148_000, useful_life_years: 5, salvage_value: 0 },
    { asset_code: "RE-FA-0009", name: "Boom Lift Genie Z-45 15m", category: "Construction Equipment", cost: 165_000, useful_life_years: 10, salvage_value: 16_500 },
    { asset_code: "RE-FA-0010", name: "Executive Villa — Palm Plot 108 (Rental)", category: "Investment Property", cost: 12_400_000, useful_life_years: 40, salvage_value: 1_240_000 },
    { asset_code: "RE-FA-0011", name: "Retail Podium — Marina Mall Anchor Bay", category: "Investment Property", cost: 24_600_000, useful_life_years: 40, salvage_value: 2_460_000 },
    { asset_code: "RE-FA-0012", name: "Pickup Toyota Hilux Site Fleet — x4", category: "Vehicles", cost: 340_000, useful_life_years: 6, salvage_value: 34_000 },
    { asset_code: "RE-FA-0013", name: "Sales Team Fleet — Nissan Patrol x3", category: "Vehicles", cost: 620_000, useful_life_years: 6, salvage_value: 62_000 },
    { asset_code: "RE-FA-0014", name: "HQ Office Fit-Out — DIFC Level 32", category: "Buildings", cost: 1_850_000, useful_life_years: 10, salvage_value: 185_000 },
    { asset_code: "RE-FA-0015", name: "Model Furniture Suite — Sales Gallery", category: "Furniture", cost: 285_000, useful_life_years: 7, salvage_value: 28_500 },
  ],
  treasury: [
    { name: "Mashreq Bank — Escrow Marina Tower A", bank: "Mashreq Bank", currency: "AED", opening_balance: 42_000_000 },
    { name: "ADCB — Operating AED", bank: "ADCB", currency: "AED", opening_balance: 2_650_000 },
    { name: "Emirates NBD — Payroll AED", bank: "Emirates NBD", currency: "AED", opening_balance: 580_000 },
    { name: "Standard Chartered — USD Loan Servicing", bank: "Standard Chartered", currency: "USD", opening_balance: 1_200_000 },
  ],
};

const CONTRACTING: SectorPack = {
  vendors: [
    { code: "CON-V001", name: "Al-Naboodah Contracting", tax_id: "100990011200003", country: "AE", payment_terms: "NET60" },
    { code: "CON-V002", name: "Consolidated Contractors Company", tax_id: "GR100112233", country: "AE", payment_terms: "NET45" },
    { code: "CON-V003", name: "Saudi Readymix Concrete", tax_id: "300556677800003", country: "SA", payment_terms: "NET30" },
    { code: "CON-V004", name: "Al-Rashed Aggregates", tax_id: "KW100223344", country: "KW", payment_terms: "NET30" },
    { code: "CON-V005", name: "Hilti Emirates FZE", tax_id: "100112255600003", country: "AE", payment_terms: "NET45" },
    { code: "CON-V006", name: "Emirates Steel Arkan", tax_id: "100112223300003", country: "AE", payment_terms: "NET60" },
    { code: "CON-V007", name: "Petro Rabigh Bitumen", tax_id: "300998877600003", country: "SA", payment_terms: "NET45" },
    { code: "CON-V008", name: "Al-Zubair Corporation", tax_id: "OM100112233", country: "OM", payment_terms: "NET30" },
    { code: "CON-V009", name: "Caterpillar Al-Bahar", tax_id: "100223311100003", country: "AE", payment_terms: "NET60" },
    { code: "CON-V010", name: "Sika Middle East FZE", tax_id: "100334422200003", country: "AE", payment_terms: "NET45" },
    { code: "CON-V011", name: "Jordan Cement Factories", tax_id: "JO100223344", country: "JO", payment_terms: "NET30" },
    { code: "CON-V012", name: "Elsewedy Electric", tax_id: "EG204776655", country: "EG", payment_terms: "NET45" },
    { code: "CON-V013", name: "Kirby Steel Buildings", tax_id: "KW100889900", country: "KW", payment_terms: "NET60" },
    { code: "CON-V014", name: "Al-Andalus Sanitary Ware", tax_id: "300223311100003", country: "SA", payment_terms: "NET30" },
    { code: "CON-V015", name: "Doka Formwork Emirates", tax_id: "100556644400003", country: "AE", payment_terms: "NET45" },
  ],
  customers: [
    { code: "CON-C001", name: "Roads & Transport Authority (RTA)", tax_id: "100223344100003", country: "AE", credit_limit: 8_500_000 },
    { code: "CON-C002", name: "Saudi Aramco Projects", tax_id: "300055443300003", country: "SA", credit_limit: 15_000_000 },
    { code: "CON-C003", name: "Ashghal — Qatar Public Works", tax_id: "QA100112233", country: "QA", credit_limit: 12_000_000 },
    { code: "CON-C004", name: "Abu Dhabi Municipality", tax_id: "100112211100003", country: "AE", credit_limit: 6_800_000 },
    { code: "CON-C005", name: "Ministry of Housing KSA", tax_id: "300998811100003", country: "SA", credit_limit: 22_000_000 },
    { code: "CON-C006", name: "Egyptian Armed Forces Engineering Authority", tax_id: "EG204998877", country: "EG", credit_limit: 4_200_000 },
    { code: "CON-C007", name: "Emaar Development PJSC", tax_id: "100987654300003", country: "AE", credit_limit: 18_000_000 },
    { code: "CON-C008", name: "Nakheel Group", tax_id: "100776655400003", country: "AE", credit_limit: 14_500_000 },
    { code: "CON-C009", name: "Aldar Properties", tax_id: "100665544300003", country: "AE", credit_limit: 11_200_000 },
    { code: "CON-C010", name: "Oman Ministry of Transport", tax_id: "OM100223344", country: "OM", credit_limit: 5_800_000 },
    { code: "CON-C011", name: "Kuwait Ministry of Public Works", tax_id: "KW100334455", country: "KW", credit_limit: 6_400_000 },
    { code: "CON-C012", name: "Talaat Moustafa Group", tax_id: "EG204665544", country: "EG", credit_limit: 3_800_000 },
    { code: "CON-C013", name: "Diriyah Gate Development Authority", tax_id: "300112211100003", country: "SA", credit_limit: 25_000_000 },
    { code: "CON-C014", name: "NEOM Development Company", tax_id: "300998811200003", country: "SA", credit_limit: 42_000_000 },
    { code: "CON-C015", name: "Bahrain Housing Bank", tax_id: "BH100112233", country: "BH", credit_limit: 2_800_000 },
  ],
  inventory: [
    { sku: "CON-CEM-001", name: "Portland Cement Type V (Sulfate Resistant) 50kg", category: "Cement", unit_cost: 26, quantity: 4200, reorder_level: 800 },
    { sku: "CON-STEEL-002", name: "Deformed Rebar 20mm x 12m Grade 60", category: "Steel", unit_cost: 245, quantity: 620, reorder_level: 150 },
    { sku: "CON-STEEL-003", name: "Deformed Rebar 12mm x 12m Grade 60", category: "Steel", unit_cost: 92, quantity: 1400, reorder_level: 300 },
    { sku: "CON-AGG-004", name: "Aggregate 20mm — Ton", category: "Aggregates", unit_cost: 62, quantity: 850, reorder_level: 200 },
    { sku: "CON-AGG-005", name: "Washed Sand — Ton", category: "Aggregates", unit_cost: 55, quantity: 720, reorder_level: 180 },
    { sku: "CON-CONC-006", name: "Ready-Mix Concrete C40 — m³", category: "Concrete", unit_cost: 385, quantity: 45, reorder_level: 20 },
    { sku: "CON-BIT-007", name: "Bitumen 60/70 — Ton", category: "Asphalt", unit_cost: 2_450, quantity: 68, reorder_level: 15 },
    { sku: "CON-FORM-008", name: "Peri Formwork Panel 240x60cm", category: "Formwork", unit_cost: 480, quantity: 320, reorder_level: 80 },
    { sku: "CON-SCAF-009", name: "Cuplock Standard 3m", category: "Scaffolding", unit_cost: 165, quantity: 480, reorder_level: 100 },
    { sku: "CON-SCAF-010", name: "Cuplock Ledger 2.1m", category: "Scaffolding", unit_cost: 118, quantity: 640, reorder_level: 150 },
    { sku: "CON-BLOCK-011", name: "Hollow Concrete Block 20x20x40", category: "Masonry", unit_cost: 6.8, quantity: 18000, reorder_level: 4000 },
    { sku: "CON-WATER-012", name: "Waterproofing Membrane Bituminous — Roll 10m²", category: "Waterproofing", unit_cost: 285, quantity: 220, reorder_level: 50 },
    { sku: "CON-PIPE-013", name: "HDPE Pipe 200mm PN10 x 12m", category: "Drainage", unit_cost: 620, quantity: 145, reorder_level: 30 },
    { sku: "CON-CABLE-014", name: "XLPE Cable 4x35mm² — 100m Drum", category: "Electrical", unit_cost: 3_400, quantity: 42, reorder_level: 10 },
    { sku: "CON-PPE-015", name: "3M Safety Helmet Yellow", category: "Safety", unit_cost: 95, quantity: 640, reorder_level: 150 },
    { sku: "CON-PPE-016", name: "Safety Boots Steel Toe Size 42", category: "Safety", unit_cost: 245, quantity: 320, reorder_level: 80 },
    { sku: "CON-CHEM-017", name: "Sika Concrete Admixture Plasticiser 200L", category: "Chemicals", unit_cost: 1_650, quantity: 34, reorder_level: 8 },
    { sku: "CON-DIESEL-018", name: "Diesel Fuel — Litre", category: "Fuel", unit_cost: 2.85, quantity: 8_400, reorder_level: 2000 },
  ],
  assets: [
    { asset_code: "CON-FA-0001", name: "CAT 336 Excavator", category: "Heavy Equipment", cost: 1_450_000, useful_life_years: 10, salvage_value: 145_000 },
    { asset_code: "CON-FA-0002", name: "CAT D8T Bulldozer", category: "Heavy Equipment", cost: 2_180_000, useful_life_years: 10, salvage_value: 218_000 },
    { asset_code: "CON-FA-0003", name: "Liebherr LTM 1090 Mobile Crane 90T", category: "Heavy Equipment", cost: 3_400_000, useful_life_years: 15, salvage_value: 340_000 },
    { asset_code: "CON-FA-0004", name: "Tower Crane Potain MDT 219 J10", category: "Heavy Equipment", cost: 1_680_000, useful_life_years: 12, salvage_value: 168_000 },
    { asset_code: "CON-FA-0005", name: "Concrete Pump Truck Putzmeister 42m", category: "Heavy Equipment", cost: 1_240_000, useful_life_years: 10, salvage_value: 124_000 },
    { asset_code: "CON-FA-0006", name: "Asphalt Paver Vögele Super 1800-3i", category: "Heavy Equipment", cost: 1_580_000, useful_life_years: 10, salvage_value: 158_000 },
    { asset_code: "CON-FA-0007", name: "Volvo A40G Articulated Dump Truck", category: "Heavy Equipment", cost: 2_240_000, useful_life_years: 8, salvage_value: 224_000 },
    { asset_code: "CON-FA-0008", name: "Vibratory Roller CAT CS78B", category: "Heavy Equipment", cost: 720_000, useful_life_years: 10, salvage_value: 72_000 },
    { asset_code: "CON-FA-0009", name: "Concrete Batching Plant SANY HZS120", category: "Heavy Equipment", cost: 2_850_000, useful_life_years: 12, salvage_value: 285_000 },
    { asset_code: "CON-FA-0010", name: "Site Camp 40-Room Accommodation Block", category: "Site Facilities", cost: 1_120_000, useful_life_years: 10, salvage_value: 112_000 },
    { asset_code: "CON-FA-0011", name: "Diesel Generator 800kVA Cummins C900D5", category: "Site Equipment", cost: 285_000, useful_life_years: 10, salvage_value: 28_500 },
    { asset_code: "CON-FA-0012", name: "Water Bowser Truck 20,000L", category: "Vehicles", cost: 380_000, useful_life_years: 8, salvage_value: 38_000 },
    { asset_code: "CON-FA-0013", name: "Mercedes-Benz Actros 3341 Tipper x5", category: "Vehicles", cost: 2_400_000, useful_life_years: 7, salvage_value: 240_000 },
    { asset_code: "CON-FA-0014", name: "Head Office — Business Bay Level 18", category: "Buildings", cost: 4_800_000, useful_life_years: 40, salvage_value: 480_000 },
    { asset_code: "CON-FA-0015", name: "Primavera P6 Enterprise License", category: "Software", cost: 220_000, useful_life_years: 5, salvage_value: 0 },
  ],
  treasury: [
    { name: "First Abu Dhabi Bank — Operating AED", bank: "FAB", currency: "AED", opening_balance: 3_200_000 },
    { name: "SAB Bank — SAR Project Account (Aramco)", bank: "SAB", currency: "SAR", opening_balance: 8_400_000 },
    { name: "Qatar National Bank — QAR Ashghal Project", bank: "QNB", currency: "QAR", opening_balance: 5_600_000 },
    { name: "Emirates NBD — Payroll AED", bank: "Emirates NBD", currency: "AED", opening_balance: 1_200_000 },
  ],
};

const TRADING: SectorPack = {
  vendors: [
    { code: "TR-V001", name: "Samsung Electronics Gulf", tax_id: "KR100112233", country: "AE", payment_terms: "NET60" },
    { code: "TR-V002", name: "LG Electronics Gulf FZE", tax_id: "100223344400003", country: "AE", payment_terms: "NET60" },
    { code: "TR-V003", name: "Apple Distribution International", tax_id: "IE100112233", country: "IE", payment_terms: "NET30" },
    { code: "TR-V004", name: "Sony Middle East FZE", tax_id: "JP100112233", country: "AE", payment_terms: "NET45" },
    { code: "TR-V005", name: "HP Middle East FZ-LLC", tax_id: "100334455500003", country: "AE", payment_terms: "NET45" },
    { code: "TR-V006", name: "Panasonic Marketing ME", tax_id: "100445566600003", country: "AE", payment_terms: "NET60" },
    { code: "TR-V007", name: "Alibaba B2B Wholesale", tax_id: "CN100112233", country: "CN", payment_terms: "NET90" },
    { code: "TR-V008", name: "Trafigura Trading DMCC", tax_id: "100556677700003", country: "AE", payment_terms: "NET30" },
    { code: "TR-V009", name: "Al-Futtaim Motors", tax_id: "100667788800003", country: "AE", payment_terms: "NET45" },
    { code: "TR-V010", name: "Nestlé Middle East FZE", tax_id: "CH100112233", country: "AE", payment_terms: "NET60" },
    { code: "TR-V011", name: "Unilever Gulf FZE", tax_id: "GB100112233", country: "AE", payment_terms: "NET45" },
    { code: "TR-V012", name: "Procter & Gamble Modern Trade", tax_id: "US100112233", country: "AE", payment_terms: "NET60" },
    { code: "TR-V013", name: "Al-Rajhi Import Export", tax_id: "300112233500003", country: "SA", payment_terms: "NET30" },
    { code: "TR-V014", name: "Xiaomi Middle East DMCC", tax_id: "100778899900003", country: "AE", payment_terms: "NET45" },
    { code: "TR-V015", name: "Bosch Home Appliances ME", tax_id: "DE129273405", country: "AE", payment_terms: "NET60" },
  ],
  customers: [
    { code: "TR-C001", name: "Sharaf DG Electronics", tax_id: "100112233600003", country: "AE", credit_limit: 4_800_000 },
    { code: "TR-C002", name: "Jarir Bookstore Riyadh", tax_id: "300223344600003", country: "SA", credit_limit: 6_200_000 },
    { code: "TR-C003", name: "Extra Stores Saudi", tax_id: "300334455700003", country: "SA", credit_limit: 5_400_000 },
    { code: "TR-C004", name: "Carrefour UAE", tax_id: "100776655400003", country: "AE", credit_limit: 8_500_000 },
    { code: "TR-C005", name: "LuLu Hypermarket Group", tax_id: "100887766500003", country: "AE", credit_limit: 7_200_000 },
    { code: "TR-C006", name: "Panda Retail Company", tax_id: "300445566800003", country: "SA", credit_limit: 4_500_000 },
    { code: "TR-C007", name: "Al-Meera Consumer Goods", tax_id: "QA100223344", country: "QA", credit_limit: 3_200_000 },
    { code: "TR-C008", name: "Spinneys Dubai LLC", tax_id: "100998877600003", country: "AE", credit_limit: 3_800_000 },
    { code: "TR-C009", name: "Union Coop UAE", tax_id: "100112211300003", country: "AE", credit_limit: 2_800_000 },
    { code: "TR-C010", name: "The Sultan Center Kuwait", tax_id: "KW100112233", country: "KW", credit_limit: 2_400_000 },
    { code: "TR-C011", name: "Egyptian Kheir Zaman Chain", tax_id: "EG204112233", country: "EG", credit_limit: 1_600_000 },
    { code: "TR-C012", name: "Al-Othaim Markets", tax_id: "300556677900003", country: "SA", credit_limit: 3_400_000 },
    { code: "TR-C013", name: "Choithram Supermarkets", tax_id: "100112255700003", country: "AE", credit_limit: 1_800_000 },
    { code: "TR-C014", name: "Danube Home", tax_id: "100223366800003", country: "AE", credit_limit: 2_600_000 },
    { code: "TR-C015", name: "Home Centre (Landmark)", tax_id: "100334477900003", country: "AE", credit_limit: 3_100_000 },
  ],
  inventory: [
    { sku: "TR-ELEC-001", name: "Samsung 55\" QLED 4K TV QN90C", category: "Electronics", unit_cost: 2_850, quantity: 82, reorder_level: 20 },
    { sku: "TR-ELEC-002", name: "iPhone 15 Pro 256GB Titanium", category: "Mobile", unit_cost: 3_680, quantity: 145, reorder_level: 40 },
    { sku: "TR-ELEC-003", name: "Sony WH-1000XM5 Headphones", category: "Audio", unit_cost: 1_180, quantity: 92, reorder_level: 25 },
    { sku: "TR-ELEC-004", name: "HP Pavilion 15 Laptop i7-1355U 16GB", category: "Computers", unit_cost: 2_650, quantity: 68, reorder_level: 20 },
    { sku: "TR-ELEC-005", name: "LG InstaView Fridge 668L", category: "Appliances", unit_cost: 6_400, quantity: 24, reorder_level: 8 },
    { sku: "TR-ELEC-006", name: "Panasonic Microwave 34L Inverter", category: "Appliances", unit_cost: 780, quantity: 88, reorder_level: 20 },
    { sku: "TR-ELEC-007", name: "Bosch Front Load Washer 9kg WGA254X0GC", category: "Appliances", unit_cost: 3_200, quantity: 32, reorder_level: 10 },
    { sku: "TR-FMCG-008", name: "Nestlé Nescafé Gold 200g x24", category: "FMCG-Beverages", unit_cost: 480, quantity: 340, reorder_level: 80 },
    { sku: "TR-FMCG-009", name: "Unilever Lipton Yellow Label 100 bags x36", category: "FMCG-Beverages", unit_cost: 720, quantity: 220, reorder_level: 60 },
    { sku: "TR-FMCG-010", name: "P&G Tide Detergent 6kg x4", category: "FMCG-Household", unit_cost: 285, quantity: 480, reorder_level: 120 },
    { sku: "TR-FMCG-011", name: "Almarai Fresh Milk 1L x12", category: "FMCG-Dairy", unit_cost: 68, quantity: 620, reorder_level: 150 },
    { sku: "TR-FMCG-012", name: "Al-Rifai Roasted Nuts Mix 500g x20", category: "FMCG-Snacks", unit_cost: 240, quantity: 180, reorder_level: 50 },
    { sku: "TR-FMCG-013", name: "Coca-Cola 330ml Can x24", category: "FMCG-Beverages", unit_cost: 42, quantity: 1200, reorder_level: 300 },
    { sku: "TR-FMCG-014", name: "Al-Wataniya Sunflower Oil 5L x4", category: "FMCG-Cooking", unit_cost: 165, quantity: 420, reorder_level: 100 },
    { sku: "TR-MOBILE-015", name: "Xiaomi Redmi Note 13 Pro 256GB", category: "Mobile", unit_cost: 985, quantity: 120, reorder_level: 30 },
    { sku: "TR-ACC-016", name: "Anker PowerCore 20000mAh", category: "Accessories", unit_cost: 145, quantity: 340, reorder_level: 80 },
    { sku: "TR-ELEC-017", name: "Dyson V15 Detect Cordless Vacuum", category: "Appliances", unit_cost: 2_980, quantity: 18, reorder_level: 6 },
    { sku: "TR-ELEC-018", name: "PlayStation 5 Slim Console 1TB", category: "Gaming", unit_cost: 2_180, quantity: 42, reorder_level: 12 },
  ],
  assets: [
    { asset_code: "TR-FA-0001", name: "Distribution Warehouse — JAFZA Plot 87", category: "Buildings", cost: 6_800_000, useful_life_years: 40, salvage_value: 680_000 },
    { asset_code: "TR-FA-0002", name: "Cold Storage Facility 2000m³", category: "Buildings", cost: 3_200_000, useful_life_years: 25, salvage_value: 320_000 },
    { asset_code: "TR-FA-0003", name: "Isuzu NPR Refrigerated Truck 5T", category: "Vehicles", cost: 285_000, useful_life_years: 7, salvage_value: 28_500 },
    { asset_code: "TR-FA-0004", name: "Mercedes Sprinter Delivery Van x4", category: "Vehicles", cost: 620_000, useful_life_years: 6, salvage_value: 62_000 },
    { asset_code: "TR-FA-0005", name: "Warehouse Racking VNA Selective 4-Level", category: "Warehouse Equipment", cost: 380_000, useful_life_years: 15, salvage_value: 38_000 },
    { asset_code: "TR-FA-0006", name: "Toyota 8FBE20 Electric Forklift x3", category: "Warehouse Equipment", cost: 285_000, useful_life_years: 8, salvage_value: 28_500 },
    { asset_code: "TR-FA-0007", name: "Zebra Barcode Scanner Fleet 40 units", category: "IT Equipment", cost: 48_000, useful_life_years: 5, salvage_value: 0 },
    { asset_code: "TR-FA-0008", name: "Manhattan WMS License", category: "Software", cost: 420_000, useful_life_years: 5, salvage_value: 0 },
    { asset_code: "TR-FA-0009", name: "Showroom Fit-Out — Sheikh Zayed Rd", category: "Buildings", cost: 1_450_000, useful_life_years: 10, salvage_value: 145_000 },
    { asset_code: "TR-FA-0010", name: "Head Office — DIFC Level 18", category: "Buildings", cost: 3_400_000, useful_life_years: 40, salvage_value: 340_000 },
    { asset_code: "TR-FA-0011", name: "Sales Fleet — Toyota Camry x8", category: "Vehicles", cost: 1_120_000, useful_life_years: 6, salvage_value: 112_000 },
    { asset_code: "TR-FA-0012", name: "Fleet Management System — Verizon Connect", category: "Software", cost: 148_000, useful_life_years: 5, salvage_value: 0 },
    { asset_code: "TR-FA-0013", name: "Order Picking Pallet Trucks x6", category: "Warehouse Equipment", cost: 68_000, useful_life_years: 8, salvage_value: 6_800 },
    { asset_code: "TR-FA-0014", name: "Servers & Storage Rack — HQ Data Room", category: "IT Equipment", cost: 320_000, useful_life_years: 5, salvage_value: 32_000 },
    { asset_code: "TR-FA-0015", name: "Executive Office Furniture Suite", category: "Furniture", cost: 148_000, useful_life_years: 8, salvage_value: 14_800 },
  ],
  treasury: [
    { name: "HSBC — USD LC Facility", bank: "HSBC Middle East", currency: "USD", opening_balance: 4_200_000 },
    { name: "Emirates NBD — Operating AED", bank: "Emirates NBD", currency: "AED", opening_balance: 3_800_000 },
    { name: "Al Rajhi Bank — SAR Regional Sales", bank: "Al Rajhi Bank", currency: "SAR", opening_balance: 5_400_000 },
    { name: "ADCB — EUR Import Payments", bank: "ADCB", currency: "EUR", opening_balance: 680_000 },
  ],
};

const RESTAURANT: SectorPack = {
  vendors: [
    { code: "RST-V001", name: "Al-Islami Foods Frozen Meat", tax_id: "100223344500003", country: "AE", payment_terms: "NET30" },
    { code: "RST-V002", name: "Almarai Dairy Distribution", tax_id: "300012345600003", country: "SA", payment_terms: "NET30" },
    { code: "RST-V003", name: "IFFCO Al Ghurair", tax_id: "100334455600003", country: "AE", payment_terms: "NET30" },
    { code: "RST-V004", name: "Barakat Fresh Produce", tax_id: "100445566700003", country: "AE", payment_terms: "NET15" },
    { code: "RST-V005", name: "Sadia Middle East FZCO", tax_id: "BR100112233", country: "AE", payment_terms: "NET30" },
    { code: "RST-V006", name: "Al-Rabie Juice Company", tax_id: "300556677800003", country: "SA", payment_terms: "NET30" },
    { code: "RST-V007", name: "Emirates Refreshments (Masafi)", tax_id: "100667788900003", country: "AE", payment_terms: "NET30" },
    { code: "RST-V008", name: "Coca-Cola Al-Ahlia Beverages", tax_id: "300778899000003", country: "SA", payment_terms: "NET45" },
    { code: "RST-V009", name: "Fresh Fruits Company (Bananas)", tax_id: "EG204112277", country: "EG", payment_terms: "NET15" },
    { code: "RST-V010", name: "Union Paper Mills — Napkins & Cups", tax_id: "100889900100003", country: "AE", payment_terms: "NET30" },
    { code: "RST-V011", name: "Al Kabeer Group of Companies", tax_id: "100112211100003", country: "AE", payment_terms: "NET30" },
    { code: "RST-V012", name: "Kibsons Fresh Fish Supplier", tax_id: "100223311200003", country: "AE", payment_terms: "NET15" },
    { code: "RST-V013", name: "Halwani Bros Middle East", tax_id: "300998811100003", country: "SA", payment_terms: "NET30" },
    { code: "RST-V014", name: "Mai Dubai Water", tax_id: "100334422300003", country: "AE", payment_terms: "NET30" },
    { code: "RST-V015", name: "Bakemart Wholesale Bakery Supplies", tax_id: "100445533400003", country: "AE", payment_terms: "NET30" },
  ],
  customers: [
    { code: "RST-C001", name: "Talabat UAE (Delivery Aggregator)", tax_id: "100554433200003", country: "AE", credit_limit: 480_000 },
    { code: "RST-C002", name: "Careem Now Food Delivery", tax_id: "100665544300003", country: "AE", credit_limit: 380_000 },
    { code: "RST-C003", name: "Deliveroo UAE", tax_id: "100776655400003", country: "AE", credit_limit: 320_000 },
    { code: "RST-C004", name: "HungerStation Saudi (Delivery Hero)", tax_id: "300887766500003", country: "SA", credit_limit: 285_000 },
    { code: "RST-C005", name: "Corporate — Emirates Airline Catering", tax_id: "100998877600003", country: "AE", credit_limit: 220_000 },
    { code: "RST-C006", name: "Corporate — ADNOC HQ Cafeteria", tax_id: "100112211200003", country: "AE", credit_limit: 165_000 },
    { code: "RST-C007", name: "Event Catering — Emaar Corporate Events", tax_id: "100223311300003", country: "AE", credit_limit: 340_000 },
    { code: "RST-C008", name: "Retail Walk-in — Cash Register 01", country: "AE", credit_limit: 0 },
    { code: "RST-C009", name: "Retail Walk-in — Cash Register 02", country: "AE", credit_limit: 0 },
    { code: "RST-C010", name: "Corporate — DP World Head Office", tax_id: "100334422400003", country: "AE", credit_limit: 195_000 },
    { code: "RST-C011", name: "Wedding Catering — Al-Habtoor Family", country: "AE", credit_limit: 65_000 },
    { code: "RST-C012", name: "School Meal Contract — GEMS Wellington", tax_id: "100445533500003", country: "AE", credit_limit: 110_000 },
    { code: "RST-C013", name: "Hotel F&B Supply — Rotana Marina", tax_id: "100556644600003", country: "AE", credit_limit: 140_000 },
    { code: "RST-C014", name: "Mother's Day Gift Boxes — Corporate", country: "AE", credit_limit: 45_000 },
    { code: "RST-C015", name: "Zomato Pro UAE", tax_id: "100667755700003", country: "AE", credit_limit: 165_000 },
  ],
  inventory: [
    { sku: "RST-FRSH-001", name: "Beef Ribeye Australian Grass-fed — Kg", category: "Fresh-Meat", unit_cost: 78, quantity: 68, reorder_level: 20 },
    { sku: "RST-FRSH-002", name: "Chicken Whole Fresh 1.2kg", category: "Fresh-Poultry", unit_cost: 22, quantity: 120, reorder_level: 40 },
    { sku: "RST-FRSH-003", name: "Salmon Fillet Norwegian — Kg", category: "Fresh-Fish", unit_cost: 145, quantity: 24, reorder_level: 8 },
    { sku: "RST-FRSH-004", name: "Iceberg Lettuce — Head", category: "Fresh-Produce", unit_cost: 4.5, quantity: 180, reorder_level: 40 },
    { sku: "RST-FRSH-005", name: "Roma Tomato — Kg", category: "Fresh-Produce", unit_cost: 6.8, quantity: 240, reorder_level: 60 },
    { sku: "RST-FRSH-006", name: "White Onion — Kg", category: "Fresh-Produce", unit_cost: 3.2, quantity: 320, reorder_level: 80 },
    { sku: "RST-DAIRY-007", name: "Almarai Fresh Milk 1L", category: "Dairy", unit_cost: 6.5, quantity: 240, reorder_level: 60 },
    { sku: "RST-DAIRY-008", name: "President Butter Unsalted 250g", category: "Dairy", unit_cost: 14, quantity: 145, reorder_level: 30 },
    { sku: "RST-DAIRY-009", name: "Cheddar Cheese Block 2kg", category: "Dairy", unit_cost: 68, quantity: 42, reorder_level: 12 },
    { sku: "RST-DRY-010", name: "Basmati Rice Al-Waha 20kg", category: "Dry-Goods", unit_cost: 165, quantity: 22, reorder_level: 6 },
    { sku: "RST-DRY-011", name: "Plain Flour 25kg", category: "Dry-Goods", unit_cost: 78, quantity: 18, reorder_level: 5 },
    { sku: "RST-DRY-012", name: "Olive Oil Extra Virgin 5L", category: "Dry-Goods", unit_cost: 145, quantity: 34, reorder_level: 10 },
    { sku: "RST-BEV-013", name: "Coca-Cola 330ml Can x24", category: "Beverages", unit_cost: 42, quantity: 240, reorder_level: 60 },
    { sku: "RST-BEV-014", name: "Mai Dubai Water 500ml x24", category: "Beverages", unit_cost: 22, quantity: 180, reorder_level: 40 },
    { sku: "RST-BEV-015", name: "Nescafé Gold Instant 200g", category: "Beverages", unit_cost: 22, quantity: 68, reorder_level: 20 },
    { sku: "RST-PKG-016", name: "Kraft Takeaway Box 750ml — 100pcs", category: "Packaging", unit_cost: 48, quantity: 180, reorder_level: 40 },
    { sku: "RST-PKG-017", name: "Paper Napkin 33x33cm Pack of 100", category: "Packaging", unit_cost: 5.5, quantity: 480, reorder_level: 100 },
    { sku: "RST-CLEAN-018", name: "Ecolab Kitchen Degreaser 5L", category: "Cleaning", unit_cost: 68, quantity: 42, reorder_level: 12 },
  ],
  assets: [
    { asset_code: "RST-FA-0001", name: "Main Kitchen Fit-Out — City Walk Branch", category: "Kitchen Equipment", cost: 1_240_000, useful_life_years: 10, salvage_value: 124_000 },
    { asset_code: "RST-FA-0002", name: "Rational SelfCookingCenter XS", category: "Kitchen Equipment", cost: 68_000, useful_life_years: 10, salvage_value: 6_800 },
    { asset_code: "RST-FA-0003", name: "Walk-in Cold Room 3x2m", category: "Kitchen Equipment", cost: 42_000, useful_life_years: 12, salvage_value: 4_200 },
    { asset_code: "RST-FA-0004", name: "Walk-in Freezer 2x2m", category: "Kitchen Equipment", cost: 38_000, useful_life_years: 12, salvage_value: 3_800 },
    { asset_code: "RST-FA-0005", name: "6-Burner Gas Range Garland", category: "Kitchen Equipment", cost: 28_000, useful_life_years: 10, salvage_value: 2_800 },
    { asset_code: "RST-FA-0006", name: "Hobart Dishwasher CN-A-VER", category: "Kitchen Equipment", cost: 34_000, useful_life_years: 10, salvage_value: 3_400 },
    { asset_code: "RST-FA-0007", name: "Dining Area Furniture — 48-cover Setup", category: "Furniture", cost: 285_000, useful_life_years: 7, salvage_value: 28_500 },
    { asset_code: "RST-FA-0008", name: "POS System — 4 Terminals + Cloud SaaS", category: "IT Equipment", cost: 68_000, useful_life_years: 5, salvage_value: 0 },
    { asset_code: "RST-FA-0009", name: "Shopfront Signage — LED Backlit", category: "Fit-Out", cost: 48_000, useful_life_years: 7, salvage_value: 4_800 },
    { asset_code: "RST-FA-0010", name: "Delivery Bike Fleet — Honda x6", category: "Vehicles", cost: 72_000, useful_life_years: 5, salvage_value: 7_200 },
    { asset_code: "RST-FA-0011", name: "Refrigerated Van Toyota Hiace", category: "Vehicles", cost: 148_000, useful_life_years: 7, salvage_value: 14_800 },
    { asset_code: "RST-FA-0012", name: "Central Commissary — Al Quoz 500m²", category: "Buildings", cost: 2_400_000, useful_life_years: 40, salvage_value: 240_000 },
    { asset_code: "RST-FA-0013", name: "Coffee Machine La Marzocco Linea", category: "Kitchen Equipment", cost: 62_000, useful_life_years: 8, salvage_value: 6_200 },
    { asset_code: "RST-FA-0014", name: "Ice Cream Display Freezer", category: "Kitchen Equipment", cost: 18_000, useful_life_years: 10, salvage_value: 1_800 },
    { asset_code: "RST-FA-0015", name: "CCTV & Kitchen Monitoring System", category: "IT Equipment", cost: 28_000, useful_life_years: 5, salvage_value: 0 },
  ],
  treasury: [
    { name: "Emirates NBD — Operating AED", bank: "Emirates NBD", currency: "AED", opening_balance: 420_000 },
    { name: "Emirates NBD — Payroll AED", bank: "Emirates NBD", currency: "AED", opening_balance: 180_000 },
    { name: "Mashreq NEO — Digital Delivery Aggregators", bank: "Mashreq", currency: "AED", opening_balance: 240_000 },
    { name: "Petty Cash — Consolidated Branches", bank: "Cash on Hand", currency: "AED", opening_balance: 25_000 },
  ],
};

const SCHOOL: SectorPack = {
  vendors: [
    { code: "SCH-V001", name: "Oxford University Press ME", tax_id: "GB100112233", country: "AE", payment_terms: "NET45" },
    { code: "SCH-V002", name: "Pearson Middle East FZ-LLC", tax_id: "100112233800003", country: "AE", payment_terms: "NET45" },
    { code: "SCH-V003", name: "Zayed Uniforms LLC", tax_id: "100223344800003", country: "AE", payment_terms: "NET30" },
    { code: "SCH-V004", name: "Al-Ghurair Foods (School Meals)", tax_id: "100334455800003", country: "AE", payment_terms: "NET30" },
    { code: "SCH-V005", name: "Emirates School Furniture", tax_id: "100445566800003", country: "AE", payment_terms: "NET45" },
    { code: "SCH-V006", name: "Bright Solutions IT (Smart Boards)", tax_id: "100556677800003", country: "AE", payment_terms: "NET30" },
    { code: "SCH-V007", name: "Kingsgate Transport (School Buses Contract)", tax_id: "100667788800003", country: "AE", payment_terms: "NET30" },
    { code: "SCH-V008", name: "Cambridge Assessment International", tax_id: "GB100223344", country: "GB", payment_terms: "NET60" },
    { code: "SCH-V009", name: "Kaplan Test Prep Materials", tax_id: "US100112233", country: "AE", payment_terms: "NET45" },
    { code: "SCH-V010", name: "DEWA Utilities", tax_id: "100889977600003", country: "AE", payment_terms: "NET30" },
    { code: "SCH-V011", name: "Etisalat Enterprise (Internet + Voice)", tax_id: "100998877700003", country: "AE", payment_terms: "NET30" },
    { code: "SCH-V012", name: "Serco Facilities Management", tax_id: "100112211500003", country: "AE", payment_terms: "NET45" },
    { code: "SCH-V013", name: "Renaissance Health Insurance", tax_id: "100223322500003", country: "AE", payment_terms: "NET30" },
    { code: "SCH-V014", name: "Bayanat Educational Software", tax_id: "300112211100003", country: "SA", payment_terms: "NET45" },
    { code: "SCH-V015", name: "Al-Jazira Print (Yearbooks & Certificates)", tax_id: "100334422500003", country: "AE", payment_terms: "NET30" },
  ],
  customers: [
    { code: "SCH-C001", name: "Al-Mansoori Family — Ahmed (Grade 8)", country: "AE", credit_limit: 65_000 },
    { code: "SCH-C002", name: "Al-Qahtani Family — Sarah (Grade 3)", country: "AE", credit_limit: 55_000 },
    { code: "SCH-C003", name: "Khan Family — 3 Siblings (KG2, Grade 4, Grade 7)", country: "AE", credit_limit: 165_000 },
    { code: "SCH-C004", name: "Farouk Family — Youssef (Grade 12 IB)", country: "AE", credit_limit: 92_000 },
    { code: "SCH-C005", name: "Hassan Family — Nadia (Grade 6)", country: "AE", credit_limit: 58_000 },
    { code: "SCH-C006", name: "Al-Habtoor Family — Twins (Grade 5)", country: "AE", credit_limit: 116_000 },
    { code: "SCH-C007", name: "Al-Rashid Family — Omar (Grade 10)", country: "AE", credit_limit: 72_000 },
    { code: "SCH-C008", name: "Corporate Contract — ADNOC Employee Scholarship (12 students)", tax_id: "100112211200003", country: "AE", credit_limit: 780_000 },
    { code: "SCH-C009", name: "Al-Sabah Family — Amal (Grade 9)", country: "AE", credit_limit: 68_000 },
    { code: "SCH-C010", name: "Mansour Family — Karim (Grade 11)", country: "AE", credit_limit: 82_000 },
    { code: "SCH-C011", name: "Al-Nuaimi Family — Layla (KG1)", country: "AE", credit_limit: 42_000 },
    { code: "SCH-C012", name: "Corporate Contract — Emirates Airline (18 students)", tax_id: "100998877600003", country: "AE", credit_limit: 1_120_000 },
    { code: "SCH-C013", name: "Al-Shamsi Family — Fahad (Grade 7)", country: "AE", credit_limit: 62_000 },
    { code: "SCH-C014", name: "External — GCSE Exam Registration Fees Bulk", country: "AE", credit_limit: 45_000 },
    { code: "SCH-C015", name: "External — Summer Camp Non-School Students", country: "AE", credit_limit: 28_000 },
  ],
  inventory: [
    { sku: "SCH-BOOK-001", name: "Oxford Reading Tree Stage 4 Pack", category: "Textbooks", unit_cost: 145, quantity: 220, reorder_level: 50 },
    { sku: "SCH-BOOK-002", name: "Cambridge IGCSE Mathematics Coursebook", category: "Textbooks", unit_cost: 168, quantity: 180, reorder_level: 40 },
    { sku: "SCH-BOOK-003", name: "IB Diploma Physics HL", category: "Textbooks", unit_cost: 220, quantity: 88, reorder_level: 20 },
    { sku: "SCH-BOOK-004", name: "Arabic Language Grade 6 Curriculum", category: "Textbooks", unit_cost: 85, quantity: 260, reorder_level: 60 },
    { sku: "SCH-UNI-005", name: "Boys Uniform Shirt Size 12", category: "Uniforms", unit_cost: 42, quantity: 480, reorder_level: 100 },
    { sku: "SCH-UNI-006", name: "Girls Uniform Skirt Size 10", category: "Uniforms", unit_cost: 48, quantity: 420, reorder_level: 100 },
    { sku: "SCH-UNI-007", name: "PE Kit Set Size 14", category: "Uniforms", unit_cost: 65, quantity: 380, reorder_level: 80 },
    { sku: "SCH-STAT-008", name: "A4 Notebook 96 pages — Bulk 50pcs", category: "Stationery", unit_cost: 42, quantity: 180, reorder_level: 40 },
    { sku: "SCH-STAT-009", name: "Faber-Castell Colouring Pencils 24-set", category: "Stationery", unit_cost: 22, quantity: 240, reorder_level: 60 },
    { sku: "SCH-LAB-010", name: "Chemistry Lab Kit — Grade 9 Standard", category: "Lab Equipment", unit_cost: 480, quantity: 42, reorder_level: 10 },
    { sku: "SCH-LAB-011", name: "Microscope Educational 400x", category: "Lab Equipment", unit_cost: 385, quantity: 28, reorder_level: 8 },
    { sku: "SCH-ART-012", name: "Art Supplies Kit Grade 3", category: "Art", unit_cost: 68, quantity: 145, reorder_level: 30 },
    { sku: "SCH-SPORT-013", name: "Football Size 5 Molten", category: "Sports", unit_cost: 85, quantity: 62, reorder_level: 20 },
    { sku: "SCH-SPORT-014", name: "Basketball Wilson Size 7", category: "Sports", unit_cost: 92, quantity: 44, reorder_level: 15 },
    { sku: "SCH-CANT-015", name: "Cafeteria Meal Voucher — 100 units", category: "Cafeteria", unit_cost: 1_800, quantity: 24, reorder_level: 8 },
    { sku: "SCH-IT-016", name: "iPad 10th Gen 64GB Wi-Fi (1:1 Program)", category: "IT Equipment", unit_cost: 1_580, quantity: 68, reorder_level: 20 },
    { sku: "SCH-CERT-017", name: "Graduation Certificate Blank A4 (Bulk 100)", category: "Admin", unit_cost: 145, quantity: 22, reorder_level: 8 },
    { sku: "SCH-CLEAN-018", name: "Antibacterial Hand Sanitiser 5L", category: "Facilities", unit_cost: 45, quantity: 92, reorder_level: 25 },
  ],
  assets: [
    { asset_code: "SCH-FA-0001", name: "School Building — Main Campus Al Barsha", category: "Buildings", cost: 42_000_000, useful_life_years: 40, salvage_value: 4_200_000 },
    { asset_code: "SCH-FA-0002", name: "Sports Hall & Swimming Pool Complex", category: "Buildings", cost: 8_400_000, useful_life_years: 30, salvage_value: 840_000 },
    { asset_code: "SCH-FA-0003", name: "Science Lab Fit-Out (Chemistry + Physics + Biology)", category: "Educational Equipment", cost: 1_240_000, useful_life_years: 10, salvage_value: 124_000 },
    { asset_code: "SCH-FA-0004", name: "Smart Boards — 48 classrooms", category: "Educational Equipment", cost: 780_000, useful_life_years: 7, salvage_value: 78_000 },
    { asset_code: "SCH-FA-0005", name: "School Bus Fleet — Toyota Coaster x8", category: "Vehicles", cost: 1_680_000, useful_life_years: 10, salvage_value: 168_000 },
    { asset_code: "SCH-FA-0006", name: "Library Book Collection — Initial Endowment", category: "Educational Materials", cost: 285_000, useful_life_years: 10, salvage_value: 28_500 },
    { asset_code: "SCH-FA-0007", name: "Classroom Furniture — 48 rooms x 25 students", category: "Furniture", cost: 620_000, useful_life_years: 10, salvage_value: 62_000 },
    { asset_code: "SCH-FA-0008", name: "PowerSchool SIS Perpetual License", category: "Software", cost: 385_000, useful_life_years: 5, salvage_value: 0 },
    { asset_code: "SCH-FA-0009", name: "Playground Equipment + Safety Flooring", category: "Facilities", cost: 340_000, useful_life_years: 12, salvage_value: 34_000 },
    { asset_code: "SCH-FA-0010", name: "Cafeteria Kitchen Equipment", category: "Facilities", cost: 285_000, useful_life_years: 10, salvage_value: 28_500 },
    { asset_code: "SCH-FA-0011", name: "Music Room Instruments (Piano, Drums, Strings)", category: "Educational Equipment", cost: 180_000, useful_life_years: 10, salvage_value: 18_000 },
    { asset_code: "SCH-FA-0012", name: "Server Room + Wi-Fi Access Points Campus-Wide", category: "IT Equipment", cost: 420_000, useful_life_years: 6, salvage_value: 42_000 },
    { asset_code: "SCH-FA-0013", name: "Administrative Office Furniture", category: "Furniture", cost: 148_000, useful_life_years: 8, salvage_value: 14_800 },
    { asset_code: "SCH-FA-0014", name: "Auditorium Fit-Out + AV System", category: "Facilities", cost: 780_000, useful_life_years: 12, salvage_value: 78_000 },
    { asset_code: "SCH-FA-0015", name: "Security Cameras & Access Control System", category: "IT Equipment", cost: 220_000, useful_life_years: 6, salvage_value: 22_000 },
  ],
  treasury: [
    { name: "Emirates NBD — Tuition Collection AED", bank: "Emirates NBD", currency: "AED", opening_balance: 4_200_000 },
    { name: "Mashreq — Operating & Payroll AED", bank: "Mashreq Bank", currency: "AED", opening_balance: 1_680_000 },
    { name: "ADCB — Reserve Fund", bank: "ADCB", currency: "AED", opening_balance: 2_400_000 },
    { name: "Petty Cash — Campus", bank: "Cash on Hand", currency: "AED", opening_balance: 15_000 },
  ],
};

const RETAIL: SectorPack = {
  vendors: [
    { code: "RTL-V001", name: "Nike Middle East DMCC", tax_id: "US100223344", country: "AE", payment_terms: "NET60" },
    { code: "RTL-V002", name: "Adidas Middle East FZE", tax_id: "DE129273410", country: "AE", payment_terms: "NET60" },
    { code: "RTL-V003", name: "Zara — Inditex ME (Al-Futtaim JV)", tax_id: "ES100112233", country: "AE", payment_terms: "NET45" },
    { code: "RTL-V004", name: "H&M Middle East (Alshaya)", tax_id: "SE100112233", country: "AE", payment_terms: "NET45" },
    { code: "RTL-V005", name: "L'Oréal Middle East FZ-LLC", tax_id: "FR100112233", country: "AE", payment_terms: "NET60" },
    { code: "RTL-V006", name: "Estée Lauder Companies Gulf", tax_id: "US100223355", country: "AE", payment_terms: "NET60" },
    { code: "RTL-V007", name: "Chalhoub Group Beauty (Sephora)", tax_id: "100112233900003", country: "AE", payment_terms: "NET45" },
    { code: "RTL-V008", name: "Al-Futtaim Watch Distribution", tax_id: "100223344900003", country: "AE", payment_terms: "NET45" },
    { code: "RTL-V009", name: "Damas Jewellery Wholesale", tax_id: "100334455900003", country: "AE", payment_terms: "NET30" },
    { code: "RTL-V010", name: "Landmark Group Wholesale", tax_id: "100445566900003", country: "AE", payment_terms: "NET45" },
    { code: "RTL-V011", name: "Ounass Fashion Import (Chalhoub)", tax_id: "100556677900003", country: "AE", payment_terms: "NET45" },
    { code: "RTL-V012", name: "Al-Ansari Textile Trading", tax_id: "100667788900003", country: "AE", payment_terms: "NET30" },
    { code: "RTL-V013", name: "Emax Electronics Wholesale (Landmark)", tax_id: "100778899000003", country: "AE", payment_terms: "NET45" },
    { code: "RTL-V014", name: "Jashanmal Distribution", tax_id: "100889900000003", country: "AE", payment_terms: "NET30" },
    { code: "RTL-V015", name: "Al-Muhairbi Perfumes (Amouage Agent)", tax_id: "100112211900003", country: "AE", payment_terms: "NET30" },
  ],
  customers: [
    { code: "RTL-C001", name: "POS Walk-in — Dubai Mall Flagship", country: "AE", credit_limit: 0 },
    { code: "RTL-C002", name: "POS Walk-in — Mall of Emirates", country: "AE", credit_limit: 0 },
    { code: "RTL-C003", name: "POS Walk-in — City Walk", country: "AE", credit_limit: 0 },
    { code: "RTL-C004", name: "POS Walk-in — Yas Mall", country: "AE", credit_limit: 0 },
    { code: "RTL-C005", name: "POS Walk-in — Riyadh Kingdom Centre", country: "SA", credit_limit: 0 },
    { code: "RTL-C006", name: "E-commerce — noon.com Marketplace", tax_id: "100998877800003", country: "AE", credit_limit: 380_000 },
    { code: "RTL-C007", name: "E-commerce — Amazon.ae Vendor", tax_id: "100112211800003", country: "AE", credit_limit: 420_000 },
    { code: "RTL-C008", name: "Corporate Gifting — Emirates Airline Loyalty", tax_id: "100998877600003", country: "AE", credit_limit: 165_000 },
    { code: "RTL-C009", name: "Corporate Gifting — DP World HR Rewards", tax_id: "100334422800003", country: "AE", credit_limit: 92_000 },
    { code: "RTL-C010", name: "VIP Customer — Sheikha Al-Mansoori", country: "AE", credit_limit: 285_000 },
    { code: "RTL-C011", name: "VIP Customer — Prince Al-Saud Household", country: "SA", credit_limit: 480_000 },
    { code: "RTL-C012", name: "Personal Shopping Concierge — Mall of Emirates", country: "AE", credit_limit: 45_000 },
    { code: "RTL-C013", name: "Wedding Registry — Al-Habtoor Family", country: "AE", credit_limit: 68_000 },
    { code: "RTL-C014", name: "Online — Farfetch Reseller Program", tax_id: "GB100223344", country: "GB", credit_limit: 220_000 },
    { code: "RTL-C015", name: "Wholesale — Al-Rashid Boutique Chain", tax_id: "300223311800003", country: "SA", credit_limit: 340_000 },
  ],
  inventory: [
    { sku: "RTL-APPAREL-001", name: "Nike Air Max 90 Men's Size 42", category: "Footwear", unit_cost: 285, quantity: 42, reorder_level: 15 },
    { sku: "RTL-APPAREL-002", name: "Adidas Ultraboost 22 Women's Size 38", category: "Footwear", unit_cost: 320, quantity: 38, reorder_level: 12 },
    { sku: "RTL-APPAREL-003", name: "Zara Men's Blazer Slim Fit L", category: "Menswear", unit_cost: 180, quantity: 68, reorder_level: 20 },
    { sku: "RTL-APPAREL-004", name: "H&M Women's Summer Dress M", category: "Womenswear", unit_cost: 85, quantity: 145, reorder_level: 40 },
    { sku: "RTL-APPAREL-005", name: "Levi's 501 Original Jeans W32 L32", category: "Menswear", unit_cost: 220, quantity: 88, reorder_level: 25 },
    { sku: "RTL-BEAUTY-006", name: "Chanel Coco Mademoiselle EDP 100ml", category: "Fragrance", unit_cost: 480, quantity: 32, reorder_level: 10 },
    { sku: "RTL-BEAUTY-007", name: "Dior Sauvage EDT 100ml", category: "Fragrance", unit_cost: 420, quantity: 44, reorder_level: 12 },
    { sku: "RTL-BEAUTY-008", name: "MAC Ruby Woo Lipstick", category: "Cosmetics", unit_cost: 68, quantity: 180, reorder_level: 40 },
    { sku: "RTL-BEAUTY-009", name: "La Mer Moisturizing Cream 60ml", category: "Skincare", unit_cost: 1_180, quantity: 22, reorder_level: 8 },
    { sku: "RTL-BEAUTY-010", name: "SK-II Facial Treatment Essence 230ml", category: "Skincare", unit_cost: 780, quantity: 34, reorder_level: 10 },
    { sku: "RTL-WATCH-011", name: "Rolex Submariner Date 41mm Ref 126610LN", category: "Luxury Watches", unit_cost: 42_000, quantity: 4, reorder_level: 1 },
    { sku: "RTL-WATCH-012", name: "Omega Seamaster Diver 300M", category: "Luxury Watches", unit_cost: 18_500, quantity: 8, reorder_level: 2 },
    { sku: "RTL-JEWEL-013", name: "Damas 18K Gold Bangle 15g", category: "Jewellery", unit_cost: 3_200, quantity: 42, reorder_level: 12 },
    { sku: "RTL-JEWEL-014", name: "Cartier Love Bracelet Rose Gold Size 17", category: "Luxury Jewellery", unit_cost: 24_800, quantity: 6, reorder_level: 2 },
    { sku: "RTL-BAG-015", name: "Louis Vuitton Neverfull MM Damier", category: "Handbags", unit_cost: 5_400, quantity: 12, reorder_level: 4 },
    { sku: "RTL-BAG-016", name: "Michael Kors Selma Medium Bag", category: "Handbags", unit_cost: 1_180, quantity: 32, reorder_level: 10 },
    { sku: "RTL-KIDS-017", name: "Children's Place T-Shirt Set Age 6-8", category: "Kidswear", unit_cost: 45, quantity: 220, reorder_level: 50 },
    { sku: "RTL-SUNGL-018", name: "Ray-Ban Aviator Classic RB3025", category: "Accessories", unit_cost: 420, quantity: 68, reorder_level: 20 },
  ],
  assets: [
    { asset_code: "RTL-FA-0001", name: "Flagship Store Fit-Out — Dubai Mall 400m²", category: "Store Fit-Out", cost: 4_800_000, useful_life_years: 8, salvage_value: 480_000 },
    { asset_code: "RTL-FA-0002", name: "Store Fit-Out — Mall of Emirates 220m²", category: "Store Fit-Out", cost: 2_400_000, useful_life_years: 8, salvage_value: 240_000 },
    { asset_code: "RTL-FA-0003", name: "Store Fit-Out — City Walk 180m²", category: "Store Fit-Out", cost: 1_680_000, useful_life_years: 8, salvage_value: 168_000 },
    { asset_code: "RTL-FA-0004", name: "Store Fit-Out — Riyadh Kingdom Centre 250m²", category: "Store Fit-Out", cost: 2_800_000, useful_life_years: 8, salvage_value: 280_000 },
    { asset_code: "RTL-FA-0005", name: "POS Terminals + Cloud SaaS — 12 stores", category: "IT Equipment", cost: 380_000, useful_life_years: 5, salvage_value: 0 },
    { asset_code: "RTL-FA-0006", name: "Distribution Warehouse — JAFZA 1200m²", category: "Warehouse", cost: 3_800_000, useful_life_years: 25, salvage_value: 380_000 },
    { asset_code: "RTL-FA-0007", name: "E-commerce Platform Shopify Plus + Custom", category: "Software", cost: 620_000, useful_life_years: 5, salvage_value: 0 },
    { asset_code: "RTL-FA-0008", name: "Delivery Van Fleet — Mercedes Sprinter x6", category: "Vehicles", cost: 1_120_000, useful_life_years: 7, salvage_value: 112_000 },
    { asset_code: "RTL-FA-0009", name: "Digital Signage Screens (12 stores)", category: "Store Equipment", cost: 285_000, useful_life_years: 6, salvage_value: 28_500 },
    { asset_code: "RTL-FA-0010", name: "Anti-Theft EAS System (12 stores)", category: "Store Equipment", cost: 220_000, useful_life_years: 8, salvage_value: 22_000 },
    { asset_code: "RTL-FA-0011", name: "Head Office Fit-Out — Downtown Dubai", category: "Buildings", cost: 2_400_000, useful_life_years: 10, salvage_value: 240_000 },
    { asset_code: "RTL-FA-0012", name: "Photography Studio + Equipment", category: "Marketing", cost: 340_000, useful_life_years: 7, salvage_value: 34_000 },
    { asset_code: "RTL-FA-0013", name: "Racking + Mezzanine Warehouse System", category: "Warehouse Equipment", cost: 480_000, useful_life_years: 15, salvage_value: 48_000 },
    { asset_code: "RTL-FA-0014", name: "Mannequins + Visual Merchandising Kit — All Stores", category: "Store Equipment", cost: 148_000, useful_life_years: 5, salvage_value: 14_800 },
    { asset_code: "RTL-FA-0015", name: "Toyota Forklift + Order Pickers x3", category: "Warehouse Equipment", cost: 165_000, useful_life_years: 8, salvage_value: 16_500 },
  ],
  treasury: [
    { name: "Emirates NBD — POS Merchant Settlement AED", bank: "Emirates NBD", currency: "AED", opening_balance: 2_800_000 },
    { name: "Al Rajhi Bank — SAR Riyadh Store Revenue", bank: "Al Rajhi Bank", currency: "SAR", opening_balance: 1_680_000 },
    { name: "HSBC — USD Import LC Facility", bank: "HSBC Middle East", currency: "USD", opening_balance: 1_400_000 },
    { name: "Mashreq — Payroll & Operating AED", bank: "Mashreq Bank", currency: "AED", opening_balance: 620_000 },
  ],
};

// ═══ CORE SEED HELPERS ═══════════════════════════════════════════════════

async function seedVendorsCustomers(ctx: Ctx, pack: SectorPack) {
  const { supabase, userId } = ctx;
  const v = pack.vendors.map((x) => ({ ...x, user_id: userId }));
  const c = pack.customers.map((x) => ({ ...x, user_id: userId }));
  const { error: e1 } = await supabase.from("erp_vendors").upsert(v, { onConflict: "user_id,code", ignoreDuplicates: true });
  if (e1) throw new Error(`vendors: ${e1.message}`);
  const { error: e2 } = await supabase.from("erp_customers").upsert(c, { onConflict: "user_id,code", ignoreDuplicates: true });
  if (e2) throw new Error(`customers: ${e2.message}`);
  return { vendors: v.length, customers: c.length };
}

async function seedInventory(ctx: Ctx, pack: SectorPack) {
  const { supabase, userId } = ctx;
  const rows = pack.inventory.map((x) => ({ ...x, user_id: userId }));
  const { error } = await supabase.from("inventory_items").upsert(rows, { onConflict: "user_id,sku", ignoreDuplicates: true });
  if (error) throw new Error(`inventory: ${error.message}`);
  return { inventory: rows.length };
}

async function seedFixedAssets(ctx: Ctx, pack: SectorPack) {
  const { supabase, userId } = ctx;
  const today = new Date();
  const rows = pack.assets.map((x, i) => {
    // Stagger acquisition dates across last 3 years for realistic depreciation
    const d = new Date(today);
    d.setMonth(d.getMonth() - (i * 2 + 6));
    const ageYears = (today.getTime() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
    const depBase = x.cost - x.salvage_value;
    const annualDep = x.useful_life_years > 0 ? depBase / x.useful_life_years : 0;
    const accum = Math.min(depBase, annualDep * ageYears);
    return {
      ...x,
      user_id: userId,
      acquisition_date: d.toISOString().slice(0, 10),
      accumulated_depreciation: Math.round(accum * 100) / 100,
      status: "in_use",
    };
  });
  const { error } = await supabase.from("fixed_assets").upsert(rows, { onConflict: "user_id,asset_code", ignoreDuplicates: true });
  if (error) throw new Error(`fixed_assets: ${error.message}`);
  return { fixed_assets: rows.length };
}

async function seedTreasury(ctx: Ctx, pack: SectorPack) {
  const { supabase, userId } = ctx;
  // Per-sector idempotency: skip account names this user already has.
  const names = pack.treasury.map((x) => x.name);
  const { data: existing } = await supabase
    .from("treasury_accounts")
    .select("name")
    .eq("user_id", userId)
    .in("name", names);
  const have = new Set((existing ?? []).map((r) => r.name));
  const toInsert = pack.treasury.filter((x) => !have.has(x.name));
  if (toInsert.length === 0) return { treasury_accounts: 0, treasury_txns: 0 };
  const accounts = toInsert.map((x) => ({ ...x, user_id: userId, balance: x.opening_balance }));
  const { data: inserted, error } = await supabase.from("treasury_accounts").insert(accounts).select("id,opening_balance");
  if (error || !inserted) throw new Error(`treasury_accounts: ${error?.message}`);

  // Generate 5 realistic transactions per newly-inserted account over past 90 days
  const now = new Date();
  const txns: Array<{ user_id: string; account_id: string; amount: number; direction: string; description: string; tx_date: string }> = [];
  for (const acc of inserted) {
    for (let i = 0; i < 5; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - Math.floor(Math.random() * 90));
      const isIn = Math.random() > 0.55;
      const amt = Math.round((5_000 + Math.random() * 45_000) * 100) / 100;
      txns.push({
        user_id: userId,
        account_id: acc.id,
        amount: amt,
        direction: isIn ? "in" : "out",
        description: isIn
          ? ["Customer payment received", "Interest credit", "Wire transfer received", "Cheque deposit"][i % 4]
          : ["Vendor payment", "Payroll disbursement", "Utility bill", "Bank charges"][i % 4],
        tx_date: d.toISOString().slice(0, 10),
      });
    }
  }
  const { error: e2 } = await supabase.from("treasury_transactions").insert(txns);
  if (e2) throw new Error(`treasury_transactions: ${e2.message}`);
  return { treasury_accounts: accounts.length, treasury_txns: txns.length };
}

async function seedInvoices(ctx: Ctx, pack: SectorPack, prefix: string) {
  const { supabase, userId } = ctx;
  // Vendors + Customers must exist first
  const { data: vendorRows } = await supabase.from("erp_vendors").select("id,code").eq("user_id", userId).in("code", pack.vendors.map((v) => v.code));
  const { data: customerRows } = await supabase.from("erp_customers").select("id,code").eq("user_id", userId).in("code", pack.customers.map((c) => c.code));
  if (!vendorRows?.length || !customerRows?.length) return { ap_invoices: 0, ar_invoices: 0 };

  // AP invoices
  const now = new Date();
  const apRows = vendorRows.slice(0, 10).map((v, i) => {
    const d = new Date(now); d.setDate(d.getDate() - (10 + i * 7));
    const net = Math.round((15_000 + Math.random() * 85_000) * 100) / 100;
    const tax = Math.round(net * 0.05 * 100) / 100;
    return {
      user_id: userId,
      vendor_id: v.id,
      doc_number: `${prefix}-AP-${String(i + 1).padStart(6, "0")}`,
      invoice_date: d.toISOString().slice(0, 10),
      posting_date: d.toISOString().slice(0, 10),
      net_amount: net,
      tax_amount: tax,
      gross_amount: net + tax,
      status: i < 4 ? "paid" : i < 7 ? "open" : "overdue",
      reference: `PO-${prefix}-${String(i + 1).padStart(5, "0")}`,
    };
  });
  const { error: e1 } = await supabase.from("erp_vendor_invoices").upsert(apRows, { onConflict: "user_id,doc_number", ignoreDuplicates: true });
  if (e1) throw new Error(`ap_invoices: ${e1.message}`);

  // AR invoices
  const arRows = customerRows.slice(0, 10).map((c, i) => {
    const d = new Date(now); d.setDate(d.getDate() - (5 + i * 6));
    const net = Math.round((25_000 + Math.random() * 175_000) * 100) / 100;
    const tax = Math.round(net * 0.05 * 100) / 100;
    return {
      user_id: userId,
      customer_id: c.id,
      doc_number: `${prefix}-AR-${String(i + 1).padStart(6, "0")}`,
      invoice_date: d.toISOString().slice(0, 10),
      posting_date: d.toISOString().slice(0, 10),
      net_amount: net,
      tax_amount: tax,
      gross_amount: net + tax,
    };
  });
  const { error: e2 } = await supabase.from("erp_customer_invoices").upsert(arRows, { onConflict: "user_id,doc_number", ignoreDuplicates: true });
  if (e2) throw new Error(`ar_invoices: ${e2.message}`);

  return { ap_invoices: apRows.length, ar_invoices: arRows.length };
}

async function seedSector(ctx: Ctx, pack: SectorPack, prefix: string) {
  const a = await seedVendorsCustomers(ctx, pack);
  const b = await seedInventory(ctx, pack);
  const c = await seedFixedAssets(ctx, pack);
  const d = await seedTreasury(ctx, pack);
  const e = await seedInvoices(ctx, pack, prefix);
  return { ...a, ...b, ...c, ...d, ...e };
}

// ═══ PUBLIC SERVER FUNCTIONS ═════════════════════════════════════════════

const sectorArg = z.object({}).optional();

export const seedManufacturingCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => sectorArg.parse(d))
  .handler(async ({ context }) => seedSector(context, MANUFACTURING, "MFG"));

export const seedRealEstateCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => sectorArg.parse(d))
  .handler(async ({ context }) => seedSector(context, REAL_ESTATE, "RE"));

export const seedContractingCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => sectorArg.parse(d))
  .handler(async ({ context }) => seedSector(context, CONTRACTING, "CON"));

export const seedTradingCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => sectorArg.parse(d))
  .handler(async ({ context }) => seedSector(context, TRADING, "TR"));

export const seedRestaurantCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => sectorArg.parse(d))
  .handler(async ({ context }) => seedSector(context, RESTAURANT, "RST"));

export const seedSchoolCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => sectorArg.parse(d))
  .handler(async ({ context }) => seedSector(context, SCHOOL, "SCH"));

export const seedRetailCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => sectorArg.parse(d))
  .handler(async ({ context }) => seedSector(context, RETAIL, "RTL"));

export const SECTOR_KEYS = [
  "manufacturing", "real_estate", "contracting", "trading", "restaurant", "school", "retail",
] as const;
export type SectorKey = typeof SECTOR_KEYS[number];

/** Run all seven sectors in sequence. Idempotent. */
export const seedAllSectors = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const packs: Array<[string, SectorPack, string]> = [
      ["manufacturing", MANUFACTURING, "MFG"],
      ["real_estate", REAL_ESTATE, "RE"],
      ["contracting", CONTRACTING, "CON"],
      ["trading", TRADING, "TR"],
      ["restaurant", RESTAURANT, "RST"],
      ["school", SCHOOL, "SCH"],
      ["retail", RETAIL, "RTL"],
    ];
    const out: Record<string, { vendors: number; customers: number; inventory: number; fixed_assets: number; treasury_accounts: number; treasury_txns: number; ap_invoices: number; ar_invoices: number }> = {};
    for (const [k, p, pref] of packs) {
      out[k] = await seedSector(context, p, pref);
    }
    return out;
  });
