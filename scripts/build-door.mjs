// Builds public/door/index.html, the first public version of onesacredquest.com, from the full
// preview in site/threshold: the 3D descent and the request form, without the parts that still
// need approval (prices, devices, Oracle, medical wording). Run: npm run build:door
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const URL_ = "https://klliblkipgeotxnyohjb.supabase.co";
const KEY = "sb_publishable_d7-2goa_k2dIkNQrzuQEbQ_LS4DR0Ed";
let s = readFileSync("site/threshold/index.html", "utf8");
const swap = (a, b) => {
  if (s.split(a).length !== 2) throw new Error(`Expected exactly one: ${a.slice(0, 80)}`);
  s = s.replace(a, () => b);
};
const cut = (from, to, b = "") => {
  const i = s.indexOf(from), j = s.indexOf(to, i);
  if (i < 0 || j < 0) throw new Error(`Missing: ${from.slice(0, 60)}`);
  s = s.slice(0, i) + b + s.slice(j);
};

cut('<meta name="claude:search"', '<meta name="viewport"', '<meta name="description" content="Know thyself. A private journey through ten gates, crossed one at a time.">\n<link rel="canonical" href="https://onesacredquest.com/">\n<meta property="og:title" content="The Quest">\n<meta property="og:description" content="The only way out is in.">\n<meta property="og:url" content="https://onesacredquest.com/">\n');
cut("  <nav>", '  <a class="l cta"', '  <a class="l" id="have" href="https://quest-one-eta.vercel.app/login">I have a Key</a>\n');
swap("</style>", "@media(max-width:560px){#have{display:none}}\n.trap{position:absolute;left:-9999px}\n</style>");
swap('<a class="quiet" href="#plain">Skip to the details</a>', '<a class="quiet" href="#request">Go straight to the door</a>');
swap("with a Master Guide, physicians and therapists beside you.", "with a Master Guide beside you.");
cut('<div id="plain">', '<section class="film long" id="inward">');
cut('    <p class="carry"', '    <button class="btn" id="send">', '    <label class="trap" aria-hidden="true">Leave this empty<input id="site" name="site" tabindex="-1" autocomplete="off"></label>\n');
swap('<p class="note">Preview: this form does not send anything yet.</p>', '<p class="note" id="note" role="status">Your words go only to Victor and the Quest team.</p>');
cut('<button class="pill"', "<footer>");
swap("The Quest is a preparation programme and does not replace medical care.", "The Quest does not replace medical care.");
cut("  const pl=$('#plain')", "  const vh=innerHeight;\n  pins", "  $('header').classList.toggle('solid',$('#request').getBoundingClientRect().top<-30);\n");
cut("const c=$('#plain').getBoundingClientRect()", "\n", "");
cut("const LG=", "let glowBoost=0;", `const friendRow=()=>{$('#friend-row').hidden=$('#from').value!=='friend'};
$('#from').addEventListener('change',friendRow);
$('#ask').addEventListener('change',()=>{$('#send').textContent=$('#want-call').checked?'Book a conversation':'Request a Key'});
$('#ask').addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,v=id=>$(id).value.trim(),b=$('#send');if(b.disabled)return;
  if(!v('#who')||!v('#reach')||!v('#seek')){$('#note').textContent='Please fill in your name, how to reach you, and why now.';return}
  b.disabled=true;
  try{
    if(!v('#site')){
      const r=await fetch('${URL_}/rest/v1/requests',{method:'POST',headers:{apikey:'${KEY}','content-type':'application/json',prefer:'return=minimal'},
        body:JSON.stringify({want:$('#want-call').checked?'Book a conversation':'Request a Key',name:v('#who'),contact:v('#reach'),heard_from:$('#from').value,friend:$('#from').value==='friend'?v('#friend')||null:null,why:v('#seek')})});
      if(!r.ok)throw new Error(r.status);
    }
    $('#done').textContent=\`Thank you, \${v('#who').split(/\\s+/)[0]}. Your request has reached the door. Victor will read it.\`;$('#done').hidden=false;f.hidden=true;$('#done').focus({preventScroll:true});glowBoost=1;bell(3);
  }catch(x){$('#note').textContent='Your request did not go through. Nothing is lost, please try again in a moment.';b.disabled=false}
});
const own=/^#key-([a-z]+(?:-[a-z]+)*)$/i.exec(location.hash);
if(own){const n=own[1].split('-').map(w=>w[0].toUpperCase()+w.slice(1).toLowerCase()).join(' ');$('#greet').textContent=\`\${n}, someone has left this door open for you.\`;$('#who').value=n}
`);
cut('<script type="module">const h=self.claude', "</body>");
for (const [id, max] of [["who", 120], ["reach", 200], ["friend", 120]]) swap(`<input id="${id}"`, `<input id="${id}" maxlength="${max}"`);
swap('<textarea id="seek"', '<textarea id="seek" maxlength="3000"');
s = s.replaceAll('src="img/', 'src="/door/img/');
for (const w of ["AED", "Preview", "physician", "Oracle", "claude"]) if (s.includes(w)) throw new Error(`Still mentions ${w}`);

mkdirSync("public/door/img", { recursive: true });
cpSync("site/threshold/img/victor-face.jpg", "public/door/img/victor-face.jpg");
writeFileSync("public/door/index.html", s);
console.log("public/door/index.html", s.length);
