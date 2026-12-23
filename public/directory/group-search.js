/* Site previews are public, versioned and independent. No raw queries in catalog requests. */
(() => {
  const el = id => document.getElementById(id);
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (cn,en) => zh ? cn : en;
  const form = el('kc-form'), field = el('kc-q'), scope = el('kc-scope');
  const results = el('kc-groups'), status = el('kc-status'), langLink = document.querySelector('[data-language-switch]');
  const switchPath = langLink.pathname, label = el('kc-transfer');
  const sites = [...document.querySelectorAll('a[data-site-search]')].map(a => ({
    id:a.dataset.siteSearch, url:a.pathname, title:a.textContent.trim(), link:a, local:a.dataset.siteSearch !== 'modeling-class'
  }));
  const create = (tag,cls,text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text!=null) node.textContent = text;
    return node;
  };
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
  const address = (path,q,site='') => {
    const params = new URLSearchParams();
    if(q) params.set('q',q);
    if(site) params.set('site',site);
    return path + (params.size ? '?'+params.toString() : '');
  };
  function sync() {
    const q=field.value.trim();
    langLink.href=address(switchPath,q,scope.value);
    for(const site of sites) {
      site.link.href=site.local ? address(site.url,q) : site.url;
      if(site.local) site.link.setAttribute('aria-label',q ?
        t('到'+site.title+'搜尋「'+q+'」','Search '+site.title+' for “'+q+'”') : site.title);
    }
    label.textContent=q ? t('按站名繼續搜尋「'+q+'」。建模班直接開啟課程目錄。','Continue with “'+q+'” on a site, or browse the modelling courses.') :
      t('亦可直接進入分站。','You can also go straight to a site.');
  }
  const cache=new Map();
  function catalogue(id) {
    if(cache.has(id))return cache.get(id);
    const control=new AbortController(), timeout=setTimeout(()=>control.abort(),8500);
    const prefix='/'+id+'/', locale=zh?'zh':'en';
    const work=fetch(prefix+(zh?'zh/':'')+'search/preview.json',{
      credentials:'omit',referrerPolicy:'no-referrer',signal:control.signal,redirect:'error'
    }).then(async response=>{
      if(!response.ok)throw Error('Missing catalogue');
      const obj=await response.json();
      if(obj.schema!==1||obj.site!==id||obj.lang!==locale||!obj.revision||
         !Array.isArray(obj.rows)||!obj.rows.length)throw Error('Invalid catalogue');
      const seen=new Set();
      return obj.rows.map(row=>{
        if(!Array.isArray(row)||row.length!==4||!row.every(v=>typeof v==='string'))throw Error('Invalid row');
        const [url,title,description]=row;
        const target=new URL(url,location.origin);
        if(!url.startsWith(prefix)||target.origin!==location.origin||!target.pathname.startsWith(prefix)||
           /\/(?:records|my-learning|teacher|reading-list|answers?|solutions?)(?:\/|$)/i.test(decodeURIComponent(target.pathname))||
           !title.trim()||seen.has(url))throw Error('Invalid destination');
        seen.add(url);
        const code=target.pathname.match(/\/questions\/([^/]+)\/?$/)?.[1]||'';
        return {url,title,description,h:normalize(title),d:normalize(description),code};
      });
    }).catch(err=>{cache.delete(id);throw err}).finally(()=>clearTimeout(timeout));
    cache.set(id,work);
    return work;
  }
  const matching=(rows,query)=>{
    const words=query.split(' ');
    return rows.filter(r=>r.code===query||words.every(w=>r.h.includes(w)||r.d.includes(w)))
      .map(r=>({r,score:r.h===query?4:r.h.includes(query)?3:words.every(w=>r.h.includes(w))?2:1}))
      .sort((a,b)=>b.score-a.score).map(x=>x.r);
  };
  let revision=0;
  function remember(link){
    if(!results.childElementCount)return;
    const expanded=[...results.querySelectorAll('button[aria-expanded=true]')].map(b=>b.dataset.site);
    history.replaceState({...history.state,expanded,top:scrollY,hit:link&&results.contains(link)?link.getAttribute('href'):null},'');
  }
  function run(restore=false){
    const token=++revision, query=field.value.trim(), q=normalize(query);
    const stored=restore?history.state:null;
    sync();
    results.replaceChildren();
    results.dataset.ready='false';
    results.hidden=!q;
    el('kc-samples').hidden=!!q;
    status.textContent='';
    if(!q){results.dataset.ready='true';return}
    const group=sites.filter(s=>!scope.value||scope.value===s.id);
    let completed=0,failed=0,total=0,first=false;
    // Don't move a result the reader may already be interacting with when a larger
    // catalogue arrives. A slow or missing site may hold later groups for at most 450 ms.
    let streaming=false;
    const reveal=()=>{
      let waiting=false;
      for(const section of results.children){
        if(section.dataset.pending)waiting=true;
        section.hidden=!section.childElementCount||(waiting&&!streaming);
        if(!first&&!section.hidden&&section.querySelector('ol')){first=true;performance.mark('first-group')}
      }
    };
    const unlock=setTimeout(()=>{if(token===revision){streaming=true;reveal()}},450);
    const update=()=>{
      const all=completed===group.length;
      if(!all){
        status.textContent=t('已搜尋 '+completed+' / '+group.length+' 站…','Searched '+completed+' of '+group.length+' sites…');
        return;
      }
      status.textContent=total?t('標題及摘要相符 · '+total+' 項',total+' title or summary matches'):
        failed?t('搜尋未完成。請重試或直接進入分站。','Search incomplete. Retry or open a site directly.'):
        t('找不到相符的標題或摘要。可以試用較短的關鍵字，或到分站搜尋內文。','No matching titles or summaries. Try fewer words or search within a site.');
      if(failed&&total)status.textContent+=t(' · '+failed+' 站暫時無法載入',' · '+failed+' unavailable');
      if(failed===group.length)status.textContent=t('暫時未能載入目錄。請重試或使用分站入口。','Catalogues unavailable. Retry or use the site links.');
      results.dataset.ready='true';
      clearTimeout(unlock);
      performance.mark('all-groups');
      if(stored)requestAnimationFrame(()=>{
        if(token!==revision)return;
        if(stored.hit)[...results.querySelectorAll('a')].find(a=>a.getAttribute('href')===stored.hit)?.focus({preventScroll:true});
        if(stored.top)window.scrollTo(0,stored.top);
      });
    };
    update();
    for(const site of group){
      const box=create('section','kc-preview');
      box.id='group-'+site.id;
      results.append(box);
      const heading=()=>create('h2',null,site.title);
      const deep=()=>{
        const link=create('a','kc-deep',site.local?t('到站內搜尋','Search this site'):t('瀏覽課程','Browse courses'));
        link.href=site.local?address(site.url,query):site.url;
        link.setAttribute('aria-label',site.title+' · '+link.textContent);
        return link;
      };
      async function load(retry=false){
        if(retry){streaming=true;completed--;failed--;results.dataset.ready='false';update()}
        box.dataset.pending='1';
        box.hidden=true;
        try{
          const rows=matching(await catalogue(site.id),q);
          if(token!==revision)return;
          total+=rows.length;
          if(rows.length){
            box.hidden=false;
            const header=create('div','kc-group-head'), h=heading();
            h.append(create('small',null,zh?rows.length+' 項':String(rows.length)));
            header.append(h,deep());
            const list=create('ol','kc-matches');list.id='hits-'+site.id;
            box.replaceChildren(header,list);
            let shown=0;
            function append(n){
              for(const row of rows.slice(shown,n)){
                const item=create('li'), a=create('a',null,row.title);
                a.href=row.url;
                if(row.code&&row.description)a.setAttribute('aria-label',row.title+' · '+row.description);
                item.append(a);
                if(row.description)item.append(create('p',null,row.description));
                list.append(item);
              }
              shown=Math.min(n,rows.length);
            }
            const open=stored?.expanded?.includes(site.id);
            append(open?rows.length:3);
            if(rows.length>3){
              const expand=create('button','kc-expand');
              expand.type='button';
              expand.setAttribute('aria-controls',list.id);
              expand.dataset.site=site.id;
              const toggle=()=>{
                const full=shown===rows.length;
                expand.setAttribute('aria-expanded',String(full));
                expand.textContent=full?t('收起','Show less'):t('展開其餘 '+(rows.length-3)+' 項','Show '+(rows.length-3)+' more');
              };
              expand.onclick=()=>{
                if(shown===rows.length){
                  while(list.children.length>3)list.lastElementChild.remove();
                  shown=3;
                  expand.focus({preventScroll:true});
                  if(expand.getBoundingClientRect().top<0)box.scrollIntoView({block:'start'});
                }else{
                  append(rows.length);
                  list.children[3].querySelector('a').focus({preventScroll:true});
                }
                toggle();remember();
              };
              toggle();box.append(expand);
            }
          }else if(retry||group.length===1){
            box.hidden=false;box.replaceChildren(heading(),create('p',null,t('沒有相符的標題或摘要。','No matching titles or summaries.')),deep());
          }
        }catch{
          if(token!==revision)return;
          failed++;box.hidden=false;
          const button=create('button','kc-retry',t('重試','Retry'));
          button.type='button';button.onclick=()=>load(true);
          box.replaceChildren(heading(),create('p',null,t('暫時未能搜尋','Search temporarily unavailable')),button,deep());
        }
        if(token!==revision)return;
        delete box.dataset.pending;
        completed++;reveal();update();
        if(retry)box.querySelector('a,button')?.focus({preventScroll:true});
      }
      load();
    }
  }
  function submit(){
    const url=address(location.pathname,field.value.trim(),scope.value);
    if(location.pathname+location.search!==url){
      remember();history.pushState({},'',url);
    }
    run();
  }
  function read(){
    const params=new URLSearchParams(location.search);
    field.value=params.get('q')||'';
    scope.value=sites.some(s=>s.id===params.get('site'))?params.get('site'):'';
    run(true);
  }
  form.addEventListener('submit',e=>{e.preventDefault();submit()});
  field.addEventListener('input',sync);
  field.addEventListener('search',()=>{if(!field.value)submit()});
  scope.addEventListener('change',submit);
  document.addEventListener('click',e=>{const a=e.target.closest('a');if(a)remember(a)});
  window.addEventListener('popstate',read);
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
  read();
})();
