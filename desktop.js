(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const phone = matchMedia('(max-width:760px)');
const taskbar = $('#taskbar'), tasks = $('#tasks'), start = $('#start'), menu = $('#menu');
const about = $('#about'), reward = $('#reward'), amp = $('#music'), audio = $('audio', amp);
const glyph = {
  Minimize: 'M1.5 9h6',
  Maximize: 'M1.5 2.5h8v7h-8zM1.5 3h8',
  Close: 'M2 2l7 7M9 2l-7 7',
};
const walls = {
  'xp': '80% 100%', 'shrek': '87% 100%', 'bill': '80% 25%', 'kermit': '58% 0%',
  'link-wild': '50% 80%', 'link-n64': '54% 90%', 'shrek-sun': '54% 0%', 'memes': '35% 60%',
};
let active = null, opener = null, top = 0, mouse = false;

const icon = name => `<img src="icons/${name}.svg" alt="" draggable="false">`;
const make = (tag, cls, html = '') => Object.assign(document.createElement(tag), {className: cls, innerHTML: html});
const isOpen = w => w.task.isConnected;
const showing = () => $$('.win').filter(w => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex);

function dress(w) {
  const h1 = $('h1', w), title = h1.textContent, dialog = w.matches('.dialog');
  h1.id = w.id + '-title';
  w.tabIndex = -1;
  w.setAttribute('role', 'region');
  w.setAttribute('aria-labelledby', h1.id);

  const client = make('div', 'client'), body = make('div', 'body');
  body.append(...[...w.children].filter(el => el !== h1));
  if (!w.matches('.dialog, .app, .amp, .notepad')) client.append(toolbar(w, title));
  if (w.matches('.app')) client.append(make('div', 'tools',
    `<a class="tool" href="#blog">${icon('folder-blog')}My Documents</a><a class="tool" href="${w.dataset.src}" target="_blank">${icon('post-link')}Open full page</a>`));
  client.append(body);
  if (!w.matches('.dialog, .app, .amp, .notepad')) {
    const n = $$('.files > li', client).length;
    client.append(make('div', 'status', `<span>${n ? n + ' objects' : 'Done'}</span>`));
  }

  const bar = make('header', 'tbar', icon(w.dataset.icon));
  const buttons = make('div', 'wbtns');
  for (const name of dialog ? ['Close'] : ['Minimize', 'Maximize', 'Close']) {
    const b = make('button', name.toLowerCase(), `<svg viewBox="0 0 11 11" aria-hidden="true"><path d="${glyph[name]}"/></svg>`);
    b.type = 'button';
    b.title = name;
    b.setAttribute('aria-label', `${name} ${title}`);
    b.onclick = {Minimize: () => minimize(w), Maximize: () => maximize(w), Close: () => close(w)}[name];
    buttons.append(b);
  }
  bar.append(h1, buttons);
  bar.ondblclick = e => { if (!dialog && !e.target.closest('button')) maximize(w); };
  bar.onpointerdown = e => drag(w, bar, e);
  w.append(bar, client);

  w.task = make('button', 'task', `${icon(w.dataset.icon)}<span>${title}</span>`);
  w.task.type = 'button';
  w.task.title = title;
  w.task.onclick = () => w === active && !w.hidden ? minimize(w) : open(w);
  $$('[data-close]', w).forEach(b => b.onclick = () => close(w));
  w.hidden = true;
  w.classList.add('ready');
}

function toolbar(w, title) {
  const up = w.dataset.up, arrow = d => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
  const tool = (cls, label, d) => up
    ? `<a class="tool ${cls}" href="#${up}">${arrow(d)}${label}</a>`
    : `<button class="tool ${cls}" type="button" disabled>${arrow(d)}${label}</button>`;
  const path = (up ? $(`#${up} h1`).textContent + ' \\ ' : '') + title;
  return make('div', 'tools', tool('back', 'Back', 'M9 3L4 8l5 5M4.5 8H13') + tool('up', 'Up', 'M3 8l5-5 5 5M8 3.5V13')
    + `<div class="address"><span>Address</span><p>${icon(w.dataset.icon)}${path}</p></div>`);
}

function raise(w) {
  if (w === active) return;
  active?.classList.remove('active');
  active?.task.setAttribute('aria-pressed', 'false');
  active = w;
  if (!w) return;
  w.style.zIndex = ++top;
  w.classList.add('active');
  w.task.setAttribute('aria-pressed', 'true');
}

function open(w) {
  if (!isOpen(w)) {
    tasks.append(w.task);
    w.opener = opener;
  }
  opener = null;
  w.hidden = false;
  if (!phone.matches) w.style.left ? move(w, parseFloat(w.style.left), parseFloat(w.style.top)) : place(w);
  raise(w);
  ($('iframe, [data-close]', w) || $('.page', w)).focus({preventScroll: true});
}

function hide(w) {
  w.hidden = true;
  if (w === active) raise(showing()[0] || null);
}

function minimize(w) {
  hide(w);
  w.task.focus();
}

function close(w) {
  if (w === amp) audio.pause();
  hide(w);
  w.task.remove();
  const back = w.opener?.getClientRects().length ? w.opener : active && $('.page, iframe', active);
  (back || $('#desktop a')).focus({preventScroll: true});
}

function maximize(w) {
  const label = w.classList.toggle('max') ? 'Restore' : 'Maximize', b = $('.maximize', w);
  b.title = label;
  b.setAttribute('aria-label', `${label} ${$('h1', w).textContent}`);
}

function place(w) {
  const W = innerWidth, H = innerHeight - taskbar.offsetHeight;
  if (w === reward) return move(w, W - w.offsetWidth - 22, 24);
  if (w.matches('.dialog')) return move(w, (W - w.offsetWidth) / 2, (H - w.offsetHeight) / 3);
  const [width, height] = w === about ? [690, 700] : w === amp ? [470] : w.matches('.applet') ? [640] : w.id === 'projects' ? [820, 690] : w.matches('.folder') ? [780, 470] : w.matches('.app') ? [1080, H] : [740, 570];
  const n = $$('.win:not(.dialog)').filter(isOpen).length - 1, step = 30 * (n % 7);
  const left = Math.min(132 + step, Math.max(0, W - width - 12)), y = 24 + step;
  w.style.width = Math.min(width, W - left - 12) + 'px';
  w.style.height = Math.min(height || w.offsetHeight, H - 36) + 'px';
  move(w, left, Math.min(y, Math.max(0, H - w.offsetHeight - 12)));
}

function move(w, x, y) {
  const H = innerHeight - taskbar.offsetHeight;
  w.style.left = Math.max(120 - w.offsetWidth, Math.min(x, innerWidth - 120)) + 'px';
  w.style.top = Math.max(0, Math.min(y, H - 32)) + 'px';
}

function drag(w, bar, e) {
  if (e.button || e.target.closest('button') || phone.matches || w.classList.contains('max')) return;
  const dx = e.clientX - w.offsetLeft, dy = e.clientY - w.offsetTop;
  bar.setPointerCapture(e.pointerId);
  bar.onpointermove = m => move(w, m.clientX - dx, m.clientY - dy);
  bar.onlostpointercapture = () => bar.onpointermove = null;
}

function openApp(post, part) {
  const id = 'app-' + post.pathname.replace(/\W+/g, '-'), href = post.href.split('#')[0] + (part ? '#' + part : '');
  let w = document.getElementById(id);
  if (!w) {
    w = make('section', 'win app', '<h1></h1><iframe></iframe>');
    w.id = id;
    w.dataset.icon = 'post';
    w.dataset.src = post.getAttribute('href').split('#')[0];
    const f = $('iframe', w);
    $('h1', w).textContent = f.title = $('b', post).textContent;
    f.src = href;
    f.onload = () => {
      try { f.contentWindow.addEventListener('hashchange', () => history.replaceState(null, '', '#' + slug(f.contentWindow.location))); } catch (e) {}
    };
    dress(w);
    $('#windows').append(w);
  } else if (part) $('iframe', w).contentWindow.location.replace(href);
  open(w);
}

function toggleMenu(show) {
  menu.hidden = !show;
  start.setAttribute('aria-expanded', show);
}

function nextWall() {
  const names = Object.keys(walls), now = getComputedStyle(root).getPropertyValue('--wall');
  const name = names[(names.findIndex(n => now.includes(`/${n}.`)) + 1) % names.length];
  const wall = `url(wallpapers/${name}.webp) ${walls[name]}`, img = new Image();
  img.onload = () => {
    paper(wall);
    try { localStorage.setItem('paper', wall); } catch (e) {}
  };
  img.src = `wallpapers/${matchMedia('(min-aspect-ratio:2/1)').matches ? 'wide/' : ''}${name}.webp`;
}

function slug(a) {
  return ['blog', a.pathname.split('/').at(-2), a.hash.slice(1)].filter(Boolean).join('/');
}

function route() {
  const parts = location.hash.slice(1).split('/').filter(Boolean);
  const post = parts[0] === 'blog' && parts[1] && $$('#blog [data-app]').find(a => slug(a) === `blog/${parts[1]}`);
  if (post) return phone.matches ? location.replace(post.href.split('#')[0] + (parts[2] ? '#' + parts[2] : '')) : openApp(post, parts[2]);
  const el = parts.map(p => document.getElementById(p)).filter(Boolean).pop(), w = el?.closest('.win') || about;
  open(w);
  if (el !== w && w.contains(el)) el.scrollIntoView();
}

document.addEventListener('click', e => {
  const item = mouse && e.target.closest('#desktop>*, .files a, .pl a');
  mouse = false;
  if (!item || e.detail % 2 === 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  item.focus();
}, true);

document.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!menu.hidden && !start.contains(e.target) && (a || !menu.contains(e.target))) toggleMenu(false);
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  opener = menu.contains(a) ? start : a;
  if (a.matches('[data-app]') && !phone.matches) {
    e.preventDefault();
    const to = '#' + slug(a);
    to === location.hash ? route() : location.hash = to;
  } else if (a.getAttribute('href') === location.hash) route();
});

