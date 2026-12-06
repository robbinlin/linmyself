const fs=require('fs'); const j=require('/home/user/lab/concepts.json');
const md=(v,d=0)=>{ if(v==null) return ''; if(typeof v==='string') return v; if(Array.isArray(v)) return v.map(x=> typeof x==='string' ? '- '+x : '- '+md(x,d+1).replace(/\n/g,'\n  ')).join('\n'); return Object.entries(v).map(([k,x])=> typeof x==='string' ? `**${k}:** ${x}` : `**${k}:**\n${md(x,d+1)}`).join('\n\n'); };
const names=['jury chair (awards lens)','the client lens (林彥光 himself)','engineering lens'];
// JUDGES.md
let J='# JUDGES — what three independent judges said about six concepts\n\nSix concept teams pitched; three judges scored them (awards jury chair, the client himself as a lens, an engineer). Five of the six concepts independently found the same idea: **the photo he chose shows him doing his own motto — 鏟雪 = 清資料 — and 光, the last character of his name, is the pay-off.**\n\nRead the advice; it is binding where CONTRACT.md repeats it and strong guidance elsewhere.\n\n';
j.verdicts.forEach((v,i)=>{ J+=`\n## Advice from the ${names[i]}\n\n${v.advice_to_builders}\n`; });
J+='\n\n# Ideas worth stealing, per concept (any build may take them if they obey its own law)\n';
j.concepts.forEach(c=>{ J+=`\n## From ${c.name}\n`; const seen=new Set(); j.verdicts.forEach(v=>{ const s=v.scores.find(s=>s.concept===c.name)||v.scores.find(s=>c.name.includes(s.concept)||s.concept.includes(c.name.slice(0,6))); if(!s) return; (s.ideas_worth_stealing||[]).forEach(x=>{ const k=x.slice(0,40); if(!seen.has(k)){seen.add(k); J+=`- ${x}\n`;} }); }); });
fs.writeFileSync('/home/user/lab/JUDGES.md',J);
// SPEC.md
const map={ 'a-poster':'一鏟一面', 'b-snow':'清到發光', 'c-play':'黃鏟子 The Yellow Shovel（' };
for(const [key,needle] of Object.entries(map)){
  const c=j.concepts.find(c=>c.name.includes(needle)); if(!c) throw new Error('no concept '+needle);
  let S=fs.readFileSync(`/home/user/lab/builds/${key}/DIRECTOR.md`,'utf8');
  S+='\n\n---\n\n# APPENDIX 1 — what the judges said about this concept (their fatal flaws are your checklist)\n';
  j.verdicts.forEach((v,i)=>{ const s=v.scores.find(s=>s.concept.includes(needle)||s.concept===c.name); if(!s) return; S+=`\n## ${names[i]} — score ${s.score}\n\n${s.reasoning}\n\n**Fatal flaws they named:**\n${(s.fatal_flaws||[]).map(x=>'- '+x).join('\n')}\n`; });
  S+='\n\n---\n\n# APPENDIX 2 — the original concept pitch, in full (reference only; the director\'s page above wins on any conflict, and CONTRACT.md wins over both)\n\n';
  S+=`## ${c.name}\n\n`+Object.entries(c).filter(([k])=>k!=='name').map(([k,v])=>`### ${k}\n\n${md(v)}`).join('\n\n');
  fs.writeFileSync(`/home/user/lab/builds/${key}/SPEC.md`,S);
  console.log(key, c.name, fs.statSync(`/home/user/lab/builds/${key}/SPEC.md`).size);
}
console.log('JUDGES.md', fs.statSync('/home/user/lab/JUDGES.md').size);
