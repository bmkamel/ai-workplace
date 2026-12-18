import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type ExternalJob = {
  id: string;
  title: string;
  company: string;
  location: string;
  source: string;
  postedAt: string | null;
  isRemote: boolean;
  applyUrl: string;
  logo: string | null;
  /** Server-issued token binding this id to a paid detail lookup. */
  detailToken: string;
};

const inputSchema = z.object({
  query: z.string().trim().min(2).max(120).default("accountant"),
  country: z.string().trim().min(2).max(2).default("ae"),
});

const TTL_MS = 15 * 60 * 1000;
const cache = new Map<string, { at: number; jobs: ExternalJob[] }>();

/**
 * Fetches real vacancies from JSearch (RapidAPI), which aggregates
 * LinkedIn, Indeed, Google Jobs, Glassdoor, ZipRecruiter and more.
 * Responses are cached in-process for 15 minutes per query.
 */
export const searchExternalJobs = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => inputSchema.parse(input ?? {}))
  .handler(async ({ data }): Promise<{ jobs: ExternalJob[]; configured: boolean; cached: boolean; signInRequired?: boolean }> => {
    const apiKey = process.env["RAPIDAPI_KEY"];
    if (!apiKey) return { jobs: [], configured: false, cached: false };
    // The paid job-search API is only used for signed-in learners.
    const { getSignedInUserId } = await import("@/lib/signed-in-caller.server");
    const callerId = await getSignedInUserId();
    if (!callerId) return { jobs: [], configured: true, cached: false, signInRequired: true };
    const { rateLimit } = await import("@/lib/rate-limit");
    if (!rateLimit(`external-jobs:${callerId}`, 20, 60 * 60 * 1000)) {
      return { jobs: [], configured: true, cached: false };
    }

    const key = `${data.query.toLowerCase()}|${data.country.toLowerCase()}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < TTL_MS) {
      return { jobs: hit.jobs, configured: true, cached: true };
    }

    const url = new URL("https://jsearch.p.rapidapi.com/search");
    url.searchParams.set("query", `${data.query} in ${data.country}`);
    url.searchParams.set("page", "1");
    url.searchParams.set("num_pages", "1");
    url.searchParams.set("country", data.country.toLowerCase());
    url.searchParams.set("date_posted", "week");

    const res = await fetch(url, {
      headers: {
        "X-RapidAPI-Key": apiKey,
        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
      },
    });

    if (!res.ok) {
      const body = await res.text();
      console.error(`[JSearch] request failed [${res.status}]: ${body}`);
      if (hit) return { jobs: hit.jobs, configured: true, cached: true };
      throw new Error(`Job search failed [${res.status}]`);
    }

    const payload = (await res.json()) as {
      data?: Array<Record<string, unknown>>;
    };

    const { signJobDetailToken } = await import("@/lib/job-detail-token");
    const jobs: ExternalJob[] = await Promise.all((payload.data ?? []).slice(0, 24).map(async (j, i) => ({
      id: String(j["job_id"] ?? `job-${i}`),
      detailToken: await signJobDetailToken(apiKey, String(j["job_id"] ?? `job-${i}`)),
      title: String(j["job_title"] ?? ""),
      company: String(j["employer_name"] ?? ""),
      location: [j["job_city"], j["job_country"]].filter(Boolean).join(", "),
      source: String(j["job_publisher"] ?? "JSearch"),
      postedAt: (j["job_posted_at_datetime_utc"] as string | null) ?? null,
      isRemote: Boolean(j["job_is_remote"]),
      applyUrl: String(j["job_apply_link"] ?? ""),
      logo: (j["employer_logo"] as string | null) ?? null,
    })));

    cache.set(key, { at: Date.now(), jobs });
    return { jobs, configured: true, cached: false };
  });
