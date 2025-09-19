/* script.js — interactive behaviors for Phase template */

/* Utilities */
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));

/* Elements */
const preloader = $('#preloader');
const themeToggle = $('#themeToggle');
const body = document.body;
const menuToggle = $('#menuToggle');
const navList = $('.nav-list');
const yearEl = $('#year');
const cursor = $('#cursor');
const typeEl = $('.typewriter');
const animatedItems = $$('[data-animate]');
const contactForm = $('#contactForm');
const playCase = $('#playCase');

/* Basic initial state */
yearEl.textContent = new Date().getFullYear();

/* Preloader fade */
window.addEventListener('load', () => {
  if (preloader) {
    preloader.querySelector('.loader').style.opacity = '1';
    setTimeout(() => {
      preloader.style.opacity = '0';
      preloader.style.pointerEvents = 'none';
      setTimeout(()=>preloader.remove(), 400);
    }, 600);
  }
});

/* Theme toggle */
function setTheme(theme){
  if(theme === 'dark') body.classList.remove('theme-light');
  else body.classList.add('theme-light');
  localStorage.setItem('phase-theme', theme);
}
themeToggle.addEventListener('click', () => {
  const isLight = body.classList.contains('theme-light');
  setTheme(isLight ? 'dark' : 'light');
});
const saved = localStorage.getItem('phase-theme') || 'dark';
setTheme(saved);

/* Mobile menu toggle */
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', (!expanded).toString());
  navList.style.display = expanded ? '' : 'flex';
});

/* Smooth scroll for internal links */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if(!a) return;
  const id = a.getAttribute('href');
  if (id === '#') return;
  const target = document.querySelector(id);
  if (target) {
    e.preventDefault();
    target.scrollIntoView({behavior:'smooth',block:'start'});
    history.replaceState(null,'',id);
  }
});

/* Simple reveal on scroll */
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in-view');
      io.unobserve(e.target);
    }
  });
},{threshold:0.12});
animatedItems.forEach(el => io.observe(el));

/* Typewriter cycling */
(function typeLoop(){
  if (!typeEl) return;
  const phrases = (typeEl.dataset.phrases || '').split(',').map(s=>s.trim()).filter(Boolean);
  let i = 0;
  let forward = true;
  function step(){
    const phrase = phrases[i] || '';
    typeEl.textContent = '';
    let idx = 0;
    const t = setInterval(()=>{
      if (idx <= phrase.length) {
        typeEl.textContent = phrase.slice(0, idx);
        idx++;
      } else {
        clearInterval(t);
        setTimeout(()=>{
          // delete
          const d = setInterval(()=>{
            if (idx >= 0) {
              typeEl.textContent = phrase.slice(0, idx);
              idx--;
            } else {
              clearInterval(d);
              i = (i + 1) % phrases.length;
              setTimeout(step, 300);
            }
          }, 40);
        }, 900);
      }
    }, 42);
  }
  step();
})();

/* Tiny interactive canvas glow (visual only) */
(function glowCanvas(){
  const canvas = document.getElementById('glowCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  function resize(){
    canvas.width = canvas.clientWidth * devicePixelRatio;
    canvas.height = canvas.clientHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function render(){
    t += 0.005;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const grd = ctx.createLinearGradient(0,0,w,0);
    grd.addColorStop(0, 'rgba(123,97,255,0.09)');
    grd.addColorStop(1, 'rgba(0,210,255,0.06)');
    ctx.fillStyle = grd;
    // two drifting blobs
    for(let i=0;i<2;i++){
      const x = w/2 + Math.cos(t * (i+1) + i) * (w*0.12) + (i*40);
      const y = h/2 + Math.sin(t * (i+1.3) + i) * (h*0.06);
      const r = (w * 0.55) * (0.6 - i*0.12);
      const g = ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0, i===0 ? 'rgba(123,97,255,0.18)' : 'rgba(0,210,255,0.14)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x,y,r,r*0.6,0,0,Math.PI*2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
})();

/* Micro cursor effect */
(function customCursor(){
  if(!cursor) return;
  document.addEventListener('mousemove', (e) => {
    cursor.style.transform = `translate(${e.clientX - 10}px, ${e.clientY - 10}px)`;
  });
  document.addEventListener('mousedown', () => cursor.classList.add('click'));
  document.addEventListener('mouseup', () => cursor.classList.remove('click'));
  // hide when leaving window
  document.addEventListener('mouseleave', () => cursor.style.opacity = '0.1');
  document.addEventListener('mouseenter', () => cursor.style.opacity = '1');
})();

/* Contact form validation & fake submit (demonstration) */
if (contactForm){
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(contactForm);
    let valid = true;
    ['name','email','brief'].forEach(name=>{
      const input = contactForm.querySelector(`[name="${name}"]`);
      const err = input.nextElementSibling;
      err.textContent = '';
      if (!input.checkValidity()){
        valid = false;
        if (input.validity.valueMissing) err.textContent = 'This field is required';
        else if (input.validity.tooShort) err.textContent = `Too short`;
        else if (input.validity.typeMismatch) err.textContent = `Please enter a valid email`;
        input.focus();
      }
    });
    if (!valid) return;

    // visual submit: disable and show success
    const submit = contactForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Sending...';

    // Simulated network. Replace this with real fetch to your backend.
    setTimeout(() => {
      submit.textContent = 'Sent ✓';
      contactForm.reset();
      setTimeout(()=> {
        submit.disabled = false;
        submit.textContent = 'Send';
      }, 1600);
    }, 1000);
  });
}

/* Small "play case" animation to show case detail modal / scroll */
if (playCase){
  playCase.addEventListener('click', () => {
    // simply scroll to work section and focus first card (keeps everything self-contained)
    const first = document.querySelector('#work .case-card');
    if (first) {
      first.scrollIntoView({behavior:'smooth',block:'center'});
      first.focus({preventScroll:true});
      first.animate([{transform:'translateY(6px)'},{transform:'translateY(0)'}],{duration:450,easing:'cubic-bezier(.2,.9,.2,1)'});
    }
  });
}

/* Accessibility: close nav on escape */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape'){
    if (navList.style.display === 'flex') {
      navList.style.display = '';
      menuToggle.setAttribute('aria-expanded','false');
    }
  }
});

/* Small polyfill-ish: ensure link-like keyboard activation of case cards */
document.querySelectorAll('.case-card').forEach(card => {
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      card.querySelector('.btn-link')?.click();
    }
  });
});