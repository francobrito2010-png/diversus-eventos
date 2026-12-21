(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

/* Galeria: lista única (ficheiro, descrição) */
const GALERIA = window.GALERIA || [];

/* ---------- Cabeçalho ---------- */
const hdr = $('#hdr'), hero = $('.hero');
const cab = () => hdr.classList.toggle('solido', scrollY > hero.offsetHeight - 90);

/* ---------- Menu ---------- */
const burger = $('#burger'), drawer = $('#drawer');
const menu = v => {
  if (v) drawer.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.toggle('on', v)));
  burger.setAttribute('aria-expanded', v);
  document.body.style.overflow = v ? 'hidden' : '';
  if (!v) { setTimeout(() => { if (!drawer.classList.contains('on')) drawer.hidden = true; }, 650); burger.focus(); }
  else setTimeout(() => $('.drawer__x', drawer).focus(), 350);
};
burger.onclick = () => menu(true);
$$('[data-fecha]', drawer).forEach(b => b.onclick = () => menu(false));
$$('nav a', drawer).forEach((a, i) => { a.style.transitionDelay = (0.2 + i * 0.05) + 's'; a.addEventListener('click', () => menu(false)); });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (drawer.classList.contains('on')) menu(false); if (!lb.hidden) fecharLb(); }
  if (e.key === 'Tab' && drawer.classList.contains('on')) { const f = $$('a,button', $('.drawer__painel')), p = f[0], u = f[f.length - 1];
    if (e.shiftKey && document.activeElement === p) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus(); } }
});

/* ---------- Hero: vídeo (versão leve no telemóvel) ---------- */
const vid = $('#heroVideo'), pausa = $('#heroPausa');
vid.src = innerWidth <= 700 ? vid.dataset.movil : vid.dataset.pc;
const rotulo = p => { pausa.textContent = p ? 'Ver vídeo' : 'Pausa'; pausa.setAttribute('aria-label', p ? 'Reproduzir vídeo' : 'Pausar vídeo'); };
if (calmo) { vid.removeAttribute('autoplay'); vid.pause(); rotulo(true); } else vid.play().catch(() => rotulo(true));
pausa.onclick = () => { if (vid.paused) { vid.play(); rotulo(false); } else { vid.pause(); rotulo(true); } };

/* ---------- Aparições ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
const observar = () => $$('.r-sobe,.r-mascara,.ev,.gal button').forEach(el => io.observe(el));

/* ---------- Parallax suave ---------- */
const par = $$('[data-par]');
const parallax = () => {
  if (calmo) return;
  const h = innerHeight;
  par.forEach(img => { const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return;
    img.style.transform = `translate3d(0,${((r.top + r.height / 2) - h / 2) * parseFloat(img.dataset.par)}px,0)`; });
};
let tick = false;
addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { cab(); parallax(); tick = false; }); }, { passive: true });
cab(); parallax();

/* ---------- Carrossel com arrastar, setas e pontos ---------- */
$$('.car').forEach(car => {
  const itens = [...car.children], dd = $(`.car__dots[data-car="${car.id}"]`);
  itens.forEach((it, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Ir para ' + ($('b', it)?.textContent || i + 1)); b.onclick = () => car.scrollTo({ left: it.offsetLeft - car.offsetLeft - parseFloat(getComputedStyle(car).paddingLeft) + car.offsetLeft, behavior: 'smooth' }); dd.append(b); });
  const marcar = () => { const x = car.scrollLeft; let m = 0, d = 1e9; itens.forEach((it, i) => { const dist = Math.abs(it.offsetLeft - car.firstElementChild.offsetLeft - x); if (dist < d) { d = dist; m = i; } }); $$('button', dd).forEach((b, i) => b.setAttribute('aria-current', i === m)); };
  car.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true }); marcar();
  let ini = null;
  car.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; ini = { x: e.clientX, s: car.scrollLeft, mov: false }; car.classList.add('arrasta'); });
  addEventListener('pointermove', e => { if (!ini) return; const dx = e.clientX - ini.x; if (Math.abs(dx) > 4) ini.mov = true; car.scrollLeft = ini.s - dx; });
  addEventListener('pointerup', () => { if (!ini) return; ini = null; car.classList.remove('arrasta'); const w = itens[0].offsetWidth + 18; car.scrollTo({ left: Math.round(car.scrollLeft / w) * w, behavior: 'smooth' }); });
  car.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); car.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * (itens[0].offsetWidth + 18), behavior: 'smooth' }); } });
});
$$('.seta').forEach(b => b.onclick = () => { const car = $('#' + b.dataset.alvo); car.scrollBy({ left: b.dataset.d * (car.firstElementChild.offsetWidth + 18), behavior: 'smooth' }); });

/* ---------- Serviços: cada linha troca a foto ---------- */
const servImg = $('#servImg');
$$('#servLista button').forEach(b => {
  const ativar = () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    $$('#servLista button').forEach(x => x.setAttribute('aria-pressed', x === b));
    servImg.classList.add('troca');
    const pre = new Image(); pre.src = b.dataset.img;
    pre.onload = () => setTimeout(() => { servImg.src = b.dataset.img; servImg.classList.remove('troca'); }, 200);
  };
  b.addEventListener('mouseenter', ativar); b.addEventListener('click', ativar); b.addEventListener('focus', ativar);
});
$$('#servLista button').forEach(b => { const i = new Image(); i.src = b.dataset.img; });

