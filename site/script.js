/* =========================================================
   script.js  -  how everything BEHAVES
   Read it top to bottom; each section has a heading.
   ========================================================= */

/* ---------- 1. SETTINGS YOU CAN CHANGE ---------- */

// Google Form connection. Leave '' until you have your form details.
//   action = your form link, ending in /formResponse
//   the others = the entry.xxxxxxx number of each question
const FORM = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLScoEf4939SgQcdgOAlRYPz2gmC8K6k1ZXXHVAp-LjbMiMCgQw/formResponse',
  date:   'entry.1002480682',
  time:   'entry.476380746',
  main:   'entry.2029284467',
  backup: 'entry.1285825759',

  // true  = your form's Date and Time questions are the real "Date" / "Time" question types
  // false = they are "Short answer" questions (then she sees friendly text like "Friday, December 18, 2026")
  dateTimeQuestions: true
};

// How many minutes the clock jumps when you press the minute arrows
const MINUTE_STEP = 5;

// The places. [name shown, image file prefix in the images/ folder]
// Photos used: images/<prefix>_preview.jpg (card picture, cropped to show the logo) and <prefix>_1.jpg ... _4.jpg (gallery)
const PLACES = {
  main: [
    ['Good Pastry Cafe',        'good_pastry'],
    ['Cioccolo Bistro & Cafe',  'Cioccolo'],
    ['BBQ Chicken',             'bbq']
  ],
  backup: [
    ['Gentle Sparrow',          'gentle_sparrow'],
    ['Hermosa Juanita Cafe',    'hermosa'],
    ['Khaku Cafe',              'khaku']
  ]
};

// What Doraemon says on each page
const TIPS = {
  1: 'Say YES, okay? 🥺',
  2: 'Pick a day and a time! 🗓️',
  3: 'Hover the pictures, tap to see more!',
  4: 'A closer plan, just in case 💕',
  5: 'Press send so he knows! 💌'
};

// Messages when she tries to press "No"
const BEG_MESSAGES = [
  'Pleaseee 🥺 "No" isn\'t an option!',
  'Nope, not allowed! Try the big button 💕',
  'Even Doraemon says say yes!',
  'Santa is watching… 🎅',
  'Think of the cake! 🍰',
  'Okay okay, last chance: press YES 💖'
];

/* ---------- 2. HANDY HELPERS ---------- */

// Her answers are stored here
const chosen = { date: '', dateISO: '', time: '', time24: '', main: '', backup: '' };

// Shortcut: $('abc') means document.getElementById('abc')
const $ = (id) => document.getElementById(id);

// Show a page: hide all pages, then show only page number n
function goToPage(n) {
  document.querySelectorAll('.page').forEach((page) => {
    page.classList.toggle('show', page.id === 'page' + n);
  });
  window.scrollTo(0, 0);

  if (n === 5) {                       // fill the summary card
    $('sumDate').textContent   = chosen.date;
    $('sumTime').textContent   = chosen.time;
    $('sumMain').textContent   = chosen.main;
    $('sumBackup').textContent = chosen.backup;
  }
  say(TIPS[n]);
}

// Go to the next page only if she picked something; otherwise shake the button
function nextIfReady(n, isReady, button) {
  if (isReady) { goToPage(n); return; }
  button.classList.remove('shake');
  void button.offsetWidth;             // tiny trick to restart the animation
  button.classList.add('shake');
  say('Pick one first 💕');
}

/* ---------- 3. DECORATIONS: snow, hearts, Doraemon ---------- */

// Snow: make 34 snowflakes with random position, size and speed
for (let i = 0; i < 34; i++) {
  const flake = document.createElement('i');
  flake.textContent = '❄';
  flake.style.left = Math.random() * 100 + 'vw';
  flake.style.fontSize = 8 + Math.random() * 14 + 'px';
  flake.style.animationDuration = 7 + Math.random() * 9 + 's';
  flake.style.animationDelay = -Math.random() * 12 + 's';
  $('snow').appendChild(flake);
}