document.addEventListener('pointerdown', e => {
  mouse = e.pointerType === 'mouse';
  const w = e.target.closest('.win');
  if (w) {
    raise(w);
    root.classList.add('busy');
  } else if (!e.target.closest('#taskbar, #menu')) raise(null);
});
for (const type of ['pointerup', 'pointercancel', 'pointermove'])
  document.addEventListener(type, e => { if (!e.buttons) root.classList.remove('busy'); });

document.addEventListener('focusin', e => {
  const w = e.target.closest('.win');
  if (w) raise(w);
});

addEventListener('blur', () => setTimeout(() => {
  const el = document.activeElement;
  if (el?.tagName !== 'IFRAME') return;
  raise(el.closest('.win'));
  toggleMenu(false);
}));

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || menu.hidden) return;
  toggleMenu(false);
  start.focus();
});

addEventListener('resize', () => {
  if (!phone.matches) showing().forEach(w => w.style.left
    ? move(w, Math.max(0, Math.min(w.offsetLeft, innerWidth - w.offsetWidth)), Math.min(w.offsetTop, innerHeight - taskbar.offsetHeight - w.offsetHeight))
    : place(w));
});
addEventListener('hashchange', route);

start.onclick = () => {
  toggleMenu(menu.hidden);
  if (!menu.hidden) $('a', menu).focus();
};
$('#wall').onclick = e => e.defaultPrevented || nextWall();
$('#wall').hidden = false;
try {
  const n = +localStorage.getItem('visits') + 1, counter = $('#about .counter');
  localStorage.setItem('visits', n);
  $('b', counter).textContent = String(n).padStart(6, '0');
  counter.hidden = false;
} catch (e) {}
$('#updated').textContent = new Date(document.lastModified).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}).toLowerCase();

