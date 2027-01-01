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
// Deterministic details keep the artwork stable across renders.
function noise(n) {
  const r = Math.sin(n * 14.273 + 29) * 46921;
  return r - Math.floor(r);
}
const stars = (width,height,count) => repeat(count,i =>
  '<circle cx="'+Math.round(noise(i+3)*width)+'" cy="'+Math.round(noise(i+4)*height)+
  '" r="'+(.3+noise(i+10)*.9).toFixed(1)+'" opacity="'+(.15+noise(i)*.62).toFixed(2)+'"/>');
$('.field').innerHTML = '<g fill="#9becff">'+stars(700,560,195)+'</g>'+
  '<g stroke="#6ce5e0" stroke-width=".85" fill="none">'+
  '<ellipse cx="351" cy="276" rx="325" ry="221" transform="rotate(-26 351 276)" opacity=".17"/>'+
  '<ellipse cx="351" cy="276" rx="332" ry="224" transform="rotate(19 351 276)" opacity=".24" stroke-dasharray="1 6"/>'+
  '<path d="M88 94h10m-5-5v10m490 366h10m-5-5v10M60 403h10m-5-5v10m550-293h10m-5-5v10" opacity=".7"/></g>';

const papers = repeat(3,i => '<g transform="translate('+(195+i*46)+' '+(40-i*8)+') rotate('+(-15+i*10)+' 59 74)">'+
  '<path d="M8 0h81l34 34v108q0 8-8 8H8q-8 0-8-8V8q0-8 8-8Z" fill="'+['#123940','#116460','#a5ffe7'][i]+'" stroke="#9dfbe6"/>'+
  '<path d="M89 0v26q0 8 8 8h26" fill="#209785" stroke="#70e1cc"/>'+
  '<g fill="none" stroke="'+(i===2?'#0b544b':'#49a498')+'" stroke-width="3" stroke-linecap="round">'+
  '<path d="M19 60h78m-78 14h54m-54 14h68" opacity=".65"/><path d="M20 29h28M20 36h18"/>'+
  '<path d="M32 106l-10 9 10 9m27-18 10 9-10 9m-10-21-8 24"/></g></g>');
const blueprint = '<g stroke-linejoin="round" stroke="#a6d2ff" stroke-width="1.25">'+
  '<path d="M300 14 425 92v72l-125 58-125-58V92Z" fill="#264e9e" fill-opacity=".18" stroke-dasharray="3 5"/>'+
  '<path d="m194 104 113 48v55l-113-48Z" fill="#14366d"/>'+
  '<path d="m307 152 48-69 48 24v52l-96 48Z" fill="#214f92"/>'+
  '<path fill="#3675c5" d="m182 103 62-67 116 41-54 78Z"/>'+
  '<path d="m306 155 54-78 54 33M283 196v-32l-27-12v32m74-10v-36l23-12v37ZM213 127l25 11v20l-25-11ZM370 119l15-8v25l-15 8Z" fill="none"/>'+
  '<g stroke-opacity=".54">'+repeat(11,i=>'<path d="M'+(193+i*10)+' '+(108+i*4.13)+'l58-70"/>')+'</g></g>';
const planet = '<defs><radialGradient id="night" cx=".32" cy=".15" r=".79"><stop stop-color="#9defff"/><stop offset=".21" stop-color="#597ed3"/><stop offset=".54" stop-color="#242368"/><stop offset="1" stop-color="#060a20"/></radialGradient></defs>'+
  '<g fill="white">'+stars(600,240,265)+'</g><g transform="rotate(-18 300 119)">'+
  '<ellipse cx="300" cy="119" rx="207" ry="32" fill="none" stroke="#aea3fb" opacity=".65"/>'+
  '<circle cx="300" cy="119" r="94" fill="url(#night)" stroke="#a19ff2"/>'+
  '<path d="M93 119a207 32 0 0 0 414 0M110 117a190 26 0 0 0 380 0" fill="none" stroke="#bbcbff" stroke-width="1.4"/>'+
  '<circle cx="455" cy="140" r="5" fill="#e3efff"/></g>';
