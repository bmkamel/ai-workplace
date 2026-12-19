import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export type JobDetails = {
  id: string;
  kind: "internal" | "external";
  titleEn: string;
  titleAr: string;
  company: string;
  location: string | null;
  source: string;
  postedAt: string | null;
  isRemote: boolean;
  applyUrl: string | null;
  description: string | null;
  requirements: string[];
  responsibilities: string[];
  logo: string | null;
};

const inputSchema = z.object({ id: z.string().trim().min(1).max(300), token: z.string().trim().max(200).optional() });

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const TTL_MS = 15 * 60 * 1000;
const cache = new Map<string, { at: number; job: JobDetails | null }>();

/**
 * Returns unified details for a virtual (job_vacancies) or external (JSearch) job.
 */
export const getJobDetails = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => inputSchema.parse(input ?? {}))
  .handler(async ({ data }): Promise<{ job: JobDetails | null; configured: boolean; signInRequired?: boolean }> => {
    if (UUID_RE.test(data.id)) {
      const { data: row, error } = await supabase
        .from("job_vacancies")
        .select(
          "id,title_en,title_ar,description,requirements,responsibilities,posted_at,created_at,status,virtual_companies(name_en,name_ar)",
        )
        .eq("id", data.id)
        .eq("status", "open")
        .maybeSingle();

      if (error || !row) return { job: null, configured: true };

      const company = (row as { virtual_companies?: { name_en: string; name_ar: string } | null })
        .virtual_companies;

      return {
        configured: true,
        job: {
          id: row.id,
          kind: "internal",
          titleEn: row.title_en,
          titleAr: row.title_ar,
          company: company?.name_en ?? "BMK Virtual Company",
          location: null,
          source: "BMK Virtual Market",
          postedAt: row.posted_at ?? row.created_at ?? null,
          isRemote: true,
          applyUrl: null,
          description: row.description,
          requirements: row.requirements ?? [],
          responsibilities: row.responsibilities ?? [],
          logo: null,
        },
      };
    }

    const apiKey = process.env["RAPIDAPI_KEY"];
    if (!apiKey) return { job: null, configured: false };
    // External (paid) job details are only fetched for signed-in learners.
    const { getSignedInUserId } = await import("@/lib/signed-in-caller.server");
    const callerId = await getSignedInUserId();
    if (!callerId) return { job: null, configured: true, signInRequired: true };
    if (!/^[A-Za-z0-9_-]{8,200}$/.test(data.id)) return { job: null, configured: true };
    // Paid lookup binding: only ids this server issued from a search
    // result (signed detail token) may spend a JSearch call.
    const { verifyJobDetailToken } = await import("@/lib/job-detail-token");
    if (!(await verifyJobDetailToken(apiKey, data.id, data.token))) {
      return { job: null, configured: true };
    }
    const { rateLimit } = await import("@/lib/rate-limit");
    if (!rateLimit(`job-details:${callerId}`, 20, 60 * 60 * 1000)) return { job: null, configured: true };

    const hit = cache.get(data.id);
    if (hit && Date.now() - hit.at < TTL_MS) return { job: hit.job, configured: true };

    const url = new URL("https://jsearch.p.rapidapi.com/job-details");
    url.searchParams.set("job_id", data.id);

    const res = await fetch(url, {
      headers: {
        "X-RapidAPI-Key": apiKey,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
      },
    });

    if (!res.ok) {
      console.error(`[JSearch] job-details failed [${res.status}]`);
      if (hit) return { job: hit.job, configured: true };
      return { job: null, configured: true };
    }

    const payload = (await res.json()) as { data?: Array<Record<string, unknown>> };
    const j = payload.data?.[0];
    if (!j) {
      cache.set(data.id, { at: Date.now(), job: null });
      return { job: null, configured: true };
    }

    const highlights = (j["job_highlights"] ?? {}) as Record<string, string[] | undefined>;
    const title = String(j["job_title"] ?? "");

    const job: JobDetails = {
      id: data.id,
      kind: "external",
      titleEn: title,
      titleAr: title,
      company: String(j["employer_name"] ?? ""),
      location: [j["job_city"], j["job_country"]].filter(Boolean).join(", ") || null,
      source: String(j["job_publisher"] ?? "JSearch"),
      postedAt: (j["job_posted_at_datetime_utc"] as string | null) ?? null,
      isRemote: Boolean(j["job_is_remote"]),
      applyUrl: (j["job_apply_link"] as string | null) ?? null,
      description: (j["job_description"] as string | null) ?? null,
      requirements: highlights["Qualifications"] ?? [],
      responsibilities: highlights["Responsibilities"] ?? [],
      logo: (j["employer_logo"] as string | null) ?? null,
    };

    cache.set(data.id, { at: Date.now(), job });
    return { job, configured: true };
  });
