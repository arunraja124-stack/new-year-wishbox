exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "POST only" };
  let data;
  try { data = JSON.parse(event.body || "{}"); } catch (e) { return { statusCode: 400, body: "Bad JSON" }; }
  const b64 = (data.image || "").split(",").pop();
  if (!b64 || b64.length > 4000000) return { statusCode: 400, body: "Bad image" };
  const buf = Buffer.from(b64, "base64");
  const errors = [];

  async function postForm(url, fields) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) {
      if (v === "__FILE__") fd.append(k, new Blob([buf], { type: "image/jpeg" }), "wishbox-photo.jpg");
      else fd.append(k, v);
    }
    const res = await fetch(url, { method: "POST", body: fd });
    const text = await res.text();
    return { status: res.status, text };
  }

  const attempts = [
    async () => {
      const r = await postForm("https://uguu.se/upload", { "files[]": "__FILE__" });
      const j = JSON.parse(r.text);
      const url = j && j.files && j.files[0] && j.files[0].url;
      if (!url) throw new Error("uguu " + r.status);
      return { url, temporary: true };
    },
    async () => {
      const r = await postForm("https://litterbox.catbox.moe/resources/internals/api.php",
        { reqtype: "fileupload", time: "72h", fileToUpload: "__FILE__" });
      const m = r.text.trim().match(/https:\/\/litter\.catbox\.moe\/[\w.-]+/);
      if (!m) throw new Error("litterbox " + r.status + " " + r.text.slice(0, 80));
      return { url: m[0], temporary: true };
    },
    async () => {
      const r = await postForm("https://catbox.moe/user/api.php",
        { reqtype: "fileupload", fileToUpload: "__FILE__" });
      const m = r.text.trim().match(/https:\/\/files\.catbox\.moe\/[\w.-]+/);
      if (!m) throw new Error("catbox " + r.status + " " + r.text.slice(0, 80));
      return { url: m[0] };
    },
    async () => {
      const r = await postForm("https://pomf.lain.la/upload.php", { "files[]": "__FILE__" });
      const j = JSON.parse(r.text);
      const url = j && j.files && j.files[0] && j.files[0].url;
      if (!url) throw new Error("pomf " + r.status);
      return { url };
    },
  ];

  for (const attempt of attempts) {
    try {
      const result = await attempt();
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify(result),
      };
    } catch (e) { errors.push(String(e && e.message || e)); }
  }
  return {
    statusCode: 502,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ error: "All hosts failed", details: errors }),
  };
};
