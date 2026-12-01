// Kiro-Claude-Bridge Frontend Logic (English Default + EN/zh-CN i18n, Zero Dependencies)

let cachedModels = [];
let cachedSettings = { models: {}, modelEfforts: {}, defaultEffort: 'high' };
let lastStatusData = null;
let currentLang = 'en';
let messages = {};
const dictCache = {};

function resolveInitialLang() {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang === 'zh-CN' || queryLang === 'en') {
    localStorage.setItem('kcb_lang', queryLang);
    return queryLang;
  }
  const saved = localStorage.getItem('kcb_lang');
  if (saved === 'zh-CN' || saved === 'en') return saved;
  return 'en';
}

function t(key, vars = {}) {
  let str = messages[key] ?? dictCache.en?.[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v ?? ''));
  }
  return str;
}

async function loadLocale(lang) {
  if (!dictCache[lang]) {
    const res = await fetch(`./i18n/${lang}.json`);
    if (!res.ok) throw new Error(`Failed to load locale ${lang}`);
    dictCache[lang] = await res.json();
  }
  currentLang = lang;
  messages = dictCache[lang];
  document.documentElement.lang = lang;
  document.title = t('page.title');
}

function applyStaticTranslations(previousLang = null) {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
  });
  const langBtnText = document.getElementById('btn-lang-text');
  if (langBtnText) langBtnText.textContent = t('header.langBtn');
  updateCostumeButtonText();

  const promptEl = document.getElementById('playground-prompt');
  if (promptEl && previousLang && dictCache[previousLang]?.['playground.defaultPrompt']) {
    if (promptEl.value.trim() === dictCache[previousLang]['playground.defaultPrompt'].trim()) {
      promptEl.value = t('playground.defaultPrompt');
    }
  } else if (promptEl && !promptEl.dataset.edited) {
    promptEl.value = t('playground.defaultPrompt');
  }
}

function renderIcons() {
  if (typeof window.renderInlineIcons === 'function') {
    window.renderInlineIcons();
  }
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const cls = type === 'success' ? 'toast-success' : type === 'error' ? 'toast-error' : 'toast-info';
  toast.className = `toast-item ${cls} toast-enter`;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.remove('toast-enter'));
  setTimeout(() => {
    toast.classList.add('toast-enter');
    setTimeout(() => toast.remove(), 260);
  }, 4500);
}

function updateConflictBanner(proxyInfo) {
  const banner = document.getElementById('port-conflict-banner');
  if (!banner) return;

  const conflict = proxyInfo?.conflict;
  if (proxyInfo?.running || !conflict?.occupied) {
    banner.classList.add('hidden');
    return;
  }

  banner.classList.remove('hidden');
  const proc = conflict.primary || {};
  const titleEl = document.getElementById('conflict-title');
  const descEl = document.getElementById('conflict-desc');
  const metaEl = document.getElementById('conflict-process-meta');
  const legacyBox = document.getElementById('legacy-autostart-box');
  const switchBtnText = document.getElementById('btn-switch-port-text');

  if (conflict.hasLegacyKiroProxy) {
    titleEl.textContent = t('conflict.legacyTitle', { port: conflict.port });
    descEl.textContent = t('conflict.legacyDesc');
  } else {
    titleEl.textContent = t('conflict.otherTitle', { port: conflict.port, pid: proc.pid || '?' });
    descEl.textContent = t('conflict.otherDesc');
  }

  metaEl.textContent = t('conflict.procMeta', {
    pid: proc.pid || '?',
    name: proc.name || 'unknown',
    cmd: proc.commandLine || 'N/A',
  });

  if (proxyInfo.legacyAutostart?.exists && legacyBox) {
    legacyBox.classList.remove('hidden');
  } else if (legacyBox) {
    legacyBox.classList.add('hidden');
  }

  const suggested = conflict.suggestedFreePort || proxyInfo.port + 2;
  if (switchBtnText) switchBtnText.textContent = t('conflict.switchBtn', { port: suggested });
  document.getElementById('btn-switch-free-port')?.setAttribute('data-free-port', String(suggested));
}

