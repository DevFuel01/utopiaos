// UtopiaOS Dashboard — Main Application Logic
// Routing, Charts, AI Builder, Simulator, Map, Compare, Plans

/* ══════════════════════════════════════
   STATE & SETTINGS
══════════════════════════════════════ */
const state = {
  currentPage: 'dashboard',
  settings: JSON.parse(localStorage.getItem('uto_settings') || '{"dark":true,"animations":true}'),
  plans: JSON.parse(localStorage.getItem('uto_plans') || '[]'),
  simValues: {},
  mapInstance: null,
  mapInitialized: false,
  charts: {},
  utopiaScore: 0,
  statsCounters: { problems: 11, plans: 0, impact: 73, sustain: 81 },
};

/* ══════════════════════════════════════
   INIT
══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  loadPlansFromStorage();
  loadBadges();
  applySettings();
  initNavigation();
  initSidebar();
  initTopbar();
  renderDashboardHome();
  renderProblemExplorer();
  renderAIBuilder();
  renderSimulator();
  renderCompare();
  renderSavedPlans();
  renderInsights();
  renderSettings();
  routeToHash();
  initMobileOverlay();
  initTour();
  checkDemoScenario();
  initAnimateObservers();
});

function routeToHash() {
  const hash = window.location.hash.replace('#', '');
  const validPages = ['dashboard','problem-explorer','ai-builder','simulator','future-map','compare','saved-plans','insights','settings'];
  if (validPages.includes(hash)) navigateTo(hash);
}

/* ══════════════════════════════════════
   SETTINGS
══════════════════════════════════════ */
function applySettings() {
  document.body.classList.toggle('dark-theme', state.settings.dark);
  document.body.classList.toggle('light-theme', !state.settings.dark);
  const icon = document.getElementById('theme-icon');
  if (icon) icon.className = state.settings.dark ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
}
function saveSettings() { localStorage.setItem('uto_settings', JSON.stringify(state.settings)); }

/* ══════════════════════════════════════
   NAVIGATION / ROUTING
══════════════════════════════════════ */
function initNavigation() {
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      const page = el.dataset.page;
      if (page) navigateTo(page);
    });
  });
}

function navigateTo(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Deactivate nav items
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  // Show target page
  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');
  // Activate nav item
  const navEl = document.getElementById(`nav-${page}`);
  if (navEl) navEl.classList.add('active');
  // Update breadcrumb
  const titles = {
    'dashboard':'Dashboard','problem-explorer':'Problem Explorer','ai-builder':'AI Utopia Builder',
    'simulator':'Impact Simulator','future-map':'Future Map','compare':'Compare Worlds',
    'saved-plans':'Saved Plans','insights':'Insights','settings':'Settings'
  };
  const titleEl = document.getElementById('page-title');
  if (titleEl) titleEl.textContent = titles[page] || page;
  state.currentPage = page;
  window.location.hash = page;
  // Lazy init map
  if (page === 'future-map' && !state.mapInitialized) { initFutureMap(); state.mapInitialized = true; }
  // Scroll to top
  document.getElementById('content-area').scrollTop = 0;
  // Close mobile sidebar
  document.getElementById('sidebar').classList.remove('mobile-open');
  
  // Trigger animations for the new page
  if (page === 'dashboard') {
    setTimeout(renderDashboardHome, 100);
  }
}

function initAnimateObservers() {
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const val = parseInt(e.target.dataset.target || e.target.textContent);
        animCount(e.target, val);
        counterObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-val[data-target]').forEach(el => counterObserver.observe(el));
}

function animCount(el, target, duration = 1500) {
  if (!el) return;
  const start = 0;
  const step = target / (duration / 16);
  let current = start;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current);
  }, 16);
}

/* ══════════════════════════════════════
   SIDEBAR
══════════════════════════════════════ */
function initSidebar() {
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const wrapper = document.getElementById('main-wrapper');
  toggle?.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      sidebar.classList.toggle('mobile-open');
    } else {
      sidebar.classList.toggle('collapsed');
      wrapper.classList.toggle('expanded');
    }
  });
}

function initMobileOverlay() {
  const overlay = document.createElement('div');
  overlay.id = 'mobile-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:199;display:none;';
  document.body.appendChild(overlay);
  overlay.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('mobile-open');
    overlay.style.display = 'none';
  });
  document.getElementById('sidebar').addEventListener('transitionend', () => {
    overlay.style.display = document.getElementById('sidebar').classList.contains('mobile-open') ? 'block' : 'none';
  });
}

/* ══════════════════════════════════════
   TOPBAR
══════════════════════════════════════ */
function initTopbar() {
  document.getElementById('btn-theme-toggle')?.addEventListener('click', () => {
    state.settings.dark = !state.settings.dark;
    applySettings(); saveSettings();
  });
  document.getElementById('btn-notifications')?.addEventListener('click', () => showToast('🔔 3 new AI insights available!'));
  document.getElementById('global-search')?.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') { const q = e.target.value.trim(); if (q) showToast(`🔍 Searching for: "${q}"`); }
  });
}

/* ══════════════════════════════════════
   TOAST
══════════════════════════════════════ */
function showToast(msg, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ══════════════════════════════════════
   MODAL
══════════════════════════════════════ */
function openModal(html) {
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('modal-overlay').style.display = 'flex';
}
function closeModal() { document.getElementById('modal-overlay').style.display = 'none'; }
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('modal-overlay')?.addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });
});

/* ══════════════════════════════════════
   ANIMATED COUNTER
══════════════════════════════════════ */
function animCount(el, target, suffix='', duration=1500) {
  if (!el) return;
  const start = 0; const step = target / (duration / 16);
  let cur = start;
  const interval = setInterval(() => {
    cur += step;
    if (cur >= target) { cur = target; clearInterval(interval); }
    el.innerHTML = Math.floor(cur) + suffix;
  }, 16);
}

