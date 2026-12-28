/* ==================================================
   1) Apna WhatsApp number: country code ke saath,
      + aur 0 ke baghair. Misaal: 923xxxxxxxxx
   ================================================== */
const WHATSAPP_NUMBER = '';

/* ==================================================
   2) Apne rates (rupees). Yahan badlein, poori site par badal jayenge.
   ================================================== */
const PRICES = {
  landing: 25000,
  business: 60000,
  store: 120000,
  page: 5000,      // har extra page
  urdu: 15000,     // Urdu + English
  booking: 20000,  // online booking
};

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const site = $('site');
const video = $('heroVideo');

/* ---------- 1. Pehla form (email, phone, password) ---------- */
function lockSite() {
  root.classList.add('locked');
  site.inert = true;
  $('gEmail').focus({ preventScroll: true });
}
function openSite() {
  root.classList.remove('locked');
  site.inert = false;
  scrollTo(0, 0);
}
if (root.classList.contains('locked')) lockSite();

const rules = {
  gEmail: ['eEmail', (v) => /^\S+@\S+\.\S{2,}$/.test(v.trim()), 'Enter a full email, like name@example.com'],
  gPhone: ['ePhone', (v) => /^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, '').length >= 10, 'Enter a phone number with at least 10 digits'],
  gPass: ['ePass', (v) => v.length >= 8, 'Use at least 8 characters'],
};
function check(id) {
  const [errId, isOk, message] = rules[id];
  const ok = isOk($(id).value);
  $(errId).textContent = ok ? '' : message;
  $(id).setAttribute('aria-invalid', String(!ok));
  return ok;
}
for (const id in rules) {
  $(id).addEventListener('input', () => { if ($(id).getAttribute('aria-invalid') === 'true') check(id); });
}

$('gateForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const wrong = Object.keys(rules).filter((id) => !check(id));
  if (wrong.length) { $(wrong[0]).focus(); return; }

  /* BACKEND YAHAN LAGEGA.
     Abhi email, phone aur password kahin save nahi hote.
     PHP/Laravel tayyar ho to yahan fetch('/register', { method: 'POST', body: new FormData(e.target) })
     likhein, aur jawab theek aane ke baad hi openSite() chalayein.
     Password server par password_hash() se save karein, browser mein kabhi nahi. */

  try { localStorage.setItem('tameer_access', '1'); } catch (err) { /* private mode */ }
  e.target.reset();
  openSite();
  playSplit();
});

$('showPass').addEventListener('click', (e) => {
  const show = $('gPass').type === 'password';
  $('gPass').type = show ? 'text' : 'password';
  e.currentTarget.textContent = show ? 'Hide' : 'Show';
  e.currentTarget.setAttribute('aria-pressed', String(show));
});

$('signout').addEventListener('click', () => {
  try { localStorage.removeItem('tameer_access'); } catch (err) { /* private mode */ }
  scrollTo({ top: 0, behavior: 'instant' });
  lockSite();
});

/* ---------- 2. Navbar ---------- */
const nav = $('nav'), menu = $('menu'), burger = $('burger'), drop = $('drop'), dropBtn = $('dropBtn');
const hasMouse = matchMedia('(hover: hover) and (min-width: 1001px)');
let lastY = scrollY;

function setDrop(open) { drop.classList.toggle('open', open); dropBtn.setAttribute('aria-expanded', String(open)); }
function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  if (!open) setDrop(false);
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
dropBtn.addEventListener('click', () => setDrop(hasMouse.matches ? true : !drop.classList.contains('open')));
dropBtn.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDrop(!drop.classList.contains('open')); }
});
let closeTimer;
drop.addEventListener('mouseenter', () => { if (hasMouse.matches) { clearTimeout(closeTimer); setDrop(true); } });
drop.addEventListener('mouseleave', () => { if (hasMouse.matches) closeTimer = setTimeout(() => setDrop(false), 220); });
drop.addEventListener('focusout', (e) => { if (e.relatedTarget && !drop.contains(e.relatedTarget)) setDrop(false); });
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setMenu(false); });
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  else if (drop.classList.contains('open')) { setDrop(false); dropBtn.focus(); }
});

