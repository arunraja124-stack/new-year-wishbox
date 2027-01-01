import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const key = context.params.key || "";
  if (!/^[\w.-]+$/.test(key)) return new Response("Bad key", { status: 400 });
  const store = getStore("wishbox-photos");
  const result = await store.getWithMetadata(key, { type: "arrayBuffer" });
  if (!result) return new Response("Not found", { status: 404 });
  return new Response(result.data, {
    headers: {
      "Content-Type": (result.metadata && result.metadata.contentType) || "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Access-Control-Allow-Origin": "*",
    },
  });
};

export const config = { path: "/api/photo/:key" };