/* ══════════════════════════════════════
   DASHBOARD HOME
══════════════════════════════════════ */
function renderDashboardHome() {
  // Animate counters
  setTimeout(() => {
    const plansCount = state.plans.length;
    animCount(document.getElementById('sc-problems'), 11);
    animCount(document.getElementById('sc-plans'), plansCount);
    animCount(document.getElementById('sc-impact'), 73, '%');
    animCount(document.getElementById('sc-sustain'), 81, '%');
    animCount(document.getElementById('readiness-val'), 74, '%');
    animCount(document.getElementById('sidebar-score'), plansCount * 15 + 42);
  }, 100);

  // Line Chart: Projected Improvement
  setTimeout(() => {
    const ctx = document.getElementById('dash-line-chart')?.getContext('2d');
    if (!ctx) return;
    if (state.charts.dashLine) state.charts.dashLine.destroy();
    state.charts.dashLine = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['2024','2026','2028','2030','2032','2035','2040'],
        datasets: [
          {
            label: 'Today\'s Trajectory',
            data: [42, 40, 38, 37, 35, 32, 28],
            borderColor: '#7c3aed', backgroundColor: 'rgba(124,58,237,0.1)',
            fill: true, tension: 0.4, pointRadius: 3, borderWidth: 2,
          },
          {
            label: 'Utopian Future',
            data: [42, 55, 66, 75, 82, 89, 96],
            borderColor: '#06b6d4', backgroundColor: 'rgba(6,182,212,0.1)',
            fill: true, tension: 0.4, pointRadius: 3, borderWidth: 2,
          }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } }, min: 0, max: 100 }
        }
      }
    });
    // Readiness donut
    renderReadiness();
    // Sustain Trend (NEW)
    renderSustainTrend();
    // Activity Timeline (NEW)
    renderActivityTimeline();
  }, 400);

  // Bar animation for priorities
  setTimeout(() => {
    document.querySelectorAll('.pi-bar').forEach(bar => {
      const target = bar.style.width;
      bar.style.width = '0%';
      setTimeout(() => { bar.style.width = target; bar.style.transition = 'width 1.2s ease'; }, 100);
    });
  }, 600);

  // Quick action buttons and recommendation
  document.getElementById('dash-start-btn')?.addEventListener('click', e => { e.preventDefault(); navigateTo('ai-builder'); });
  document.querySelectorAll('.rec-action-btn, .qa-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.preventDefault(); const page = btn.dataset.page; if (page) navigateTo(page); });
  });
}

function renderReadiness() {
  const ctx = document.getElementById('readiness-chart')?.getContext('2d');
  if (!ctx) return;
  if (state.charts.readiness) state.charts.readiness.destroy();
  state.charts.readiness = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [74, 26],
        backgroundColor: ['#7c3aed', 'rgba(255,255,255,0.05)'],
        borderWidth: 0,
      }]
    },
    options: {
      cutout: '75%', responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } }
    }
  });
}

function renderSustainTrend() {
  const ctx = document.getElementById('sustain-trend-chart')?.getContext('2d');
  if (!ctx) return;
  if (state.charts.sustainTrend) state.charts.sustainTrend.destroy();
  state.charts.sustainTrend = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
      datasets: [{
        label: 'Sustain Score',
        data: [45, 52, 48, 61, 68, 75, 81],
        backgroundColor: '#10b981',
        borderRadius: 4,
        barThickness: 12
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display:false }, ticks: { color: '#64748b', font: { size: 10 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 10 } }, min: 0, max: 100 }
      }
    }
  });
}

function renderActivityTimeline() {
  const container = document.getElementById('activity-timeline');
  if (!container) return;
  const items = [
    { label: 'Utopia Plan "Green City" Generated', time: '2 mins ago', active: true },
    { label: 'Sustainability Score increased to 81', time: '1 hour ago', active: false },
    { label: 'New challenge "Food Waste" explored', time: '3 hours ago', active: false },
    { label: 'AI Recommendations updated', time: '5 hours ago', active: false }
  ];
  container.innerHTML = items.map(it => `
    <div class="at-item ${it.active ? 'active' : ''}">
      <div class="at-label">${it.label}</div>
      <div class="at-time">${it.time}</div>
    </div>
  `).join('');
}

/* ══════════════════════════════════════
   PROBLEM EXPLORER
══════════════════════════════════════ */
function renderProblemExplorer() {
  const container = document.getElementById('problems-container');
  if (!container) return;
  renderProblems('all', container);
  document.querySelectorAll('.pf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProblems(btn.dataset.filter, container);
    });
  });
}

function renderProblems(filter, container) {
  const filtered = filter === 'all' ? PROBLEMS : PROBLEMS.filter(p => p.category === filter);
  container.innerHTML = filtered.map(p => `
    <div class="problem-card" data-problem="${p.id}">
      <div class="pc-header">
        <div class="pc-icon" style="background:${p.bg}; color:${p.color}"><i class="${p.icon}"></i></div>
        <div>
          <div class="pc-title">${p.title}</div>
          <div class="pc-category">${p.category}</div>
        </div>
      </div>
      <div class="pc-body">
        <div class="pc-desc">${p.desc}</div>
        
        <div class="pc-impact-box">
          <div class="pc-impact-title"><i class="fa-solid fa-earth-americas"></i> Global Impact</div>
          <div class="pc-impact-text">${p.whyItMatters || 'Systemic challenge requiring urgent AI-driven redesign.'}</div>
        </div>

        <div class="pc-stats">
          <div class="pc-stat">
            <div class="pcs-val">${p.currentStat}</div>
            <div class="pcs-label">${p.currentStatLbl}</div>
          </div>
          <div class="pc-stat">
            <div class="pcs-val">${p.currentStat2}</div>
            <div class="pcs-label">${p.currentStat2Lbl}</div>
          </div>
          <div class="pc-stat">
            <div class="pcs-val pcs-future">${p.futureOpp}</div>
            <div class="pcs-label">${p.futureOppLbl}</div>
          </div>
        </div>
        <div class="pc-focus">${p.focus}</div>
        <button class="pc-action-btn" onclick="goToBuild('${p.id}')">
          <i class="fa-solid fa-wand-magic-sparkles"></i> Design Solution
        </button>
      </div>
    </div>
  `).join('');
}

function goToBuild(problemId) {
  navigateTo('ai-builder');
  setTimeout(() => {
    const sel = document.getElementById('builder-problem');
    if (sel) { sel.value = problemId; sel.dispatchEvent(new Event('change')); }
  }, 100);
}

/* ══════════════════════════════════════
   AI BUILDER
══════════════════════════════════════ */
function renderAIBuilder() {
  // Slider bindings
  const sliders = [
    ['slider-technology','technology-val'],
    ['slider-sustainability','sustainability-val'],
    ['slider-impact-priority','impact-priority-val'],
    ['slider-community','community-val'],
  ];
  sliders.forEach(([id, valId]) => {
    const slider = document.getElementById(id);
    const valEl = document.getElementById(valId);
    if (slider && valEl) {
      slider.addEventListener('input', () => { valEl.textContent = slider.value; });
    }
  });

  const urgencySlider = document.getElementById('builder-urgency');
  const urgencyLabels = ['', 'Low', 'Moderate', 'Medium', 'High', 'Critical'];
  urgencySlider?.addEventListener('input', () => {
    document.getElementById('urgency-val').textContent = urgencyLabels[urgencySlider.value] || 'Medium';
  });

  document.getElementById('btn-generate')?.addEventListener('click', generatePlan);
}

