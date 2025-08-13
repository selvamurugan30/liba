
async function fetchText(path){
  const res = await fetch(path);
  if(!res.ok) throw new Error("HTTP "+res.status);
  return await res.text();
}
// Robust CSV parser with quotes support
function parseCSV(text){
  const rows=[]; let i=0, f='', r=[], q=false;
  while(i<text.length){
    const c=text[i];
    if(q){
      if(c==='"'){
        if(text[i+1]==='"'){ f+='"'; i+=2; continue; }
        q=false; i++; continue;
      } else { f+=c; i++; continue; }
    } else {
      if(c==='"'){ q=true; i++; continue; }
      if(c===','){ r.push(f); f=''; i++; continue; }
      if(c==='\n'){ r.push(f); rows.push(r); r=[]; f=''; i++; continue; }
      if(c==='\r'){ i++; continue; }
      f+=c; i++;
    }
  }
  r.push(f); rows.push(r);
  const clean = rows.filter(x => x.join('').trim().length>0);
  const header = clean[0].map(h => h.trim());
  const data = clean.slice(1).map(row => Object.fromEntries(header.map((h,idx)=>[h, (row[idx]||'').trim()])));
  return {header, data};
}

async function loadBooksData(){
  try{
    const text = await fetchText('data/books.csv');
    return (await parseCSV(text)).data;
  }catch(err){
    // Fallback to embedded JSON
    try{
      const inline = document.getElementById('books-json');
      if(inline){ return JSON.parse(inline.textContent); }
      const res = await fetch('data/books.json');
      return await res.json();
    }catch(e){
      console.error("Unable to load data", e);
      return [];
    }
  }
}

function getParam(name){ return new URLSearchParams(location.search).get(name); }
