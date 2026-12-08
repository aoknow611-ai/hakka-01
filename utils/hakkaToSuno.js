const DICTIONARY_URL = new URL('../data/hakkaDictionary.json', import.meta.url);
let dictionaryPromise;
export function loadHakkaDictionary(){
  if(!dictionaryPromise) dictionaryPromise=fetch(DICTIONARY_URL).then(r=>{if(!r.ok)throw new Error(`客語字典載入失敗 (${r.status})`);return r.json()});
  return dictionaryPromise;
}

const TONE_MARKS={'ˊ':'\u0301','ˋ':'\u0300','ˇ':'\u0309','1':'\u0301','2':'\u0301','3':'\u0300','4':'\u0309','5':'\u0301','6':'\u0300','7':'\u0309','8':'\u0301'};
function placeTone(text,mark='ˊ'){
  const combining=TONE_MARKS[mark]||TONE_MARKS['ˊ'];
  const vowels=[...text.matchAll(/[aeiouư]/gi)];
  if(!vowels.length)return text;
  const at=vowels[vowels.length-1].index, char=text[at];
  return (text.slice(0,at)+char.normalize('NFD').replace(/\p{M}/gu,'')+combining+text.slice(at+1)).normalize('NFC');
}
function transformSyllable(input,{aspiration='cyrillic'}={}){
  let raw=input.toLowerCase().trim();
  if(!raw)return '';
  if(raw==='ng')return '응';
  if(raw==='m')return '음';
  if(raw==='n')return '은';
  if(/^sii/.test(raw))return 'sư';
  if(raw==='vun')return 'บún';
  if(raw==='ud')return 'búd';
  if(raw==='od')return 'sód';
  if(raw==='ug')return 'búg';
  const toneMatch=raw.match(/([ˊˋˇ1-8])$/),tone=toneMatch?.[1]||'ˊ';
  raw=raw.replace(/[ˊˋˇ1-8]$/,'');
  raw=raw.replace(/ph/g,aspiration==='bhh'?'bhh':'пh');
  raw=raw.replace(/tsh/g,'цh');
  raw=raw.replace(/k(?=[iey])/g,'ґ');
  raw=raw.replace(/ieu/g,'yeu').replace(/ien/g,'ien').replace(/iang/g,'yang').replace(/ian/g,'yan').replace(/ion/g,'yon').replace(/ie/g,'ie').replace(/ia/g,'ia');
  raw=placeTone(raw,tone);
  return raw;
}
export function convertSyllable(syllable,options={}){
  const text=syllable.trim();
  if(!text)return {source:syllable,pinyin:'',suno:'',status:'ok'};
  if(/^[\p{Script=Han}]+$/u.test(text))return {source:text,pinyin:'',suno:text,status:'pending'};
  return {source:text,pinyin:text,suno:transformSyllable(text,options),status:'ok'};
}
function longestAt(text,index,dictionary){
  const keys=[...Object.keys(dictionary.words||{}),...Object.keys(dictionary.characters||{})].sort((a,b)=>b.length-a.length);
  return keys.find(k=>text.startsWith(k,index));
}
export function convertText(input,{dialect='four',spelling='cyrillic',dictionary,custom={}}={}){
  if(!dictionary)throw new Error('轉換需要客語拼音字典');
  const text=String(input??''), result=[];
  // Already-entered romanization is treated syllable by syllable.
  if(/[A-Za-z]/.test(text)&&!/[\p{Script=Han}]/u.test(text)){
    for(const token of text.split(/(\s+|[-,，。!?！？;；])/).filter(Boolean)){
      if(/^\s+$/.test(token)||/^[\-,，。!?！？;；]$/.test(token)){result.push({source:token,pinyin:token,suno:token,status:'ok'});continue}
      const saved=custom[token]||custom[token.toLowerCase()],pronunciation=typeof saved==='string'?saved:saved?.suno;result.push({...convertSyllable(token,{aspiration:spelling}),...(pronunciation?{suno:pronunciation}: {})});
    }
    return result;
  }
  let i=0;
  while(i<text.length){
    if(/\s/.test(text[i])){result.push({source:text[i],pinyin:text[i],suno:text[i],status:'ok'});i++;continue}
    if(/[-,，。!?！？;；:：\[\]()]/.test(text[i])){result.push({source:text[i],pinyin:text[i],suno:text[i],status:'ok'});i++;continue}
    const key=longestAt(text,i,dictionary);
    if(key){const reading=dictionary.words[key]||dictionary.characters[key],roman=reading[dialect]||reading.four||'';const syllables=roman.split(/\s+/).filter(Boolean),saved=custom[key],savedPron=typeof saved==='string'?saved:saved?.suno,continues=i+key.length<text.length&&!/[\s,，。!?！？;；:：\])]/.test(text[i+key.length]);if(savedPron){result.push({source:key,pinyin:roman,suno:savedPron,status:'ok',boundary:continues});i+=key.length;continue}for(let n=0;n<syllables.length;n++){const syllableResult=convertSyllable(syllables[n],{aspiration:spelling});result.push({...syllableResult,source:key,status:'ok',boundary:n<syllables.length-1||continues})}i+=key.length;continue}
    const char=[...text.slice(i)][0];result.push({source:char,pinyin:'',suno:char,status:'pending'});i+=char.length;
  }
  return result;
}
export function formatSuno(input,options={}){
  const converted=convertText(input,options);
  const saved=options.custom?.[String(input??'')],override=typeof saved==='string'?saved:saved?.suno;
  return {text:override||converted.map(x=>x.suno+(x.boundary?' ':'' )).join(''),segments:converted,hasPending:converted.some(x=>x.status==='pending')};
}
