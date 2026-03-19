// UtopiaOS Landing Page JS
// Particles, scroll effects, counters, typed text

/* ── Particles ── */
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function createParticle() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    r: Math.random() * 1.5 + 0.5,
    alpha: Math.random() * 0.4 + 0.1,
    color: Math.random() > 0.5 ? '124,58,237' : '6,182,212'
  };
}

for (let i = 0; i < 120; i++) particles.push(createParticle());

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
    ctx.fill();
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
  });
  // Draw connections
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 80) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(124,58,237,${0.08 * (1 - dist / 80)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawParticles);
}
drawParticles();

/* ── Navbar scroll ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

/* ── Animated counters ── */
function animateCounter(el) {
  const target = parseInt(el.dataset.count);
  const duration = 1800;
  const step = target / (duration / 16);
  let current = 0;
  const interval = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(interval); }
    el.textContent = Math.floor(current);
  }, 16);
}

const countEls = document.querySelectorAll('.stat-num[data-count]');
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
countEls.forEach(el => counterObserver.observe(el));

/* ── Typed text effect ── */
const phrases = ['Future You Want.', 'World With Less Waste.', 'Society With More Hope.', 'Tomorrow You Deserve.'];
let phraseIdx = 0, charIdx = 0, isDeleting = false;
const typedEl = document.getElementById('typed-text');

function type() {
  if (!typedEl) return;
  const current = phrases[phraseIdx];
  typedEl.textContent = isDeleting ? current.substring(0, charIdx--) : current.substring(0, charIdx++);
  let delay = isDeleting ? 60 : 100;
  if (!isDeleting && charIdx === current.length + 1) { delay = 2000; isDeleting = true; }
  else if (isDeleting && charIdx === 0) { isDeleting = false; phraseIdx = (phraseIdx + 1) % phrases.length; delay = 300; }
  setTimeout(type, delay);
}
setTimeout(type, 1000);

/* ── Intersection Observer for feature cards ── */
const featureCards = document.querySelectorAll('.feature-card');
const cardObserver = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.style.opacity = '1', parseInt(e.target.dataset.delay || 0));
      cardObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });
featureCards.forEach(card => {
  card.style.opacity = '0';
  card.style.transition = 'opacity 0.6s ease, transform 0.3s ease';
  cardObserver.observe(card);
});

/* ── Step animations ── */
const steps = document.querySelectorAll('.step');
const stepObserver = new IntersectionObserver(entries => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => { e.target.style.opacity = '1'; e.target.style.transform = 'translateY(0)'; }, i * 120);
      stepObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.2 });
steps.forEach(s => {
  s.style.opacity = '0'; s.style.transform = 'translateY(30px)';
  s.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  stepObserver.observe(s);
});

/* ── Problem chips hover ripple ── */
document.querySelectorAll('.problem-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    window.location.href = 'dashboard.html';
  });
});

/* ── Smooth scrolling for hash links ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ── First-Visit Onboarding Slider ── */
function showOnboarding() {
  if (sessionStorage.getItem('uto_onboarded')) return;

  const overlay = document.createElement('div');
  overlay.className = 'onboarding-overlay';
  overlay.id = 'onboarding-overlay';
  
  overlay.innerHTML = `
    <div class="onboarding-box">
      <div class="ob-slider" id="ob-slider">
        <!-- Slide 1: Welcome -->
        <div class="ob-slide active" data-index="0">
          <div class="ob-logo"><i class="fa-solid fa-infinity"></i></div>
          <div class="ob-title">Welcome to <span class="gradient-text">UtopiaOS</span></div>
          <div class="ob-subtitle">The AI platform for designing the future you want. Imagine a world without waste, pollution, or inequality — and simulate how to get there.</div>
        </div>

        <!-- Slide 2: The Flow -->
        <div class="ob-slide" data-index="1">
          <div class="ob-title">The Design Flow</div>
          <div class="ob-subtitle">Your journey from vision to impact measurement is a simple 3-step process powered by AI.</div>
          <div class="ob-steps">
            <div class="ob-step">
              <div class="ob-step-icon">🎯</div>
              <div class="ob-step-label">Pick Area</div>
            </div>
            <div class="ob-step">
              <div class="ob-step-icon">🪄</div>
              <div class="ob-step-label">AI Build</div>
            </div>
            <div class="ob-step">
              <div class="ob-step-icon">📈</div>
              <div class="ob-step-label">Simulate</div>
            </div>
          </div>
        </div>

        <!-- Slide 3: Start -->
        <div class="ob-slide" data-index="2">
          <div class="ob-title">Ready to Design?</div>
          <div class="ob-subtitle">Jump straight into the builder or explore a guided demo scenario to see the platform's potential.</div>
          <div class="ob-cta-group">
            <button class="ob-cta primary" id="ob-start-btn">
              <i class="fa-solid fa-rocket"></i> Start Designing
            </button>
            <button class="ob-cta secondary" id="ob-demo-btn">
              <i class="fa-solid fa-play"></i> Try Demo Scenario
            </button>
          </div>
        </div>
      </div>

      <div class="ob-controls">
        <div class="ob-dots" id="ob-dots">
          <div class="ob-dot active" data-index="0"></div>
          <div class="ob-dot" data-index="1"></div>
          <div class="ob-dot" data-index="2"></div>
        </div>
        <button class="ob-btn ob-btn-next" id="ob-next-btn">
          Next <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
      <span class="ob-skip" id="ob-skip">Skip everything</span>
    </div>
  `;
  document.body.appendChild(overlay);

  let currentSlide = 0;
  const slides = overlay.querySelectorAll('.ob-slide');
  const dots = overlay.querySelectorAll('.ob-dot');
  const nextBtn = document.getElementById('ob-next-btn');

  const goToSlide = (idx) => {
    if (idx >= slides.length) return dismiss();
    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    slides[idx].classList.add('active');
    dots[idx].classList.add('active');
    currentSlide = idx;
    
    // Hide "Next" on final slide content handled by CTAs
    if (idx === slides.length - 1) {
      nextBtn.style.opacity = '0';
      nextBtn.style.pointerEvents = 'none';
    } else {
      nextBtn.style.opacity = '1';
      nextBtn.style.pointerEvents = 'auto';
    }
  };

  const dismiss = () => {
    sessionStorage.setItem('uto_onboarded', '1');
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 0.4s ease';
    setTimeout(() => overlay.remove(), 400);
  };

  nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
  dots.forEach(dot => {
    dot.addEventListener('click', () => goToSlide(parseInt(dot.dataset.index)));
  });

  document.getElementById('ob-skip').addEventListener('click', dismiss);
  
  document.getElementById('ob-start-btn').addEventListener('click', () => {
    dismiss();
    localStorage.setItem('uto_show_tour', '1');
    setTimeout(() => { window.location.href = 'dashboard.html#ai-builder'; }, 300);
  });

  document.getElementById('ob-demo-btn').addEventListener('click', () => {
    dismiss();
    // Pre-load a demo problem in local storage to trigger a specific state
    localStorage.setItem('uto_demo_auto', 'food-waste');
    setTimeout(() => { window.location.href = 'dashboard.html#ai-builder'; }, 300);
  });
}

// Show onboarding after 1s
setTimeout(showOnboarding, 1000);

