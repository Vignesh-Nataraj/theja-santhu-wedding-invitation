import { tugDrawings } from './puppy-tugs.js';

const SVG = 'http://www.w3.org/2000/svg';
const node = (tag, attrs = {}) => {
  const el = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  return el;
};
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

export function initPuppies(names) {
  const stage = document.querySelector('#hero-stage');
  const scene = stage.querySelector('.puppy-scene');
  const button = document.querySelector('#open-invitation');
  const replay = document.querySelector('#replay-puppies');
  const status = document.querySelector('#opening-status');
  const dogs = [
    {name:'shepherd', el:stage.querySelector('.puppy-shepherd'), shadow:stage.querySelector('.shadow-shepherd'), delay:0, direction:1, mouthX:470, rx:220},
    {name:'labrador', el:stage.querySelector('.puppy-labrador'), shadow:stage.querySelector('.shadow-labrador'), delay:65, direction:-1, mouthX:1060, rx:210}
  ];

  // The ribbon is drawn behind the puppies, with its end attached to each
  // painted ribbon tip in their gripping poses.
  const defs = node('defs');
  const silk = node('linearGradient', {id:'tug-silk', x1:'0%', y1:'0%', x2:'0%', y2:'100%'});
  for (const [offset, color] of [['0%','#b66f78'],['24%','#f1b8b1'],['52%','#e49c99'],['78%','#f3bdb4'],['100%','#aa626c']]) {
    silk.append(node('stop', {offset, 'stop-color':color}));
  }
  defs.append(silk);
  scene.prepend(defs);
  const ribbons = node('g', {class:'tug-ribbons', opacity:0, 'aria-hidden':'true'});
  scene.insertBefore(ribbons, dogs[0].el);
  for (const dog of dogs) {
    dog.ribbon = node('path', {fill:'url(#tug-silk)', stroke:'#ad6971', 'stroke-width':1.4, 'stroke-linejoin':'round'});
    dog.shine = node('path', {fill:'none', stroke:'#ffe1cf', 'stroke-width':2, opacity:'.75', 'stroke-linecap':'round'});
    ribbons.append(dog.ribbon, dog.shine);
    dog.tugs = tugDrawings[dog.name].map((drawing, i) => {
      const scale = .59;
      const x = dog.mouthX - drawing.tipX * scale;
      const y = 813 - drawing.h * scale;
      const image = node('image', {
        class:`puppy-pose tug-${i}`, href:`/assets/puppies/${dog.name}-tug-${i}.webp`,
        x, y, width:drawing.w * scale, height:drawing.h * scale
      });
      dog.el.querySelector('.puppy-motion').append(image);
      return {x: x + drawing.tipX * scale, y: y + drawing.tipY * scale};
    });
    dog.motion = dog.el.querySelector('.puppy-motion');
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let opened = false;
  function pose(dog, index, lift = 0, travel = 0) {
    const value = String(index);
    if (dog.el.dataset.pose !== value) dog.el.dataset.pose = value;
    dog.motion.setAttribute('transform', `translate(${(dog.direction * travel).toFixed(2)} ${(-lift).toFixed(2)})`);
    const scale = 1 - lift / 460;
    dog.shadow.setAttribute('rx', String(dog.rx * scale));
    dog.shadow.setAttribute('opacity', String(.18 * scale));
  }
  function drawRibbon(dog, drawing, travel, tension) {
    const tip = dog.tugs[drawing];
    const x = tip.x + dog.direction * travel, y = tip.y;
    const endX = dog.direction === 1 ? 752 : 784, endY = 674;
    const dx = endX - x;
    const bend = (1 - tension) * 30 + 5;
    const a = x + dx * .34, b = x + dx * .72;
    const top = `M ${x} ${y-3} C ${a} ${y+bend-5}, ${b} ${endY+bend-14}, ${endX} ${endY-17}`;
    const bottom = `L ${endX} ${endY+17} C ${b} ${endY+bend+14}, ${a} ${y+bend+5}, ${x} ${y+3} Z`;
    dog.ribbon.setAttribute('d', top + ' ' + bottom);
    dog.shine.setAttribute('d', `M ${x} ${y-1} C ${a} ${y+bend-2}, ${b} ${endY+bend-7}, ${endX} ${endY-8}`);
  }
  function reset() {
    cancelAnimationFrame(frame);
    opened = false;
    stage.classList.remove('is-opening', 'is-open');
    ribbons.setAttribute('opacity','0');
    dogs.forEach(dog => { dog.el.classList.remove('is-moving'); pose(dog, 0); });
    button.disabled = false;
    button.innerHTML = '<span>LET THE PUPPIES OPEN OUR INVITATION</span><span class="button-arrow" aria-hidden="true">→</span>';
    replay.hidden = true;
    status.textContent = '';
  }
  function finish() {
    ribbons.setAttribute('opacity','0');
    dogs.forEach(dog => { dog.el.classList.remove('is-moving'); pose(dog, 0); });
    stage.classList.add('is-open');
    stage.classList.remove('is-opening');
    button.disabled = false;
    button.innerHTML = '<span>ENTER OUR LOVE STORY</span><span class="button-arrow" aria-hidden="true">→</span>';
    replay.hidden = false;
    status.textContent = 'Invitation opened. ' + names.join(' and ') + '.';
  }
  function animateDog(dog, elapsed) {
    const t = elapsed - dog.delay;
    if (t < 180) { pose(dog, 2, 0, 8 * smooth(t / 180)); return; }
    if (t < 1550) {
      const pull = smooth((t - 380) / 820);
      const travel = 12 - 72 * pull;
      const drawing = pull < .38 ? 0 : 1;
      pose(dog, 8 + drawing, 0, travel);
      drawRibbon(dog, drawing, travel, pull);
      return;
    }
    if (t < 3365) {
      const start = t < 2465 ? 1550 : 2565;
      const progress = (t - start) / 800;
      if (progress >= 0 && progress <= 1) {
        const arc = Math.sin(Math.PI * progress);
        const drawing = progress < .17 ? 4 : progress < .36 ? 5 : progress < .63 ? 3 : progress < .81 ? 5 : 6;
        const travel = start === 1550 ? -60 * (1-progress)**2 + 14 * arc : 14 * arc;
        pose(dog, drawing, 92 * arc, travel);
      } else pose(dog, 2);
    } else if (t < 3600) pose(dog, 7);
    else pose(dog, Math.floor(t / 135) % 2 ? 1 : 0);
  }
  button.addEventListener('click', () => {
    if (opened) { location.hash = 'couple'; return; }
    opened = true;
    stage.scrollIntoView({block:'center', behavior:reduced.matches ? 'instant' : 'smooth'});
    button.disabled = true;
    status.textContent = 'The puppies are opening your invitation.';
    stage.classList.add('is-opening');
    dogs.forEach(dog => dog.el.classList.add('is-moving'));
    if (reduced.matches) { finish(); return; }
    let start;
    const tick = now => {
      if (start === undefined) start = now;
      const elapsed = now - start;
      if (elapsed >= 1200) stage.classList.add('is-open');
      // Fade the taut ribbons as the knot releases and the card rises.
      const opacity = smooth((elapsed - 180) / 180) * (1 - smooth((elapsed - 1200) / 350));
      ribbons.setAttribute('opacity', String(opacity));
      dogs.forEach(dog => animateDog(dog, elapsed));
      if (elapsed < 4000) frame = requestAnimationFrame(tick);
      else finish();
    };
    frame = requestAnimationFrame(tick);
  });
  scene.addEventListener('click', () => { if (!opened) button.click(); });
  replay.addEventListener('click', () => {
    reset();
    requestAnimationFrame(() => requestAnimationFrame(() => button.click()));
  });
  return reset;
}
