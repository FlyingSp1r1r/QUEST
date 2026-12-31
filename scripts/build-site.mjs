// Builds the public website of onesacredquest.com from the design source in site/threshold:
// writes public/home/index.html and the Oracle's facts in src/content/site-oracle.json.
// Run: npm run build:site
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Set to true once the prices of the Mirror, the Private Quest and the Circle are approved.
const ALL_PRICES_APPROVED = false;

const API = "https://klliblkipgeotxnyohjb.supabase.co";
const KEY = "sb_publishable_d7-2goa_k2dIkNQrzuQEbQ_LS4DR0Ed";
let s = readFileSync("site/threshold/index.html", "utf8");
const swap = (a, b) => {
  if (s.split(a).length !== 2) throw new Error(`Expected exactly one: ${a.slice(0, 80)}`);
  s = s.replace(a, () => b);
};
const cut = (from, to, b = "") => {
  const i = s.indexOf(from), j = s.indexOf(to, i);
  if (i < 0 || j < 0) throw new Error(`Missing: ${from.slice(0, 60)}`);
  const out = s.slice(i, j);
  s = s.slice(0, i) + b + s.slice(j);
  return out;
};

cut('<meta name="claude:search"', '<meta name="viewport"', `<meta name="description" content="Know thyself. Unlock your full potential. A private journey through ten gates, crossed one at a time, with a Master Guide beside you.">
<link rel="canonical" href="https://onesacredquest.com/">
<meta property="og:type" content="website">
<meta property="og:title" content="The Quest">
<meta property="og:description" content="Unlock your full potential. The only way out is in.">
<meta property="og:url" content="https://onesacredquest.com/">
<meta property="og:image" content="https://onesacredquest.com/home/img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
`);
swap("</style>", ".trap{position:absolute;left:-9999px}\n</style>");
swap("Preview: the device connections are planned for the app and not built yet.", "We are building these connections into the app. Until then, tell us what you wear and we read it with you.");
cut('    <p class="note">Preview: Victor’s own words', "  </div>\n</section>\n\n<section class=\"band\" id=\"people\">");
swap("<br><strong>Preview: the prices of the Mirror, the Private Quest and the Circle are proposals, not yet approved.</strong>", "");
swap("For the gut and the liver, with check-ins from your practitioner.", "Simple food, with check-ins from your practitioner.");
swap("<details><summary>Do I need to believe", "<details><summary>What happens to what I write here?</summary><p>Your request is kept in a private database that only Victor and the Quest team can read. If you ask Victor to delete it, it is deleted.</p></details>\n    <details><summary>Do I need to believe");
swap('<p class="note">Preview: this form does not send anything yet.</p>', '<label class="trap" aria-hidden="true">Leave this empty<input id="site" name="site" tabindex="-1" autocomplete="off"></label>\n    <p class="note" id="note" role="status">Your words go only to Victor and the Quest team.</p>');
for (const [id, max] of [["who", 120], ["reach", 200], ["friend", 120]]) swap(`<input id="${id}"`, `<input id="${id}" maxlength="${max}"`);
swap('<textarea id="seek"', '<textarea id="seek" maxlength="3000"');

if (!ALL_PRICES_APPROVED) {
  swap('<p class="amt">AED 18,500</p><p class="usd">about USD 5,000, six weeks</p>', '<p class="usd">six weeks, price shared in conversation</p>');
  swap('<p class="amt">from AED 240,000</p><p class="usd">about USD 65,000, four people a year</p>', '<p class="usd">four people a year, price shared in conversation</p>');
  swap('<p class="amt">AED 18,000 a year</p><p class="usd">for those who have completed the Quest</p>', '<p class="usd">for those who have completed the Quest</p>');
}