const road = '<path d="m275 103-143 137m142-158 43-82m15 84 122 156m-126-129-71 129" stroke="#30657a" stroke-width="28"/>'+
  '<g fill="none" stroke="#5facc8" opacity=".42" stroke-width="1.8" transform="rotate(-27 300 120)">'+
  repeat(17,i=>'<path d="M-80 '+(i*26-98)+'h770M'+(i*44-31)+' -190v660"/>')+'</g>'+
  '<path d="M50 178h153l70-61 74 1 84-81h145" stroke="#66f5ea" fill="none" stroke-width="4"/>'+
  '<g transform="translate(300,95)"><circle cy="39" r="25" fill="#74ffe2" opacity=".2"/>'+
  '<path d="M-41-12a41 41 0 0 1 82 0q0 25-41 64-41-39-41-64" fill="#a5fff1"/><circle cy="-12" r="16" fill="#175870"/></g>';
const textile = '<g transform="translate(300 120) rotate(45)" fill="none" stroke-width="1.5">'+
  repeat(13,i=>'<rect x="-'+(9+8*i)+'" y="-'+(9+8*i)+'" width="'+(18+i*16)+'" height="'+(18+i*16)+'" stroke="'+(i%3?'#fcc296':'#fa7756')+'" stroke-dasharray="'+(i%2?'6 3':'1 2')+'"/>')+'</g>';
const covers = {
  document:['#115957','#052226',papers], house:['#183e82','#091a36',blueprint],
  planet:['#2b2260','#080d21',planet],road:['#0e4357','#092032',road],
  phone:['#896323','#2b2118',''],test:['#584c88','#1b1732',''],search:['#325071','#122332',''],
  weave:['#643834','#281618',textile+'<g opacity=".6" transform="translate(-197)">'+textile+'</g><g opacity=".6" transform="translate(197)">'+textile+'</g>'],
  code:['#165655','#0b2229','<path stroke="#81efce" d="m254 76-53 44 53 44m92-88 53 44-53 44M318 55l-36 130" fill="none" stroke-width="4"/>']
};
function renderCover(element,project) {
  const type = Object.hasOwn(covers,project.art) ? project.art : 'code';
  const [glow,base,art] = covers[type];
  element.style.setProperty('--glow',glow);
  element.style.setProperty('--shade',base);
  element.dataset.art = type;
  element.setAttribute('aria-hidden','true');
  if (!art && project.image) {
    const image = document.createElement('img');
    image.src=project.image;
    image.alt='';
    image.loading='lazy';
    element.append(image);
    return;
  }
  const dots = ['document','house','code'].includes(type)
    ? '<g fill="white" opacity=".12">'+repeat(250,i=>'<circle cx="'+(12+24*(i%25))+'" cy="'+(12+24*Math.floor(i/25))+'" r="1"/>')+'</g>' : '';
  element.innerHTML='<svg viewBox="0 0 600 240" preserveAspectRatio="xMidYMid slice">'+dots+(art || covers.code[2])+'</svg>';
}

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
  const cover = addElement(card,'div','art');
  renderCover(cover,project);
  addElement(card,'div','kicker',project.category);
  addElement(card,'h3','',project.title);
  addElement(card,'p','',project.description);
  if (project.tools?.length) {
    const stack = addElement(card,'div','stack');
    for (const tool of project.tools) addElement(stack,'span','',tool);
  }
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
  const target = links.querySelector('button') || links.querySelector('a');
  if (target) {
    cover.classList.add('interactive');
    cover.onclick = ()=>target.click();
  }
}
if(catalogue.length) {
  cards.replaceChildren();
  catalogue.forEach(addProject);
  const categories = [...new Set(catalogue.map(entry => entry.category))];
  for (const [index,category] of ['All',...categories].entries()) {
    const button = addElement($('.filters'),'button','',category);
    button.setAttribute('aria-controls','cards');
    if (index===0) button.textContent = 'All ('+catalogue.length+')';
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