// Floating hearts
function heartBurst() {
  for (let i = 0; i < 18; i++) {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.textContent = ['💖', '🎄', '⭐', '💕'][i % 4];
    heart.style.left = Math.random() * 95 + 'vw';
    heart.style.animationDelay = Math.random() * 0.6 + 's';
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 2600);
  }
}

// Doraemon's speech bubble
let bubbleTimer;
function say(text) {
  const bubble = $('bubble');
  bubble.textContent = text;
  bubble.classList.add('show');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 3800);
}

const DORA_LINES = ['Merry Christmas! 🎄', 'Josiah really likes you, you know ❤️', 'You deserve a perfect date ✨'];
let doraLine = 0;
$('doraemon').addEventListener('click', () => say(DORA_LINES[doraLine++ % DORA_LINES.length]));

// Doraemon's eyes follow the mouse
document.addEventListener('pointermove', (e) => {
  const box = $('doraemon').getBoundingClientRect();
  const dx = e.clientX - (box.left + 46);
  const dy = e.clientY - (box.top + 40);
  const distance = Math.hypot(dx, dy) || 1;
  const move = Math.min(3, distance / 40);       // eyes move at most 3px
  ['pupilLeft', 'pupilRight'].forEach((id) => {
    $(id).style.transform = `translate(${dx / distance * move}px, ${dy / distance * move}px)`;
  });
});

say(TIPS[1]);

/* ---------- 4. PAGE 1: envelope, Yes, and the dodging No ---------- */

$('envelope').addEventListener('click', () => {
  $('envelope').style.display = 'none';
  $('envelopeHint').style.display = 'none';
  $('letter').style.display = 'block';
  heartBurst();
  say('Press YES! 🥺');
});

$('yesBtn').addEventListener('click', () => {
  heartBurst();
  goToPage(2);
});

const noBtn = $('noBtn');
let begCount = 0;
let yesScale = 1;

// Move the No button to a random spot, away from the mouse (x, y)
function dodge(x, y) {
  noBtn.classList.add('fly');                    // makes it position: fixed
  const w = noBtn.offsetWidth, h = noBtn.offsetHeight;
  let newX, newY, tries = 0;
  do {
    newX = 8 + Math.random() * (window.innerWidth - w - 16);
    newY = 24 + Math.random() * (window.innerHeight - h - 40);
    tries++;
  } while (Math.hypot(newX + w / 2 - x, newY + h / 2 - y) < 170 && tries < 40);
  noBtn.style.left = newX + 'px';
  noBtn.style.top = newY + 'px';
}

// When the mouse gets within 90px of the No button, it runs away
document.addEventListener('pointermove', (e) => {
  if (!$('page1').classList.contains('show')) return;
  if ($('letter').style.display !== 'block') return;
  const box = noBtn.getBoundingClientRect();
  const distance = Math.hypot(e.clientX - (box.left + box.width / 2), e.clientY - (box.top + box.height / 2));
  if (distance < 90) dodge(e.clientX, e.clientY);
});

// If she manages to click/tap it (phones!), beg instead
noBtn.addEventListener('click', (e) => {
  e.preventDefault();
  const message = BEG_MESSAGES[begCount++ % BEG_MESSAGES.length];
  $('begMessage').textContent = message;
  say(message);
  yesScale = Math.min(1.3, yesScale + 0.05);     // the Yes button grows a little
  $('yesBtn').style.transform = `scale(${yesScale})`;
  dodge(e.clientX, e.clientY);
});

/* ---------- 5. PAGE 2: calendar ---------- */

const calendar = $('calendar');

// Weekday letters on top
['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((letter) => {
  calendar.insertAdjacentHTML('beforeend', `<b class="weekday">${letter}</b>`);
});

// Empty boxes before Dec 1 so it lands on the correct weekday
const firstWeekday = new Date(2026, 11, 1).getDay();   // month 11 = December (months start at 0)
for (let i = 0; i < firstWeekday; i++) {
  calendar.insertAdjacentHTML('beforeend', '<i></i>');
}

