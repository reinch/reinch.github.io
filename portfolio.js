'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

// Navigation and current section
function setMenu(open) {
  $('#links').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',String(open));
  $('#menu use').setAttribute('href',open ? '#cross' : '#bars');
}
$('#menu').onclick = () => setMenu(!$('#links').classList.contains('open'));
document.addEventListener('click', event => {
  if (!event.target.closest('#menu')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#links').classList.contains('open')) {
    setMenu(false);
    $('#menu').focus();
  }
});
const navLinks = all('#links a');
function highlightSection() {
  let active = navLinks.filter(link => $(link.hash).getBoundingClientRect().top <= 116).pop();
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = navLinks.at(-1);
  for (const link of navLinks) {
    if (link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll',highlightSection,{passive:true});
addEventListener('resize',highlightSection);
addEventListener('load',highlightSection);

// Inference study and retrieval walkthrough
const studies = {
  inference: {
    heading:'vLLM vs. SGLang',
    summary:'I’m comparing the two serving frameworks using the same Qwen model on one NVIDIA A40. Both get the same questions and passages from technical vehicle documents.',
    topics:[
      ['TTFT','Time to first token','How long does the reader wait before the answer starts? I measure the time from sending a request to receiving its first generated token, including time in the queue.'],
      ['TPOT','Time per output token','How smoothly does the answer arrive after the first token? For each answer with at least two tokens, I divide the time between the first and last tokens by the number of gaps between them.'],
      ['Throughput','Output tokens per second','How much text can the server deliver across all active requests? I count generated tokens over the measurement period and compare the two frameworks at the same concurrency levels.'],
      ['KV cache','Reusing shared context','Several questions may start with the same long document. I compare repeated and distinct prompt prefixes, looking at cache hits and the time to first token as the workload changes.']
    ]
  },
  retrieval: {
    heading:'Vehicle document Q&A',
    summary:'Retrieval-augmented generation (RAG) gives a local language model relevant passages from a document before it writes an answer.',
    topics:[
      ['01  Parse','Turn PDFs into searchable sections','Extract the document text, divide it into passages and keep the source reference. Tables and equations need extra checks because extraction errors can change their meaning.'],
      ['02  Index','Store text and embeddings','An embedding model converts each passage into a vector. Qdrant stores those vectors alongside the passage text and source information for later retrieval.'],
      ['03  Retrieve','Find the supporting evidence','Embed the question and search for similar passages. I inspect the highest-ranked matches to see whether the relevant section actually reaches the language model.'],
      ['04  Answer','Check the answer against the source','Send the question and retrieved passages to a local model. Compare the answer with the supporting text to distinguish a missed passage from an error in generation.']
    ]
  }
};
const dialog = $('dialog');
all('[data-study]').forEach(button => {
  button.onclick = () => {
    const study = studies[button.dataset.study];
    $('#research-title').textContent = study.heading;
    $('#summary').textContent = study.summary;
    const choices = $('.switch');
    choices.replaceChildren();
    study.topics.forEach(([label,heading,body]) => {
      const option = document.createElement('button');
      option.textContent = label;
      option.onclick = () => {
        for(const item of choices.children) item.setAttribute('aria-pressed',String(item === option));
        $('.detail strong').textContent = heading;
        $('.detail p').textContent = body;
      };
      choices.append(option);
    });
    choices.firstElementChild.click();
    dialog.showModal();
    dialog.scrollTop=0;
  };
});
$('.close').onclick = () => dialog.close();
dialog.addEventListener('click',event => { if(event.target === dialog) dialog.close(); });

// Line patterns and illustrations
const repeat = (n,render) => Array.from({length:n},(_,i) => render(i)).join('');
all('.decor').forEach((svg,index) => {
  svg.innerHTML = repeat(23,i => index
    ? '<path d="M-10 '+(97+i*5)+' Q65 '+(100-i*6)+' 111 '+(112-i*3)+' T265 '+(48+i*5)+'" fill="none" stroke="currentColor" stroke-width=".85"/>'
    : '<rect x="60" y="16" width="114" height="114" rx="15" fill="none" stroke="currentColor" stroke-width=".75" transform="translate('+(i*1.6)+' '+(i*2.6)+') rotate('+(38+i*1.3)+' 117 73)"/>');
});
const illustrations = {
  house: ['#68f8d8','#0d4847','<path d="m153 100 97-73 97 73M182 97v74h136V97M229 171v-54h42v54"/><path d="M167 90V56h24v16M302 82h48l24-24M182 125h-39l-25 25" opacity=".5"/><circle cx="376" cy="56" r="5"/><circle cx="115" cy="153" r="5"/>'],
  test: ['#c2b7ff','#383061','<rect x="141" y="30" width="218" height="139" rx="13"/><path d="M141 58h218M158 44h3m9 0h3m9 0h3M224 115l19 19 35-41"/><path d="M189 100h-72m72 24H96m211-24h76m-76 24h94" opacity=".4"/>'],
  planet: ['#8ac8ff','#153c6b','<circle cx="250" cy="100" r="68"/><g transform="rotate(-22 250 100)"><ellipse cx="250" cy="100" rx="146" ry="24"/><ellipse cx="250" cy="100" rx="162" ry="31" opacity=".45"/><circle cx="382" cy="90" r="6" fill="currentColor"/></g>'],
  search: ['#ffb3c5','#4e253f','<circle cx="236" cy="86" r="57"/><path d="M278 128l48 48M211 86h50M236 61v50"/><path d="M151 34h-26v26m0 80v26h26M349 34h26v26m0 80v26h-26" opacity=".55"/>'],
  road: ['#73d2ff','#153658','<path d="m176 170 40-132m108 132L284 38M250 40v20m0 26v22m0 31v30"/><path opacity=".4" d="M107 124h50l12-33 15 13m132 0 15-13 12 33h50"/>'],
  phone: ['#ffd592','#543921','<rect x="209" y="22" width="82" height="156" rx="14"/><path d="M239 35h22m-22 129h22M222 62h56m-56 14h41m-41 38h56m-56 14h41"/><path opacity=".5" d="M162 72h25m-13-13v26m149 33h24m-12-12v24"/>'],
  weave: ['#ffa68c','#542c2e','<path d="m250 21 80 79-80 79-80-79Zm0 31 48 48-48 48-48-48Zm0 31 17 17-17 17-17-17Z"/><path opacity=".55" d="m196 43-57 57 57 57m108-114 57 57-57 57M110 100h60m160 0h60"/>'],
  code: ['#66f1cc','#0d4847','<path d="m211 53-50 47 50 47m78-94 50 47-50 47m-21-112-36 130"/>']
};
const dots = repeat(77,i => '<circle cx="'+(34+(i%11)*43)+'" cy="'+(10+Math.floor(i/11)*30)+'" r="1.15"/>');
// The list and all filters come from the same catalogue.
const catalogue = window.portfolioProjects || [];
const cards = $('#cards');
const preview = $('#preview');
preview.querySelector('.close').onclick = () => preview.close();
preview.addEventListener('click', e => { if(e.target === preview) preview.close(); });

function addElement(parent,tag,style,label) {
  const node = document.createElement(tag);
  node.className = style;
  if (label) node.textContent = label;
  parent.append(node);
  return node;
}
function externalLink(value) {
  try {
    const link = new URL(value);
    return ['http:', 'https:'].includes(link.protocol) ? link.href : '';
  } catch {
    return '';
  }
}
function addProject(project) {
  const card = addElement(cards,'article','project');
  card.dataset.type = project.category;
  const [tint, glow, paths] = Object.hasOwn(illustrations,project.art)
    ? illustrations[project.art] : illustrations.code;
  const cover = addElement(card,'div','art');
  cover.style.color = tint;
  cover.style.setProperty('--glow',glow);
  // Only the built-in SVG paths go into markup. Catalogue text stays plain text.
  cover.innerHTML = '<svg viewBox="0 0 500 200" fill="none" aria-hidden="true"><g opacity=".23" fill="currentColor">'+dots+'</g><g stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+paths+'</g></svg>';
  addElement(card,'div','kicker',project.category).style.color = tint;
  addElement(card,'h3','',project.title);
  addElement(card,'p','',project.description);
  const links = addElement(card,'div','project-links');
  const url = externalLink(project.url);
  if (url) {
    const label = new URL(url).hostname === 'github.com' ? 'View on GitHub' : 'View project';
    const link = addElement(links,'a','arrow',label);
    link.href = url;
    link.setAttribute('aria-label',label+' — '+project.title);
    link.insertAdjacentHTML('beforeend','<svg class="icon" aria-hidden="true"><use href="#arrow-up-right"/></svg>');
  }
  if(project.image) {
    const button = addElement(links,'button','arrow','Preview');
    button.setAttribute('aria-label','Preview '+project.title);
    button.setAttribute('aria-haspopup','dialog');
    button.insertAdjacentHTML('beforeend','<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg>');
    button.onclick = () => {
      $('#preview-title').textContent = project.title;
      const img = preview.querySelector('img');
      img.alt = project.title + ' screenshot';
      img.src = project.image;
      preview.showModal();
    };
  }
}
if(catalogue.length) {
  cards.replaceChildren();
  catalogue.forEach(addProject);
  const categories = [...new Set(catalogue.map(entry => entry.category))];
  for (const [index,category] of ['All',...categories].entries()) {
    const button = addElement($('.filters'),'button','',category);
    button.setAttribute('aria-controls','cards');
    button.onclick = () => {
      for(const option of all('.filters button')) option.setAttribute('aria-pressed',String(option === button));
      const matching = [];
      for(const card of cards.children) {
        card.hidden = index !== 0 && card.dataset.type !== category;
        card.classList.remove('wide');
        if(!card.hidden) matching.push(card);
      }
      if(matching.length % 2) matching.at(-1).classList.add('wide');
    };
  }
  $('.filters button').click();
}

// A short, on-demand synapse effect. No idle animation or network requests.
const visual = $('.visual'), canvas = $('canvas'), ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let trails=[], frame=0, lastPoint=0, fade;
function sizeCanvas() {
  const scale = Math.min(devicePixelRatio,2);
  canvas.width = visual.clientWidth*scale;
  canvas.height = visual.clientHeight*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  trails=[];
}
function paint(now) {
  ctx.clearRect(0,0,visual.clientWidth,visual.clientHeight);
  trails = trails.filter(point => now-point.start < 790);
  ctx.lineWidth=.8;
  for(const point of trails) {
    const age = Math.max(0,(now-point.start)/790);
    const progress = 1-Math.pow(1-age,3);
    const x=point.x+point.dx*progress, y=point.y+point.dy*progress;
    ctx.globalAlpha=(1-age)*.67;
    ctx.strokeStyle='#9dfbff';
    ctx.beginPath();ctx.moveTo(point.x,point.y);ctx.lineTo(x,y);ctx.stroke();
    ctx.fillStyle='#ddffff';ctx.beginPath();ctx.arc(x,y,1.8,0,Math.PI*2);ctx.fill();
  }
  frame=trails.length ? requestAnimationFrame(paint) : 0;
}
function activate(event) {
  if(reduced.matches) return;
  const rect=visual.getBoundingClientRect(), x=event.clientX-rect.left, y=event.clientY-rect.top;
  visual.style.setProperty('--x',x+'px');
  visual.style.setProperty('--y',y+'px');
  visual.classList.add('lit');
  clearTimeout(fade);
  fade=setTimeout(()=>visual.classList.remove('lit'),700);
  const now=performance.now(), tap=event.type==='pointerdown';
  if(!tap && now-lastPoint<53) return;
  lastPoint=now;
  for(let i=0; i<(tap?16:3); i++) {
    const angle=Math.random()*Math.PI*2, radius=(.04+Math.random()*.08)*rect.width*(tap?1.55:1);
    trails.push({x,y,dx:Math.cos(angle)*radius,dy:Math.sin(angle)*radius,start:now});
  }
  if(!frame) frame=requestAnimationFrame(paint);
}
if(ctx) {
  new ResizeObserver(sizeCanvas).observe(visual);
  visual.addEventListener('pointermove',activate);
  visual.addEventListener('pointerdown',activate);
  visual.addEventListener('pointerleave',()=>visual.classList.remove('lit'));
}