function renderStatusData(data) {
  if (!data) return;
  const demoBanner = document.getElementById('demo-mode-banner');
  if (demoBanner) {
    if (data.demoMode) demoBanner.classList.remove('hidden');
    else demoBanner.classList.add('hidden');
  }

  const proxyRunning = !!data.proxy?.running;
  const dot = document.getElementById('status-dot');
  const text = document.getElementById('proxy-status-text');
  const btnToggleText = document.getElementById('btn-toggle-text');
  const statProxy = document.getElementById('stat-proxy-status');

  if (proxyRunning) {
    if (dot) dot.className = 'dot dot-green';
    if (text) text.textContent = t('pill.running', { port: data.proxy.port });
    if (btnToggleText) btnToggleText.textContent = t('header.stopProxy');
    if (statProxy) {
      statProxy.textContent = t('stat.proxyActive');
      statProxy.className = 'stat-value text-emerald';
    }
  } else {
    const hasConflict = !!data.proxy?.conflict?.occupied;
    if (dot) dot.className = 'dot dot-red';
    if (text) text.textContent = hasConflict ? t('pill.conflict', { port: data.proxy.port }) : t('pill.stopped');
    if (btnToggleText) btnToggleText.textContent = t('header.startProxy');
    if (statProxy) {
      statProxy.textContent = hasConflict ? t('stat.proxyConflict') : t('stat.proxyStopped');
      statProxy.className = 'stat-value text-rose';
    }
  }

  updateConflictBanner(data.proxy);

  const portEl = document.getElementById('stat-proxy-port');
  if (portEl) portEl.textContent = `API: http://127.0.0.1:${data.proxy.port}`;

  if (data.auth) {
    const authProvider = document.getElementById('stat-auth-provider');
    if (authProvider) {
      authProvider.textContent = data.auth.authenticated
        ? `${data.auth.provider || 'Social'} (${data.auth.authMethod || 'oauth'})`
        : t('stat.authNotSignedIn');
      authProvider.className = data.auth.authenticated ? 'stat-value text-emerald' : 'stat-value text-amber';
    }
    const expDate = data.auth.expiresAt ? new Date(data.auth.expiresAt).toLocaleTimeString() : 'N/A';
    const authExpiry = document.getElementById('stat-auth-expiry');
    if (authExpiry) {
      authExpiry.textContent = data.auth.demoMode
        ? t('stat.authDemoExpiry')
        : data.auth.expiresAt
          ? t('stat.authExpiry', { time: expDate })
          : t('stat.authSignHint');
    }
  }

  if (data.integration?.claudeDesktop) {
    const cd = data.integration.claudeDesktop;
    const deskStatus = document.getElementById('stat-desktop-status');
    if (deskStatus) {
      deskStatus.textContent = cd.configured ? t('stat.desktopConfigured') : t('stat.desktopUnconfigured');
      deskStatus.className = cd.configured ? 'stat-value text-sky' : 'stat-value text-slate-400';
    }
    const deskModels = document.getElementById('stat-desktop-models');
    if (deskModels) deskModels.textContent = t('stat.desktopModels', { count: cd.modelCount });
  }

  if (data.stats) {
    const reqEl = document.getElementById('stat-total-requests');
    if (reqEl) reqEl.textContent = t('stat.usageRequests', { count: data.stats.totalRequests || 0 });
    const tokEl = document.getElementById('stat-tokens');
    if (tokEl) {
      tokEl.textContent = t('stat.usageTokens', {
        inTokens: data.stats.tokensIn || 0,
        outTokens: data.stats.tokensOut || 0,
      });
    }
  }

  const footerInfo = document.getElementById('footer-runtime-info');
  if (footerInfo && data.nodeVersion) {
    footerInfo.textContent = t('footer.right', { node: data.nodeVersion });
  }
}

async function refreshStatus() {
  try {
    const res = await fetch('/api/status');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    lastStatusData = await res.json();
    renderStatusData(lastStatusData);
  } catch (err) {
    console.error('Status query error:', err);
  }
}

async function loadSettings() {
  try {
    const res = await fetch('/api/model-settings');
    if (res.ok) cachedSettings = await res.json();
  } catch {}
}

function getConfiguredEffort(model) {
  return (
    cachedSettings.models?.[model.id]?.effort ||
    cachedSettings.models?.[model.id.replace(/\./g, '-')]?.effort ||
    cachedSettings.modelEfforts?.[model.id] ||
    model.effortSchema?.defaultLevel ||
    'medium'
  );
}

