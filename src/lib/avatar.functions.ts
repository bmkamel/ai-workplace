import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const GenInput = z.object({
  prompt: z.string().min(3).max(500).optional(),
  style: z.enum(["professional", "creative", "friendly", "executive"]).default("professional"),
});

const STYLE_PROMPTS: Record<string, string> = {
  professional: "Professional corporate headshot, business attire, neutral office background, soft studio lighting, friendly confident expression",
  creative: "Modern creative professional headshot, smart casual attire, warm colorful background, natural lighting, approachable smile",
  friendly: "Warm friendly headshot, casual professional attire, soft outdoor background, golden hour lighting, genuine smile",
  executive: "Executive corporate portrait, formal business suit, dark elegant background, dramatic studio lighting, confident expression",
};


/** Deletes the caller's previous avatar files so links to replaced photos stop working. */
async function removeOldAvatars(userId: string, keepPath: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: files } = await supabaseAdmin.storage.from("avatars").list(userId, { limit: 100 });
  const stale = (files ?? []).map((f) => `${userId}/${f.name}`).filter((p) => p !== keepPath);
  if (stale.length) await supabaseAdmin.storage.from("avatars").remove(stale);
}

export const generateAvatar = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => GenInput.parse(d))
  .handler(async ({ data, context }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const basePrompt = data.prompt?.trim() || STYLE_PROMPTS[data.style];
    const fullPrompt = `${basePrompt}. Square 1:1 aspect ratio, centered face, high quality photorealistic portrait, suitable for a professional profile avatar.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3.1-flash-image",
        messages: [{ role: "user", content: fullPrompt }],
        modalities: ["image", "text"],
      }),
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      if (res.status === 429) throw new Error("تم تجاوز حد الاستخدام، حاول لاحقاً.");
      if (res.status === 402) throw new Error("نفدت الأرصدة. أضف رصيداً من إعدادات المنصة.");
      throw new Error(`AI gateway error: ${res.status} ${txt.slice(0, 200)}`);
    }

    const json = await res.json();
    const b64 = json?.data?.[0]?.b64_json;
    if (!b64) throw new Error("لم يتم توليد صورة.");

    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const path = `${context.userId}/avatar-${Date.now()}.png`;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: upErr } = await supabaseAdmin.storage
      .from("avatars")
      .upload(path, bytes, { contentType: "image/png", upsert: true });
    if (upErr) throw new Error(`فشل رفع الصورة: ${upErr.message}`);

    const { data: signed, error: signErr } = await supabaseAdmin.storage
      .from("avatars")
      .createSignedUrl(path, 60 * 60 * 24 * 365);
    if (signErr || !signed) throw new Error(`فشل إنشاء الرابط: ${signErr?.message}`);

    const { error: updErr } = await context.supabase
      .from("profiles")
      .update({ avatar_url: signed.signedUrl })
      .eq("id", context.userId);
    if (updErr) throw new Error(`فشل حفظ الملف: ${updErr.message}`);

    await removeOldAvatars(context.userId, path);
    return { avatar_url: signed.signedUrl, path };
  });

const SaveInput = z.object({ path: z.string().min(1) });

export const saveUploadedAvatar = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => SaveInput.parse(d))
  .handler(async ({ data, context }) => {
    if (!data.path.startsWith(`${context.userId}/`) || data.path.includes("..") || data.path.split("/").length !== 2) {
      throw new Error("مسار غير صالح.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error: signErr } = await supabaseAdmin.storage
      .from("avatars")
      .createSignedUrl(data.path, 60 * 60 * 24 * 365);
    if (signErr || !signed) throw new Error(`فشل إنشاء الرابط: ${signErr?.message}`);

    const { error: updErr } = await context.supabase
      .from("profiles")
      .update({ avatar_url: signed.signedUrl })
      .eq("id", context.userId);
    if (updErr) throw new Error(`فشل حفظ الملف: ${updErr.message}`);

    await removeOldAvatars(context.userId, data.path);
    return { avatar_url: signed.signedUrl };
  });