// The Oracle: its facts stay on the server, the page only asks /api/concierge.
const TEN = new Function(`const LG='Your Master Guide',PH='Your physician',TH='Your therapist',CO='The Council';${/const TEN=\[[\s\S]*?\]\]\];/.exec(s)[0]}return TEN`)();
let facts = cut("const brief=()=>`", "\nconst line=").slice("const brief=()=>`".length, -2);
facts = facts.replace(/\$\{TEN\.map[\s\S]*?\.join\('\\n'\)\}/, () => TEN.map((g, i) => `Gate ${i + 1}, ${g[1]} (${g[0]}): ${g[2]} ${g[4].map((t) => t.join(": ")).join(" ")} Opened by ${g[3]}.`).join("\n"));
facts = facts.replace("Proposed, not final: the Mirror", "The Mirror");
if (!ALL_PRICES_APPROVED) facts = facts.replace(/ The Mirror AED 18,500[^.]*\./, " The Mirror (six weeks), the Private Quest and the Circle: their prices are shared in the conversation with Victor.");
facts = facts.replace("They choose what is shared and can stop at any time.", "They choose what is shared and can stop at any time. The connections to these devices are still being built.");
if (facts.includes("${") || facts.includes("Proposed")) throw new Error("Oracle facts are incomplete");
writeFileSync("src/content/site-oracle.json", JSON.stringify({ system: facts }, null, 2) + "\n");

cut("(async()=>{try{sample=window.claude", "\n", "fetch('/api/concierge').then(r=>r.json()).then(j=>{sample=j.live}).catch(()=>{});");
swap("line('or','I am here, at any hour. What would you like to know?')", "line('or',sample?'I am here, at any hour. What would you like to know?':'My living voice opens soon. For now I hold a few written answers. What would you like to know?')");
swap("<span>An AI guide, awake at any hour</span>", "<span>The concierge of the Quest</span>");
cut("    const msgs=[{role:'user'", "  }catch(e)", `    const r=await fetch('/api/concierge',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:h})});if(!r.ok)throw 0;
    const d=new TextDecoder(),rd=r.body.getReader();for(let c;!(c=await rd.read()).done;){text+=d.decode(c.value,{stream:true});out.textContent=text;$('#log').scrollTop=1e6}
    text=text.trim();if(!text)throw 0;
`);
swap("catch(e){if(e&&e.code==='not_granted')sample=null;text=written(q)}", "catch(e){text=written(q)}");

// The request form
cut("$('#ask').addEventListener('submit'", "let glowBoost=0;", `$('#ask').addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,v=id=>$(id).value.trim(),b=$('#send');if(b.disabled)return;
  if(!v('#who')||!v('#reach')||!v('#seek')){$('#note').textContent='Please fill in your name, how to reach you, and why now.';return}
  b.disabled=true;
  try{
    if(!v('#site')){
      const r=await fetch('${API}/rest/v1/requests',{method:'POST',headers:{apikey:'${KEY}','content-type':'application/json',prefer:'return=minimal'},
        body:JSON.stringify({want:$('#want-call').checked?'Book a conversation':'Request a Key',name:v('#who'),contact:v('#reach'),heard_from:$('#from').value,friend:$('#from').value==='friend'?v('#friend')||null:null,why:v('#seek'),brings:$('#carry').hidden?null:$('#carry').textContent})});
      if(!r.ok)throw new Error(r.status);
    }
    $('#done').textContent=\`Thank you, \${v('#who').split(/\\s+/)[0]}. Your request has reached the door. Victor will read it.\`;$('#done').hidden=false;f.hidden=true;$('#done').focus({preventScroll:true});glowBoost=1;bell(3);
  }catch(x){$('#note').textContent='Your request did not go through. Nothing is lost, please try again in a moment.';b.disabled=false}
});

`);
cut('<script type="module">const h=self.claude', "</body>");
s = s.replaceAll('src="img/', 'src="/home/img/').replaceAll("(preview only) ", "").replace("live where Claude is available, otherwise written answers", "live when the server has a key, otherwise written answers");
for (const w of ["Preview", "preview", "proposal", "claude", "discount", ...(ALL_PRICES_APPROVED ? [] : ["18,500", "240,000", "18,000"])]) if (s.includes(w)) throw new Error(`Still mentions ${w}`);

mkdirSync("public/home/img", { recursive: true });
for (const f of ["victor-face.jpg", "victor-portrait.jpg", "share.jpg"]) cpSync(`site/threshold/img/${f}`, `public/home/img/${f}`);
writeFileSync("public/home/index.html", s);
console.log("public/home/index.html", s.length);