// One button for each day of December
const today = new Date();
for (let day = 1; day <= 31; day++) {
  const button = document.createElement('button');
  button.className = 'day';
  button.textContent = day === 24 ? '🎅' : day === 25 ? '🎁' : day;
  button.title = 'December ' + day;
  button.disabled = new Date(2026, 11, day, 23, 59) < today;    // past days can't be picked

  button.addEventListener('click', () => {
    calendar.querySelectorAll('.day').forEach((d) => d.classList.remove('selected'));
    button.classList.add('selected');
    chosen.date = new Date(2026, 11, day).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    chosen.dateISO = '2026-12-' + String(day).padStart(2, '0');   // e.g. 2026-12-18 (for the form)
    showPicked();
  });
  calendar.appendChild(button);
}

/* ---------- 6. PAGE 2: alarm-clock time picker ---------- */

let hour = 12, minute = 0, ampm = 'AM';         // starting time on the clock (12:00 AM = midnight, the "0:00")

// Redraw the numbers and save the time
function updateClock() {
  const mm = String(minute).padStart(2, '0');   // 5 becomes "05"
  $('hourValue').textContent = hour;
  $('minuteValue').textContent = mm;
  $('ampmValue').textContent = ampm;
  chosen.time = `${hour}:${mm} ${ampm}`;
  const hour24 = (hour % 12) + (ampm === 'PM' ? 12 : 0);       // 7 PM becomes 19
  chosen.time24 = String(hour24).padStart(2, '0') + ':' + mm;   // e.g. 19:00 (for the form)
  showPicked();
}

// direction is +1 (up arrow) or -1 (down arrow)
function changeClock(part, direction) {
  if (part === 'hour') {
    hour += direction;
    if (hour > 12) hour = 1;                    // 12 wraps around to 1
    if (hour < 1) hour = 12;
  }
  if (part === 'minute') {
    minute += direction * MINUTE_STEP;
    if (minute >= 60) minute = 0;
    if (minute < 0) minute = 60 - MINUTE_STEP;
  }
  if (part === 'ampm') {
    ampm = ampm === 'AM' ? 'PM' : 'AM';
  }
  updateClock();
}

document.querySelectorAll('.clock-col').forEach((column) => {
  const part = column.dataset.part;             // "hour", "minute" or "ampm"

  // arrow buttons
  column.querySelectorAll('.clock-btn').forEach((btn) => {
    btn.addEventListener('click', () => changeClock(part, Number(btn.dataset.dir)));
  });

  // mouse wheel over the column
  column.addEventListener('wheel', (e) => {
    e.preventDefault();
    changeClock(part, e.deltaY < 0 ? 1 : -1);
  }, { passive: false });
});

// Text under the clock: "Friday, December 18, 2026 at 7:00 PM"
function showPicked() {
  $('pickedText').textContent = [chosen.date, chosen.time].filter(Boolean).join(' at ');
}

updateClock();
$('next2').addEventListener('click', () => nextIfReady(3, chosen.date, $('next2')));

/* ---------- 7. PAGES 3 & 4: place cards + photo gallery ---------- */

const PLAY_ICON = '<svg viewBox="0 0 40 40"><path d="M8 4L34 20L8 36Z" fill="none" stroke="#fff" stroke-width="3"/></svg>';

let gallery = null;      // info about the gallery that is currently open

// Tick one card's checkbox (and untick the others on that page)
function selectPlace(group, name, card, isOn) {
  card.parentNode.querySelectorAll('.card').forEach((c) => {
    c.classList.remove('selected');
    c.querySelector('.check').checked = false;
  });
  if (isOn) {
    card.classList.add('selected');
    card.querySelector('.check').checked = true;
    chosen[group] = name;
    say(name + '! Great choice 💖');
  } else {
    chosen[group] = '';
  }
}

