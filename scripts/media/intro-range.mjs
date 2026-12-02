// Only the two public introduction movies are routed through this helper.
export const VIDEO_PATHS = ["/media/career-intro-en.mp4", "/media/career-intro-ar.mp4"];
const MAX_BYTES = 12 * 1024 * 1024;
export async function serveIntro(request, assets) {
  if (!VIDEO_PATHS.includes(new URL(request.url).pathname)) return null;
  if (!["GET", "HEAD"].includes(request.method)) return new Response(null,{status:405,headers:{Allow:"GET, HEAD"}});
  if (!assets?.fetch) return new Response("Video temporarily unavailable",{status:503});
  const url = new URL(request.url); url.search = "";
  const asset = await assets.fetch(new Request(url.toString(),{method:"GET"}));
  if (!asset.ok || !asset.headers.get("content-type")?.toLowerCase().startsWith("video/mp4")) {
    await asset.body?.cancel();
    return new Response("Video unavailable",{status:404});
  }
  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges","bytes");
  headers.set("Cache-Control","public, max-age=3600");
  headers.delete("Content-Encoding");
  headers.delete("Content-Range");
  const range = request.headers.get("Range");
  const ifRange = request.headers.get("If-Range");
  const matches = !ifRange || ifRange === headers.get("ETag") || ifRange === headers.get("Last-Modified");
  if (request.method === "HEAD") {
    await asset.body?.cancel();
    return new Response(null,{status:200,headers});
  }
  if (!range || !matches) return new Response(asset.body,{status:200,headers});
  const declared = headers.get("Content-Length");
  if (declared !== null && (!Number.isSafeInteger(Number(declared)) || Number(declared) > MAX_BYTES)) {
    await asset.body?.cancel();
    return new Response("Invalid media size",{status:503});
  }
  const bytes = await asset.arrayBuffer();
  const size = bytes.byteLength;
  if (size <= 0 || size > MAX_BYTES || (declared !== null && Number(declared) !== size)) {
    return new Response("Invalid media length",{status:503});
  }
  const m = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  let first, last;
  if (m && (m[1] || m[2])) {
    if (!m[1]) { const suffix = Number(m[2]); first = Math.max(0,size-suffix); last=size-1; }
    else { first=Number(m[1]); last=m[2]?Math.min(Number(m[2]),size-1):size-1; }
  }
  if (!Number.isSafeInteger(first) || !Number.isSafeInteger(last) || first<0 || first>=size || last<first) {
    headers.set("Content-Range","bytes */"+size);
    headers.set("Content-Length","0");
    return new Response(null,{status:416,headers});
  }
  headers.set("Content-Range", "bytes "+first+"-"+last+"/"+size);
  headers.set("Content-Length",String(last-first+1));
  return new Response(bytes.slice(first,last+1),{status:206,headers});
}