/* ---------- Galeria + lightbox com deslizar ---------- */
const gal = $('#gal'), lb = $('#lb'), lbImg = $('#lbImg'), lbCont = $('#lbCont');
let gi = 0, ultimoFoco;
GALERIA.forEach(([f, alt], i) => {
  const b = document.createElement('button'); b.setAttribute('aria-label', 'Ampliar: ' + alt);
  const img = new Image(); img.src = 'img/g/' + f; img.alt = alt; img.loading = 'lazy'; img.decoding = 'async';
  b.append(img); b.onclick = () => abrirLb(i); gal.append(b);
});
const mostrar = i => { gi = (i + GALERIA.length) % GALERIA.length; lbImg.style.opacity = 0;
  const [f, alt] = GALERIA[gi]; const pre = new Image(); pre.src = 'img/g/' + f;
  pre.onload = () => { lbImg.src = pre.src; lbImg.alt = alt; lbImg.style.opacity = 1; }; lbCont.textContent = (gi + 1) + ' / ' + GALERIA.length; };
const abrirLb = i => { ultimoFoco = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; mostrar(i); $('#lbX').focus(); };
const fecharLb = () => { lb.hidden = true; document.body.style.overflow = ''; ultimoFoco && ultimoFoco.focus(); };
$('#lbX').onclick = fecharLb; $('#lbAnt').onclick = () => mostrar(gi - 1); $('#lbSeg').onclick = () => mostrar(gi + 1);
lb.addEventListener('click', e => { if (e.target === lb) fecharLb(); });
addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'ArrowRight') mostrar(gi + 1); if (e.key === 'ArrowLeft') mostrar(gi - 1);
  if (e.key === 'Tab') { const f = $$('button', lb); const p = f[0], u = f[f.length - 1]; if (e.shiftKey && document.activeElement === p) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus(); } } });
let tx = null;
lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) mostrar(gi + (dx < 0 ? 1 : -1)); tx = null; });
observar();

/* ---------- Orçamento → WhatsApp (não guarda nada) ---------- */
const form = $('#form'), erro = $('#erro');
form.data.min = new Date().toISOString().slice(0, 10);
$$('[data-tipo]').forEach(a => a.addEventListener('click', () => { const r = $(`input[value="${a.dataset.tipo}"]`, form); if (r) r.checked = true; }));
form.addEventListener('submit', e => {
  e.preventDefault();
  const tipo = form.tipo.value, nome = form.nome.value.trim(), conv = form.conv.value, data = form.data.value;
  const falta = !tipo ? [$('input[name=tipo]', form), 'o tipo de evento'] : !data ? [form.data, 'a data'] : !(conv > 0) ? [form.conv, 'o número de convidados'] : !nome ? [form.nome, 'o seu nome'] : null;
  if (falta) { erro.textContent = 'Falta indicar ' + falta[1] + '.'; falta[0].focus(); return; }
  erro.textContent = '';
  const d = new Date(data + 'T12:00').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  const msg = `Olá! Sou ${nome} e gostava de pedir orçamento para ${tipo === 'Outro evento' ? 'um evento' : 'um ' + tipo.toLowerCase()} na Diversus.\n\nData: ${d}\nConvidados: ${conv}\n\nObrigado/a!`;
  window.open('https://wa.me/351919567925?text=' + encodeURIComponent(msg), '_blank', 'noopener');
});

/* ---------- Reels do Instagram: só carregam quando se aproximam ---------- */
const ioR = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const f = e.target; f.src = f.dataset.src; ioR.unobserve(f); } }), { rootMargin: '300px 600px' });
$$('.reel iframe').forEach(f => ioR.observe(f));

/* ---------- Faixa ondulada: desliza devagar e acelera com o scroll ---------- */
const ft = $('#faixaTxt');
if (ft && !calmo) {
  const svgT = ft.parentElement, metade = () => svgT.getComputedTextLength() / 6;
  let pos = 0, vel = 0, ultY = scrollY, M = 0;
  const passo = () => {
    if (!M) M = metade();
    const dy = scrollY - ultY; ultY = scrollY;
    vel += (dy * 0.25 - vel) * 0.08;
    pos -= 0.35 + vel;
    if (M) { pos %= M; if (pos > 0) pos -= M; }
    ft.setAttribute('startOffset', pos.toFixed(1));
    requestAnimationFrame(passo);
  };
  document.fonts ? document.fonts.ready.then(() => { M = metade(); requestAnimationFrame(passo); }) : requestAnimationFrame(passo);
}

/* ---------- Cookies + mapa ---------- */
const ck = $('#cookies'), mapa = $('#mapa');
const carregarMapa = () => { if (mapa.classList.contains('com-mapa')) return; const f = document.createElement('iframe');
  f.src = 'https://www.google.com/maps?q=Rua+Comandante+Sacadura+Cabral+34,+2660-071+Loures&output=embed'; f.title = 'Mapa da Diversus Eventos'; f.loading = 'lazy';
  f.referrerPolicy = 'no-referrer-when-downgrade'; mapa.replaceChildren(f); mapa.classList.add('com-mapa'); };
let pref = null; try { pref = localStorage.getItem('dv-ck'); } catch (e) {}
const guardar = v => { try { localStorage.setItem('dv-ck', v); } catch (e) {} ck.hidden = true; if (v === 'sim') carregarMapa(); };
if (!pref) setTimeout(() => { ck.hidden = false; }, 1500); else if (pref === 'sim') carregarMapa();
$('#ckSim').onclick = () => guardar('sim'); $('#ckNao').onclick = () => guardar('nao');
const mb = $('#mapaBtn'); if (mb) mb.onclick = () => guardar('sim');
})();