function renderModelsGrid() {
  const container = document.getElementById('models-grid');
  const countBadge = document.getElementById('model-count-badge');
  const playgroundSelect = document.getElementById('playground-model');

  if (!cachedModels.length) {
    if (container) container.innerHTML = `<div class="text-slate-500">${t('matrix.empty')}</div>`;
    if (countBadge) countBadge.textContent = t('matrix.loadedCount', { count: 0 });
    return;
  }

  if (countBadge) countBadge.textContent = t('matrix.loadedCount', { count: cachedModels.length });

  if (playgroundSelect) {
    const prev = playgroundSelect.value;
    playgroundSelect.innerHTML = cachedModels
      .map((m, idx) => {
        const selected = prev ? m.id === prev : m.isDefault;
        return `<option value="${m.id}" ${selected ? 'selected' : ''}>#${idx + 1} ${m.name} (${m.contextFormatted}) - ${m.rateMultiplier}x</option>`;
      })
      .join('');
    updatePlaygroundEffort();
  }

  if (container) {
    container.innerHTML = cachedModels
      .map((m, idx) => {
        const defaultBadge = m.isDefault ? `<span class="tag tag-amber">${t('card.defaultFlagship')}</span>` : '';
        const contextBadge =
          m.contextFormatted === '1M'
            ? `<span class="tag tag-purple font-mono">${t('card.context1M')}</span>`
            : `<span class="tag tag-slate font-mono">${m.contextFormatted}</span>`;
        const cacheBadge = m.supportsPromptCaching ? `<span class="tag tag-emerald-soft">${t('card.cached')}</span>` : '';
        const visionBadge = m.supportsVision ? `<span class="tag tag-sky-soft">${t('card.vision')}</span>` : '';

        const effortBadge = m.effortSchema?.supportsReasoning
          ? `<button class="effort-trigger-btn btn-effort-trigger font-mono" data-model-id="${m.id}" title="${t('card.effortHintTitle')}">
               <i data-lucide="sliders"></i>
               <span>Effort: ${getConfiguredEffort(m)}</span>
             </button>`
          : `<span class="tag tag-disabled">${t('card.effortFixed')}</span>`;

        return `
          <div class="model-card">
            <div>
              <div class="model-top">
                <div class="model-name-wrap">
                  <span class="model-idx font-mono">#${idx + 1}</span>
                  <span class="model-name truncate" title="${m.name}">${m.name}</span>
                </div>
                <div class="model-badges">${defaultBadge}${contextBadge}</div>
              </div>
              <p class="model-desc">${m.description || 'Kiro Runtime AI Model'}</p>
            </div>
            <div style="display:flex; flex-direction:column; gap:0.5rem;">
              <div class="model-effort-row">
                <span>${t('card.effortLabel')}</span>
                <div>${effortBadge}</div>
              </div>
              <div class="model-bottom font-mono">
                <span>${t('card.ratePrefix', { rate: m.rateMultiplier })}</span>
                <div style="display:flex; align-items:center; gap:0.3rem;">
                  ${cacheBadge}${visionBadge}
                  <span class="truncate" style="max-width:6rem;">${m.id}</span>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('.btn-effort-trigger').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openEffortModal(btn.getAttribute('data-model-id'));
      });
    });
  }

  renderIcons();
}

async function loadModels(force = false) {
  const container = document.getElementById('models-grid');
  const countBadge = document.getElementById('model-count-badge');
  try {
    await loadSettings();
    const res = await fetch(`/api/models?force=${force}`);
    const data = await res.json();
    cachedModels = data.models || [];
    renderModelsGrid();
  } catch (err) {
    if (container) container.innerHTML = `<div class="text-rose">${t('matrix.loadFail', { error: err.message })}</div>`;
    if (countBadge) countBadge.textContent = 'Error';
  }
}

function updatePlaygroundEffort() {
  const modelSelect = document.getElementById('playground-model');
  const effortSelect = document.getElementById('playground-effort');
  const hintEl = document.getElementById('playground-effort-hint');
  if (!modelSelect || !effortSelect) return;

  const model = cachedModels.find((m) => m.id === modelSelect.value);
  if (model?.effortSchema?.supportsReasoning) {
    const levels = model.effortSchema.allowedLevels || ['low', 'medium', 'high'];
    const currentEffort = getConfiguredEffort(model);
    effortSelect.disabled = false;
    effortSelect.innerHTML = levels
      .map(
        (lvl) =>
          `<option value="${lvl}" ${lvl === currentEffort ? 'selected' : ''}>${lvl.toUpperCase()} ${
            lvl === model.effortSchema.defaultLevel ? t('modal.defaultTag') : ''
          }</option>`
      )
      .join('');
    if (hintEl) hintEl.textContent = t('playground.effortSupported', { count: levels.length, levels: levels.join(', ') });
  } else {
    effortSelect.disabled = true;
    effortSelect.innerHTML = `<option value="">${t('playground.effortNoneOption')}</option>`;
    if (hintEl) hintEl.textContent = t('playground.effortUnsupported');
  }
}

function openEffortModal(highlightModelId = null) {
  const modal = document.getElementById('effort-modal');
  const list = document.getElementById('effort-modal-list');
  if (!modal || !list) return;

  list.innerHTML = cachedModels
    .map((m, idx) => {
      if (!m.effortSchema?.supportsReasoning) {
        return `
          <div class="effort-row-card opacity-50">
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <span class="font-mono text-slate-500" style="font-size:0.75rem;">#${idx + 1}</span>
              <span style="font-weight:600; font-size:0.85rem;">${m.name}</span>
              <span class="font-mono text-slate-500" style="font-size:0.68rem;">${m.id}</span>
            </div>
            <span class="font-mono text-slate-500" style="font-size:0.72rem;">${t('modal.fixedLabel')}</span>
          </div>
        `;
      }

      const levels = m.effortSchema.allowedLevels;
      const currentVal = getConfiguredEffort(m);
      const isTarget = highlightModelId === m.id;

      return `
        <div id="effort-row-${m.id}" class="effort-row-card ${isTarget ? 'effort-row-target' : ''}">
          <div>
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <span class="font-mono text-purple" style="font-size:0.75rem;">#${idx + 1}</span>
              <span style="font-weight:700; font-size:0.875rem;">${m.name}</span>
              <span class="tag tag-slate font-mono">${m.contextFormatted}</span>
            </div>
            <div class="text-slate-400" style="font-size:0.7rem; margin-top:0.2rem;">
              ${t('modal.schemaInfo', { field: m.effortSchema.fieldName || 'reasoning.effort', level: m.effortSchema.defaultLevel })}
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <select data-model-id="${m.id}" class="modal-effort-select field-input font-mono" style="width:auto; padding:0.35rem 0.6rem; font-size:0.75rem;">
              ${levels
                .map(
                  (lvl) =>
                    `<option value="${lvl}" ${lvl === currentVal ? 'selected' : ''}>${lvl.toUpperCase()} ${
                      lvl === m.effortSchema.defaultLevel ? t('modal.defaultTag') : ''
                    }</option>`
                )
                .join('')}
            </select>
            <button type="button" class="btn btn-slate btn-sm btn-reset-single-effort" data-model-id="${m.id}" data-default-val="${m.effortSchema.defaultLevel}">${t('modal.resetBtn')}</button>
          </div>
        </div>
      `;
    })
    .join('');

  list.querySelectorAll('.btn-reset-single-effort').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modelId = btn.getAttribute('data-model-id');
      const select = list.querySelector(`.modal-effort-select[data-model-id="${modelId}"]`);
      if (select) select.value = btn.getAttribute('data-default-val');
    });
  });

  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));

  if (highlightModelId) {
    setTimeout(() => {
      document.getElementById(`effort-row-${highlightModelId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  }
  renderIcons();
}

function closeEffortModal() {
  const modal = document.getElementById('effort-modal');
  if (!modal) return;
  modal.classList.add('opacity-0');
  setTimeout(() => modal.classList.add('hidden'), 200);
}

async function saveEffortSettings() {
  const list = document.getElementById('effort-modal-list');
  if (!list) return;

  const modelEfforts = {};
  list.querySelectorAll('.modal-effort-select').forEach((sel) => {
    const modelId = sel.getAttribute('data-model-id');
    if (modelId && sel.value) modelEfforts[modelId] = sel.value;
  });

  try {
    const res = await fetch('/api/model-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelEfforts }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      showToast(t('toast.effortSaveFail', { error: data.error || `HTTP ${res.status}` }), 'error');
      return;
    }
    cachedSettings = data.settings;
    showToast(t('toast.effortSaved'), 'success');
    closeEffortModal();
    loadModels(false);
  } catch (err) {
    showToast(t('toast.effortSaveFail', { error: err.message }), 'error');
  }
}

async function refreshLogs() {
  const container = document.getElementById('logs-container');
  if (!container) return;
  try {
    const res = await fetch('/api/logs');
    const logs = await res.json();
    if (!logs?.length) {
      container.innerHTML = `<div class="text-slate-500" style="font-size:0.75rem;">${t('logs.empty')}</div>`;
      return;
    }
    container.innerHTML = logs
      .map((l) => {
        const statusCls = l.status === 200 ? 'text-emerald' : 'text-rose';
        const time = new Date(l.timestamp).toLocaleTimeString();
        return `
          <div class="log-row">
            <div style="display:flex; align-items:center; gap:0.5rem; min-width:0;">
              <span class="text-slate-500">${time}</span>
              <span class="text-sky" style="font-weight:700;">${l.method}</span>
              <span class="text-slate-300 truncate" style="max-width:9rem;">${l.path || ''} ${l.model || ''}</span>
            </div>
            <div style="display:flex; align-items:center; gap:0.65rem; flex-shrink:0;">
              <span class="${statusCls}" style="font-weight:700;">${l.status}</span>
              <span class="text-slate-400">${l.durationMs}ms</span>
            </div>
          </div>
        `;
      })
      .join('');
  } catch {}
}

async function startProxyWithOptions(payload = {}) {
  try {
    const res = await fetch('/api/start-proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      showToast(t('toast.startFail', { error: data.error || `HTTP ${res.status}` }), 'error');
      await refreshStatus();
      return false;
    }
    showToast(t('toast.startSuccess', { port: data.port }), 'success');
    await refreshStatus();
    return true;
  } catch (err) {
    showToast(t('toast.startFail', { error: err.message }), 'error');
    return false;
  }
}

async function switchLanguage(nextLang) {
  const prevLang = currentLang;
  localStorage.setItem('kcb_lang', nextLang);
  await loadLocale(nextLang);
  applyStaticTranslations(prevLang);
  renderStatusData(lastStatusData);
  renderModelsGrid();
  refreshLogs();
  renderIcons();
}

function updateCostumeButtonText() {
  const mode = document.documentElement.getAttribute('data-costume') || 'haunted';
  const el = document.getElementById('btn-costume-text');
  if (el) {
    el.textContent = mode === 'haunted' ? t('header.costumeBtn') : t('header.costumeBtnHaunted');
  }
}

function initCostumeMode() {
  const saved = localStorage.getItem('kcb_costume');
  const mode = saved === 'lab' ? 'lab' : 'haunted';
  document.documentElement.setAttribute('data-costume', mode);
  updateCostumeButtonText();
}

function setupEvents() {
  document.getElementById('btn-costume-toggle')?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-costume') || 'haunted';
    const next = current === 'haunted' ? 'lab' : 'haunted';
    document.documentElement.setAttribute('data-costume', next);
    localStorage.setItem('kcb_costume', next);
    updateCostumeButtonText();
  });

  document.getElementById('btn-lang-toggle')?.addEventListener('click', () => {
    const next = currentLang === 'en' ? 'zh-CN' : 'en';
    switchLanguage(next);
  });

  document.getElementById('playground-prompt')?.addEventListener('input', (e) => {
    e.target.dataset.edited = '1';
  });

  document.getElementById('btn-live-fetch')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-live-fetch');
    btn.disabled = true;
    showToast(t('toast.fetchingLive'), 'info');
    try {
      const res = await fetch('/api/models/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast(t('toast.fetchFail', { error: data.error || `HTTP ${res.status}` }), 'error');
      } else {
        showToast(t('toast.fetchSuccess', { count: data.modelCount }), 'success');
        await loadModels(true);
        refreshStatus();
      }
    } catch (err) {
      showToast(t('toast.fetchFail', { error: err.message }), 'error');
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('btn-open-effort-modal')?.addEventListener('click', () => openEffortModal());
  document.getElementById('btn-close-effort-modal')?.addEventListener('click', closeEffortModal);
  document.getElementById('btn-cancel-effort')?.addEventListener('click', closeEffortModal);
  document.getElementById('btn-save-effort')?.addEventListener('click', saveEffortSettings);

  document.getElementById('btn-takeover-port')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-takeover-port');
    btn.disabled = true;
    const disableLegacyAutostart = !!document.getElementById('chk-disable-legacy-autostart')?.checked;
    showToast(t('toast.takingOver'), 'info');
    await startProxyWithOptions({ takeover: true, disableLegacyAutostart });
    btn.disabled = false;
  });

  document.getElementById('btn-switch-free-port')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-switch-free-port');
    const port = Number(btn.getAttribute('data-free-port') || 3458);
    btn.disabled = true;
    showToast(t('toast.switchingPort', { port }), 'info');
    await startProxyWithOptions({ port });
    btn.disabled = false;
  });

  document.getElementById('btn-create-shortcuts')?.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/create-shortcuts', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(t('toast.shortcutsOk', { items: data.created.join(', ') }), 'success');
      } else {
        showToast(t('toast.shortcutsFail', { error: data.reason || data.error || 'Unsupported platform' }), 'error');
      }
    } catch (err) {
      showToast(t('toast.shortcutsFail', { error: err.message }), 'error');
    }
  });

  document.getElementById('btn-switch-kiro')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-switch-kiro');
    btn.disabled = true;
    showToast(t('toast.switchingKiro'), 'info');
    try {
      const res = await fetch('/api/switch-kiro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang: currentLang }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(t('toast.switchSuccess', { count: data.desktop?.modelCount || 0 }), 'success');
        refreshStatus();
        loadModels(true);
      } else {
        showToast(t('toast.switchFail', { error: data.error || `HTTP ${res.status}` }), 'error');
        refreshStatus();
      }
    } catch (err) {
      showToast(t('toast.switchFail', { error: err.message }), 'error');
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('btn-restore-original')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-restore-original');
    btn.disabled = true;
    showToast(t('toast.restoring'), 'info');
    try {
      const res = await fetch('/api/restore-original', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(t('toast.restoreSuccess'), 'success');
        refreshStatus();
      } else {
        showToast(t('toast.restoreFail', { error: data.error || `HTTP ${res.status}` }), 'error');
      }
    } catch (err) {
      showToast(t('toast.restoreFail', { error: err.message }), 'error');
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('btn-sync-models')?.addEventListener('click', async () => {
    showToast(t('toast.syncingModels'), 'info');
    try {
      const res = await fetch('/api/sync-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang: currentLang }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(t('toast.syncSuccess', { count: data.modelCount }), 'success');
        refreshStatus();
      } else {
        showToast(t('toast.syncFail', { error: data.error || `HTTP ${res.status}` }), 'error');
      }
    } catch (err) {
      showToast(t('toast.syncFail', { error: err.message }), 'error');
    }
  });

  document.getElementById('btn-toggle-proxy')?.addEventListener('click', async () => {
    if (!lastStatusData?.proxy?.running) {
      await startProxyWithOptions({});
      return;
    }
    try {
      const res = await fetch('/api/stop-proxy', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) showToast(t('toast.stopSuccess'), 'success');
      else showToast(t('toast.stopFail', { error: data.error || `HTTP ${res.status}` }), 'error');
      refreshStatus();
    } catch (err) {
      showToast(t('toast.stopFail', { error: err.message }), 'error');
    }
  });

  document.getElementById('playground-model')?.addEventListener('change', updatePlaygroundEffort);

  document.getElementById('btn-run-test')?.addEventListener('click', async () => {
    const model = document.getElementById('playground-model')?.value;
    const prompt = document.getElementById('playground-prompt')?.value || '';
    const effortEl = document.getElementById('playground-effort');
    const effort = effortEl && !effortEl.disabled && effortEl.value ? effortEl.value : undefined;
    const resultBox = document.getElementById('playground-result');
    const btn = document.getElementById('btn-run-test');

    if (!prompt.trim()) return;
    btn.disabled = true;
    if (resultBox) resultBox.textContent = t('playground.sending', { model, effort: effort || 'N/A' });

    try {
      const payload = { model, prompt };
      if (effort) payload.effort = effort;
      const res = await fetch('/api/test-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        if (resultBox) resultBox.textContent = `[Error] ${data.error?.message || JSON.stringify(data.error || data)}`;
        showToast(t('toast.testFail'), 'error');
      } else {
        const reply = data.content?.[0]?.text || JSON.stringify(data.content, null, 2);
        if (resultBox) resultBox.textContent = reply;
        showToast(t('toast.testOk'), 'success');
      }
    } catch (err) {
      if (resultBox) resultBox.textContent = `[Network Error] ${err.message}`;
    } finally {
      btn.disabled = false;
      refreshLogs();
      refreshStatus();
    }
  });

  document.getElementById('btn-refresh-logs')?.addEventListener('click', refreshLogs);
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadLocale(resolveInitialLang());
  initCostumeMode();
  applyStaticTranslations();
  renderIcons();
  setupEvents();
  await refreshStatus();
  await loadModels();
  await refreshLogs();

  setInterval(() => {
    refreshStatus();
    refreshLogs();
  }, 3000);
});
