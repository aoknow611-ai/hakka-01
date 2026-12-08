import { vocabulary } from '../data/vocabulary.js';

const $ = (selector, root=document) => root.querySelector(selector);
const STORE = 'hakka-suno-pronunciation-v1';
const DEFAULTS = {
  '天光':{four:'tyen-gwong',hailu:'tyen-gong'},'你好':{four:'ngi-ho',hailu:'ngi-ho'},
  '感謝':{four:'gam-chia',hailu:'gam-chia'},'山歌':{four:'san-go',hailu:'san-go'},
  '思念':{four:'sii-ngiam',hailu:'si-ngiam'},'回家':{four:'fui-ga',hailu:'fui-ga'},
  '日頭':{four:'ngid-teu',hailu:'ngid-teu'},'月光':{four:'ngied-gong',hailu:'ngied-gong'},
  '屋下':{four:'vuk-ha',hailu:'vuk-ha'},'風行':{four:'fung-hang',hailu:'fung-hang'}
};
const TAGS=['[Soft Vocal]','[Harmonies]','[Acoustic Break]','[Build Up]'];
const SECTIONS=['[Intro]','[Verse 1]','[Pre-Chorus]','[Chorus]','[Verse 2]','[Bridge]','[Outro]'];
let lastOutput, mode='compare', dialect='four', spelling='roman';
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function readDict(){try{return {...DEFAULTS,...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch{return {...DEFAULTS}}}
function writeDict(dict){localStorage.setItem(STORE,JSON.stringify(dict))}
function syllabify(line){
  const dict=readDict(), keys=Object.keys(dict).sort((a,b)=>b.length-a.length);
  let rest=line, pieces=[];
  while(rest){const hit=keys.find(k=>rest.startsWith(k));if(hit){pieces.push({han:hit,pron:dict[hit][dialect]||dict[hit].four||hit});rest=rest.slice(hit.length);continue}
    const first=[...rest][0]; if(/\\s/.test(first)){pieces.push({han:first,pron:' '});rest=rest.slice(first.length);continue}
    const known=Object.values(dict).find(v=>v.char===first);pieces.push({han:first,pron:known?.[dialect]||known?.four||first});rest=rest.slice(first.length);
  }
  return pieces;
}
function transliterate(pieces){return pieces.map(p=>{
  let text=p.pron;
  if(spelling==='kana') text=text.toLowerCase().replace(/ng/g,'ング').replace(/ch/g,'チ').replace(/sh/g,'シ').replace(/si/g,'シ').replace(/ii/g,'イー').replace(/a/g,'ア').replace(/e/g,'エ').replace(/i/g,'イ').replace(/o/g,'オ').replace(/u/g,'ウ').replace(/-/g,'・');
  if(spelling==='mix') text=text.toLowerCase().replace(/ng/g,'ng').replace(/ch/g,'ch').replace(/ii/g,'ii');
  return text;
}).join(spelling==='kana'?' ':' ')}
function songLines(idea){
 const raw=($('.lyric-draft',idea)?.textContent||'').split(/\n/).map(x=>x.trim()).filter(Boolean);
 const line=i=>raw[i%Math.max(raw.length,1)]||'天光慢慢開';
 return [
  {tag:'[Intro]',text:'(Instrumental, warm acoustic guitar)'},
  {tag:'[Verse 1]',text:line(0)},
  {tag:'[Pre-Chorus]',text:line(1)},
  {tag:'[Chorus]',text:line(2)},
  {tag:'[Verse 2]',text:line(1)},
  {tag:'[Bridge]',text:line(2)},
  {tag:'[Outro]',text:'(Instrumental, gentle fade)'}
 ];
}
function mount(idea){
 if(!idea||idea===lastOutput)return;lastOutput=idea;
 const draft=$('.lyric-draft',idea), plan=$('.ai-plan',idea);if(!draft||!plan)return;
 const lyrics=document.createElement('section');lyrics.className='suno-lyrics';lyrics.innerHTML=`<div class="suno-head"><div><span class="suno-kicker">SUNO LYRIC WORKSPACE</span><h4>歌詞拼音與諧音轉寫</h4><p>諧音是可編輯的發音草稿；實際咬字請依腔調聆聽校正。</p></div><button type="button" class="copy-suno">複製 Suno 專用歌詞</button></div><div class="suno-controls"><label>客語腔調<select class="dialect"><option value="four">四縣腔</option><option value="hailu">海陸腔</option></select></label><label>諧音拼寫<select class="spelling"><option value="roman">英文＋羅馬字近似</option><option value="kana">日文片假名輔助</option><option value="mix">多語混合諧音</option></select></label><div class="mode-switch"><button type="button" data-mode="compare" class="selected">顯示對照</button><button type="button" data-mode="suno">純 Suno 發音</button></div></div><div class="suno-lines"></div><div class="pronunciation-dict"><details><summary>Pronunciation Tweaker｜自訂發音字典</summary><form class="pron-form"><label>客語字詞<input name="word" required placeholder="例如：天光"></label><label>四縣近似拼法<input name="four" required placeholder="例如：tyen-gwong"></label><label>海陸近似拼法<input name="hailu" placeholder="選填；預設沿用四縣"></label><button type="submit">儲存發音</button></form><div class="dict-entries"></div></details></div>`;
 draft.insertAdjacentElement('afterend',lyrics);
 const tagbox=document.createElement('div');tagbox.className='suno-tag-helper';tagbox.innerHTML=`<h4>Suno Style Prompt 與 Meta Tags</h4><p>選取唱腔／段落標籤後，插入到上方 Suno 歌詞格式。</p><div class="tag-options">${TAGS.map(t=>`<label><input type="checkbox" value="${t}"> ${t}</label>`).join('')}</div><button type="button" class="insert-tags">插入已選標籤</button>`;
 plan.insertAdjacentElement('beforebegin',tagbox);
 const render=()=>{
  const lines=songLines(idea), container=$('.suno-lines',lyrics),dict=readDict();
  container.innerHTML=lines.map((item,i)=>{if(item.text.startsWith('(Instrumental'))return `<article class="suno-line"><h5>${item.tag}</h5><div class="suno-col"><span>伴奏提示</span><div class="instrumental-edit" contenteditable="true" data-index="${i}">${escapeHtml(item.text)}</div></div></article>`;
   const pieces=syllabify(item.text),roman=transliterate(pieces),han=escapeHtml(item.text),pron=escapeHtml(roman),phon=pieces.map(x=>vocabulary.find(v=>v.term===x.han)?.[dialect]||'（待校對）').join(' ');
   return `<article class="suno-line" data-index="${i}"><h5>${item.tag}</h5><div class="suno-columns ${mode==='suno'?'suno-only':''}"><div class="suno-col han-col"><span>客語漢字 · ${dialect==='four'?'四縣腔':'海陸腔'}</span><div>${han}</div></div><div class="suno-col pinyin-col"><span>拼音校對 · ${dialect==='four'?'四縣':'海陸'}</span><div>${escapeHtml(phon)}</div></div><div class="suno-col pronunciation-col"><span>發音拼寫 · 點擊可微調</span><div class="pron-edit" contenteditable="true" spellcheck="false" data-index="${i}">${pron}</div></div></div></article>`;
  }).join('');
  container.querySelectorAll('.pron-edit').forEach(el=>el.addEventListener('blur',()=>{const line=songLines(idea)[Number(el.dataset.index)];const edited=el.textContent.trim();if(line?.text&&edited){const d=readDict();d[line.text]={...(d[line.text]||{}),[dialect]:edited};writeDict(d);renderDict()}}));
  container.querySelectorAll('.instrumental-edit').forEach(el=>el.addEventListener('input',()=>{}));
 };
 const renderDict=()=>{const host=$('.dict-entries',lyrics),d=readDict(),entries=Object.entries(d).filter(([k])=>!DEFAULTS[k]);host.innerHTML=entries.length?entries.map(([w,v])=>`<div>${escapeHtml(w)} → ${escapeHtml(v.four||'—')} / ${escapeHtml(v.hailu||v.four||'—')}</div>`).join(''):'<small>尚無自訂詞條；編輯歌詞發音後會自動記錄。</small>'};
 render();renderDict();
 $('.dialect',lyrics).onchange=e=>{dialect=e.target.value;render()};$('.spelling',lyrics).onchange=e=>{spelling=e.target.value;render()};
 lyrics.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;lyrics.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('selected',x===b));render()});
 $('.pron-form',lyrics).onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget)),d=readDict();d[f.word]={four:f.four,hailu:f.hailu||f.four};writeDict(d);e.currentTarget.reset();render();renderDict()};
 $('.copy-suno',lyrics).onclick=()=>{const text=songLines(idea).map((item,i)=>{const edit=lyrics.querySelector(`[data-index="${i}"].pron-edit`)||lyrics.querySelector(`[data-index="${i}"].instrumental-edit`);const pieces=transliterate(syllabify(item.text));return `${item.tag}\n${edit?.textContent.trim()||pieces}`}).join('\n\n');const meta=$('.suno-meta-line span',lyrics)?.textContent.trim();navigator.clipboard.writeText(meta?`${meta}\n\n${text}`:text).then(()=>toast('已複製 Suno 專用歌詞')).catch(()=>fallbackCopy(meta?`${meta}\n\n${text}`:text))};
 $('.insert-tags',tagbox).onclick=()=>{const chosen=[...tagbox.querySelectorAll('input:checked')].map(x=>x.value);if(!chosen.length){toast('請先選擇要插入的標籤');return}const tagLine=document.createElement('div');tagLine.className='suno-meta-line';tagLine.innerHTML=`<b>[Suno Meta Tags]</b><span contenteditable="true">${chosen.join(' ')}</span>`;lyrics.insertBefore(tagLine,lyrics.querySelector('.suno-lines'));toast('已插入可編輯的 Meta Tags')};
}
function fallbackCopy(text){const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();document.execCommand('copy');t.remove();toast('已複製 Suno 專用歌詞')}
function toast(text){const el=$('#toast');if(el){el.textContent=text;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}}
export function initSuno(){const target=$('#idea-output');if(!target)return;new MutationObserver(()=>mount(target.querySelector('.generated-idea'))).observe(target,{childList:true,subtree:true});mount(target.querySelector('.generated-idea'))}
