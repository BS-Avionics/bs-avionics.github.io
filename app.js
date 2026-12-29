(() => {
  'use strict';

  const VALID_TABS = ['flasher', 'wiring', 'guide'];

  const DEMO_DATA = {
    updatedAt: '2026-12-28T18:45:00Z',
    comingSoon: {
      title: 'Demnächst: Weitere Boards & Produkte',
      text: 'Zukünftige BS-Avionics Boards (z. B. HW v1.1 oder weitere Sensoren) erscheinen automatisch in der Auswahl oben, sobald sie in firmware/releases.json veröffentlicht werden.'
    },
    products: [
      {
        id: 'bs-logger',
        name: 'BS Logger',
        description: 'CRSF & Jeti Dual-GPS Telemetrie- & Flugdaten-Logger',
        boards: [
          {
            id: 'hw-v1.0',
            name: 'HW v1.0 (ESP32-S3 SuperMini)',
            chip: 'ESP32-S3',
            description: '45 × 20 mm · 4-Pin JST-GH 1.25 mm',
            releases: [
              {
                version: 'v0.1.0-beta.2',
                channel: 'beta',
                date: '2026-12-28T18:45:00Z',
                gitSha: 'a4f9c21',
                manifest: 'firmware/bs-logger/hw-v1.0/v0.1.0-beta.2/manifest.json',
                otaBin: 'firmware/bs-logger/hw-v1.0/v0.1.0-beta.2/bs-logger_hw-v1.0_v0.1.0-beta.2_ota.bin',
                otaSize: 1071616,
                otaSha256: '4b8f7e1c2a9d03e6b5418c7d2f9a3e0b6c1d4f8a92e5b7c0d3f1a6e8b9c4d201',
                factoryBin: 'firmware/bs-logger/hw-v1.0/v0.1.0-beta.2/bs-logger_hw-v1.0_v0.1.0-beta.2_usb_factory.bin',
                factorySize: 1137152,
                notes: [
                  '- Dual-GPS Diversity Umschaltung geglättet und HDOP-Gewichtung verbessert.',
                  '- ESCape32 Full-Duplex Telemetrie-Parser für rev 17+ stabilisiert.',
                  '- WebUI Setup-Tab: Backup-Export (/api/backup) enthält nun Board-Revision & Git-Hash.'
                ].join('\n')
              },
              {
                version: 'v0.1.0-beta.1',
                channel: 'beta',
                date: '2026-12-20T14:10:00Z',
                gitSha: '7c31b08',
                manifest: 'firmware/bs-logger/hw-v1.0/v0.1.0-beta.1/manifest.json',
                otaBin: 'firmware/bs-logger/hw-v1.0/v0.1.0-beta.1/bs-logger_hw-v1.0_v0.1.0-beta.1_ota.bin',
                otaSize: 1054208,
                otaSha256: '9e2c1a7f5d8b4031c6e9a2d5f8b3c1074a6d9e2f5b8c0a1d4e7f9b2c5a8d1034',
                factoryBin: 'firmware/bs-logger/hw-v1.0/v0.1.0-beta.1/bs-logger_hw-v1.0_v0.1.0-beta.1_usb_factory.bin',
                factorySize: 1119744,
                notes: [
                  '- Erstes öffentliches Beta-Release für BS Logger HW v1.0 (ESP32-S3 SuperMini).',
                  '- ExpressLRS CRSF (420k) & Jeti EX Bus (125k 1-Wire) Unterstützung.',
                  '- Web-OTA über 192.168.4.1 mit Arm-Sperre und 60 s Werkbank-Fallback.'
                ].join('\n')
              }
            ]
          }
        ]
      }
    ]
  };

  const state = {
    isDemo: false,
    data: null,
    selectedProductId: null,
    selectedBoardId: null,
    selectedChannel: 'all',
    selectedVersion: null
  };

  const els = {
    statusPill: document.getElementById('statusPill'),
    statusPillText: document.getElementById('statusPillText'),
    tabButtons: Array.from(document.querySelectorAll('.tab-btn[data-tab]')),
    tabPanels: Array.from(document.querySelectorAll('.tab-panel[data-panel]')),
    demoBanner: document.getElementById('demoBanner'),
    exitDemoLink: document.getElementById('exitDemoLink'),
    errorBanner: document.getElementById('errorBanner'),
    errorBannerText: document.getElementById('errorBannerText'),
    retryLoadBtn: document.getElementById('retryLoadBtn'),
    emptyState: document.getElementById('emptyState'),
    flasherContent: document.getElementById('flasherContent'),
    controlsGrid: document.querySelector('.controls-grid'),
    productField: document.getElementById('productField'),
    productSelect: document.getElementById('productSelect'),
    productSummary: document.getElementById('productSummary'),
    singleProductBadge: document.getElementById('singleProductBadge'),
    boardSelect: document.getElementById('boardSelect'),
    channelButtons: Array.from(document.querySelectorAll('#channelFilterGroup .pill-btn')),
    versionSelect: document.getElementById('versionSelect'),
    noChannelMatch: document.getElementById('noChannelMatch'),
    resetChannelBtn: document.getElementById('resetChannelBtn'),
    releaseDetails: document.getElementById('releaseDetails'),
    releaseVersionTitle: document.getElementById('releaseVersionTitle'),
    releaseChannelBadge: document.getElementById('releaseChannelBadge'),
    releaseTargetChip: document.getElementById('releaseTargetChip'),
    releaseCommitChip: document.getElementById('releaseCommitChip'),
    releaseDateChip: document.getElementById('releaseDateChip'),
    releaseNotesBox: document.getElementById('releaseNotesBox'),
    releaseNotesBody: document.getElementById('releaseNotesBody'),
    checksumRow: document.getElementById('checksumRow'),
    releaseSha256: document.getElementById('releaseSha256'),
    copyShaBtn: document.getElementById('copyShaBtn'),
    actionCards: document.getElementById('actionCards'),
    usbFlashBtn: document.getElementById('usbFlashBtn'),
    factoryBinLink: document.getElementById('factoryBinLink'),
    factoryBinSize: document.getElementById('factoryBinSize'),
    otaBinLink: document.getElementById('otaBinLink'),
    otaBinSize: document.getElementById('otaBinSize'),
    otaBinFilename: document.getElementById('otaBinFilename'),
    comingSoonBox: document.getElementById('comingSoonBox'),
    comingSoonTitle: document.getElementById('comingSoonTitle'),
    comingSoonText: document.getElementById('comingSoonText'),
    archiveCountBadge: document.getElementById('archiveCountBadge'),
    archiveTableBody: document.getElementById('archiveTableBody'),
    footerUpdatedAt: document.getElementById('footerUpdatedAt'),
    footerDemoToggle: document.getElementById('footerDemoToggle')
  };

  /* ==================== Helpers ==================== */

  function isDemoParam() {
    const params = new URLSearchParams(window.location.search);
    return params.get('demo') === '1' || params.get('demo') === 'true';
  }

  function normalizeChannel(release) {
    if (release && typeof release.channel === 'string' && release.channel.trim()) {
      const ch = release.channel.trim().toLowerCase();
      return ch === 'stable' ? 'stable' : 'beta';
    }
    if (release && typeof release.prerelease === 'boolean') {
      return release.prerelease ? 'beta' : 'stable';
    }
    const ver = String((release && (release.version || release.tag || release.fwVersion)) || '').toLowerCase();
    if (ver.includes('beta') || ver.includes('alpha') || ver.includes('rc')) {
      return 'beta';
    }
    return 'stable';
  }

  function getReleaseDate(release) {
    return release.date || release.publishedAt || release.releasedAt || null;
  }

  function getReleaseSha(release) {
    const raw = release.gitSha || release.gitHash || release.commit || release.shortSha || '';
    return raw ? String(raw).slice(0, 7) : '';
  }

  function getReleaseChecksum(release) {
    return release.otaSha256 || release.sha256 || release.checksum || '';
  }

  function getOtaSize(release) {
    const val = release.otaSize ?? release.otaBytes ?? release.size ?? null;
    return typeof val === 'number' && Number.isFinite(val) && val > 0 ? val : null;
  }

  function getFactoryBin(release) {
    return release.factoryBin || release.usbFactoryBin || release.usbBin || '';
  }

  function getFactorySize(release) {
    const val = release.factorySize ?? release.usbFactorySize ?? release.usbSize ?? null;
    return typeof val === 'number' && Number.isFinite(val) && val > 0 ? val : null;
  }

  function formatBytes(bytes) {
    if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) {
      return '';
    }
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }
    if (bytes >= 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${bytes} B`;
  }

  function formatDateDe(isoString) {
    if (!isoString) return '—';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return String(isoString);
    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(d);
  }

  function basename(path) {
    if (!path) return '';
    const parts = String(path).split('/');
    return parts[parts.length - 1] || path;
  }

  function compareReleasesDesc(a, b) {
    const da = Date.parse(getReleaseDate(a) || '');
    const db = Date.parse(getReleaseDate(b) || '');
    if (!Number.isNaN(da) && !Number.isNaN(db) && da !== db) {
      return db - da;
    }
    return 0;
  }

  function normalizeDataset(raw) {
    const safe = raw && typeof raw === 'object' ? raw : { updatedAt: null, products: [] };
    const products = Array.isArray(safe.products)
      ? safe.products.map((prod, pIdx) => {
          const boards = Array.isArray(prod.boards)
            ? prod.boards.map((board, bIdx) => {
                const releases = Array.isArray(board.releases)
                  ? board.releases
                      .map((r) => {
                        if (!r) return null;
                        const version = r.version || r.tag || r.fwVersion || '';
                        if (!version) return null;
                        const normalized = { ...r, version };
                        return { ...normalized, channel: normalizeChannel(normalized) };
                      })
                      .filter(Boolean)
                      .sort(compareReleasesDesc)
                  : [];
                return {
                  id: board.id || `board-${bIdx + 1}`,
                  name: board.name || board.id || `Board ${bIdx + 1}`,
                  chip: board.chip || board.chipFamily || 'ESP32-S3',
                  description: board.description || '',
                  releases
                };
              })
            : [];
          return {
            id: prod.id || `product-${pIdx + 1}`,
            name: prod.name || prod.id || `Produkt ${pIdx + 1}`,
            description: prod.description || '',
            boards
          };
        })
      : [];

    return {
      updatedAt: safe.updatedAt || null,
      comingSoon: safe.comingSoon || null,
      products
    };
  }

  function countAllReleases(dataset) {
    if (!dataset || !Array.isArray(dataset.products)) return 0;
    let total = 0;
    for (const p of dataset.products) {
      for (const b of p.boards) {
        total += b.releases.length;
      }
    }
    return total;
  }

  function findLatestOverallRelease(dataset) {
    let latest = null;
    if (!dataset || !Array.isArray(dataset.products)) return null;
    for (const p of dataset.products) {
      for (const b of p.boards) {
        for (const r of b.releases) {
          if (!latest) {
            latest = r;
          } else {
            const curTs = Date.parse(getReleaseDate(r) || '');
            const bestTs = Date.parse(getReleaseDate(latest) || '');
            if (!Number.isNaN(curTs) && (Number.isNaN(bestTs) || curTs > bestTs)) {
              latest = r;
            }
          }
        }
      }
    }
    return latest;
  }

  async function copyText(text, buttonEl) {
    if (!text) return;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_) {
      copied = false;
    }

    if (!copied) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand('copy');
      } catch (_) {
        copied = false;
      }
      document.body.removeChild(ta);
    }

    if (buttonEl) {
      const prev = buttonEl.dataset.prevLabel || buttonEl.textContent.trim();
      buttonEl.dataset.prevLabel = prev;
      buttonEl.textContent = copied ? 'Kopiert!' : 'Fehler';
      clearTimeout(buttonEl._copyTimer);
      buttonEl._copyTimer = setTimeout(() => {
        buttonEl.textContent = buttonEl.dataset.prevLabel || 'Kopieren';
      }, 1600);
    }
  }

  function renderNotes(container, notesText) {
    container.textContent = '';
    const text = String(notesText || '').trim();
    if (!text) return false;

    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let currentList = null;

    for (const line of lines) {
      const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
      if (bulletMatch) {
        if (!currentList) {
          currentList = document.createElement('ul');
          container.appendChild(currentList);
        }
        const li = document.createElement('li');
        li.textContent = bulletMatch[1];
        currentList.appendChild(li);
      } else {
        currentList = null;
        const p = document.createElement('p');
        p.textContent = line;
        container.appendChild(p);
      }
    }
    return true;
  }

  /* ==================== Tabs (Hash-persisted) ==================== */

  function getTabFromHash() {
    const hash = window.location.hash.replace(/^#/, '').toLowerCase();
    return VALID_TABS.includes(hash) ? hash : 'flasher';
  }

  function activateTab(tabId, updateUrl = true) {
    const nextTab = VALID_TABS.includes(tabId) ? tabId : 'flasher';

    for (const btn of els.tabButtons) {
      const active = btn.dataset.tab === nextTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    }

    for (const panel of els.tabPanels) {
      panel.hidden = panel.dataset.panel !== nextTab;
    }

    if (updateUrl) {
      const targetUrl = `${window.location.pathname}${window.location.search}#${nextTab}`;
      if (window.location.hash !== `#${nextTab}`) {
        history.replaceState(null, '', targetUrl);
      }
    }

    updateDemoLinks(nextTab);
  }

  function updateDemoLinks(activeTab) {
    const tab = VALID_TABS.includes(activeTab) ? activeTab : getTabFromHash();
    const basePath = window.location.pathname || './';
    if (els.exitDemoLink) {
      els.exitDemoLink.href = `${basePath}#${tab}`;
    }
    if (els.footerDemoToggle) {
      if (state.isDemo) {
        els.footerDemoToggle.textContent = 'Demo verlassen';
        els.footerDemoToggle.href = `${basePath}#${tab}`;
      } else {
        els.footerDemoToggle.textContent = 'Demo-Modus';
        els.footerDemoToggle.href = `${basePath}?demo=1#${tab}`;
      }
    }
  }

  /* ==================== Rendering ==================== */

  function updateHeaderStatus() {
    els.statusPill.classList.remove('status-pill-ok', 'status-pill-beta', 'status-pill-demo', 'status-pill-muted');

    if (state.isDemo) {
      els.statusPill.classList.add('status-pill-demo');
      els.statusPillText.textContent = 'Demo-Modus';
      return;
    }

    const latest = findLatestOverallRelease(state.data);
    if (!latest) {
      els.statusPill.classList.add('status-pill-muted');
      els.statusPillText.textContent = 'Noch kein Release';
      return;
    }

    if (latest.channel === 'stable') {
      els.statusPill.classList.add('status-pill-ok');
    } else {
      els.statusPill.classList.add('status-pill-beta');
    }
    els.statusPillText.textContent = `Aktuell: ${latest.version}`;
  }

  function updateFooterTimestamp() {
    if (!els.footerUpdatedAt) return;
    if (state.data && state.data.updatedAt) {
      els.footerUpdatedAt.textContent = ` · Stand: ${formatDateDe(state.data.updatedAt)}`;
    } else {
      els.footerUpdatedAt.textContent = '';
    }
  }

  function getSelectedProduct() {
    if (!state.data || !state.data.products.length) return null;
    return state.data.products.find((p) => p.id === state.selectedProductId) || state.data.products[0];
  }

  function getSelectedBoard(product) {
    if (!product || !product.boards.length) return null;
    return product.boards.find((b) => b.id === state.selectedBoardId) || product.boards[0];
  }

  function getFilteredReleases(board) {
    if (!board) return [];
    if (state.selectedChannel === 'all') return board.releases;
    return board.releases.filter((r) => r.channel === state.selectedChannel);
  }

  function renderProductAndBoardSelectors() {
    const products = state.data.products;
    const multipleProducts = products.length > 1;

    els.productField.hidden = !multipleProducts;
    if (els.controlsGrid) {
      els.controlsGrid.classList.toggle('has-product-select', multipleProducts);
    }

    const product = getSelectedProduct();
    state.selectedProductId = product ? product.id : null;

    if (multipleProducts) {
      els.singleProductBadge.hidden = true;
      els.productSelect.textContent = '';
      for (const p of products) {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name;
        opt.selected = p.id === state.selectedProductId;
        els.productSelect.appendChild(opt);
      }
    } else if (product) {
      els.singleProductBadge.hidden = false;
      els.singleProductBadge.textContent = product.name;
    }

    els.productSummary.textContent = (product && product.description) || 'Wähle Board, Kanal und Firmware-Version.';

    const boards = product ? product.boards : [];
    const board = getSelectedBoard(product);
    state.selectedBoardId = board ? board.id : null;

    els.boardSelect.textContent = '';
    for (const b of boards) {
      const opt = document.createElement('option');
      opt.value = b.id;
      opt.textContent = b.name;
      opt.selected = b.id === state.selectedBoardId;
      els.boardSelect.appendChild(opt);
    }
  }

  function renderChannelPills(board) {
    const allCount = board ? board.releases.length : 0;
    const betaCount = board ? board.releases.filter((r) => r.channel === 'beta').length : 0;
    const stableCount = board ? board.releases.filter((r) => r.channel === 'stable').length : 0;

    const labels = {
      all: `Alle (${allCount})`,
      beta: `Beta (${betaCount})`,
      stable: `Stable (${stableCount})`
    };

    for (const btn of els.channelButtons) {
      const ch = btn.dataset.channel;
      const active = ch === state.selectedChannel;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = labels[ch] || btn.textContent;
    }
  }

  function renderVersionSelectAndDetails() {
    const product = getSelectedProduct();
    const board = getSelectedBoard(product);
    renderChannelPills(board);

    const filtered = getFilteredReleases(board);
    els.versionSelect.textContent = '';

    if (!filtered.length) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Keine Version in diesem Kanal';
      els.versionSelect.appendChild(opt);
      els.versionSelect.disabled = true;

      els.noChannelMatch.hidden = false;
      els.releaseDetails.hidden = true;
      els.actionCards.hidden = true;
      renderArchiveTable(board, null);
      return;
    }

    els.versionSelect.disabled = false;
    els.noChannelMatch.hidden = true;

    let selectedRelease = filtered.find((r) => r.version === state.selectedVersion);
    if (!selectedRelease) {
      selectedRelease = filtered[0];
      state.selectedVersion = selectedRelease.version;
    }

    for (const rel of filtered) {
      const opt = document.createElement('option');
      opt.value = rel.version;
      const chLabel = rel.channel === 'stable' ? 'STABLE' : 'BETA';
      const sha = getReleaseSha(rel);
      const dateStr = formatDateDe(getReleaseDate(rel));
      const parts = [rel.version, `[${chLabel}]`];
      if (sha) parts.push(sha);
      if (dateStr !== '—') parts.push(dateStr);
      opt.textContent = parts.join(' · ');
      opt.selected = rel.version === selectedRelease.version;
      els.versionSelect.appendChild(opt);
    }

    // Selected release details
    els.releaseDetails.hidden = false;
    els.actionCards.hidden = false;

    els.releaseVersionTitle.textContent = selectedRelease.version;
    const isStable = selectedRelease.channel === 'stable';
    els.releaseChannelBadge.textContent = isStable ? 'STABLE' : 'BETA';
    els.releaseChannelBadge.className = `badge ${isStable ? 'badge-stable' : 'badge-beta'}`;

    els.releaseTargetChip.textContent = `${board.name}`;
    const sha = getReleaseSha(selectedRelease);
    if (sha) {
      els.releaseCommitChip.hidden = false;
      els.releaseCommitChip.textContent = `git ${sha}`;
    } else {
      els.releaseCommitChip.hidden = true;
    }
    els.releaseDateChip.textContent = formatDateDe(getReleaseDate(selectedRelease));

    const hasNotes = renderNotes(els.releaseNotesBody, selectedRelease.notes);
    els.releaseNotesBox.hidden = !hasNotes;

    const checksum = getReleaseChecksum(selectedRelease);
    if (checksum) {
      els.checksumRow.hidden = false;
      els.releaseSha256.textContent = checksum;
      els.copyShaBtn.dataset.copyValue = checksum;
    } else {
      els.checksumRow.hidden = true;
    }

    // Card A: USB Web Flasher (ESP Web Tools v10)
    const manifestPath = selectedRelease.manifest || '';
    if (manifestPath) {
      els.usbFlashBtn.setAttribute('manifest', manifestPath);
      els.usbFlashBtn.manifest = manifestPath;
    } else {
      els.usbFlashBtn.removeAttribute('manifest');
    }

    const factoryBin = getFactoryBin(selectedRelease);
    if (factoryBin) {
      els.factoryBinLink.hidden = false;
      els.factoryBinLink.href = factoryBin;
      els.factoryBinLink.setAttribute('download', basename(factoryBin));
      const fSize = formatBytes(getFactorySize(selectedRelease));
      els.factoryBinSize.textContent = fSize;
      els.factoryBinSize.hidden = !fSize;
    } else {
      els.factoryBinLink.hidden = true;
    }

    // Card B: Phone Web-OTA
    const otaBin = selectedRelease.otaBin || '';
    const otaSizeStr = formatBytes(getOtaSize(selectedRelease));
    els.otaBinLink.href = otaBin || '#';
    if (otaBin) {
      els.otaBinLink.setAttribute('download', basename(otaBin));
      els.otaBinFilename.textContent = basename(otaBin);
    } else {
      els.otaBinFilename.textContent = '';
    }
    els.otaBinSize.textContent = otaSizeStr;
    els.otaBinSize.hidden = !otaSizeStr;

    renderArchiveTable(board, selectedRelease.version);
  }

  function renderArchiveTable(board, activeVersion) {
    els.archiveTableBody.textContent = '';
    const releases = board ? board.releases : [];
    els.archiveCountBadge.textContent = `${releases.length} ${releases.length === 1 ? 'Version' : 'Versionen'}`;

    for (const rel of releases) {
      const tr = document.createElement('tr');
      if (rel.version === activeVersion) {
        tr.classList.add('is-selected');
      }

      // Version + short hash
      const tdVer = document.createElement('td');
      const verWrap = document.createElement('div');
      verWrap.className = 'archive-version-cell';
      const verStrong = document.createElement('strong');
      verStrong.textContent = rel.version;
      verWrap.appendChild(verStrong);
      const sha = getReleaseSha(rel);
      if (sha) {
        const shaSpan = document.createElement('span');
        shaSpan.className = 'archive-sha mono';
        shaSpan.textContent = sha;
        verWrap.appendChild(shaSpan);
      }
      tdVer.appendChild(verWrap);
      tr.appendChild(tdVer);

      // Channel badge
      const tdCh = document.createElement('td');
      const badge = document.createElement('span');
      const isStable = rel.channel === 'stable';
      badge.className = `badge ${isStable ? 'badge-stable' : 'badge-beta'}`;
      badge.textContent = isStable ? 'STABLE' : 'BETA';
      tdCh.appendChild(badge);
      tr.appendChild(tdCh);

      // Date
      const tdDate = document.createElement('td');
      tdDate.textContent = formatDateDe(getReleaseDate(rel));
      tdDate.style.whiteSpace = 'nowrap';
      tr.appendChild(tdDate);

      // OTA Size
      const tdSize = document.createElement('td');
      tdSize.className = 'mono';
      tdSize.style.whiteSpace = 'nowrap';
      tdSize.textContent = formatBytes(getOtaSize(rel)) || '—';
      tr.appendChild(tdSize);

      // Actions
      const tdActions = document.createElement('td');
      tdActions.className = 'col-actions';
      const actionsWrap = document.createElement('div');
      actionsWrap.className = 'row-actions';

      if (rel.otaBin) {
        const dl = document.createElement('a');
        dl.className = 'btn btn-secondary btn-sm';
        dl.href = rel.otaBin;
        dl.setAttribute('download', basename(rel.otaBin));
        dl.textContent = 'OTA .bin';
        actionsWrap.appendChild(dl);
      }

      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.className = rel.version === activeVersion ? 'btn btn-ghost btn-sm' : 'btn btn-primary btn-sm';
      pickBtn.textContent = rel.version === activeVersion ? 'Aktiv gewählt' : 'Im Flasher wählen';
      pickBtn.disabled = rel.version === activeVersion;
      pickBtn.addEventListener('click', () => {
        if (state.selectedChannel !== 'all' && state.selectedChannel !== rel.channel) {
          state.selectedChannel = 'all';
        }
        state.selectedVersion = rel.version;
        renderVersionSelectAndDetails();
        const selectorCard = document.querySelector('.selector-card');
        if (selectorCard) {
          selectorCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      actionsWrap.appendChild(pickBtn);

      tdActions.appendChild(actionsWrap);
      tr.appendChild(tdActions);

      els.archiveTableBody.appendChild(tr);
    }
  }

  function renderComingSoon() {
    const info = state.data && state.data.comingSoon;
    if (info && info.text) {
      els.comingSoonBox.hidden = false;
      els.comingSoonTitle.textContent = info.title || 'Weitere Hardware-Targets & Produkte';
      els.comingSoonText.textContent = info.text;
    } else {
      els.comingSoonBox.hidden = true;
    }
  }

  function renderAll() {
    els.demoBanner.hidden = !state.isDemo;
    updateHeaderStatus();
    updateFooterTimestamp();
    updateDemoLinks(getTabFromHash());

    const totalReleases = countAllReleases(state.data);
    if (totalReleases === 0) {
      els.emptyState.hidden = false;
      els.flasherContent.hidden = true;
      return;
    }

    els.emptyState.hidden = true;
    els.flasherContent.hidden = false;

    renderProductAndBoardSelectors();
    renderVersionSelectAndDetails();
    renderComingSoon();
  }

  /* ==================== Data Loading ==================== */

  async function loadReleases() {
    els.errorBanner.hidden = true;
    state.isDemo = isDemoParam();

    if (state.isDemo) {
      state.data = normalizeDataset(DEMO_DATA);
      renderAll();
      return;
    }

    try {
      const response = await fetch('firmware/releases.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json = await response.json();
      state.data = normalizeDataset(json);
      renderAll();
    } catch (err) {
      state.data = normalizeDataset(null);
      els.errorBanner.hidden = false;
      els.errorBannerText.textContent = `releases.json konnte nicht geladen werden (${err.message}).`;
      renderAll();
    }
  }

  /* ==================== Events ==================== */

  function bindEvents() {
    for (const btn of els.tabButtons) {
      btn.addEventListener('click', () => {
        activateTab(btn.dataset.tab, true);
      });
    }

    document.querySelectorAll('[data-jump-tab]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        activateTab(link.dataset.jumpTab, true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    window.addEventListener('hashchange', () => {
      activateTab(getTabFromHash(), false);
    });

    els.productSelect.addEventListener('change', () => {
      state.selectedProductId = els.productSelect.value;
      state.selectedBoardId = null;
      state.selectedVersion = null;
      renderProductAndBoardSelectors();
      renderVersionSelectAndDetails();
    });

    els.boardSelect.addEventListener('change', () => {
      state.selectedBoardId = els.boardSelect.value;
      state.selectedVersion = null;
      renderVersionSelectAndDetails();
    });

    for (const btn of els.channelButtons) {
      btn.addEventListener('click', () => {
        state.selectedChannel = btn.dataset.channel;
        state.selectedVersion = null;
        renderVersionSelectAndDetails();
      });
    }

    els.resetChannelBtn.addEventListener('click', () => {
      state.selectedChannel = 'all';
      state.selectedVersion = null;
      renderVersionSelectAndDetails();
    });

    els.versionSelect.addEventListener('change', () => {
      state.selectedVersion = els.versionSelect.value;
      renderVersionSelectAndDetails();
    });

    els.copyShaBtn.addEventListener('click', () => {
      copyText(els.copyShaBtn.dataset.copyValue || els.releaseSha256.textContent.trim(), els.copyShaBtn);
    });

    document.querySelectorAll('[data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.copyTarget);
        if (target) {
          copyText(target.textContent.trim(), btn);
        }
      });
    });

    els.retryLoadBtn.addEventListener('click', () => {
      loadReleases();
    });
  }

  /* ==================== Init ==================== */

  bindEvents();
  activateTab(getTabFromHash(), false);
  loadReleases();
})();
