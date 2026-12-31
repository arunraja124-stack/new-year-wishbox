exports.handler = async (event) => {
  const id = (event.queryStringParameters || {}).id || "";
  if (!/^[\w-]{10,}$/.test(id)) {
    return { statusCode: 400, body: "Bad id" };
  }
  const urls = [
    `https://drive.google.com/thumbnail?id=${id}&sz=w1600`,
    `https://lh3.googleusercontent.com/d/${id}=w1600`,
    `https://drive.google.com/uc?export=view&id=${id}`,
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url, { redirect: "follow" });
      const type = res.headers.get("content-type") || "";
      if (res.ok && type.startsWith("image/")) {
        const buf = Buffer.from(await res.arrayBuffer());
        return {
          statusCode: 200,
          headers: {
            "Content-Type": type,
            "Cache-Control": "public, max-age=86400",
            "Access-Control-Allow-Origin": "*",
          },
          body: buf.toString("base64"),
          isBase64Encoded: true,
        };
      }
    } catch (e) { /* try next */ }
  }
  return { statusCode: 404, body: "Photo not accessible. Set Drive sharing to Anyone with the link." };
};
