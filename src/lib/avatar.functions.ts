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

    return { avatar_url: signed.signedUrl, path };
  });

const UploadInput = z.object({
  contentType: z.enum(["image/png", "image/jpeg", "image/webp"]),
  base64: z.string().min(4).max(7_500_000),
});

function validatedAvatarBytes(contentType: "image/png" | "image/jpeg" | "image/webp", base64: string) {
  const bytes = Buffer.from(base64, "base64");
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw new Error("Invalid avatar size");

  const png = bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]));
  const jpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const webp = bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
  const matches = contentType === "image/png" ? png : contentType === "image/jpeg" ? jpeg : webp;
  if (!matches) throw new Error("Avatar content does not match declared image type");
  return bytes;
}

export const uploadAvatar = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UploadInput.parse(d))
  .handler(async ({ data, context }) => {
    const bytes = validatedAvatarBytes(data.contentType, data.base64);
    const ext = data.contentType === "image/png" ? "png" : data.contentType === "image/jpeg" ? "jpg" : "webp";
    const path = `${context.userId}/upload-${Date.now()}.${ext}`;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: upErr } = await supabaseAdmin.storage
      .from("avatars")
      .upload(path, bytes, { contentType: data.contentType, upsert: false });
    if (upErr) throw new Error(`Avatar upload failed: ${upErr.message}`);

    const { data: signed, error: signErr } = await supabaseAdmin.storage
      .from("avatars")
      .createSignedUrl(path, 60 * 60 * 24);
    if (signErr || !signed) throw new Error(`Avatar signing failed: ${signErr?.message}`);

    const { error: updErr } = await context.supabase
      .from("profiles")
      .update({ avatar_url: signed.signedUrl })
      .eq("id", context.userId);
    if (updErr) throw new Error(`Profile update failed: ${updErr.message}`);

    return { avatar_url: signed.signedUrl };
  });

const SaveInput = z.object({ path: z.string().min(1) });

export const saveUploadedAvatar = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => SaveInput.parse(d))
  .handler(async ({ data, context }) => {
    if (!data.path.startsWith(`${context.userId}/`)) {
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

    return { avatar_url: signed.signedUrl };
  });
