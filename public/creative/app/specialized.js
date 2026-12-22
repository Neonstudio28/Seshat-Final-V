(() => {
  const types=['sheet','doc','website','email','code'];
  let mounted, host;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function mount(state,save) {
    const workspace=document.querySelector('#workspace'), project=state.project;
    if(!workspace || !types.includes(project?.type)) return;
    const page=project.pages[state.currentPage];
    if(mounted===page && host?.isConnected) return;
    host?.remove(); mounted=page;
    const type=project.type;
    const model=page.specialized ||= type==='sheet'?{cells:{}}:type==='doc'?{html:'<h1>Untitled document</h1><p>Start writing here.</p>'}:type==='code'?{code:'<h1>Hello, world</h1>\n<p>Edit this page.</p>'}:{blocks:[{title:'Your headline',body:'Add your message here.',link:''}]};
    host=document.createElement('section');host.className='specialized-editor';workspace.appendChild(host);
    workspace.classList.add('has-specialized');
    const bar=document.createElement('div'),body=document.createElement('div');
    bar.className='specialized-bar';body.className='specialized-body';host.append(bar,body);
    const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;bar.append(b);return b;};
    const download=(name,text,mime)=>{const url=URL.createObjectURL(new Blob([text],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);};
    const key=(r,c)=>String.fromCharCode(65+c)+(r+1);
    function val(k,seen=new Set()) {
      let raw=model.cells[k]||'';
      if(!raw.startsWith('=')) return raw;
      if(seen.has(k)) return '#CYCLE';
      const next=new Set(seen);next.add(k);
      let expr=raw.slice(1).toUpperCase().replace(/SUM\(([A-Z])(\d+):([A-Z])(\d+)\)/g,(_,a,b,c,d)=>{
        let n=0;for(let r=+b-1;r<+d&&r<100;r++)for(let col=a.charCodeAt(0)-65;col<=c.charCodeAt(0)-65&&col<12;col++)n+=Number(val(key(r,col),next))||0;return String(n);
      }).replace(/[A-Z]\d+/g,k=>String(Number(val(k,next))||0));
      if(!/^[\d. +*/()\-]+$/.test(expr)) return '#ERROR';
      let i=0;const skip=()=>{while(expr[i]===' ')i++;};
      const factor=()=>{skip();if(expr[i]==='-'){i++;return -factor();}if(expr[i]==='('){i++;const n=sum();skip();if(expr[i++]!==')')throw 0;return n;}const m=expr.slice(i).match(/^(?:\d+\.?\d*|\.\d+)/);if(!m)throw 0;i+=m[0].length;return +m[0];};
      const product=()=>{let n=factor();skip();while(expr[i]==='*'||expr[i]==='/'){const op=expr[i++],v=factor();n=op==='*'?n*v:n/v;skip();}return n;};
      const sum=()=>{let n=product();skip();while(expr[i]==='+'||expr[i]==='-'){const op=expr[i++],v=product();n=op==='+'?n+v:n-v;skip();}return n;};
      try{const n=sum();return i===expr.length&&Number.isFinite(n)?String(n):'#ERROR';}catch{return '#ERROR';}
    }
    if(type==='sheet'){
      let active='A1';const label=document.createElement('strong'),input=document.createElement('input'),grid=document.createElement('table');
      input.className='sheet-formula';input.placeholder='Value or formula';grid.className='sheet-grid';bar.append(label,input);body.append(grid);
      const draw=()=>{label.textContent=active;input.value=model.cells[active]||'';
        grid.innerHTML='<thead><tr><th></th>'+Array.from({length:12},(_,c)=>'<th>'+String.fromCharCode(65+c)+'</th>').join('')+'</tr></thead><tbody>'+Array.from({length:100},(_,r)=>'<tr><th>'+(r+1)+'</th>'+Array.from({length:12},(_,c)=>{const k=key(r,c);return '<td tabindex="0" data-cell="'+k+'" class="'+(k===active?'selected':'')+'">'+esc(val(k))+'</td>';}).join('')+'</tr>').join('')+'</tbody>';};
      const select=k=>{active=k;draw();grid.querySelector('[data-cell="'+k+'"]')?.focus();};
      const commit=()=>{model.cells[active]=input.value;save();draw();};
      input.onchange=commit;input.onkeydown=e=>{if(e.key==='Enter'){commit();grid.querySelector('[data-cell="'+active+'"]')?.focus();}};
      grid.onclick=e=>{if(e.target.dataset.cell)select(e.target.dataset.cell);};
      grid.ondblclick=e=>{if(e.target.dataset.cell){input.focus();input.select();}};
      grid.onkeydown=e=>{const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
        if(d){e.preventDefault();const r=+active.slice(1)-1+d[0],c=active.charCodeAt(0)-65+d[1];if(r>=0&&r<100&&c>=0&&c<12)select(key(r,c));}
        else if(e.key==='Enter'||e.key==='F2'){e.preventDefault();input.focus();input.select();}
        else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey){e.preventDefault();input.value=e.key;input.focus();}};
      grid.onpaste=e=>{const text=e.clipboardData.getData('text/plain');if(!text)return;e.preventDefault();const r=+active.slice(1)-1,c=active.charCodeAt(0)-65;text.trimEnd().split(/\r?\n/).forEach((row,dr)=>row.split('\t').forEach((v,dc)=>{if(r+dr<100&&c+dc<12)model.cells[key(r+dr,c+dc)]=v;}));save();draw();};
      button('Fill down',()=>{const r=+active.slice(1);if(r<100){model.cells[active[0]+(r+1)]=(model.cells[active]||'').replace(/([A-Z])(\d+)/g,(_,c,n)=>c+(+n+1));save();draw();}});
      button('Sort column',()=>{const c=active.charCodeAt(0)-65,rows=Array.from({length:100},(_,r)=>Array.from({length:12},(_,j)=>model.cells[key(r,j)]||''));rows.sort((a,b)=>!a[c]?1:!b[c]?-1:a[c].localeCompare(b[c],undefined,{numeric:true}));model.cells={};rows.forEach((row,r)=>row.forEach((v,c)=>{if(v)model.cells[key(r,c)]=v;}));save();draw();});
      button('Export CSV',()=>download('sheet.csv',Array.from({length:100},(_,r)=>Array.from({length:12},(_,c)=>'"'+val(key(r,c)).replace(/"/g,'""')+'"').join(',')).join('\n'),'text/csv'));draw();
    } else if(type==='doc'){
      const editor=document.createElement('div');editor.className='rich-document';editor.contentEditable='true';editor.innerHTML=model.html;body.append(editor);
      for(const [label,cmd,arg] of [['Heading','formatBlock','h1'],['Paragraph','formatBlock','p'],['Bold','bold'],['Italic','italic'],['List','insertUnorderedList']]){
        const b=button(label,()=>{editor.focus();document.execCommand(cmd,false,arg);model.html=editor.innerHTML;save();});b.onmousedown=e=>e.preventDefault();
      }
      editor.oninput=()=>{model.html=editor.innerHTML;save();};editor.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));};
      button('Export HTML',()=>download('document.html',model.html,'text/html'));
    } else if(type==='code'){
      const editor=document.createElement('textarea'),preview=document.createElement('iframe');editor.className='code-source';editor.value=model.code;preview.className='code-preview';preview.title='Code preview';preview.setAttribute('sandbox','');preview.srcdoc=model.code;body.append(editor,preview);
      editor.oninput=()=>{model.code=editor.value;preview.srcdoc=model.code;save();};button('Export HTML',()=>download('design.html',model.code,'text/html'));
    } else {
      const controls=document.createElement('div'),preview=document.createElement('div');controls.className='block-controls';preview.className='block-preview';body.append(controls,preview);
      const html=()=>model.blocks.map(b=>'<article><h2>'+esc(b.title)+'</h2><p>'+esc(b.body)+'</p>'+(b.link?'<a href="'+esc(b.link)+'">Learn more</a>':'')+'</article>').join('');
      const drawPreview=()=>{preview.innerHTML=html();};
      const draw=()=>{controls.innerHTML='';model.blocks.forEach((block,i)=>{const card=document.createElement('fieldset');card.innerHTML='<legend>Block '+(i+1)+'</legend>'+['title','body','link'].map(k=>'<label>'+k+'<input data-key="'+k+'" value="'+esc(block[k])+'"></label>').join('')+'<button>Remove</button>';controls.append(card);card.oninput=e=>{if(e.target.dataset.key){block[e.target.dataset.key]=e.target.value;drawPreview();save();}};card.querySelector('button').onclick=()=>{model.blocks.splice(i,1);save();draw();};});drawPreview();};
      button('Add block',()=>{model.blocks.push({title:'New section',body:'',link:''});save();draw();});
      button('Export HTML',()=>download(type+'.html','<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:16px system-ui;max-width:760px;margin:auto;padding:24px}article{padding:24px;border-bottom:1px solid #ddd}</style>'+html(),'text/html'));
      const size=document.createElement('select');size.innerHTML='<option>Desktop</option><option>Mobile</option>';bar.append(size);size.onchange=()=>preview.style.maxWidth=size.value==='Mobile'?'360px':'760px';draw();
    }
  }
  window.SheshatSpecialized={mount};
})();