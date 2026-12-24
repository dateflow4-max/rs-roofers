const fs = require("fs");
const toks = ["RS Roofing", "Kampala", "Uganda", "aresroofing", "UGX"];
for (const f of fs.readdirSync(".")) {
  if (!/\.(html|js|css|txt|xml|json)$/.test(f)) continue;
  const s = fs.readFileSync(f, "utf8");
  s.split(/\r?\n/).forEach((l, i) => {
    if (toks.some((t) => l.includes(t))) console.log(f + ":" + (i + 1) + " :: " + l.trim().slice(0, 150));
  });
}
