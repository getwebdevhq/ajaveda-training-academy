/* ==========================================================================
   AJAVEDA TRAINING ACADEMY — Application Controller
   Handles: Navigation, Search (Command Palette + Inline), Data Table with
   Pagination, Detail Drawer, Bento Dashboard, & Preview Cards
   ========================================================================== */

(function () {
  'use strict';

  const D = window.AJAVEDA_ACADEMY_DATA;
  if (!D) { console.error('Data not loaded'); return; }

  // ── Volume color map ──
  const VOL_COLORS = { v1:'#E8793A', v2:'#6D9FE8', v3:'#9B6DEA', v4:'#E86D8A', v5:'#E8C76D', v6:'#5BC78F', v7:'#6DB5E8' };
  const VOL_NAMES  = { v1:'Volume 1 · Diabetes Masterbook', v2:'Volume 2 · Blood Group Guide', v3:'Volume 3 · Objection Playbook', v4:'Volume 4 · BAMS Certification', v5:'Volume 5 · Telecaller Guide', v6:'Volume 6 · AI Prompts & FAQs', v7:'Volume 7 · Manager KPIs' };

  // ── Deep full-text search index ──
  // Recursively extract every string & number value from an object tree
  // so that ANY keyword in any nested field is searchable.
  const ALL_RECORDS = [];

  function deepTextExtract(obj) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    if (typeof obj === 'number') return String(obj);
    if (Array.isArray(obj)) return obj.map(deepTextExtract).join(' ');
    if (typeof obj === 'object') return Object.values(obj).map(deepTextExtract).join(' ');
    return '';
  }

  function buildIndex() {
    Object.keys(D.volumes).forEach(volId => {
      const vol = D.volumes[volId];
      const data = vol.data;
      const volLabel = VOL_NAMES[volId] || volId;

      if (Array.isArray(data)) {
        data.forEach(rec => {
          ALL_RECORDS.push(normalizeRecord(rec, volId, volLabel));
        });
      } else {
        // V4 — Exam questions
        if (data.certification_exam_questions) {
          data.certification_exam_questions.forEach(q => {
            ALL_RECORDS.push(makeRecord(q.q_id, volId, 'BAMS Exam Question', q.question, '', '', q, volLabel));
          });
        }
        // V5 — Teleconsultation steps
        if (data.teleconsultation_steps) {
          data.teleconsultation_steps.forEach(s => {
            ALL_RECORDS.push(makeRecord(`TC-STEP-${s.step}`, volId, s.name, s.goal, '', '', s, volLabel));
          });
        }
        // V5 — WhatsApp scripts
        if (data.whatsapp_script_library) {
          data.whatsapp_script_library.forEach((s, i) => {
            ALL_RECORDS.push(makeRecord(`WA-SCRIPT-${i + 1}`, volId, 'WhatsApp Script — ' + s.scenario, s.template.substring(0, 200), '', '', s, volLabel));
          });
        }
        // V6 — FAQs
        if (data.faqs) {
          data.faqs.forEach(f => {
            ALL_RECORDS.push(makeRecord(f.faq_id, volId, f.category || 'FAQ', f.question, '', '', f, volLabel));
          });
        }
        // V7 — KPIs
        if (data.kpi_metrics) {
          data.kpi_metrics.forEach((m, i) => {
            ALL_RECORDS.push(makeRecord(`KPI-${i + 1}`, volId, m.metric, m.description, '', '', m, volLabel));
          });
        }
      }
    });
    console.log(`Search index built: ${ALL_RECORDS.length} records, full-text across all nested fields.`);
  }

  function makeRecord(id, volId, category, preview, bloodGroup, difficulty, raw, volLabel) {
    // Build exhaustive search text from every value in the raw object
    const searchText = [id, category, preview, bloodGroup, difficulty, volLabel, deepTextExtract(raw)].join(' ').toLowerCase();
    return { id, volume: volId, category, preview, bloodGroup, difficulty, raw, searchText };
  }

  function normalizeRecord(rec, volId, volLabel) {
    const id = rec.scenario_id || rec.q_id || '';
    const category = rec.category || '';
    const preview = rec.patient_opening || rec.patient_dialogue || rec.question || rec.answer || '';
    const bloodGroup = rec.patient_persona?.blood_group || '';
    const difficulty = rec.difficulty || '';
    // Build exhaustive search text from ALL nested fields
    const searchText = [id, category, preview, bloodGroup, difficulty, volLabel, deepTextExtract(rec)].join(' ').toLowerCase();
    return { id, volume: volId, category, preview, bloodGroup, difficulty, raw: rec, searchText };
  }

  buildIndex();

  // ═══════════════════════════════════════════════════════════════════
  // DOM REFERENCES
  // ═══════════════════════════════════════════════════════════════════
  const $  = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);

  const cmdOverlay  = $('#cmd-overlay');
  const cmdInput    = $('#cmd-input');
  const cmdResults  = $('#cmd-results');
  const searchTrig  = $('#search-trigger');

  const drawerOverlay = $('#drawer-overlay');
  const drawerBadge   = $('#drawer-badge');
  const drawerVolTag  = $('#drawer-vol-tag');
  const drawerBody    = $('#drawer-body');
  const drawerClose   = $('#drawer-close');

  const sidebarLinks = $$('.sidebar-link');
  const filterBG     = $('#filter-bg');
  const filterDiff   = $('#filter-diff');

  const viewDashboard = $('#view-dashboard');
  const viewTable     = $('#view-table');
  const tableTitle    = $('#table-title');
  const tableDesc     = $('#table-desc');
  const tableBody     = $('#table-body');
  const tableSearch   = $('#table-search');
  const resultCount   = $('#result-count');
  const pagination    = $('#pagination');
  const previewGrid   = $('#preview-grid');
  const themeToggleBtn = $('#theme-toggle');
  const themeLabel     = $('.theme-mode-label');

  // State
  let currentView = 'dashboard';
  let currentVolFilter = '';
  let currentBG = '';
  let currentDiff = '';
  let currentTableSearch = '';
  let tablePage = 0;
  const PAGE_SIZE = 30;

  // ═══════════════════════════════════════════════════════════════════
  // INITIALIZATION
  // ═══════════════════════════════════════════════════════════════════
  init();

  function init() {
    initTheme();
    renderDashboard();
    bindEvents();
    animateRingChart();
  }

  function initTheme() {
    const savedTheme = localStorage.getItem('ajaveda_theme');
    if (savedTheme === 'day') {
      document.body.classList.add('day-mode');
      if (themeLabel) themeLabel.textContent = 'Night Mode';
    } else {
      document.body.classList.remove('day-mode');
      if (themeLabel) themeLabel.textContent = 'Day Mode';
    }
  }

  function toggleTheme() {
    const isDay = document.body.classList.toggle('day-mode');
    localStorage.setItem('ajaveda_theme', isDay ? 'day' : 'night');
    if (themeLabel) themeLabel.textContent = isDay ? 'Night Mode' : 'Day Mode';
  }

  function bindEvents() {
    // Theme Toggle
    if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);

    // Sidebar
    sidebarLinks.forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        const view = link.dataset.view;
        setActiveLink(link);
        navigateTo(view);
      });
    });

    // Bento stat cards
    $$('.bento-stat').forEach(card => {
      card.addEventListener('click', () => {
        const v = card.dataset.view;
        if (v) {
          setActiveLinkByView(v);
          navigateTo(v);
        }
      });
    });

    // Command Palette
    searchTrig.addEventListener('click', openCmd);
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); openCmd(); }
      if (e.key === 'Escape') { closeCmd(); closeDrawer(); }
    });
    cmdOverlay.addEventListener('click', e => { if (e.target === cmdOverlay) closeCmd(); });
    cmdInput.addEventListener('input', () => runCmdSearch(cmdInput.value));

    // Drawer
    drawerClose.addEventListener('click', closeDrawer);
    drawerOverlay.addEventListener('click', e => { if (e.target === drawerOverlay) closeDrawer(); });

    // Filters
    filterBG.addEventListener('change', () => { currentBG = filterBG.value; if (currentView !== 'dashboard') renderTable(); });
    filterDiff.addEventListener('change', () => { currentDiff = filterDiff.value; if (currentView !== 'dashboard') renderTable(); });

    // Table search
    tableSearch.addEventListener('input', () => { currentTableSearch = tableSearch.value.toLowerCase().trim(); tablePage = 0; renderTable(); });
  }

  // ═══════════════════════════════════════════════════════════════════
  // NAVIGATION
  // ═══════════════════════════════════════════════════════════════════
  function navigateTo(view) {
    currentView = view;
    tablePage = 0;
    currentTableSearch = '';
    if (tableSearch) tableSearch.value = '';

    if (view === 'dashboard') {
      viewDashboard.style.display = '';
      viewTable.style.display = 'none';
    } else {
      viewDashboard.style.display = 'none';
      viewTable.style.display = '';
      currentVolFilter = (view === 'all-scenarios') ? '' : view;

      const name = (view === 'all-scenarios') ? 'All Scenarios' : (VOL_NAMES[view] || view);
      tableTitle.textContent = name;
      tableDesc.textContent = (view === 'all-scenarios')
        ? 'Browse and search the complete training database'
        : `${D.volumes[view]?.description || ''}`;

      renderTable();
    }
  }

  function setActiveLink(el) {
    sidebarLinks.forEach(l => l.classList.remove('active'));
    el.classList.add('active');
  }

  function setActiveLinkByView(v) {
    sidebarLinks.forEach(l => {
      l.classList.toggle('active', l.dataset.view === v);
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  // DASHBOARD
  // ═══════════════════════════════════════════════════════════════════
  function renderDashboard() {
    // Featured preview cards — mix from different volumes
    const featured = [];
    const picks = [
      { vol: 'v1', idx: 0 }, { vol: 'v1', idx: 42 }, { vol: 'v2', idx: 5 },
      { vol: 'v3', idx: 0 }, { vol: 'v3', idx: 51 }, { vol: 'v2', idx: 100 },
    ];

    picks.forEach(p => {
      const rec = ALL_RECORDS.find(r => r.volume === p.vol && ALL_RECORDS.indexOf(r) >= p.idx);
      if (rec) featured.push(rec);
    });

    // Fill remaining from random mix if needed
    if (featured.length < 6) {
      for (let i = 0; i < ALL_RECORDS.length && featured.length < 6; i += 137) {
        if (!featured.includes(ALL_RECORDS[i])) featured.push(ALL_RECORDS[i]);
      }
    }

    previewGrid.innerHTML = featured.map(r => buildPreviewCard(r)).join('');

    // Attach click handlers
    previewGrid.querySelectorAll('.preview-card').forEach((card, idx) => {
      card.addEventListener('click', () => openDrawer(featured[idx]));
    });
  }

  function buildPreviewCard(r) {
    const color = VOL_COLORS[r.volume] || '#888';
    const diffClass = r.difficulty ? `diff-${r.difficulty.toLowerCase()}` : '';
    return `
      <div class="preview-card">
        <div class="preview-card-top">
          <span class="preview-id">${esc(r.id)}</span>
          ${r.difficulty ? `<span class="preview-diff ${diffClass}">${esc(r.difficulty)}</span>` : ''}
        </div>
        <p class="preview-category">${esc(r.category)}</p>
        <p class="preview-excerpt">${esc(r.preview.substring(0, 160))}</p>
        <div class="preview-card-bottom">
          <span class="preview-vol-dot" style="background:${color}"></span>
          <span class="preview-vol-label">${esc(VOL_NAMES[r.volume] || r.volume)}</span>
          ${r.bloodGroup ? `<span class="preview-bg-tag">${esc(r.bloodGroup)}</span>` : ''}
        </div>
      </div>`;
  }

  // ═══════════════════════════════════════════════════════════════════
  // DATA TABLE
  // ═══════════════════════════════════════════════════════════════════
  function getFilteredRecords() {
    return ALL_RECORDS.filter(r => {
      if (currentVolFilter && r.volume !== currentVolFilter) return false;
      if (currentBG && r.bloodGroup !== currentBG) return false;
      if (currentDiff && r.difficulty !== currentDiff) return false;
      if (currentTableSearch) {
        // Full-text search across the pre-computed deep index
        if (!r.searchText.includes(currentTableSearch)) return false;
      }
      return true;
    });
  }

  function renderTable() {
    const filtered = getFilteredRecords();
    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    if (tablePage >= totalPages) tablePage = Math.max(0, totalPages - 1);

    const pageSlice = filtered.slice(tablePage * PAGE_SIZE, (tablePage + 1) * PAGE_SIZE);

    resultCount.textContent = `${filtered.length} result${filtered.length !== 1 ? 's' : ''}`;

    tableBody.innerHTML = pageSlice.map(r => {
      const color = VOL_COLORS[r.volume] || '#888';
      const diffClass = r.difficulty ? `diff-${r.difficulty.toLowerCase()}` : '';
      return `
        <tr data-rid="${ALL_RECORDS.indexOf(r)}">
          <td class="td-id">${esc(r.id)}</td>
          <td class="td-category">${esc(r.category)}</td>
          <td class="td-preview">${esc(r.preview.substring(0, 120))}</td>
          <td class="td-bg" style="color:${color}">${esc(r.bloodGroup || '—')}</td>
          <td><span class="td-diff ${diffClass}">${esc(r.difficulty || '—')}</span></td>
        </tr>`;
    }).join('');

    // Click rows to open detail
    tableBody.querySelectorAll('tr').forEach(tr => {
      tr.addEventListener('click', () => {
        const idx = parseInt(tr.dataset.rid, 10);
        if (ALL_RECORDS[idx]) openDrawer(ALL_RECORDS[idx]);
      });
    });

    // Pagination
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    if (totalPages <= 1) { pagination.innerHTML = ''; return; }

    let html = `<button class="page-btn ${tablePage === 0 ? 'disabled' : ''}" data-p="prev">← Prev</button>`;

    const maxVisible = 7;
    let start = Math.max(0, tablePage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible);
    if (end - start < maxVisible) start = Math.max(0, end - maxVisible);

    for (let i = start; i < end; i++) {
      html += `<button class="page-btn ${i === tablePage ? 'active' : ''}" data-p="${i}">${i + 1}</button>`;
    }

    html += `<button class="page-btn ${tablePage >= totalPages - 1 ? 'disabled' : ''}" data-p="next">Next →</button>`;
    pagination.innerHTML = html;

    pagination.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.p;
        if (p === 'prev') tablePage = Math.max(0, tablePage - 1);
        else if (p === 'next') tablePage = Math.min(totalPages - 1, tablePage + 1);
        else tablePage = parseInt(p, 10);
        renderTable();
        document.querySelector('.table-container')?.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  // COMMAND PALETTE SEARCH
  // ═══════════════════════════════════════════════════════════════════
  function openCmd() {
    cmdOverlay.classList.add('open');
    cmdInput.value = '';
    cmdInput.focus();
    renderCmdEmpty();
  }

  function closeCmd() { cmdOverlay.classList.remove('open'); }

  function renderCmdEmpty() {
    cmdResults.innerHTML = `
      <div class="cmd-empty-state">
        <p class="cmd-hint">Type to search across <strong>1,706</strong> clinical training records</p>
        <div class="cmd-shortcuts">
          <span><kbd>↑↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>ESC</kbd> Close</span>
        </div>
      </div>`;
  }

  function runCmdSearch(query) {
    const q = query.toLowerCase().trim();
    if (!q) { renderCmdEmpty(); return; }

    // Full-text search across the pre-computed deep index
    const matches = ALL_RECORDS.filter(r => r.searchText.includes(q)).slice(0, 25);

    if (!matches.length) {
      cmdResults.innerHTML = `<div class="cmd-empty-state"><p class="cmd-hint">No results for "<strong>${esc(query)}</strong>"</p></div>`;
      return;
    }

    // Group by volume
    const grouped = {};
    matches.forEach(r => {
      if (!grouped[r.volume]) grouped[r.volume] = [];
      grouped[r.volume].push(r);
    });

    let html = '';
    Object.keys(grouped).forEach(vol => {
      html += `<p class="cmd-result-group-label">${esc(VOL_NAMES[vol] || vol)}</p>`;
      grouped[vol].forEach(r => {
        const color = VOL_COLORS[r.volume] || '#888';
        // Find the best context snippet containing the query
        const snippet = findContextSnippet(r.searchText, q);
        html += `
          <div class="cmd-result-item" data-rid="${ALL_RECORDS.indexOf(r)}">
            <span class="cmd-result-dot" style="background:${color}"></span>
            <div class="cmd-result-content">
              <p class="cmd-result-title">${highlightMatch(r.category || r.id, q)}</p>
              <p class="cmd-result-sub">${highlightMatch(snippet, q)}</p>
            </div>
            <span class="cmd-result-badge">${esc(r.id)}</span>
          </div>`;
      });
    });

    cmdResults.innerHTML = html;

    // Click handlers
    cmdResults.querySelectorAll('.cmd-result-item').forEach(item => {
      item.addEventListener('click', () => {
        const idx = parseInt(item.dataset.rid, 10);
        closeCmd();
        if (ALL_RECORDS[idx]) openDrawer(ALL_RECORDS[idx]);
      });
    });
  }

  function highlightMatch(text, query) {
    if (!query) return esc(text);
    const escaped = esc(text);
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return escaped.replace(regex, '<mark style="background:rgba(232,121,58,0.25);color:#F0A060;border-radius:2px;padding:0 1px;">$1</mark>');
  }

  // ═══════════════════════════════════════════════════════════════════
  // DETAIL DRAWER
  // ═══════════════════════════════════════════════════════════════════
  function openDrawer(record) {
    drawerOverlay.classList.add('open');
    drawerBadge.textContent = record.id;
    drawerVolTag.textContent = VOL_NAMES[record.volume] || record.volume;
    drawerBody.innerHTML = buildDrawerContent(record);
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawerOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function buildDrawerContent(record) {
    const raw = record.raw;
    let html = '';

    // Patient Persona (V1, V2)
    if (raw.patient_persona) {
      const p = raw.patient_persona;
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">Patient Persona</p>
          <div class="drawer-meta-grid">
            <div class="drawer-meta-item"><p class="drawer-meta-key">Age / Gender</p><p class="drawer-meta-val">${p.age}y ${p.gender}</p></div>
            <div class="drawer-meta-item"><p class="drawer-meta-key">Blood Group</p><p class="drawer-meta-val">${esc(p.blood_group)}</p></div>
            <div class="drawer-meta-item"><p class="drawer-meta-key">Fasting Sugar</p><p class="drawer-meta-val">${esc(p.fasting_sugar)}</p></div>
            <div class="drawer-meta-item"><p class="drawer-meta-key">HbA1c</p><p class="drawer-meta-val">${esc(p.hba1c)}</p></div>
            <div class="drawer-meta-item"><p class="drawer-meta-key">Medications</p><p class="drawer-meta-val">${esc(p.medications)}</p></div>
            <div class="drawer-meta-item"><p class="drawer-meta-key">Duration</p><p class="drawer-meta-val">${p.duration_years}y</p></div>
          </div>
        </div>`;
    }

    // Patient Opening / Dialogue
    const dialogue = raw.patient_opening || raw.patient_dialogue || '';
    if (dialogue) {
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">Patient Dialogue</p>
          <div class="drawer-quote">"${esc(dialogue)}"</div>
        </div>`;
    }

    // Consultation Flow Steps
    if (raw.ideal_consultation_flow) {
      html += `<div class="drawer-section"><p class="drawer-section-label">Ideal Consultation Flow</p>`;
      raw.ideal_consultation_flow.forEach(step => {
        html += `
          <div class="drawer-flow-step">
            <div class="drawer-flow-step-head">
              <span class="drawer-step-num">${step.step}</span>
              <span class="drawer-step-phase">${esc(step.phase)}</span>
            </div>
            <p class="drawer-step-dialogue">${esc(step.dialogue)}</p>
            <p class="drawer-step-rationale">${esc(step.clinical_rationale)}</p>
          </div>`;
      });
      html += `</div>`;
    }

    // Best Response (V3)
    if (raw.best_response) {
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">Best Response</p>
          <div class="drawer-quote">${esc(raw.best_response)}</div>
        </div>`;
      if (raw.common_mistakes_to_avoid) {
        html += `
          <div class="drawer-section">
            <p class="drawer-section-label">Common Mistake to Avoid</p>
            <div class="drawer-quote" style="border-left-color:#E86D8A;">${esc(raw.common_mistakes_to_avoid)}</div>
          </div>`;
      }
      if (raw.closing_technique) {
        html += `
          <div class="drawer-section">
            <p class="drawer-section-label">Closing Technique</p>
            <div class="drawer-quote" style="border-left-color:#5BC78F;">${esc(raw.closing_technique)}</div>
          </div>`;
      }
    }

    // BAMS Exam (V4)
    if (raw.question && raw.options) {
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">Exam Question</p>
          <div class="drawer-quote">${esc(raw.question)}</div>
        </div>
        <div class="drawer-section">
          <p class="drawer-section-label">Options</p>`;
      raw.options.forEach(opt => {
        const isCorrect = opt.startsWith(raw.correct_answer + ')');
        html += `<div class="drawer-flow-step" style="${isCorrect ? 'border-color:#5BC78F;background:rgba(91,199,143,0.05);' : ''}">
          <p style="font-size:0.82rem;color:${isCorrect ? '#5BC78F' : 'var(--text-secondary)'};">${esc(opt)}</p>
        </div>`;
      });
      if (raw.clinical_explanation) {
        html += `<p class="drawer-section-label" style="margin-top:0.75rem;">Clinical Explanation</p>
          <div class="drawer-quote" style="border-left-color:#5BC78F;">${esc(raw.clinical_explanation)}</div>`;
      }
      html += `</div>`;
    }

    // FAQ (V6)
    if (raw.faq_id && raw.answer) {
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">Question</p>
          <div class="drawer-quote">${esc(raw.question)}</div>
        </div>
        <div class="drawer-section">
          <p class="drawer-section-label">Answer</p>
          <div class="drawer-quote" style="border-left-color:#5BC78F;">${esc(raw.answer)}</div>
        </div>`;
    }

    // WhatsApp Script (V5)
    if (raw.template && raw.scenario) {
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">WhatsApp Script — ${esc(raw.scenario)}</p>
          <pre style="background:var(--bg-2);border:1px solid var(--border-subtle);border-radius:8px;padding:1rem;font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);white-space:pre-wrap;line-height:1.6;">${esc(raw.template)}</pre>
        </div>`;
    }

    // Telecaller Step (V5)
    if (raw.step && raw.goal && !raw.template) {
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">Teleconsultation Step ${raw.step}</p>
          <div class="drawer-flow-step">
            <div class="drawer-flow-step-head">
              <span class="drawer-step-num">${raw.step}</span>
              <span class="drawer-step-phase">${esc(raw.name)}</span>
            </div>
            <p class="drawer-step-dialogue">${esc(raw.goal)}</p>
          </div>
        </div>`;
    }

    // KPI (V7)
    if (raw.metric && raw.target) {
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">KPI Metric</p>
          <div class="drawer-meta-grid">
            <div class="drawer-meta-item"><p class="drawer-meta-key">Metric</p><p class="drawer-meta-val">${esc(raw.metric)}</p></div>
            <div class="drawer-meta-item"><p class="drawer-meta-key">Target</p><p class="drawer-meta-val">${esc(raw.target)}</p></div>
          </div>
        </div>
        <div class="drawer-section">
          <p class="drawer-section-label">Description</p>
          <div class="drawer-quote" style="border-left-color:#6DB5E8;">${esc(raw.description)}</div>
        </div>`;
    }

    // Compliance Note
    if (raw.compliance_note) {
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">Compliance Note</p>
          <div class="drawer-quote" style="border-left-color:#E86D8A;">${esc(raw.compliance_note)}</div>
        </div>`;
    }

    // Recommended Regimen
    if (raw.recommended_regimen) {
      const reg = raw.recommended_regimen;
      html += `
        <div class="drawer-section">
          <p class="drawer-section-label">Recommended Regimen</p>
          <div class="drawer-meta-grid">
            <div class="drawer-meta-item"><p class="drawer-meta-key">Stack</p><p class="drawer-meta-val">${esc(reg.stack_name)}</p></div>
            <div class="drawer-meta-item"><p class="drawer-meta-key">Duration</p><p class="drawer-meta-val">${esc(reg.duration)}</p></div>
            <div class="drawer-meta-item"><p class="drawer-meta-key">Monthly Price</p><p class="drawer-meta-val">₹${reg.monthly_price_inr}</p></div>
            <div class="drawer-meta-item"><p class="drawer-meta-key">Dosage</p><p class="drawer-meta-val">${esc(reg.dosage_instructions)}</p></div>
          </div>
        </div>`;
    }

    return html || '<p style="color:var(--text-tertiary);padding:2rem;text-align:center;">No additional detail available.</p>';
  }

  // ═══════════════════════════════════════════════════════════════════
  // RING CHART ANIMATION
  // ═══════════════════════════════════════════════════════════════════
  function animateRingChart() {
    const total = 1706;
    const circumference = 2 * Math.PI * 52; // ≈ 327
    const segments = [
      { el: '.ring-v1', count: 450, offset: 0 },
      { el: '.ring-v2', count: 400 },
      { el: '.ring-v3', count: 500 },
      { el: '.ring-v6', count: 300 },
    ];

    let cumulativeOffset = 0;
    segments.forEach(seg => {
      const len = (seg.count / total) * circumference;
      const el = document.querySelector(seg.el);
      if (el) {
        setTimeout(() => {
          el.style.transition = 'stroke-dasharray 0.8s ease';
          el.style.strokeDasharray = `${len} ${circumference}`;
          el.style.strokeDashoffset = -cumulativeOffset;
        }, 100);
      }
      cumulativeOffset += len;
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  // UTILITIES
  // ═══════════════════════════════════════════════════════════════════
  function esc(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // Extract a context snippet around the first occurrence of the query in the full text
  function findContextSnippet(fullText, query) {
    const idx = fullText.indexOf(query);
    if (idx < 0) return fullText.substring(0, 80);
    const windowSize = 80;
    const start = Math.max(0, idx - 25);
    const end = Math.min(fullText.length, idx + query.length + windowSize - 25);
    let snippet = fullText.substring(start, end);
    if (start > 0) snippet = '…' + snippet;
    if (end < fullText.length) snippet = snippet + '…';
    return snippet;
  }
})();