// Build the cards for both pages
for (const group in PLACES) {                       // group is "main" then "backup"
  PLACES[group].forEach(([name, prefix]) => {
    const photos = [1, 2, 3, 4].map((n) => `images/${prefix}_${n}.jpg`);
    const mainPhoto = `images/${prefix}_preview.jpg`;

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="preview">
        <img src="${mainPhoto}" alt="${name}">
        <span class="counter">📷 1/4</span>
        ${PLAY_ICON}
      </div>
      <div class="label">${name}</div>
      <input type="checkbox" class="check" aria-label="${name}">`;

    const preview = card.querySelector('.preview');
    const image = card.querySelector('img');
    const counter = card.querySelector('.counter');
    const checkbox = card.querySelector('.check');

    // Hover: slideshow through the 4 photos
    let slideshow, index = 0;
    preview.addEventListener('mouseenter', () => {
      slideshow = setInterval(() => {
        index = index % 4;
        image.src = photos[index];
        index++;
        counter.textContent = `📷 ${index}/4`;
      }, 1000);
    });
    preview.addEventListener('mouseleave', () => {
      clearInterval(slideshow);
      index = 0;
      image.src = mainPhoto;
      counter.textContent = '📷 1/4';
    });

    // Click: open the big gallery
    preview.addEventListener('click', () => {
      clearInterval(slideshow);
      gallery = { group, name, photos, card, i: 0 };
      showGallery();
    });

    checkbox.addEventListener('change', () => selectPlace(group, name, card, checkbox.checked));
    $('grid-' + group).appendChild(card);
  });
}

function showGallery() {
  $('lightbox').classList.add('open');
  $('lbImage').src = gallery.photos[gallery.i];
  $('lbCaption').textContent = `${gallery.name}  ·  ${gallery.i + 1} / 4`;
}
function moveGallery(step) {
  gallery.i = (gallery.i + step + 4) % 4;
  showGallery();
}
function closeGallery() { $('lightbox').classList.remove('open'); }

$('lbPrev').addEventListener('click', () => moveGallery(-1));
$('lbNext').addEventListener('click', () => moveGallery(1));
$('lbClose').addEventListener('click', closeGallery);
$('lbChoose').addEventListener('click', () => {
  selectPlace(gallery.group, gallery.name, gallery.card, true);
  closeGallery();
});

// Keyboard: ← → to browse, Esc to close
document.addEventListener('keydown', (e) => {
  if (!$('lightbox').classList.contains('open')) return;
  if (e.key === 'ArrowLeft') moveGallery(-1);
  if (e.key === 'ArrowRight') moveGallery(1);
  if (e.key === 'Escape') closeGallery();
});

$('next3').addEventListener('click', () => nextIfReady(4, chosen.main, $('next3')));
$('next4').addEventListener('click', () => nextIfReady(5, chosen.backup, $('next4')));

/* ---------- 8. PAGE 5: send the answers to the Google Form ---------- */

$('sendBtn').addEventListener('click', () => {
  const button = $('sendBtn');

  if (FORM.action && FORM.date) {
    // Make an invisible form, fill it with her answers and submit it to Google
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = FORM.action;
    form.target = '_blank';                       // opens Google's "response recorded" page in a new tab

    // The list of [question code, answer] pairs to send
    const answers = [];
    if (FORM.dateTimeQuestions) {
      const [year, month, day] = chosen.dateISO.split('-').map(Number);
      const [hh, mm] = chosen.time24.split(':').map(Number);
      answers.push([FORM.date, chosen.dateISO]);
      answers.push([FORM.date + '_year', year], [FORM.date + '_month', month], [FORM.date + '_day', day]);
      answers.push([FORM.time, chosen.time24]);
      answers.push([FORM.time + '_hour', hh], [FORM.time + '_minute', mm]);
    } else {
      answers.push([FORM.date, chosen.date], [FORM.time, chosen.time]);
    }
    answers.push([FORM.main, chosen.main], [FORM.backup, chosen.backup]);

    answers.forEach(([name, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
    form.remove();
  } else {
    $('demoNote').hidden = false;                 // form not connected yet
  }

  button.disabled = true;
  button.textContent = 'Sent! 💖';
  $('thanks').hidden = false;
  heartBurst();
});
