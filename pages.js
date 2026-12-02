/* PPP Lab content views. Content is taken from the laboratory's published website. */
(function () {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const data = () => window.LAB_DATA || {};
  const assets = () => window.LAB_ASSETS || {};
  const authorKey = name => String(name || '').normalize('NFKC').replace(/[\s.\-\u2010-\u2015]/g,'').toLowerCase();
  const authorInitials = name => {
    const parts=String(name || '').trim().split(/\s+/), surname=parts.pop();
    return parts.join(' ').split(/[\s\-\u2010-\u2015]+/).filter(Boolean).map(part=>part[0].toUpperCase()+'.').join(' -')+' '+surname;
  };
  const authorStyles = new Map();
  const principalInvestigator=data().professor || {};
  const labAuthors=[{englishName:principalInvestigator.name,name:principalInvestigator.nameKo,kind:'pi'},...(data().members || []).map(member=>({...member,kind:'member'}))];
  labAuthors.forEach(author=>{
    if(!author.englishName)return;
    const initials=authorInitials(author.englishName);
    [author.name,author.englishName,initials].filter(Boolean).forEach(alias=>authorStyles.set(authorKey(alias),{initials,kind:author.kind}));
  });
  const formatAuthors = authors => String(authors || '').split(',').map(raw=>{
    const token=raw.trim(), markers=token.match(/[*†‡]+$/)?.[0] || '';
    const name=markers?token.slice(0,-markers.length).trim():token;
    const author=authorStyles.get(authorKey(name));
    if(!author)return escape(token);
    const tag=author.kind==='pi'?'strong':'span';
    return `<${tag} class="publication-author publication-author--${author.kind}">${escape(author.initials)}</${tag}>${escape(markers)}`;
  }).join(', ');
  const journalName = name => `<i class="journal-name">${escape(name)}</i>`;
  const journalCitation = (value, name) => {
    const text = String(value || '');
    const index = name ? text.indexOf(name) : -1;
    return index < 0 ? escape(text) : escape(text.slice(0,index)) + journalName(name) + escape(text.slice(index + name.length));
  };
  window.formatNewsTitle = news => {
    const title = String(news.title || ''), prefix = 'Paper accepted in ';
    return news.journal ? journalCitation(title, news.journal) : title.startsWith(prefix) ? escape(prefix) + journalName(title.slice(prefix.length)) : escape(title);
  };
  window.formatNewsBody = news => journalCitation(news.body, news.journal);
  const source = value => { const v = typeof value === 'string' ? value : value?.src || value?.file || value?.filename || ''; return v ? (v.startsWith('/') || /^https?:/.test(v) ? v : '/assets/' + v) : ''; };
  const image = (value, alt, className='') => {
    const url=source(value); if(!url)return '';
    const dims=assets().dimensions?.[url.split('/').pop()];
    return `<img src="${escape(url)}" alt="${escape(alt)}" class="${className}" ${dims?`width="${dims[0]}" height="${dims[1]}"`:''} loading="lazy" decoding="async">`;
  };
  const zoomImage=(value,alt,cls='')=>`<button class="image-zoom" type="button" data-lightbox="${escape(source(value))}" data-caption="${escape(alt)}" aria-label="Enlarge: ${escape(alt)}">${image(value,alt,cls)}<span class="zoom-label">View full image</span></button>`;
  const external = (url, text, cls='text-link') => url && /^https?:\/\//.test(url) ? `<a class="${cls}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(text)}</a>` : '';
  const intro = (title, subtitle) => `<header class="page-intro"><h1>${escape(title)}</h1>${subtitle ? `<p>${escape(subtitle)}</p>` : ''}</header>`;
  const section = (title, body, id='') => `<section class="page-section"${id ? ` id="${id}"` : ''}><h2 class="section-heading">${escape(title)}</h2>${body}</section>`;
  const timeline = entries => `<ol class="detail-list timeline">${entries.map(e=>`<li><span class="timeline-date">${escape(e.dates || e.year)}</span><div><h3>${escape(e.degree || e.role || e.title)}</h3><p>${escape(e.institution || '')}</p>${e.advisor ? `<p class="muted">Advisor: Prof. ${escape(e.advisor)}</p>` : ''}</div></li>`).join('')}</ol>`;
  function professor() {
    const p=data().professor || {};
    const awards=[
      {year:'2025',title:'Silver Prize at the Excellence Competition',institution:'POSTECH'},
      {year:'2024',title:'Young Researcher Award',institution:'Korea Flexible & Printed Electronics Society'},
      {year:'2024',title:'POSTECH Initiative for Fostering Unicorn of Research & Innovation',institution:'Postdoctoral Fellowship · 2-year grant, KRW 72,000,000/year · POSTECH'},
      {year:'2024',title:'Excellent Thesis Award',institution:'The Polymer Society of Korea Spring Conference'},
      {year:'2023',title:'Excellent Research Paper Award',institution:'POSTECH'},
      {year:'2022',title:'Excellent Research Paper Award',institution:'POSTECH'},
      {year:'2021',title:'Best Poster Award',institution:'The Polymer Society of Korea Spring Conference'},
      {year:'2021',title:'Best Poster Award',institution:'The Korea Institute of Chemical Engineering Fall Conference'}
    ];
    return intro('Professor','Principal Investigator')+`<section class="page-section professor-profile content-grid"><div class="professor-portrait">${image(assets().professor,p.name,'portrait')}</div><div class="prose"><p class="eyebrow">${escape(p.title)}</p><h2>${escape(p.name)}, Ph.D.</h2><p class="name-ko">${escape(p.nameKo)}</p><p>Department of Chemical Engineering<br>Yeungnam University</p><p>Polymer Self-Assembly, Porous Materials &amp; Printing Lab</p><a class="text-link" href="mailto:${escape(p.email)}">${escape(p.email)}</a><p><a href="tel:+82538102523" class="muted">053-810-2523</a></p></div></section>`+section('Education',timeline(p.education || []))+section('Professional Appointments',timeline(p.appointments || []))+section('Awards & Honors',timeline(awards));
  }
  function research() {
    const d=data(), a=assets();
    const figures=Array.isArray(a.research) ? a.research : [];
    const figure=(item,i)=>`<figure class="research-figure">${zoomImage(item,item.title || item.caption || 'PPP Lab research')} ${(item.caption || item.title) ? `<figcaption>${escape(item.caption || item.title)}</figcaption>` : ''}</figure>`;
    return intro('Research','From polymer self-assembly to functional materials and devices.')+section('Our Research',`<div class="prose research-introduction"><p>${escape((d.research||[])[0])}</p></div><div class="research-themes content-grid"><article><span class="tag">Polymer Self-Assembly</span><h3>Molecular design & self-assembly</h3><p>Organic molecules, polymers and block copolymer soft templates.</p></article><article><span class="tag">Porous Materials</span><h3>Controlled pore architectures</h3><p>Mesoporous metal oxides and carbons with designed pore size and arrangement.</p></article><article><span class="tag">Printing</span><h3>Materials into devices</h3><p>Plasma processing, laser patterning and 3D printing for optoelectronic devices and microscale energy storage.</p></article></div>`)+section('Research Overview',figures[0]?figure(figures[0],0):'')+section('Research Approaches',`<div class="prose"><p>${escape((d.research||[])[1])}</p></div>${figures[1]?figure(figures[1],1):''}`)+section('Device Applications',figures[2]?figure(figures[2],2):'')+section('Selected Publications',figures[3]?figure(figures[3],3):'')+`<div class="page-section page-callout"><h2>Explore our publications</h2><p>Read the studies behind our materials and devices.</p><a class="button" href="#publications">View publications</a></div>`;
  }
  function member(m) {
    const memberImages=assets().members || {};
    const portrait=memberImages[m.name] || memberImages[m.englishName];
    return `<article class="member-card">${image(portrait,m.englishName,'portrait')}<div class="member-info"><p class="eyebrow">${escape(m.role)}</p><h3>${escape(m.englishName)}</h3><p class="name-ko">${escape(m.name)}</p>${(m.appointments||[]).map(v=>`<p class="member-detail">${escape(v)}</p>`).join('')}${(m.education||[]).map(v=>`<p class="member-detail">${escape(v)}</p>`).join('')}<div class="member-research"><h4>Research interests</h4><p>${escape(m.research==='TBD'?'To be determined':m.research)}</p></div><a class="text-link member-email" href="mailto:${escape(m.email)}">${escape(m.email)}</a></div></article>`;
  }
  function members() {
    const all=data().members||[], fellows=all.filter(m=>m.role==='Research Fellow'),students=all.filter(m=>m.role!=='Research Fellow');
    return section('Research Fellow',`<div class="fellow-grid">${fellows.map(member).join('')}</div>`)+section('Undergraduate Students',`<div class="member-grid">${students.map(member).join('')}</div>`);
  }
  function pubItem(p,type,inProgress=false) {
    const citation=p.citation || [p.authors,p.title,p.journal,p.year,p.status].filter(Boolean).join(' ');
    const title=p.title || 'Manuscript in progress';
    const publicationId=p.number || p.id;
    const journal=(p.journalLine || [p.journal,p.year].filter(Boolean).join(' · ')).replace(/\s*\[link\]/g,'').replace(/\s*\((First|Corresponding) author\)/g,'');
    return `<article${publicationId?` id="pub-${escape(publicationId)}"`:''} class="publication-item${inProgress?' progress-item':''}" data-type="${type}" data-year="${escape(p.year)}" data-status="${escape(p.status)}" data-search="${escape(citation.toLowerCase())}">${assets().publications?.[type==='sci'?p.number:p.id] ? zoomImage(assets().publications[type==='sci'?p.number:p.id],p.title||'Publication illustration','publication-thumb') : ''}<div class="publication-meta"><span class="tag">${escape(type==='sci'?'International Journal':'KCI')}</span><span>${escape(p.year)}</span>${p.status!=='Published'?`<span class="tag status-tag">${escape(p.status)}</span>`:''}${p.authorRole?`<span class="muted">${escape(p.authorRole)}</span>`:''}</div><h3>${external(p.url,title,'publication-title-link') || escape(title)}</h3><p class="publication-authors">${formatAuthors(p.authors)}</p><p class="publication-journal">${journalCitation(journal,p.journal)}</p>${external(p.url,p.doi?'DOI: '+p.doi:'Read article') || (p.status==='Accepted' ? '<p class="muted publication-link-pending">Article link forthcoming</p>' : '')}</article>`;
  }
  function publications() {
    const sci=data().publications||[],kci=data().kci||[];
    const published=sci.filter(p=>p.status==='Published'||p.status==='Accepted');
    const acceptedKci=kci.filter(p=>p.status==='Published'||p.status==='Accepted');
    const ordered=[...published.map(paper=>({paper,type:'sci'})),...acceptedKci.map(paper=>({paper,type:'kci'}))].sort((a,b)=>Number(b.paper.year)-Number(a.paper.year)||Number(b.paper.status==='Accepted')-Number(a.paper.status==='Accepted'));
    const pendingSci=sci.filter(p=>!published.includes(p)),pendingKci=kci.filter(p=>!acceptedKci.includes(p));
    const years=[...new Set([...sci,...kci].map(p=>String(p.year)))].sort((a,b)=>b-a);
    return section('Journal Covers',`<div class="cover-grid">${(assets().covers||[]).map(c=>`<figure class="cover-card">${zoomImage(c,c.title+' · '+c.year)}<figcaption><h3>${journalName(c.title)}</h3><p>${c.year}</p><a class="text-link" href="#publications/${c.number}">View publication</a></figcaption></figure>`).join('')}</div>`)+`<section class="page-section"><details class="manuscripts-in-progress"><summary>Manuscripts in progress <span class="muted">(${pendingSci.length+pendingKci.length})</span></summary><p class="muted">Submitted, in revision or in preparation. These manuscripts are listed separately from published and accepted articles.</p><div class="publication-list">${pendingSci.map(p=>pubItem(p,'sci',true)).join('')}${pendingKci.map(p=>pubItem(p,'kci',true)).join('')}</div></details></section>
<section class="page-section"><div class="section-heading-row"><h2 class="section-heading">Published & Accepted Articles</h2><span id="pub-count" class="muted" aria-live="polite">${published.length+acceptedKci.length} articles</span></div><div class="publication-list" id="publication-list">${ordered.map(({paper,type})=>pubItem(paper,type)).join('')}</div><p id="pub-empty" class="empty-state" hidden>No publications match your search.</p></section>
<section class="page-section publication-search-section" aria-label="Search publications"><div class="publication-tools"><label class="search-label" for="pub-search">Search publications<input type="search" id="pub-search" placeholder="Title, author or keyword" autocomplete="off"></label><label for="pub-type">Category<select id="pub-type"><option value="all">All categories</option><option value="sci">International journals</option><option value="kci">KCI journals</option></select></label><label for="pub-year">Year<select id="pub-year"><option value="all">All years</option>${years.map(y=>`<option value="${escape(y)}">${escape(y)}</option>`).join('')}</select></label></div></section>`;
  }
  function equipment() {
    const names=data().equipment||[], pics=assets().equipment||[];
    const replacements={'Uv-Vis Spectrophotometer':'UV–Vis Spectrophotometer','Vaccuym Drying Oven (x2)':'Vacuum Drying Oven (×2)','Hotplate Strirrer (x4)':'Hotplate Stirrer (×4)','Polarized optical microscopy':'Polarized Optical Microscope','Glove box':'Glove Box'};
    return intro('Equipment','Facilities for synthesis, processing and characterization.')+`<section class="page-section"><div class="equipment-grid">${names.map((raw,i)=>{const name=replacements[raw]||raw;const pic=Array.isArray(pics)?pics[i]:pics[raw];return `<article class="equipment-card">${image(pic,name)}<h2>${escape(name)}</h2></article>`;}).join('')}</div></section>`;
  }
  function gallery() {
    return intro('Gallery','Life and research at PPP Lab.')+window.getGalleryAlbums().map(album=>section(album.title,`<p class="muted">${escape(album.date)}</p>${album.description ? `<p class="prose">${escape(album.description)}</p>` : ''}<div class="gallery-album">${window.renderGalleryCarousel(album.items,album.title)}</div>`)).join('');
  }
  function news() {
    const news=data().news || [];
    return intro('Notice & News','Research highlights and updates from the group.')+section('Group Highlights',`<div class="news-list">${news.map(n=>`<article class="news-item"><time>${escape(n.date)}</time><div><span class="tag">${escape(n.category || 'Paper accepted')}</span><h3>${window.formatNewsTitle(n)}</h3><p>${window.formatNewsBody(n)}</p><a class="text-link" href="${escape(n.link || '#publications/'+n.publicationNumber)}">${escape(n.linkLabel || 'View publication')}</a></div></article>`).join('')}</div>`)+section('Group Updates',`<div class="news-list"><article class="news-item"><time>2026.11.12</time><div><h3>Ye-rin’s birthday</h3><p>예린 생일</p></div></article><article class="news-item"><time>2026.09.21</time><div><h3>Seo-yeon’s birthday</h3><p>서연 생일</p></div></article><article class="news-item"><time>2026.07.29–30</time><div><h3>Research visits to Busan & Jinju</h3><p>부경대학교·경상국립대학교 출장 — 소현, 예린, 서연</p></div></article><article class="news-item"><time>2026.07.14–16</time><div><h3>Visit to KITECH</h3><p>한국생산기술연구원, 인천 송도 출장 — 병재, 심영, 재민</p></div></article><article class="news-item"><time>Summer 2026</time><div><h3>Lab Setup</h3><p>2026 여름방학 연구실 구축</p></div></article></div>`);
  }
  const views={professor,research,members,publications,equipment,gallery,news};
  window.renderContentPage=function(page){return views[page]?views[page]():intro('Page not found','Please choose a page from the navigation.');};
})();
