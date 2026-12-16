import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Vendor master (XK01)
export const createVendor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        code: z.string().min(1),
        name: z.string().min(2),
        tax_id: z.string().optional(),
        country: z.string().optional(),
        payment_terms: z.string().default("NET30"),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error, data: row } = await context.supabase
      .from("erp_vendors")
      .insert({ ...data, user_id: context.userId })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

// Customer master (XD01)
export const createCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        code: z.string().min(1),
        name: z.string().min(2),
        tax_id: z.string().optional(),
        country: z.string().optional(),
        credit_limit: z.number().default(0),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error, data: row } = await context.supabase
      .from("erp_customers")
      .insert({ ...data, user_id: context.userId })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

// Seed realistic demo master data (vendors + customers) for current user — idempotent
export const seedSapDemoData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    // Fictional training master data for company code 1000 — invented
    // names and tax numbers, never real companies.
    const vendors = [
      {
        code: "V100001",
        name: "Desert Falcon Trading LLC",
        tax_id: "100000000000001",
        country: "AE",
        payment_terms: "NET30",
      },
      {
        code: "V100002",
        name: "Palm Oasis Supplies LLC",
        tax_id: "100000000000002",
        country: "AE",
        payment_terms: "NET45",
      },
      {
        code: "V100003",
        name: "North Dune Logistics LLC",
        tax_id: "300000000000003",
        country: "SA",
        payment_terms: "NET60",
      },
      {
        code: "V100004",
        name: "Blue Harbor Equipment LLC",
        tax_id: "100000000000004",
        country: "AE",
        payment_terms: "NET30",
      },
      {
        code: "V100005",
        name: "Cedar Gate Industrial LLC",
        tax_id: "300000000000005",
        country: "SA",
        payment_terms: "NET45",
      },
    ];
    const customers = [
      {
        code: "C200001",
        name: "Coral Bay Retail LLC",
        tax_id: "100000000000101",
        country: "AE",
        credit_limit: 500000,
      },
      {
        code: "C200002",
        name: "Sahara Gate Hotels LLC",
        tax_id: "300000000000102",
        country: "SA",
        credit_limit: 1000000,
      },
      {
        code: "C200003",
        name: "Oasis Food Delivery LLC",
        tax_id: "100000000000103",
        country: "AE",
        credit_limit: 250000,
      },
      {
        code: "C200004",
        name: "Nile Bridge Telecom LLC",
        tax_id: "EG000000104",
        country: "EG",
        credit_limit: 300000,
      },
      {
        code: "C200005",
        name: "Marina Mall Retail LLC",
        tax_id: "100000000000105",
        country: "AE",
        credit_limit: 400000,
      },
    ];
    const vIn = vendors.map((v) => ({ ...v, user_id: userId }));
    const cIn = customers.map((c) => ({ ...c, user_id: userId }));
    const { error: e1 } = await supabase
      .from("erp_vendors")
      .upsert(vIn, { onConflict: "user_id,code", ignoreDuplicates: true });
    if (e1) throw new Error(e1.message);
    const { error: e2 } = await supabase
      .from("erp_customers")
      .upsert(cIn, { onConflict: "user_id,code", ignoreDuplicates: true });
    if (e2) throw new Error(e2.message);
    return { vendors: vendors.length, customers: customers.length };
  });