const sections = ['services', 'skills', 'work', 'process', 'packages', 'contact'].map($);
function onScroll() {
  const y = scrollY, max = root.scrollHeight - innerHeight;
  $('progress').style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  // Neeche jate waqt navbar chhup jata hai, upar aate hi wapas
  const busy = menu.classList.contains('open') || drop.classList.contains('open') || nav.contains(document.activeElement);
  if (Math.abs(y - lastY) > 6) { nav.classList.toggle('hide', y > lastY && y > 500 && !busy); lastY = y; }
  let now = '';
  for (const s of sections) if (s.getBoundingClientRect().top < innerHeight * 0.4) now = s.id;
  drop.classList.toggle('now', now === 'services');
  menu.querySelectorAll('[data-spy]').forEach((a) => a.classList.toggle('now', a.dataset.spy === now));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- 3. Hero video ---------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function videoLabel() { $('pause').textContent = video.paused ? 'Play video' : 'Pause video'; }
video.addEventListener('play', videoLabel);
video.addEventListener('pause', videoLabel);
$('pause').addEventListener('click', () => { if (video.paused) video.play().catch(() => {}); else video.pause(); });
if (calm) { video.autoplay = false; video.pause(); }
videoLabel();

/* ---------- 4. Code ko rang dena ---------- */
function paintCode(el, code) {
  const re = /("[^"\n]*"|'[^'\n]*')|(<\/?[A-Za-z][\w-]*|\/?>)|\b(const|return|function|class|public|await|SELECT|FROM|WHERE|ORDER BY|LIMIT|foreach|echo|grid|display|gap)\b|(\$\w+)/g;
  const kinds = ['t-str', 't-tag', 't-key', 't-var'];
  el.textContent = '';
  let at = 0;
  for (const m of code.matchAll(re)) {
    el.append(code.slice(at, m.index));
    const s = document.createElement('span');
    s.className = kinds[m.slice(1).findIndex(Boolean)];
    s.textContent = m[0];
    el.append(s);
    at = m.index + m[0].length;
  }
  el.append(code.slice(at));
}

/* ---------- 5. Hero slider: code se website ---------- */
paintCode($('heroCode'), `<header class="top">
  <a href="/">Safar Cars</a>
  <nav>
    <a href="/cars">Cars</a>
    <a href="/prices">Prices</a>
  </nav>
</header>

<section class="hero">
  <img src="yellow-car.jpg"
       alt="Yellow vintage car">
  <h1>Rent a classic
      for the day</h1>
  <a class="button"
     href="/book">Book now</a>
</section>`);
const cmp = $('cmp'), range = $('cmpRange');
function setSplit(v) { cmp.style.setProperty('--x', v + '%'); }
let touched = false;
range.addEventListener('input', () => { touched = true; setSplit(range.value); });
function playSplit() {
  if (calm || touched) { setSplit(range.value); return; }
  const start = performance.now();
  (function step(t) {
    if (touched) return;
    const k = Math.min(1, Math.max(0, (t - start) / 1800)), v = 100 - 58 * (1 - (1 - k) ** 3);
    range.value = v; setSplit(v);
    if (k < 1) requestAnimationFrame(step);
  })(start);
}
if (!root.classList.contains('locked')) playSplit();

/* ---------- 6. Services panels ---------- */
function pick(list, i) {
  [...list].forEach((b, n) => { b.classList.toggle('on', n === i); b.setAttribute('aria-pressed', String(n === i)); });
}
const panels = $('panels').children;
[...panels].forEach((b, i) => {
  b.addEventListener('click', () => pick(panels, i));
  b.addEventListener('mouseenter', () => { if (hasMouse.matches) pick(panels, i); });
});
document.querySelectorAll('[data-service]').forEach((a) => a.addEventListener('click', () => pick(panels, +a.dataset.service)));

/* ---------- 7. Skills aur code editor ---------- */
const SKILLS = [
  ['HTML', 'index.html', 'The structure of every page, written so Google and screen readers understand it.',
    `<article class="product">\n  <h2>Cotton tee</h2>\n  <p>Soft, light and made to last.</p>\n  <button type="button">Add to cart</button>\n</article>`],
  ['CSS', 'style.css', 'Layout, colour and type that fit every screen, from a small phone to a wide monitor.',
    `.products {\n  display: grid;\n  grid-template-columns:\n    repeat(auto-fit, minmax(240px, 1fr));\n  gap: 24px;\n}`],
  ['JavaScript', 'cart.js', 'Menus, sliders, carts and calculators, like the ones on this page.',
    `const total = cart.reduce(\n  (sum, item) => sum + item.price * item.qty,\n  0\n);\n\ntotalBox.textContent = 'Rs ' + total;`],
  ['React', 'ProductList.jsx', 'Bigger interfaces with many moving parts, such as dashboards and stores.',
    `function ProductList({ items }) {\n  return (\n    <ul>\n      {items.map((item) => (\n        <Product key={item.id} {...item} />\n      ))}\n    </ul>\n  );\n}`],
  ['PHP', 'contact.php', 'Forms, logins and everything that has to happen safely on the server.',
    `$email = filter_input(\n  INPUT_POST, 'email',\n  FILTER_VALIDATE_EMAIL\n);\n\nif (!$email) {\n  exit('Please check your email address.');\n}`],
  ['MySQL', 'orders.sql', 'The database that stores your products, orders and customers.',
    `SELECT name, total, created_at\nFROM orders\nWHERE status = 'new'\nORDER BY created_at DESC\nLIMIT 20;`],
  ['Laravel', 'OrderController.php', 'Custom stores, bookings and admin panels built on PHP.',
    `public function store(Request $request)\n{\n    $data = $request->validate([\n        'name'  => 'required',\n        'phone' => 'required',\n    ]);\n\n    return Order::create($data);\n}`],
  ['WordPress', 'front-page.php', 'Websites you can edit yourself, without touching any code.',
    `<main>\n  <?php while (have_posts()) : the_post(); ?>\n    <h1><?php the_title(); ?></h1>\n    <?php the_content(); ?>\n  <?php endwhile; ?>\n</main>`],
];
const tech = $('tech');
function showSkill(i) {
  pick(tech.children, i);
  $('edFile').textContent = SKILLS[i][1];
  $('edText').textContent = SKILLS[i][2];
  paintCode($('edCode'), SKILLS[i][3]);
}
SKILLS.forEach(([name], i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = name;
  b.addEventListener('click', () => showSkill(i));
  tech.append(b);
});
showSkill(2);

/* ---------- 8. Work: project aur desktop/phone ---------- */
const stage = $('stage'), tabs = $('workTabs').children, sizes = $('device').children;
[...tabs].forEach((b, i) => b.addEventListener('click', () => {
  pick(tabs, i);
  [...stage.children].forEach((m, n) => m.classList.toggle('on', n === i));
}));
[...sizes].forEach((b, i) => b.addEventListener('click', () => { pick(sizes, i); stage.classList.toggle('phone', i === 1); }));

/* ---------- 9. Process: scroll ke saath steps bharte hain ---------- */
const stepWatch = new IntersectionObserver((list) => {
  list.forEach((e) => e.target.classList.toggle('on', e.isIntersecting || e.boundingClientRect.top < 0));
}, { rootMargin: '0px 0px -40% 0px' });
[...$('steps').children].forEach((li) => stepWatch.observe(li));

/* ---------- 10. Price calculator ---------- */
const rs = (n) => 'Rs ' + n.toLocaleString('en-US');
const calc = $('calc');
const PACK_NAMES = { landing: 'Landing page', business: 'Business website', store: 'Online store' };
const EXTRA_NAMES = { urdu: 'Urdu and English', booking: 'Online booking' };
let pages = 0, estimate = [];
document.querySelectorAll('[data-price]').forEach((el) => {
  const k = el.dataset.price, isPack = k in PACK_NAMES;
  el.textContent = isPack ? rs(PRICES[k]) : '+ ' + rs(PRICES[k]) + (k === 'page' ? ' each' : '');
});
function updateTotal() {
  const pack = calc.elements.pack.value;
  estimate = [[PACK_NAMES[pack], PRICES[pack]]];
  if (pages) estimate.push([`${pages} extra ${pages === 1 ? 'page' : 'pages'}`, pages * PRICES.page]);
  calc.querySelectorAll('[type=checkbox]:checked').forEach((c) => estimate.push([EXTRA_NAMES[c.value], PRICES[c.value]]));
  $('pages').textContent = pages;
  $('less').disabled = pages === 0;
  $('total').textContent = rs(estimate.reduce((sum, [, p]) => sum + p, 0));
  $('lines').replaceChildren(...estimate.map(([name, p]) => {
    const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
    a.textContent = name; b.textContent = rs(p);
    li.append(a, b);
    return li;
  }));
}
calc.addEventListener('change', updateTotal);
$('less').addEventListener('click', () => { pages = Math.max(0, pages - 1); updateTotal(); });
$('more').addEventListener('click', () => { pages = Math.min(30, pages + 1); updateTotal(); });
calc.addEventListener('submit', (e) => {
  e.preventDefault();
  $('qType').value = estimate[0][0];
  $('qMsg').value = 'My estimate:\n' + estimate.map(([n, p]) => `${n}: ${rs(p)}`).join('\n') + `\nTotal: ${$('total').textContent}\n\n`;
  $('contact').scrollIntoView();
  $('qName').focus({ preventScroll: true });
});
updateTotal();

/* ---------- 11. Quote form WhatsApp par jata hai ---------- */
$('quote').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('qName').value.trim(), msg = $('qMsg').value.trim(), out = $('quoteStatus');
  if (!name) { out.textContent = 'Add your name so we know who is writing.'; $('qName').focus(); return; }
  if (!msg) { out.textContent = 'Add a line or two about your project.'; $('qMsg').focus(); return; }
  if (!WHATSAPP_NUMBER) { out.textContent = 'The WhatsApp number is not set yet. Add it at the top of script.js.'; return; }

  const text = `Hello, I am ${name}.\nI need: ${$('qType').value}\n\n${msg}`;
  const link = document.createElement('a');
  link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Open WhatsApp';
  out.replaceChildren('Your message is ready. If WhatsApp did not open: ', link);
  link.click();
});

$('year').textContent = new Date().getFullYear();

function tick() {
  $('clock').textContent = 'Pakistan time ' + new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit' });
}
tick();
setInterval(tick, 20000);