function generatePlan() {
  const btn = document.getElementById('btn-generate');
  const problem = document.getElementById('builder-problem')?.value || 'food-waste';
  const vision = document.getElementById('builder-vision')?.value || '';
  const timeframe = document.getElementById('builder-timeframe')?.value || '10';
  const audience = document.getElementById('builder-audience')?.value || 'global';
  const area = document.getElementById('builder-area')?.value || 'global';
  
  // Collect slider values
  const params = {
    tech: document.getElementById('slider-technology')?.value || 70,
    sustain: document.getElementById('slider-sustainability')?.value || 80,
    impact: document.getElementById('slider-impact-priority')?.value || 65,
    community: document.getElementById('slider-community')?.value || 75,
    urgency: document.getElementById('builder-urgency')?.value || 3
  };

  btn.classList.add('loading');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating Plan...';

  setTimeout(() => {
    btn.classList.remove('loading');
    btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Generate Utopia Plan';

    const planData = AI_PLAN_TEMPLATES[problem] || GENERIC_PLAN(problem);
    const problemObj = PROBLEMS.find(p => p.id === problem) || PROBLEMS[0];
    
    // Pass everything to display
    displayPlan(planData, problemObj, vision, timeframe, audience, area, params);
  }, 1800);
}

function displayPlan(planData, problemObj, vision, timeframe, audience, area, params) {
  const placeholder = document.getElementById('output-placeholder');
  const planEl = document.getElementById('output-plan');
  placeholder.style.display = 'none';
  planEl.style.display = 'block';

  const userVision = vision || planData.vision;
  const audienceLabel = document.querySelector(`#builder-audience option[value="${audience}"]`)?.textContent || 'Global Population';
  const areaLabel = document.querySelector(`#builder-area option[value="${area}"]`)?.textContent || 'Global';

  planEl.innerHTML = `
    <div class="output-plan-header">
      <div class="plan-badges">
        <span class="plan-badge pb-problem"><i class="${problemObj.icon}"></i> ${problemObj.title}</span>
        <span class="plan-badge pb-score">Utopia Score: ${planData.score}</span>
        <span class="plan-badge pb-time">${timeframe} Year Plan</span>
        <span class="plan-badge pb-audience"><i class="fa-solid fa-users"></i> ${audienceLabel}</span>
        <span class="plan-badge pb-area"><i class="fa-solid fa-earth-americas"></i> ${areaLabel}</span>
      </div>
      <div class="plan-title">${planData.title}</div>
    </div>

    <div class="plan-section">
      <h4>1️⃣ Vision Statement</h4>
      <div class="plan-vision">"${userVision.length > 20 ? userVision : planData.vision}"</div>
    </div>

    <div class="plan-section">
      <h4>2️⃣ Proposed Solution</h4>
      <div class="plan-desc" style="font-size:14px; color:var(--text-secondary); line-height:1.7; margin-bottom:10px;">
        ${planData.solution} (Prioritizing ${params.impact}% Impact focus with ${params.tech}% Tech integration).
      </div>
    </div>

    <div class="plan-section">
      <h4>3️⃣ Key Innovations</h4>
      <div class="plan-innovations">
        ${planData.innovations.map(inn => `
          <div class="plan-innovation-item">
            <strong>${inn.name}</strong>${inn.desc}
          </div>
        `).join('')}
      </div>
    </div>

    <div class="plan-section">
      <h4>4️⃣ Impact Forecast</h4>
      <div class="impact-grid">
        <div class="impact-item"><div class="impact-val">+${planData.social}%</div><div class="impact-lbl">Social Impact</div></div>
        <div class="impact-item"><div class="impact-val">${planData.enviro}</div><div class="impact-lbl">Environmental</div></div>
        <div class="impact-item"><div class="impact-val">${planData.economic}</div><div class="impact-lbl">Economic Value</div></div>
      </div>
    </div>

    <div class="plan-section">
      <h4>5️⃣ Implementation Plan</h4>
      <div class="plan-phases">
        ${planData.phases.map((ph, i) => `
          <div class="plan-phase">
            <div class="phase-num">${i+1}</div>
            <div class="phase-content">
              <div class="phase-name">${ph.name}</div>
              <div class="phase-desc">${ph.desc}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="plan-section">
      <h4>6️⃣ Risks & Challenges</h4>
      <div class="plan-risks" style="font-size:13px; color:var(--text-muted); line-height:1.6;">
        ${planData.risksAndChallenges}
      </div>
    </div>

    <div class="plan-section">
      <h4>7️⃣ Success Metrics</h4>
      <div class="plan-metrics">
        ${planData.metrics.map(m => `<div class="pm-item"><i class="fa-solid fa-check-circle"></i>${m}</div>`).join('')}
      </div>
    </div>

    <div class="plan-actions" style="margin-top:30px; display:flex; gap:12px;">
      <button class="plan-save-btn" id="save-plan-btn" style="flex:1;">
        <i class="fa-solid fa-floppy-disk"></i> Save This Plan
      </button>
      <button class="plan-save-btn btn-outline" id="print-plan-btn" style="flex:1; background:transparent; border:1px solid var(--border);">
        <i class="fa-solid fa-print"></i> Export Plan
      </button>
    </div>
  `;

  document.getElementById('save-plan-btn')?.addEventListener('click', () => {
    savePlan(planData, problemObj, vision, timeframe, audience, area, params);
  });
  
  document.getElementById('print-plan-btn')?.addEventListener('click', () => {
    showToast('📄 Plan exported to System Library');
  });
}

function savePlan(planData, problemObj, vision, timeframe, audience, area, params) {
  const plan = {
    id: 'plan-' + Date.now(),
    title: planData.title,
    problem: problemObj.id,
    problemLabel: problemObj.title,
    icon: problemObj.icon,
    iconColor: problemObj.color,
    iconBg: problemObj.bg,
    date: new Date().toISOString().split('T')[0],
    score: planData.score,
    vision: vision || planData.vision,
    timeframe: timeframe || '10',
    audience: audience || 'global',
    area: area || 'global',
    params: params || { tech: 70, sustain: 80, impact: 65, community: 75, urgency: 3 },
    plan: planData,
  };
  state.plans.unshift(plan);
  localStorage.setItem('uto_plans', JSON.stringify(state.plans));
  renderSavedPlans();
  checkBadges(plan);
  showToast('✅ Plan saved! View in Saved Plans.');
  // Update counter
  animCount(document.getElementById('sc-plans'), state.plans.length);
}

function checkBadges(plan) {
  let newlyEarned = false;
  const pid = plan.problem;

  const earn = (id) => {
    const b = BADGES.find(badge => badge.id === id);
    if (b && !b.earned) { b.earned = true; newlyEarned = true; }
  };

  if (pid === 'climate' || pid === 'food-waste') earn('eco');
  if (pid === 'screen-time') earn('digital');
  if (pid === 'smart-cities') earn('city');
  if (pid === 'community') earn('safety');
  if (plan.score >= 90) earn('innovator');

  // Global Citizen
  const regions = new Set(state.plans.map(p => p.area));
  if (regions.size >= 3) earn('global');

  if (newlyEarned) {
    saveBadges();
    renderBadges();
    showToast('🏆 New Achievement Unlocked!');
  }
}

function saveBadges() {
  const earnedIds = BADGES.filter(b => b.earned).map(b => b.id);
  localStorage.setItem('uto_earned_badges', JSON.stringify(earnedIds));
}

function loadBadges() {
  const earnedIds = JSON.parse(localStorage.getItem('uto_earned_badges') || '[]');
  earnedIds.forEach(id => {
    const b = BADGES.find(badge => badge.id === id);
    if (b) b.earned = true;
  });
}

/* ══════════════════════════════════════
   IMPACT SIMULATOR
══════════════════════════════════════ */
function renderSimulator() {
  initSimSliders();
  renderSimMetrics();
  renderSimCharts();
  document.getElementById('btn-sim-reset')?.addEventListener('click', resetSimulator);
}

function initSimSliders() {
  const container = document.getElementById('sim-sliders-container');
  if (!container) return;
  container.innerHTML = SIMULATOR_PARAMS.map(p => `
    <div class="sim-slider-item">
      <div class="sim-slider-label">
        <span class="sim-slider-name">${p.label}</span>
        <span class="sim-slider-val" id="sv-${p.id}">${p.value}</span>
      </div>
      <input type="range" class="form-range" min="0" max="100" value="${p.value}"
        id="sim-${p.id}" data-param="${p.id}" />
    </div>
  `).join('');
  SIMULATOR_PARAMS.forEach(p => { state.simValues[p.id] = p.value; });
  container.querySelectorAll('input[type=range]').forEach(slider => {
    slider.addEventListener('input', () => {
      const pid = slider.dataset.param;
      state.simValues[pid] = parseInt(slider.value);
      document.getElementById(`sv-${pid}`).textContent = slider.value;
      updateSimOutputs();
    });
  });
}

function calcSimOutputs() {
  const v = state.simValues;
  const avg = vals => {
    const arr = Object.values(vals);
    return arr.length === 0 ? 0 : arr.reduce((a, b) => a + b, 0) / arr.length;
  };
  const base = avg(v);

  // 5 Specific Sub-Scores (Using corrected IDs from data.js)
  const sustainability = Math.min(100, Math.round((v['clean-energy'] || 0) * 0.5 + (v['policy-enforcement'] || 0) * 0.3 + (v['participation'] || 0) * 0.2));
  const socialImpact = Math.min(100, Math.round((v['participation'] || 0) * 0.4 + (v['education'] || 0) * 0.4 + base * 0.2));
  const innovation = Math.min(100, Math.round((v['ai-adoption'] || 0) * 0.4 + (v['tech-readiness'] || 0) * 0.4 + (v['education'] || 0) * 0.2));
  const accessibility = Math.min(100, Math.round((v['education'] || 0) * 0.4 + (v['funding'] || 0) * 0.3 + (v['gov-support'] || 0) * 0.3));
  const economicFeasibility = Math.min(100, Math.round((v['funding'] || 0) * 0.4 + (v['gov-support'] || 0) * 0.3 + (v['policy-enforcement'] || 0) * 0.3));

  // Final Score: Utopia Index
  const utopiaIndex = Math.round((sustainability + socialImpact + innovation + accessibility + economicFeasibility) / 5);

  return {
    sustainability,
    socialImpact,
    innovation,
    accessibility,
    economicFeasibility,
    utopiaIndex,
    // Keep raw metrics for charts
    pollution: sustainability,
    hunger: Math.round((socialImpact + accessibility)/2),
    crime: Math.round((socialImpact + economicFeasibility)/2),
    productivity: innovation,
    happiness: socialImpact,
    score: utopiaIndex
  };
}

function renderSimMetrics() {
  const grid = document.getElementById('sim-metrics-grid');
  if (!grid) return;
  const o = calcSimOutputs();
  const metrics = [
    { icon:'💨', label:'Pollution Reduction', val:`${o.pollution}%`, cls:'positive' },
    { icon:'🍲', label:'Hunger Reduction', val:`${o.hunger}%`, cls:'positive' },
    { icon:'🛡️', label:'Crime Reduction', val:`${o.crime}%`, cls:'positive' },
    { icon:'⚡', label:'Productivity Increase', val:`+${o.productivity}%`, cls:'positive' },
    { icon:'😊', label:'Happiness Increase', val:`+${o.happiness}%`, cls:'positive' },
    { icon:'🌍', label:'Sustainability Improvement', val:`${o.sustainability}%`, cls:'positive' },
  ];
  grid.innerHTML = metrics.map(m => `
    <div class="sim-metric-card">
      <div class="smc-icon">${m.icon}</div>
      <div class="smc-val ${m.cls}" id="smc-${m.label.replace(/\s+/g,'-').toLowerCase()}">${m.val}</div>
      <div class="smc-label">${m.label}</div>
    </div>
  `).join('');
  // Update utopia score badge
  const badge = document.getElementById('utopia-score-val');
  if (badge) badge.textContent = o.score;
  document.getElementById('sidebar-score').textContent = o.score;
}

function renderSimCharts() {
  const o = calcSimOutputs();
  renderSimGauges(o);

  // Bar Chart
  const barCtx = document.getElementById('sim-bar-chart')?.getContext('2d');
  if (barCtx) {
    if (state.charts.simBar) state.charts.simBar.destroy();
    state.charts.simBar = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: ['Pollution', 'Hunger', 'Crime', 'Happiness', 'Productivity', 'Sustain'],
        datasets: [{
          label: 'Improvement %',
          data: [o.pollution, o.hunger, o.crime, o.happiness, o.productivity, o.sustainability],
          backgroundColor: ['#06b6d4','#10b981','#7c3aed','#f59e0b','#a855f7','#22c55e'],
          borderRadius: 6, borderSkipped: false,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 10 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 10 } }, max: 100 }
        }
      }
    });
  }
  // Line Chart
  const lineCtx = document.getElementById('sim-line-chart')?.getContext('2d');
  if (lineCtx) {
    if (state.charts.simLine) state.charts.simLine.destroy();
    const base = o.score;
    state.charts.simLine = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: ['Y1','Y2','Y3','Y5','Y7','Y10'],
        datasets: [{
          label: 'Utopia Progress',
          data: [Math.round(base * 0.15), Math.round(base * 0.3), Math.round(base * 0.5), Math.round(base * 0.7), Math.round(base * 0.85), base],
          borderColor: '#7c3aed', backgroundColor: 'rgba(124,58,237,0.12)',
          fill: true, tension: 0.4, pointRadius: 4,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 10 } } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 10 } }, min: 0, max: 100 }
        }
      }
    });
  }
  // Radar Chart
  const radarCtx = document.getElementById('sim-radar-chart')?.getContext('2d');
  if (radarCtx) {
    if (state.charts.simRadar) state.charts.simRadar.destroy();
    state.charts.simRadar = new Chart(radarCtx, {
      type: 'radar',
      data: {
        labels: ['Pollution Red.', 'Hunger Red.', 'Crime Red.', 'Happiness Inc.', 'Productivity Inc.', 'Sustainability'],
        datasets: [{
          label: 'Current Impact',
          data: [o.pollution, o.hunger, o.crime, o.happiness, o.productivity, o.sustainability],
          backgroundColor: 'rgba(124,58,237,0.2)', borderColor: '#7c3aed', borderWidth: 2,
          pointBackgroundColor: '#06b6d4',
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          r: {
            grid: { color: 'rgba(255,255,255,0.07)' },
            ticks: { display: false }, pointLabels: { color: '#64748b', font: { size: 10 } },
            min: 0, max: 100,
          }
        }
      }
    });
  }
  // Donut Chart
  const donutCtx = document.getElementById('sim-donut-chart')?.getContext('2d');
  if (donutCtx) {
    if (state.charts.simDonut) state.charts.simDonut.destroy();
    state.charts.simDonut = new Chart(donutCtx, {
      type: 'doughnut',
      data: {
        labels: ['AI Adoption', 'Participation', 'Gov Support', 'Funding', 'Education', 'Tech Readiness', 'Clean Energy', 'Policy'],
        datasets: [{
          data: Object.values(state.simValues),
          backgroundColor: ['#7c3aed','#06b6d4','#10b981','#ef4444','#f59e0b','#22c55e','#f97316','#ec4899'],
          borderWidth: 0,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '70%',
        plugins: { legend: { display: false } }
      }
    });
  }
}

function renderSimGauges(o) {
  const container = document.getElementById('sim-gauges-container');
  if (!container) return;
  const gauges = [
    { label: 'Utopia Score', val: o.score, color: '#7c3aed' },
    { label: 'Sustainability', val: o.sustainability, color: '#22c55e' },
    { label: 'Social Health', val: Math.round((o.happiness + o.productivity)/2), color: '#f59e0b' }
  ];

  container.innerHTML = gauges.map(g => `
    <div class="sim-gauge-item">
      <div class="gauge-svg-wrapper">
        <svg viewBox="0 0 100 60">
          <path d="M10,50 A40,40 0 1,1 90,50" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="8" stroke-linecap="round" />
          <path d="M10,50 A40,40 0 1,1 90,50" fill="none" stroke="${g.color}" stroke-width="8" stroke-linecap="round"
            stroke-dasharray="125.6" stroke-dashoffset="${125.6 * (1 - g.val/100)}" />
        </svg>
        <div class="gauge-val">${g.val}</div>
      </div>
      <div class="gauge-label">${g.label}</div>
    </div>
  `).join('');
}

function updateSimOutputs() {
  renderSimMetrics();
  renderSimCharts();
}

function resetSimulator() {
  SIMULATOR_PARAMS.forEach(p => {
    const slider = document.getElementById(`sim-${p.id}`);
    const valEl = document.getElementById(`sv-${p.id}`);
    if (slider) slider.value = p.value;
    if (valEl) valEl.textContent = p.value;
    state.simValues[p.id] = p.value;
  });
  updateSimOutputs();
  showToast('🔄 Simulator reset to defaults');
}

/* ══════════════════════════════════════
   FUTURE MAP
══════════════════════════════════════ */
function initFutureMap() {
  const mapEl = document.getElementById('future-map-container');
  if (!mapEl || typeof L === 'undefined') return;

  const map = L.map('future-map-container', {
    center: [20, 0], zoom: 2,
    preferCanvas: true,
  });
  state.mapInstance = map;

  // Dark tile layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap contributors © CARTO',
    subdomains: 'abcd', maxZoom: 19
  }).addTo(map);

  const getColor = score => score >= 80 ? '#10b981' : score >= 60 ? '#06b6d4' : score >= 40 ? '#f59e0b' : '#ef4444';

  let currentFilter = 'all';
  const markers = REGIONS.map(r => {
    const color = getColor(r.score);
    const marker = L.circleMarker([r.lat, r.lng], {
      radius: 10, fillColor: color, color: 'rgba(255,255,255,0.3)',
      weight: 2, opacity: 1, fillOpacity: 0.85,
    }).addTo(map);

    marker.bindPopup(`
      <div style="font-family:'Inter',sans-serif;min-width:180px">
        <div class="map-popup-title">${r.name}</div>
        <div style="margin:8px 0">
          <div style="font-size:11px;color:#94a3b8;margin-bottom:2px">Current Challenge</div>
          <div style="font-size:12px;color:#f1f5f9">${r.current}</div>
        </div>
        <div style="margin:8px 0">
          <div style="font-size:11px;color:#94a3b8;margin-bottom:2px">Utopia Solution</div>
          <div style="font-size:12px;color:#f1f5f9">${r.solution}</div>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:8px">
          <div><div class="map-popup-score">${r.score}</div><div class="map-popup-label">Projected Outcome</div></div>
          <div style="text-align:right"><div style="font-size:13px;font-weight:700;color:#06b6d4">${r.readiness}</div><div class="map-popup-label">Readiness Score</div></div>
        </div>
      </div>
    `, { className: 'custom-popup', maxWidth: 240 });

    marker.on('click', () => showRegionDetail(r));
    marker._regionData = r;
    return marker;
  });

  // Filter buttons
  document.querySelectorAll('.mf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.issue;
      markers.forEach(m => {
        const r = m._regionData;
        const show = currentFilter === 'all' || r.issue === currentFilter;
        if (show) map.addLayer(m); else map.removeLayer(m);
      });
    });
  });
}

function showRegionDetail(r) {
  const detail = document.getElementById('map-region-detail');
  if (!detail) return;
  const getColor = score => score >= 80 ? '#10b981' : score >= 60 ? '#06b6d4' : score >= 40 ? '#f59e0b' : '#ef4444';
  detail.style.display = 'block';
  detail.innerHTML = `
    <h4 style="font-size:14px;font-weight:700;margin-bottom:10px">${r.name}</h4>
    <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px">Current Challenge</div>
    <div style="font-size:13px;margin-bottom:12px;color:var(--text-secondary)">${r.current}</div>
    <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:2px">Projected Outcome</div>
    <div style="font-family:'Space Grotesk',sans-serif;font-size:32px;font-weight:800;color:${getColor(r.score)};margin-bottom:4px">${r.score}</div>
    <div style="font-size:11px;color:var(--text-muted);margin-bottom:12px">Readiness Score: ${r.readiness}</div>
    <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">Utopia Solution</div>
    <div style="font-size:12px;color:var(--text-secondary);line-height:1.6">${r.solution}</div>
  `;
}

/* ══════════════════════════════════════
   COMPARE WORLDS
══════════════════════════════════════ */
function renderCompare() {
  const layout = document.getElementById('compare-layout');
  if (!layout) return;
  layout.innerHTML = COMPARE_DATA.map(item => {
    const isReduction = item.improve.includes('-');
    const statusColor = isReduction ? 'var(--danger)' : 'var(--accent2)';
    
    const nowValNum = parseInt(item.nowVal) || 50;
    const futureValNum = parseInt(item.futureVal) || 90;
    
    return `
      <div class="compare-card">
        <div class="cc-header">
          <div class="cc-icon" style="background:${item.iconBg};color:${item.iconColor}"><i class="${item.icon}"></i></div>
          <div class="cc-title">${item.title}</div>
        </div>
        <div class="cc-body">
          <div class="cc-row">
            <div class="cc-col now">
              <div class="cc-col-label">Today's World</div>
              <div class="cc-col-val">${item.nowVal}</div>
              <div style="font-size:11px;color:var(--text-muted)">${item.nowLbl}</div>
              <div class="cc-meter"><div class="cc-bar" style="width:${nowValNum}%"></div></div>
            </div>
            <div class="cc-divider"><i class="fa-solid fa-arrow-right"></i></div>
            <div class="cc-col future">
              <div class="cc-col-label">Future Utopia</div>
              <div class="cc-col-val">${item.futureVal}</div>
              <div style="font-size:11px;color:var(--text-muted)">${item.futureLbl}</div>
              <div class="cc-meter"><div class="cc-bar" style="width:${futureValNum}%"></div></div>
            </div>
          </div>
          <div class="cc-improvement">
            <div class="cc-improvement-val" style="color:${isReduction ? 'var(--danger)' : 'var(--accent2)'}">${item.improve}</div>
            <div style="font-size:11px;color:var(--text-muted)">Projected ${item.improveLbl}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Animate readiness bar
  setTimeout(() => {
    const bar = document.getElementById('cr-bar');
    const val = document.getElementById('cr-value');
    if (bar) { bar.style.width = '0'; setTimeout(() => { bar.style.width = '74%'; bar.style.transition = 'width 2s ease'; }, 100); }
    if (val) animCount(val, 74, '%');
  }, 300);
}