const tick = () => $('#clock').textContent = new Date().toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
tick();
setInterval(tick, 5000);

const songs = $$('.pl a', amp), seek = $('.seek', amp), lcd = $('.lcd', amp);
const eq = $('.eq', amp), bands = $$('[data-hz]', eq), pre = $('.pre', eq), eqOn = $('.on', eq);
let song = -1, sound = null, gain = null, filters = [];
const clock = t => [t / 60, t % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':');

function play(i) {
  song = (i + songs.length) % songs.length;
  songs.forEach((a, j) => j === song ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  $('.now span', amp).textContent = `${song + 1}. ${songs[song].textContent}`;
  songs[song].scrollIntoView({block: 'nearest'});
  audio.src = songs[song].dataset.preview;
  resume();
}

function resume() {
  if (song < 0) return play(0);
  audio.play().catch(() => {});
  if (sound) return sound.resume();
  try {
    sound = new AudioContext();
    const an = sound.createAnalyser(), c = $('canvas', lcd), g = c.getContext('2d'), f = new Uint8Array(32);
    const fill = g.createLinearGradient(0, c.height, 0, 0);
    [['0', '#00c000'], ['.6', '#e0e000'], ['1', '#e02000']].forEach(s => fill.addColorStop(...s));
    an.fftSize = 64;
    gain = sound.createGain();
    filters = bands.map(b => {
      const f = sound.createBiquadFilter();
      f.type = 'peaking';
      f.frequency.value = b.dataset.hz;
      f.Q.value = 1.4;
      return f;
    });
    [sound.createMediaElementSource(audio), gain, ...filters, an, sound.destination].reduce((a, b) => a.connect(b));
    tune();
    const draw = () => {
      an.getByteFrequencyData(f);
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = fill;
      for (let k = 0; k < 19; k++) {
        const h = Math.round(f[k] / 255 * c.height);
        g.fillRect(k * 4, c.height - h, 3, h);
      }
      requestAnimationFrame(draw);
    };
    draw();
  } catch (e) { sound = {resume() {}}; }
}

function tune() {
  const on = eqOn.getAttribute('aria-pressed') === 'true';
  filters.forEach((f, i) => f.gain.value = on ? bands[i].value : 0);
  if (gain) gain.gain.value = on ? 10 ** (pre.value / 20) : 1;
}

eq.oninput = tune;
eqOn.onclick = () => {
  eqOn.setAttribute('aria-pressed', eqOn.getAttribute('aria-pressed') !== 'true');
  tune();
};
$('.flat', eq).onclick = () => {
  $$('input', eq).forEach(i => i.value = 0);
  tune();
};
audio.ontimeupdate = () => {
  $('time', lcd).textContent = clock(audio.currentTime);
  seek.value = audio.currentTime;
};
audio.onloadedmetadata = () => seek.max = audio.duration;
audio.onended = () => play(song + 1);
seek.oninput = () => audio.currentTime = seek.value;
$('.vol', amp).oninput = e => audio.volume = e.target.value;
$('.ctrl', amp).onclick = e => ({
  prev: () => play(song - 1),
  play: resume,
  pause: () => audio.paused ? resume() : audio.pause(),
  stop: () => { audio.pause(); audio.currentTime = 0; },
  next: () => play(song + 1),
})[e.target.closest('button')?.dataset.do]?.();
$('.pl', amp).onclick = e => {
  const a = e.target.closest('a');
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  play(songs.indexOf(a));
};
$('.deck', amp).hidden = false;

$$('.page').forEach(p => p.tabIndex = -1);
$$('.win').forEach(dress);
taskbar.hidden = false;
if (!location.hash && !phone.matches) {
  open(reward);
  if (innerWidth < 1240) hide(reward);
}
route();
})();
