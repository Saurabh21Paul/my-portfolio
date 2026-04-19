/* ===================================================
   DOODLE ART PORTFOLIO — script.js
   =================================================== */

// ── Night Mode Toggle ──
(function initTheme() {
  const html   = document.documentElement;
  const btn    = document.getElementById('theme-toggle');
  const saved  = localStorage.getItem('theme');

  // Apply saved or system preference
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (saved === 'dark' || (!saved && prefersDark)) {
    html.setAttribute('data-theme', 'dark');
  }

  btn.addEventListener('click', () => {
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
    localStorage.setItem('theme', isDark ? 'light' : 'dark');

    // Ripple effect from button
    const ripple = document.createElement('div');
    const rect   = btn.getBoundingClientRect();
    ripple.style.cssText = `
      position:fixed;
      z-index:9998;
      border-radius:50%;
      pointer-events:none;
      background:${isDark ? '#FEFAF0' : '#1A1A2E'};
      width:20px; height:20px;
      left:${rect.left + rect.width/2 - 10}px;
      top:${rect.top + rect.height/2 - 10}px;
      transform:scale(0);
      opacity:0.18;
      transition:transform 0.7s ease, opacity 0.7s ease;
    `;
    document.body.appendChild(ripple);
    requestAnimationFrame(() => {
      ripple.style.transform = 'scale(120)';
      ripple.style.opacity   = '0';
    });
    setTimeout(() => ripple.remove(), 750);
  });
})();

// ── Navbar scroll effect ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
  highlightActiveNav();
});

// ── Hamburger menu ──
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

// ── Active nav highlight ──
function highlightActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY  = window.scrollY + 100;
  sections.forEach(section => {
    const top    = section.offsetTop;
    const height = section.offsetHeight;
    const link   = document.querySelector(`.nav-link[href="#${section.id}"]`);
    if (link) {
      link.classList.toggle('active', scrollY >= top && scrollY < top + height);
    }
  });
}

// ── Scroll Reveal ──
const revealEls = document.querySelectorAll(
  '.doodle-card, .section-header, .timeline-item, .scroll-hint'
);

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// ── Doodle background canvas ──
(function initDoodleBg() {
  const canvas = document.getElementById('doodle-bg');
  const ctx    = canvas.getContext('2d');

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = document.body.scrollHeight;
  }

  resize();
  window.addEventListener('resize', () => { resize(); drawBg(); });

  const shapes = [];
  const SHAPE_COUNT = 55;

  const colors = [
    '#FF6B6B','#4ECDC4','#FFE66D','#A8E6CF','#FF8B94','#6C63FF'
  ];

  function randomBetween(a, b) { return a + Math.random() * (b - a); }

  // Pre-generate shapes
  for (let i = 0; i < SHAPE_COUNT; i++) {
    shapes.push({
      type:    ['star','circle','squiggle','triangle','spiral'][Math.floor(Math.random()*5)],
      x:       randomBetween(0, 1),
      y:       randomBetween(0, 1),
      size:    randomBetween(18, 60),
      color:   colors[Math.floor(Math.random() * colors.length)],
      opacity: randomBetween(0.06, 0.18),
      rotation:randomBetween(0, Math.PI * 2),
    });
  }

  function drawStar(ctx, x, y, size, r) {
    const spikes = 5;
    const outer  = size / 2;
    const inner  = outer * 0.4;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const rad = (i * Math.PI) / spikes + r;
      const len = i % 2 === 0 ? outer : inner;
      i === 0 ? ctx.moveTo(x + Math.cos(rad)*len, y + Math.sin(rad)*len)
              : ctx.lineTo(x + Math.cos(rad)*len, y + Math.sin(rad)*len);
    }
    ctx.closePath();
    ctx.stroke();
  }

  function drawSquiggle(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x - size/2, y);
    for (let i = 0; i <= 4; i++) {
      ctx.quadraticCurveTo(
        x - size/2 + (i+0.5)*(size/4), y + (i%2===0 ? -size/4 : size/4),
        x - size/2 + (i+1)*(size/4), y
      );
    }
    ctx.stroke();
  }

  function drawSpiral(ctx, x, y, size) {
    ctx.beginPath();
    for (let angle = 0; angle < Math.PI * 4; angle += 0.15) {
      const r   = (size / (Math.PI * 4)) * angle;
      const px  = x + r * Math.cos(angle);
      const py  = y + r * Math.sin(angle);
      angle === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  function drawBg() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    shapes.forEach(s => {
      const x = s.x * canvas.width;
      const y = s.y * canvas.height;

      ctx.save();
      ctx.globalAlpha = s.opacity;
      ctx.strokeStyle = s.color;
      ctx.lineWidth   = 2;
      ctx.lineCap     = 'round';
      ctx.translate(x, y);
      ctx.rotate(s.rotation);
      ctx.translate(-x, -y);

      switch (s.type) {
        case 'star':
          drawStar(ctx, x, y, s.size, 0);
          break;
        case 'circle':
          ctx.beginPath();
          ctx.arc(x, y, s.size/2, 0, Math.PI*2);
          ctx.stroke();
          break;
        case 'squiggle':
          drawSquiggle(ctx, x, y, s.size);
          break;
        case 'triangle':
          ctx.beginPath();
          ctx.moveTo(x, y - s.size/2);
          ctx.lineTo(x + s.size/2, y + s.size/2);
          ctx.lineTo(x - s.size/2, y + s.size/2);
          ctx.closePath();
          ctx.stroke();
          break;
        case 'spiral':
          drawSpiral(ctx, x, y, s.size);
          break;
      }
      ctx.restore();
    });
  }

  drawBg();
})();

