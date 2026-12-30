import { invitation as data } from './config.js';
import { initPuppies } from './puppies.js';

// Explicit config paths take precedence over the automatically discovered files.
let localPhotos = {};
try {
  const response = await fetch('/api/photos');
  if (response.ok) localPhotos = await response.json();
} catch {}
data.groom.photo ||= localPhotos['groom-portrait'] || '';
data.bride.photo ||= localPhotos['bride-portrait'] || '';
const storySlots = ['story-01-first-meeting', 'story-02-first-conversation', 'story-03-falling-in-love', 'story-04-engagement'];
data.story.forEach((story, i) => { story.photo ||= localPhotos[storySlots[i]] || ''; });
data.gallery = data.gallery.map((path, i) => path || localPhotos['gallery-' + String(i + 1).padStart(2, '0')] || '');
data.closingPhoto ||= localPhotos['closing-couple'] || '';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label = (value, fallback) => escape(String(value ?? '').trim() || fallback);
const flower = '<span class="small-flower" aria-hidden="true"></span>';
const icons = {
  music: '<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.3"/><ellipse cx="17" cy="16" rx="3" ry="2.3"/>',
  mute: '<path d="M9 18V5l11-2v8M9 8l11-2M3 3l18 18"/><ellipse cx="6" cy="18" rx="3" ry="2.3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  frame: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-5 3 3 3-5 6 7"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const photoUrl = value => {
  if (!value || typeof value !== 'string') return '';
  try {
    const url = new URL(value, location.origin);
    if (url.protocol === 'https:' || (url.origin === location.origin && url.protocol === location.protocol)) return url.href;
  } catch {}
  return '';
};
function photo(value, fallback) {
  const url = photoUrl(value);
  return `<div class="photo-slot">${url
    ? `<img src="${escape(url)}" alt="${escape(fallback)}" loading="lazy">`
    : `<div class="placeholder-content">${icon('frame')}<span>${escape(fallback)}</span></div>`}</div>`;
}
function heading(kicker, title, subtitle = '') {
  return `<div class="section-heading"><div class="eyebrow">${escape(kicker)}</div><h2>${title}</h2>${subtitle ? `<p>${escape(subtitle)}</p>` : ''}<div class="ornament">${flower}</div></div>`;
}
function mapButton(query, venue) {
  const q = String(query || venue || '').trim();
  return q
    ? `<a class="outline-button" href="https://www.google.com/maps/search/?api=1&amp;query=${escape(encodeURIComponent(q))}" target="_blank" rel="noopener noreferrer">${icon('pin')} Open in Google Maps <span aria-hidden="true">↗</span></a>`
    : `<button class="outline-button" type="button" disabled title="Add a venue in config.js to enable the map">${icon('pin')} Google Maps</button>`;
}
// Preserve the local wedding time from the supplied ISO offset for display.
function weddingLabels(value) {
  const match = typeof value === 'string' && value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/);
  if (!match || !Number.isFinite(Date.parse(value))) return {};
  const wallTime = new Date(match[1] + 'T' + match[2] + ':00Z');
  return {
    date: new Intl.DateTimeFormat('en', {dateStyle:'long', timeZone:'UTC'}).format(wallTime),
    time: new Intl.DateTimeFormat('en', {timeStyle:'short', timeZone:'UTC'}).format(wallTime)
  };
}
const weddingDisplay = weddingLabels(data.wedding.dateTime);
const groom = label(data.groom.name, '[Groom name]');
const bride = label(data.bride.name, '[Bride name]');
const names = data.couple.names;
$('#scene-name-one').textContent = names[0] || '[Name]';
$('#scene-name-two').textContent = names[1] || '[Name]';
document.title = data.couple.displayName + ' Wedding Invitation';
$('.brand-name').textContent = data.couple.displayName;
$('.brand').setAttribute('aria-label', data.couple.displayName + ' Wedding Invitation, back to opening');