/* ══════════════════════════════════════
   SAVED PLANS
══════════════════════════════════════ */
function loadPlansFromStorage() {
  let saved = JSON.parse(localStorage.getItem('uto_plans') || '[]');
  if (saved.length === 0) {
    // Load demo plans on first run
    localStorage.setItem('uto_plans', JSON.stringify(DEMO_PLANS));
    saved = DEMO_PLANS;
  }
  state.plans = saved;
}

function renderSavedPlans() {
  const container = document.getElementById('saved-plans-container');
  if (!container) return;
  if (state.plans.length === 0) {
    container.innerHTML = `
      <div class="plans-empty">
        <i class="fa-solid fa-floppy-disk"></i>
        <h3>No plans yet</h3>
        <p>Head to the AI Utopia Builder and create your first utopia plan!</p>
      </div>`;
    return;
  }
  container.innerHTML = state.plans.map(plan => `
    <div class="saved-plan-card" id="card-${plan.id}">
      <div class="spc-header">
        <div class="spc-icon" style="background:${plan.iconBg || 'rgba(124,58,237,0.12)'};color:${plan.iconColor || '#a78bfa'}">
          <i class="${plan.icon || 'fa-solid fa-file-lines'}"></i>
        </div>
        <div>
          <div class="spc-name">${plan.title}</div>
          <div class="spc-category">${plan.problemLabel || plan.problem}</div>
        </div>
      </div>
      <div class="spc-body">
        <div class="spc-meta">
          <div class="spc-meta-item"><i class="fa-solid fa-calendar"></i>${plan.date}</div>
          <div class="spc-meta-item"><i class="fa-solid fa-tag"></i>${plan.problemLabel || plan.problem}</div>
        </div>
        <div class="spc-score">
          <span class="spc-score-label">Utopia Index</span>
          <span class="spc-score-val">${plan.score}</span>
          <div class="spc-bar"><div class="spc-bar-fill" style="width:${plan.score}%"></div></div>
        </div>
        <div class="spc-actions">
          <button class="spc-btn" onclick="viewPlan('${plan.id}')"><i class="fa-solid fa-eye"></i> View</button>
          <button class="spc-btn" onclick="editPlan('${plan.id}')"><i class="fa-solid fa-pencil"></i> Edit</button>
          <button class="spc-btn" onclick="sharePlan('${plan.id}')"><i class="fa-solid fa-share-nodes"></i> Share</button>
          <button class="spc-btn danger" onclick="deletePlan('${plan.id}')"><i class="fa-solid fa-trash"></i> Delete</button>
        </div>
      </div>
    </div>
  `).join('');
}

