import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  let data;
  try { data = await req.json(); } catch { return new Response("Bad JSON", { status: 400 }); }
  const b64 = String(data.image || "").split(",").pop();
  if (!b64 || b64.length > 4000000) return new Response("Bad image", { status: 400 });
  const buf = Buffer.from(b64, "base64");
  const key = Date.now().toString(36) + Math.random().toString(36).slice(2, 10) + ".jpg";
  const store = getStore("wishbox-photos");
  await store.set(key, buf, { metadata: { contentType: "image/jpeg" } });
  return Response.json({ url: "/api/photo/" + key });
};

export const config = { path: "/api/store-photo" };