const people = [['THE GROOM', data.groom, 'Groom'], ['THE BRIDE', data.bride, 'Bride']];
const sections = `
  <section id="couple" class="story-section botanical">
    ${heading('The Couple', 'Two souls, <em>one beautiful journey</em>')}
    <div class="couple-grid">${people.map(([role, person, fallback]) => `
      <article class="person-card js-reveal">
        <div class="portrait-frame">${photo(person.photo, fallback + ' photo')}</div>
        <div class="eyebrow">${role}</div>
        <h3>${label(person.name, '[' + fallback + ' name]')}</h3>
        <p>${label(person.introduction, '[' + fallback + ' introduction]')}</p>
      </article>`).join('')}</div>
  </section>
  <section id="story" class="story-section blush">
    ${heading('Our Story', 'The story of <em>us</em>', 'A journey told in four moments.')}
    <div class="storybook js-reveal">
      <div class="story-tabs" role="tablist" aria-label="Story milestones" aria-orientation="vertical">
        ${data.story.map((s, i) => `<button type="button" role="tab" id="story-tab-${i}" aria-controls="story-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-index="${i}"><span class="timeline-number">0${i + 1}</span><span>${escape(s.title)}</span></button>`).join('')}
      </div>
      <div id="story-panel" class="story-panel" role="tabpanel" tabindex="0" aria-labelledby="story-tab-0"></div>
    </div>
  </section>
  <section id="gallery" class="story-section botanical">
    ${heading('The Gallery', 'Our beautiful <em>memories</em>')}
    <div class="gallery-grid">${data.gallery.map((p, i) => `<div class="gallery-frame js-reveal">${photoUrl(p)
      ? `<button type="button" class="gallery-open" data-index="${i}" aria-label="View couple photo ${i + 1}">${photo(p, 'Couple photo ' + (i + 1))}</button>`
      : photo('', 'Couple photo ' + (i + 1))}<p>Memory 0${i + 1}</p></div>`).join('')}</div>
  </section>
  <section id="celebration" class="story-section botanical">
    <div class="invitation-card js-reveal">
      <div class="eyebrow">With the blessings of our families</div>
      <div class="ornament">${flower}</div>
      <h2>${escape(names[0] || groom)}<span class="amp">&amp;</span>${escape(names[1] || bride)}</h2>
      <p class="section-copy">Joyfully invite you to celebrate their wedding</p>
      <div class="wedding-meta">
        <p><strong>Date</strong> · ${label(data.wedding.dateLabel || weddingDisplay.date, '[Wedding date]')}</p>
        <p><strong>Time</strong> · ${label(data.wedding.timeLabel || weddingDisplay.time, '[Wedding time]')}</p>
        <p><strong>Venue</strong> · ${label(data.wedding.venue, '[Wedding venue]')}</p>
      </div>
      ${mapButton(data.wedding.mapsQuery, data.wedding.venue)}
    </div>
  </section>
  <section id="countdown" class="story-section blush">
    ${heading('The Countdown', 'Counting down to <em>our forever</em>')}
    <div class="countdown" aria-label="Time remaining">${['Days','Hours','Minutes','Seconds'].map((v,i) => `<div class="count-unit"><strong data-count="${i}">––</strong><span>${v}</span></div>`).join('')}</div>
    <p class="count-note" id="count-note"></p>
  </section>
  <section id="events" class="story-section botanical">
    ${heading('The Celebration', 'Wedding <em>events</em>')}
    <div class="event-grid">${data.events.map((e,i) => `<article class="event-card js-reveal">${flower}
      <div class="eyebrow">Event 0${i + 1}</div>
      <h3>${label(e.name, '[Event ' + (i + 1) + ' name]')}</h3>
      <p>${label(e.dateTime, '[Date and time]')}</p>
      <p>${label(e.venue, '[Event venue]')}</p>
      <p>${label(e.description, '[Event description]')}</p>
      ${mapButton(e.mapsQuery, e.venue)}</article>`).join('')}</div>
  </section>
  <section id="families" class="story-section blush">
    ${heading('Family Blessings', 'With love and blessings <em>from our families</em>')}
    <div class="family-grid">${[['Groom', data.families.groom], ['Bride', data.families.bride]].map(([role, details]) => `<article class="family-card js-reveal">${flower}<h3>${role}’s Family</h3><p>${label(details, '[' + role + ' family details]')}</p></article>`).join('')}</div>
  </section>
  <section id="rsvp" class="story-section botanical">
    ${heading('RSVP', 'Your presence will make <em>our day more special</em>')}
    ${data.rsvpEnabled ? `<form id="rsvp-form" class="rsvp-form">
      <div class="form-row">
        <label class="field">Guest name<input name="guestName" autocomplete="name" required maxlength="100" placeholder="Your full name"></label>
        <label class="field">Phone number<input name="phone" type="tel" autocomplete="tel" required maxlength="30" placeholder="Your phone number"></label>
      </div>
      <fieldset class="attendance"><legend>Will you attend?</legend><div class="radio-row">
        <label><input type="radio" name="attending" value="yes" required> Yes</label>
        <label><input type="radio" name="attending" value="no" required> No</label>
      </div></fieldset>
      <label class="field">Number of guests<select name="guests" required>${Array.from({length:20},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join('')}</select></label>
      <label class="field">Message for the couple (optional)<textarea name="message" maxlength="1000" placeholder="Share your wishes"></textarea></label>
      <button class="primary-button" type="submit">CONFIRM YOUR PRESENCE <span class="button-arrow" aria-hidden="true">→</span></button>
      <p class="form-message" role="status" aria-live="polite"></p>
    </form>` : '<p class="section-copy">RSVP is currently closed.</p>'}
  </section>
  <section id="forever" class="story-section closing-garden">
    <div class="closing-photo js-reveal">${photo(data.closingPhoto || data.gallery.find(p => photoUrl(p)), 'Couple photo')}</div>
    ${heading('Our Forever Begins', 'We can’t wait to <em>celebrate with you</em>')}
    <h3 style="font-size:clamp(28px,4vw,52px);text-align:center;margin-bottom:22px">${escape(names[0] || data.groom.name || "[Groom name]")} &amp; ${escape(names[1] || data.bride.name || "[Bride name]")}</h3>
    <a href="#opening" id="replay" class="primary-button">REPLAY OUR LOVE STORY <span class="button-arrow" aria-hidden="true">↺</span></a>
  </section>`;
$('#story-sections').innerHTML = sections;

// Opening sequence
const resetOpening = initPuppies(names);
$('#replay').addEventListener('click', resetOpening);

// Storybook tabs
function showStory(index, focus = false) {
  const tabs = $$('.story-tabs [role=tab]');
  const story = data.story[index];
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
  });
  const panel = $('#story-panel');
  panel.setAttribute('aria-labelledby', 'story-tab-' + index);
  panel.innerHTML = `<img class="story-scene" src="${escape(photoUrl(story.photo) || '/assets/sakura-garden.jpg')}" alt="${story.photo ? escape(story.title) : 'A footbridge in a sunlit Sakura garden'}">
    <div class="story-panel-copy"><div class="eyebrow">Chapter 0${index + 1}</div><h3>${escape(story.title)}</h3>
    <p>${label(story.text, ['[How we met]','[Our first conversation]','[Our love story]','[Our engagement story]'][index])}</p>
    <div class="story-controls"><button type="button" class="outline-button" data-story-step="-1" ${index === 0 ? 'disabled' : ''}>← Previous</button>
    <button type="button" class="outline-button" data-story-step="1" ${index === data.story.length-1 ? 'disabled' : ''}>Next →</button></div></div>`;
  panel.dataset.index = index;
  if (focus) tabs[index].focus();
}
$('.story-tabs').addEventListener('click', e => {
  const tab = e.target.closest('[role=tab]');
  if (tab) showStory(Number(tab.dataset.index));
});
$('.story-tabs').addEventListener('keydown', e => {
  const tab = e.target.closest('[role=tab]');
  if (!tab) return;
  const i = Number(tab.dataset.index), n = data.story.length;
  const next = ({ArrowDown:(i+1)%n, ArrowUp:(i+n-1)%n, ArrowRight:(i+1)%n, ArrowLeft:(i+n-1)%n, Home:0, End:n-1})[e.key];
  if (next !== undefined) { e.preventDefault(); showStory(next, true); }
});
$('#story-panel').addEventListener('click', e => {
  const button = e.target.closest('[data-story-step]');
  if (button) { showStory(Number($('#story-panel').dataset.index) + Number(button.dataset.storyStep)); $('#story-panel').focus(); }
});
showStory(0);

// Countdown uses the configured offset-aware wedding time.
function updateCountdown() {
  const target = Date.parse(data.wedding.dateTime);
  const valid = Number.isFinite(target);
  const remaining = valid ? Math.max(0, Math.floor((target - Date.now()) / 1000)) : 0;
  const units = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  $$('[data-count]').forEach(el => { el.textContent = valid ? String(units[Number(el.dataset.count)]).padStart(2,'0') : '––'; });
  $('#count-note').textContent = !valid ? 'The countdown will begin when the wedding date is set.' : remaining === 0 ? 'Our wedding day is here.' : '';
}
updateCountdown();
setInterval(updateCountdown, 1000);

// RSVP submission
const form = $('#rsvp-form');
if (form) {
  const guests = form.elements.guests;
  form.addEventListener('change', () => {
    const no = form.elements.attending.value === 'no';
    guests.disabled = no;
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const button = $('button[type=submit]', form);
    const message = $('.form-message', form);
    const payload = Object.fromEntries(new FormData(form));
    payload.guests = payload.attending === 'no' ? 0 : Number(payload.guests);
    button.disabled = true;
    message.textContent = 'Saving your response…';
    try {
      const response = await fetch('/api/rsvps', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Your response could not be saved.');
      const success = document.createElement('div');
      success.className = 'rsvp-form success-panel';
      success.setAttribute('role','status');
      success.innerHTML = `${flower}<h3>Thank you for your response</h3><p>${payload.attending === 'yes' ? 'We look forward to celebrating with you.' : 'Your wishes mean so much to us.'}</p>`;
      form.replaceWith(success);
    } catch (error) {
      message.textContent = error.message === 'Failed to fetch' ? 'Unable to connect. Please try again.' : error.message;
      button.disabled = false;
    }
  });
}

// Photo lightbox, only for supplied photographs
const dialog = $('#lightbox');
const photos = data.gallery.map((p,i) => ({url:photoUrl(p), index:i})).filter(p => p.url);
let photoIndex = 0;
function displayPhoto(i) {
  if (!photos.length) return;
  photoIndex = (i + photos.length) % photos.length;
  const p = photos[photoIndex];
  $('img', dialog).src = p.url;
  $('img', dialog).alt = 'Couple photo ' + (p.index + 1);
  $('.lightbox-count').textContent = (photoIndex + 1) + ' / ' + photos.length;
  $('.lightbox-prev').hidden = $('.lightbox-next').hidden = photos.length < 2;
}
$$('.gallery-open').forEach(button => button.addEventListener('click', () => {
  displayPhoto(photos.findIndex(p => p.index === Number(button.dataset.index)));
  dialog.showModal();
}));
$('.lightbox-close').addEventListener('click', () => dialog.close());
$('.lightbox-prev').addEventListener('click', () => displayPhoto(photoIndex - 1));
$('.lightbox-next').addEventListener('click', () => displayPhoto(photoIndex + 1));
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') displayPhoto(photoIndex - 1);
  if (e.key === 'ArrowRight') displayPhoto(photoIndex + 1);
});

// Music is never started until the visitor asks.
const musicButton = $('#music-toggle');
const audio = new Audio();
audio.loop = true;
audio.preload = 'none';
audio.volume = 0.35;

function musicState(playing) {
  musicButton.innerHTML = icon(playing ? 'mute' : 'music');
  musicButton.setAttribute('aria-pressed', String(playing));
  musicButton.setAttribute('aria-label', playing ? 'Mute background music' : 'Play background music');
}
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('visible'), 3500);
}
musicState(false);
musicButton.addEventListener('click', async () => {
  if (!audio.paused) { audio.pause(); musicState(false); return; }
  if (!data.music) { toast('Background music has not been added yet.'); return; }
  try { if (!audio.src) audio.src = data.music; await audio.play(); musicState(true); }
  catch { musicState(false); toast('Background music is unavailable.'); }
});
audio.addEventListener('error', () => musicState(false));

const menu = $('#menu-toggle'), mobileNav = $('#mobile-nav');
menu.innerHTML = icon('menu');
function closeMenu() {
  mobileNav.hidden = true;
  menu.setAttribute('aria-expanded','false');
  menu.setAttribute('aria-label','Open navigation');
}
menu.addEventListener('click', () => {
  if (!mobileNav.hidden) closeMenu();
  else { mobileNav.hidden = false; menu.setAttribute('aria-expanded','true'); menu.setAttribute('aria-label','Close navigation'); }
});
$$('a', mobileNav).forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
matchMedia('(min-width: 951px)').addEventListener('change', closeMenu);

const topButton = $('#back-top');
topButton.addEventListener('click', () => window.scrollTo({top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}));
let ticking = false;
function scrollUpdate() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('.reading-progress span').style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
  topButton.hidden = scrollY < innerHeight * 1.5;
  const points = ['opening','couple','story','gallery','celebration','countdown','events','families','rsvp','forever'];
  let current = 'opening';
  points.forEach(id => { if (document.getElementById(id).getBoundingClientRect().top < innerHeight * .38) current = id; });
  const nav = $$('.desktop-nav a');
  const active = ['opening','couple'].includes(current) ? '#opening' : ['story','gallery'].includes(current) ? '#story' : current === 'rsvp' ? '#rsvp' : '#celebration';
  nav.forEach(a => a.classList.toggle('nav-active', a.getAttribute('href') === active));
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(scrollUpdate); } }, {passive:true});
scrollUpdate();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
  }), {threshold:.08});
  $$('.js-reveal').forEach(el => observer.observe(el));
} else $$('.js-reveal').forEach(el => el.classList.add('in-view'));

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const layer = $('.petal-layer');
  for (let i = 0; i < 12; i++) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.style.left = (i * 8.7 % 100) + '%';
    petal.style.animationDuration = (16 + i % 5 * 3) + 's';
    petal.style.animationDelay = (-i * 2.7) + 's';
    petal.style.opacity = String(.22 + i % 3 * .08);
    layer.append(petal);
  }
}