function viewPlan(id) {
  const plan = state.plans.find(p => p.id === id);
  if (!plan || !plan.plan) return;
  const pd = plan.plan;
  const params = plan.params || { tech: 70, sustain: 80, impact: 65, community: 75, urgency: 3 };

  openModal(`
    <div class="output-plan-header">
      <div class="plan-badges">
        <span class="plan-badge pb-problem"><i class="${plan.icon}"></i> ${plan.problemLabel}</span>
        <span class="plan-badge pb-score">Utopia Index: ${plan.score}</span>
        <span class="plan-badge pb-time">${plan.timeframe} Year Plan</span>
        <span class="plan-badge pb-audience"><i class="fa-solid fa-users"></i> ${plan.audience}</span>
      </div>
      <div class="plan-title">${pd.title}</div>
    </div>

    <div class="plan-section">
      <h4>1️⃣ Vision Statement</h4>
      <div class="plan-vision">"${plan.vision}"</div>
    </div>

    <div class="plan-section">
      <h4>2️⃣ Proposed Solution</h4>
      <div class="plan-desc" style="font-size:14px; color:var(--text-secondary); line-height:1.7; margin-bottom:10px;">
        ${pd.solution} (Focus: ${params.impact}% Impact, ${params.tech}% Tech).
      </div>
    </div>

    <div class="plan-section">
      <h4>3️⃣ Key Innovations</h4>
      <div class="plan-innovations">
        ${pd.innovations.map(inn => `
          <div class="plan-innovation-item">
            <strong>${inn.name}</strong>${inn.desc}
          </div>
        `).join('')}
      </div>
    </div>

    <div class="plan-section">
      <h4>4️⃣ Impact Forecast</h4>
      <div class="impact-grid">
        <div class="impact-item"><div class="impact-val">+${pd.social}%</div><div class="impact-lbl">Social Impact</div></div>
        <div class="impact-item"><div class="impact-val">${pd.enviro}</div><div class="impact-lbl">Environmental</div></div>
        <div class="impact-item"><div class="impact-val">${pd.economic}</div><div class="impact-lbl">Economic Value</div></div>
      </div>
    </div>

    <div class="plan-section">
      <h4>5️⃣ Implementation Plan</h4>
      <div class="plan-phases">
        ${pd.phases.map((ph, i) => `
          <div class="plan-phase">
            <div class="phase-num">${i+1}</div>
            <div class="phase-content">
              <div class="phase-name">${ph.name}</div>
              <div class="phase-desc">${ph.desc}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="plan-section">
      <h4>6️⃣ Risks & Challenges</h4>
      <div class="plan-risks" style="font-size:13px; color:var(--text-muted); line-height:1.6;">
        ${pd.risksAndChallenges}
      </div>
    </div>

    <div class="plan-section">
      <h4>7️⃣ Success Metrics</h4>
      <div class="plan-metrics">
        ${pd.metrics.map(m => `<div class="pm-item"><i class="fa-solid fa-check-circle" style="color:var(--accent2)"></i>${m}</div>`).join('')}
      </div>
    </div>
  `);
}

function editPlan(id) {
  const plan = state.plans.find(p => p.id === id);
  if (!plan) return;
  navigateTo('ai-builder');
  setTimeout(() => {
    // Restore all inputs
    const setValue = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setValue('builder-problem', plan.problem);
    setValue('builder-vision', plan.vision);
    setValue('builder-audience', plan.audience);
    setValue('builder-area', plan.area);
    setValue('builder-timeframe', plan.timeframe);
    
    if (plan.params) {
      setValue('slider-technology', plan.params.tech);
      setValue('slider-sustainability', plan.params.sustain);
      setValue('slider-impact-priority', plan.params.impact);
      setValue('slider-community', plan.params.community);
      setValue('builder-urgency', plan.params.urgency);
      
      // Update display labels
      document.getElementById('technology-val').textContent = plan.params.tech;
      document.getElementById('sustainability-val').textContent = plan.params.sustain;
      document.getElementById('impact-val').textContent = plan.params.impact;
      document.getElementById('community-val').textContent = plan.params.community;
      const urgencyLabels = ['', 'Low', 'Moderate', 'Medium', 'High', 'Critical'];
      document.getElementById('urgency-val').textContent = urgencyLabels[plan.params.urgency] || 'Medium';
    }
    
    showToast('✏️ Full plan configuration loaded');
  }, 200);
}

function sharePlan(id) {
  const plan = state.plans.find(p => p.id === id);
  if (!plan) return;
  showToast('🔗 Share link copied to clipboard!');
  if (navigator.share) {
    navigator.share({
      title: `Utopia Plan: ${plan.title}`,
      text: `Check out my future design for UtopiaOS: ${plan.vision}`,
      url: window.location.href
    }).catch(() => {});
  }
}

function deletePlan(id) {
  if (!confirm('Are you sure you want to delete this plan?')) return;
  state.plans = state.plans.filter(p => p.id !== id);
  localStorage.setItem('uto_plans', JSON.stringify(state.plans));
  renderSavedPlans();
  showToast('🗑️ Plan deleted');
  // Update dashboard counters
  setTimeout(() => renderDashboardHome(), 100);
}

/* ══════════════════════════════════════
   INSIGHTS
══════════════════════════════════════ */
function renderInsights() {
  const layout = document.getElementById('insights-layout');
  if (!layout) return;

  const d = INSIGHTS_DATA;
  layout.innerHTML = `
    <!-- 1. Top Improvement Opportunities -->
    <div class="insight-card">
      <div class="ic-header">
        <div class="ic-icon" style="background:rgba(124,58,237,0.12);color:#a78bfa"><i class="fa-solid fa-arrow-up-right-dots"></i></div>
        <div><div class="ic-title">Improvement Opportunities</div><div class="ic-subtitle">Optimization pathways</div></div>
      </div>
      <div class="insight-list">
        ${d.opportunities.map(o => `
          <div class="il-item">
            <div class="il-top"><strong>${o.title}</strong><span class="impact-tag">${o.impact}</span></div>
            <div class="il-text">${o.text}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- 2. Risk Warnings -->
    <div class="insight-card">
      <div class="ic-header">
        <div class="ic-icon" style="background:rgba(239,68,68,0.12);color:#ef4444"><i class="fa-solid fa-triangle-exclamation"></i></div>
        <div><div class="ic-title">Risk Warnings</div><div class="ic-subtitle">Vulnerabilities detected</div></div>
      </div>
      <div class="insight-list">
        ${d.risks.map(r => `
          <div class="il-item">
            <div class="il-top"><strong>${r.factor}</strong><span class="risk-tag ${r.level.toLowerCase()}">${r.level} Risk</span></div>
            <div class="il-text">${r.text}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- 3. Impact Recommendations -->
    <div class="insight-card">
      <div class="ic-header">
        <div class="ic-icon" style="background:rgba(16,185,129,0.12);color:#10b981"><i class="fa-solid fa-bullseye"></i></div>
        <div><div class="ic-title">Impact Recommendations</div><div class="ic-subtitle">Multiplier effects</div></div>
      </div>
      <div class="insight-list">
        ${d.recommendations.map(r => `
          <div class="il-item">
            <div class="il-top"><strong>${r.area}</strong></div>
            <div class="il-text">${r.text}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- 4. Sustainability Suggestions -->
    <div class="insight-card">
      <div class="ic-header">
        <div class="ic-icon" style="background:rgba(6,182,212,0.12);color:#06b6d4"><i class="fa-solid fa-leaf"></i></div>
        <div><div class="ic-title">Sustainability Suggestions</div><div class="ic-subtitle">Longevity & resilience</div></div>
      </div>
      <div class="insight-list">
        ${d.sustainability.map(s => `
          <div class="il-item">
            <div class="il-top"><strong>${s.metric}</strong></div>
            <div class="il-text">${s.text}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- AI Summary (wide) -->
    <div class="insight-card wide">
      <div class="ic-header">
        <div class="ic-icon" style="background:var(--gradient-main);color:#fff"><i class="fa-solid fa-wand-magic-sparkles"></i></div>
        <div><div class="ic-title">AI Recommendation Summary</div><div class="ic-subtitle">Powered by UtopiaOS Intelligence</div></div>
        <span class="ai-badge" style="margin-left:auto">AI</span>
      </div>
      <div class="ai-summary-content">${d.aiSummary}</div>
    </div>

    <!-- Trend Projections (full) -->
    <div class="insight-card full">
      <div class="ic-header">
        <div class="ic-icon" style="background:rgba(6,182,212,0.12);color:#06b6d4"><i class="fa-solid fa-chart-line"></i></div>
        <div><div class="ic-title">Future Trend Projections</div><div class="ic-subtitle">Signals shaping tomorrow</div></div>
      </div>
      <div class="trend-list">
        ${d.trends.map(t => `
          <div class="tl-item">
            <span class="tl-badge ${t.badge}">${t.badge === 'up' ? '↑ Rising' : t.badge === 'risk' ? '⚠ Risk' : '● Steady'}</span>
            <strong>${t.label}:</strong>
            <span style="color:var(--text-secondary)">${t.text}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  renderInsightsTrendChart();
}

function renderInsightsTrendChart() {
  const ctx = document.getElementById('insights-trend-chart')?.getContext('2d');
  if (!ctx) return;
  if (state.charts.insightsTrend) state.charts.insightsTrend.destroy();
  state.charts.insightsTrend = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['2024','2025','2026','2027','2028','2029','2030'],
      datasets: [
        {
          label: 'Positive Trends',
          data: [45, 48, 55, 62, 70, 78, 85],
          borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.1)',
          fill: true, tension: 0.4, pointRadius: 4, borderWidth: 3,
        },
        {
          label: 'Risk Factors',
          data: [30, 32, 28, 25, 20, 18, 15],
          borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.05)',
          fill: true, tension: 0.4, pointRadius: 4, borderWidth: 3,
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' }, min: 0, max: 100 }
      }
    }
  });
}

/* ══════════════════════════════════════
   SETTINGS
══════════════════════════════════════ */
function renderSettings() {
  // Toggles
  ['dark','animations'].forEach(setting => {
    const toggle = document.getElementById(`toggle-${setting}`);
    if (!toggle) return;
    toggle.classList.toggle('active', state.settings[setting]);
    toggle.addEventListener('click', () => {
      state.settings[setting] = !state.settings[setting];
      toggle.classList.toggle('active', state.settings[setting]);
      if (setting === 'dark') applySettings();
      saveSettings();
    });
  });

  // Buttons
  document.getElementById('btn-export')?.addEventListener('click', () => {
    const data = JSON.stringify(state.plans, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'utopia_plans.json'; a.click();
    showToast('📥 Plans exported!');
  });

  document.getElementById('btn-export-pdf')?.addEventListener('click', () => {
    showToast('📄 Generating PDF Impact Report...');
    setTimeout(() => {
      showToast('✅ Report ready! Downloading...');
    }, 2000);
  });

  document.getElementById('btn-load-demos')?.addEventListener('click', () => {
    state.plans = [...DEMO_PLANS];
    localStorage.setItem('uto_plans', JSON.stringify(state.plans));
    renderSavedPlans();
    showToast('✅ Demo scenarios loaded!');
  });

  document.getElementById('btn-reset-data')?.addEventListener('click', () => {
    if (confirm('Reset all data? This will clear your saved plans.')) {
      state.plans = [...DEMO_PLANS];
      localStorage.setItem('uto_plans', JSON.stringify(state.plans));
      renderSavedPlans();
      showToast('🔄 Data reset to demos');
    }
  });

  // Badges
  renderBadges();
}

function renderBadges() {
  const grid = document.getElementById('badges-grid');
  if (!grid) return;
  grid.innerHTML = BADGES.map(b => `
    <div class="badge-item ${b.earned ? 'earned' : ''}">
      <div class="badge-icon">${b.icon}</div>
      <div>
        <div class="badge-name">${b.name}</div>
        <div class="badge-desc">${b.desc}</div>
        ${!b.earned ? '<div style="font-size:10px;color:var(--text-muted);margin-top:2px">Locked</div>' : ''}
      </div>
    </div>
  `).join('');
}

/* ══════════════════════════════════════
   DASHBOARD TOUR & DEMO
   ══════════════════════════════════════ */
function initTour() {
  if (localStorage.getItem('uto_show_tour')) {
    localStorage.removeItem('uto_show_tour');
    setTimeout(startTour, 1500);
  }
}

function startTour() {
  const steps = [
    {
      target: '#sidebar',
      title: 'Navigation Hub',
      text: 'Access all features here: Problem Explorer, AI Builder, Impact Simulator, and more.',
      pos: 'right'
    },
    {
      target: '#nav-ai-builder',
      title: 'AI Utopia Builder',
      text: 'This is where the magic happens. Describe your vision and let our AI structure it into a plan.',
      pos: 'right'
    },
    {
      target: '#btn-theme-toggle',
      title: 'Customization',
      text: 'Switch between Dark and Light mode anytime for your preferred design experience.',
      pos: 'bottom'
    }
  ];

  let currentStep = 0;
  const overlay = document.createElement('div');
  overlay.className = 'tour-overlay';
  document.body.appendChild(overlay);

  function showStep(idx) {
    // Remove previous
    document.querySelector('.tour-tooltip')?.remove();
    document.querySelectorAll('.tour-focus').forEach(el => el.classList.remove('tour-focus'));

    if (idx >= steps.length) {
      overlay.remove();
      showToast('✨ Tour complete! Enjoy UtopiaOS.');
      return;
    }

    const s = steps[idx];
    const targetEl = document.querySelector(s.target);
    if (!targetEl) return showStep(idx + 1);

    targetEl.classList.add('tour-focus');
    const rect = targetEl.getBoundingClientRect();
    
    const tooltip = document.createElement('div');
    tooltip.className = `tour-tooltip ${s.pos}`;
    tooltip.innerHTML = `
      <div class="tour-title"><i class="fa-solid fa-wand-sparkles"></i> ${s.title}</div>
      <div class="tour-text">${s.text}</div>
      <div class="tour-footer">
        <div class="tour-step-count">Step ${idx + 1} of ${steps.length}</div>
        <button class="tour-btn">${idx === steps.length - 1 ? 'Finish' : 'Next'}</button>
      </div>
    `;
    document.body.appendChild(tooltip);

    // Position tooltip
    if (s.pos === 'right') {
      tooltip.style.left = (rect.right + 20) + 'px';
      tooltip.style.top = (rect.top + rect.height/2 - 80) + 'px';
    } else if (s.pos === 'bottom') {
      tooltip.style.left = (rect.left + rect.width/2 - 140) + 'px';
      tooltip.style.top = (rect.bottom + 20) + 'px';
    } else if (s.pos === 'top') {
      tooltip.style.left = (rect.left + rect.width/2 - 140) + 'px';
      tooltip.style.top = (rect.top - 180) + 'px';
    }

    tooltip.querySelector('.tour-btn').addEventListener('click', () => showStep(idx + 1));
  }

  showStep(0);
}

function checkDemoScenario() {
  const demo = localStorage.getItem('uto_demo_auto');
  if (demo) {
    localStorage.removeItem('uto_demo_auto');
    navigateTo('ai-builder');
    setTimeout(() => {
      const input = document.getElementById('ai-prompt');
      if (input) {
        input.value = "Design a zero-waste city infrastructure with AI-driven redistribution hubs.";
        showToast('🚀 Demo scenario loaded! Click "Generate" to see the magic.');
      }
    }, 800);
  }
}

function resetData() {
  if (confirm('Reset all data? This will clear your saved plans.')) {
    state.plans = [...DEMO_PLANS];
    localStorage.setItem('uto_plans', JSON.stringify(state.plans));
    renderSavedPlans();
    showToast('🔄 Data reset to demos');
  }
}

// Make functions global for inline onclick
window.goToBuild = goToBuild;
window.viewPlan = viewPlan;
window.editPlan = editPlan;
window.deletePlan = deletePlan;
window.uto_funcs = {
  resetData,
  exportPlans: () => document.getElementById('btn-export')?.click(),
};
