import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const store = getStore("wishbox-gifts");
  if (req.method === "POST") {
    let data;
    try { data = await req.json(); } catch { return new Response("Bad JSON", { status: 400 }); }
    const clean = {
      to: String(data.to || "").slice(0, 70),
      from: String(data.from || "").slice(0, 70),
      caption: String(data.caption || "").slice(0, 70),
      letter: String(data.letter || "").slice(0, 1200),
      lock: !!data.lock,
      photos: Array.isArray(data.photos) ? data.photos.slice(0, 10).map(String) : [],
    };
    const code = Math.random().toString(36).slice(2, 8);
    await store.setJSON(code, clean);
    return Response.json({ code });
  }
  const code = context.params.code || "";
  if (!/^[a-z0-9]{4,12}$/.test(code)) return new Response("Bad code", { status: 400 });
  const data = await store.get(code, { type: "json" });
  if (!data) return new Response("Not found", { status: 404 });
  return Response.json(data);
};

export const config = { path: ["/api/gift", "/api/gift/:code"] };
