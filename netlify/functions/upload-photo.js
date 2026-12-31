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
    async () => {
      const r = await postForm("https://envs.sh", { file: "__FILE__" });
      const m = r.text.trim().match(/https:\/\/[^\s]+/);
      if (!m) throw new Error("envs " + r.status + " " + r.text.slice(0, 80));
      return { url: m[0] };
    },
    async () => {
      const r = await postForm("https://x0.at", { file: "__FILE__" });
      const m = r.text.trim().match(/https:\/\/[^\s]+/);
      if (!m) throw new Error("x0 " + r.status + " " + r.text.slice(0, 80));
      return { url: m[0] };
    },
    async () => {
      const r = await postForm("https://ttm.sh", { file: "__FILE__" });
      const m = r.text.trim().match(/https:\/\/[^\s]+/);
      if (!m) throw new Error("ttm " + r.status + " " + r.text.slice(0, 80));
      return { url: m[0] };
    },
    async () => {
      const r = await postForm("https://fars.ee", { file: "__FILE__" });
      const m = r.text.trim().match(/https:\/\/[^\s]+/);
      if (!m) throw new Error("farsee " + r.status + " " + r.text.slice(0, 80));
      return { url: m[0] };
    },
    async () => {
      const r = await postForm("https://tmp.ninja/upload.php", { "files[]": "__FILE__" });
      const j = JSON.parse(r.text);
      const url = j && j.files && j.files[0] && j.files[0].url;
      if (!url) throw new Error("tmpninja " + r.status + " " + r.text.slice(0, 80));
      return { url, temporary: true };
    },
    async () => {
      const bin = "wishbox" + Math.random().toString(36).slice(2, 12);
      const name = "wishbox-photo.jpg";
      const res = await fetch(`https://filebin.net/${bin}/${name}`, {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: buf,
      });
      if (!res.ok) throw new Error("filebin " + res.status);
      return { url: `https://filebin.net/${bin}/${name}`, temporary: true };
    },
    async () => {
      const srv = await (await fetch("https://api.gofile.io/servers")).json();
      const server = srv && srv.data && srv.data.servers && srv.data.servers[0] && srv.data.servers[0].name;
      if (!server) throw new Error("gofile no server");
      const fd = new FormData();
      fd.append("file", new Blob([buf], { type: "image/jpeg" }), "wishbox-photo.jpg");
      const res = await fetch(`https://${server}.gofile.io/contents/uploadfile`, { method: "POST", body: fd });
      const j = await res.json();
      const url = j && j.data && j.data.directLink;
      if (!url) throw new Error("gofile " + res.status);
      return { url, temporary: true };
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