// ── Skill tag wiggle on hover ──
document.querySelectorAll('.skill-tag').forEach(tag => {
  tag.addEventListener('mouseenter', () => {
    const deg = (Math.random() * 6) - 3;
    tag.style.transform = `rotate(${deg}deg) scale(1.08)`;
  });
  tag.addEventListener('mouseleave', () => {
    tag.style.transform = '';
  });
});

// ── Contact form ──
const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('.btn-submit span');
    btn.textContent = 'Sent! ✅';
    setTimeout(() => {
      btn.textContent = 'Send Message ✈️';
      form.reset();
    }, 3000);
  });
}

// ── Cursor doodle trail ──
(function initCursorTrail() {
  const dots = [];
  const NUM  = 8;
  const colors = ['#FF6B6B','#4ECDC4','#FFE66D','#A8E6CF','#FF8B94','#6C63FF'];

  for (let i = 0; i < NUM; i++) {
    const el = document.createElement('div');
    el.style.cssText = `
      position:fixed;pointer-events:none;z-index:9999;
      width:${6 + i*1.5}px;height:${6 + i*1.5}px;
      border-radius:50%;
      background:${colors[i % colors.length]};
      opacity:${0.7 - i*0.07};
      transition:transform 0.05s;
      border:1.5px solid rgba(44,44,44,0.3);
    `;
    document.body.appendChild(el);
    dots.push({ el, x: -100, y: -100 });
  }

  let mouseX = -100, mouseY = -100;

  window.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animTrail() {
    let lx = mouseX, ly = mouseY;
    dots.forEach((dot, i) => {
      dot.x += (lx - dot.x) * (0.6 - i * 0.05);
      dot.y += (ly - dot.y) * (0.6 - i * 0.05);
      dot.el.style.left = (dot.x - dot.el.offsetWidth/2) + 'px';
      dot.el.style.top  = (dot.y - dot.el.offsetHeight/2) + 'px';
      lx = dot.x; ly = dot.y;
    });
    requestAnimationFrame(animTrail);
  }

  animTrail();

  // Hide on touch devices
  window.addEventListener('touchstart', () => {
    dots.forEach(d => d.el.remove());
  }, { once: true });
})();

// ── Draw-in animation for hero title ──
(function heroDrawIn() {
  const title = document.querySelector('.hero-title');
  if (!title) return;
  title.style.opacity = '0';
  title.style.transform = 'translateY(20px)';
  setTimeout(() => {
    title.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    title.style.opacity = '1';
    title.style.transform = 'translateY(0)';
  }, 300);

  const sub = document.querySelector('.hero-sub');
  if (sub) {
    sub.style.opacity = '0';
    setTimeout(() => {
      sub.style.transition = 'opacity 0.7s ease';
      sub.style.opacity = '1';
    }, 700);
  }

  const cta = document.querySelector('.hero-cta');
  if (cta) {
    cta.style.opacity = '0';
    setTimeout(() => {
      cta.style.transition = 'opacity 0.7s ease';
      cta.style.opacity = '1';
    }, 1000);
  }
})();

// ── Projects Slider ──
(function initProjectsSlider() {
  const track    = document.getElementById('projects-track');
  const dotsWrap = document.getElementById('proj-dots');
  const prevBtn  = document.getElementById('proj-prev');
  const nextBtn  = document.getElementById('proj-next');
  if (!track) return;

  const cards = Array.from(track.querySelectorAll('.project-card'));
  let current  = 0;

  function getPerView() {
    if (window.innerWidth >= 900) return 3;
    if (window.innerWidth >= 600) return 2;
    return 1;
  }

  function totalPages() {
    return Math.max(1, cards.length - getPerView() + 1);
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    for (let i = 0; i < totalPages(); i++) {
      const dot = document.createElement('button');
      dot.className = 'slider-dot' + (i === current ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to project ' + (i + 1));
      dot.addEventListener('click', () => slideTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function slideTo(i) {
    const pages = totalPages();
    current = Math.max(0, Math.min(i, pages - 1));

    const gap       = 28;
    const cardWidth = cards[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${current * (cardWidth + gap)}px)`;

    dotsWrap.querySelectorAll('.slider-dot').forEach((d, idx) => {
      d.classList.toggle('active', idx === current);
    });

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current >= pages - 1;
  }

  prevBtn.addEventListener('click', () => slideTo(current - 1));
  nextBtn.addEventListener('click', () => slideTo(current + 1));

  // Touch/swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) slideTo(diff > 0 ? current + 1 : current - 1);
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      current = 0;
      track.style.transform = 'translateX(0)';
      buildDots();
      slideTo(0);
    }, 150);
  });

  buildDots();
  slideTo(0);
})();
