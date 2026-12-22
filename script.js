let ingredients = JSON.parse(localStorage.getItem('kba_ingredients_single')) || [];
let historyData = JSON.parse(localStorage.getItem('kba_history_single')) || [];
let currentMode = localStorage.getItem('kba_mode_single') || 'quick';
let prodLogs = JSON.parse(localStorage.getItem('kba_prod_logs')) || [];
let matLogs = JSON.parse(localStorage.getItem('kba_mat_logs')) || [];
let shipLogs = JSON.parse(localStorage.getItem('kba_ship_logs')) || [];

const SIZE_LABELS = {
  '50': '50 gram',
  '65': '65 gram',
  '75': '75 gram',
  '100': '100 gram',
  '500': '500 gram (½ kg)',
  '1000': '1000 gram (1 kg)',
  'ball': '1 ball'
};

const landingPage = document.getElementById('landingPage');
const dashboardPage = document.getElementById('dashboardPage');
const landingNavLinks = document.getElementById('landingNavLinks');
const navHome = document.getElementById('navHome');
const navDashboard = document.getElementById('navDashboard');
const goHomeBtn = document.getElementById('goHomeBtn');
const startBtn = document.getElementById('startBtn');

const tabQuick = document.getElementById('tabQuick');
const tabDetail = document.getElementById('tabDetail');
const quickModePanel = document.getElementById('quickModePanel');
const detailModePanel = document.getElementById('detailModePanel');
const quickTotalModalInput = document.getElementById('quickTotalModal');

const packTypeInput = document.getElementById('packType');
const packCostPerPcsInput = document.getElementById('packCostPerPcs');
const gramPerPackPresetInput = document.getElementById('gramPerPackPreset');

const loadExcelBtn = document.getElementById('loadExcelBtn');
const excelFileInput = document.getElementById('excelFileInput');

const form = document.getElementById('ingredientForm');
const editIndexInput = document.getElementById('editIndex');
const ingNameInput = document.getElementById('ingName');
const ingQtyInput = document.getElementById('ingQty');
const ingUnitInput = document.getElementById('ingUnit');
const ingCostInput = document.getElementById('ingCost');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

const ingredientsBody = document.getElementById('ingredientsBody');
const itemCountBadge = document.getElementById('itemCountBadge');
const laborInput = document.getElementById('laborCost');
const overheadInput = document.getElementById('overheadCost');
const totalGramInput = document.getElementById('totalGram');
const gramPerPackInput = document.getElementById('gramPerPack');
const yieldInput = document.getElementById('yieldPcs');
const roundInput = document.getElementById('roundTo');
const marginRange = document.getElementById('marginRange');
const marginLabel = document.getElementById('marginLabel');
const resellerMarginInput = document.getElementById('resellerMargin');

const shopeeAdminInput = document.getElementById('shopeeAdmin');
const shopeeServiceInput = document.getElementById('shopeeService');
const shopeeProcessInput = document.getElementById('shopeeProcess');
const shopeePromoInput = document.getElementById('shopeePromo');

const tiktokAdminInput = document.getElementById('tiktokAdmin');
const tiktokServiceInput = document.getElementById('tiktokService');
const tiktokProcessInput = document.getElementById('tiktokProcess');
const tiktokPromoInput = document.getElementById('tiktokPromo');

const historyList = document.getElementById('historyList');
const toast = document.getElementById('toast');

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

function formatRp(num) {
  return 'Rp ' + Math.round(num).toLocaleString('id-ID');
}

function roundUp(num, step) {
  if (num <= 0) return 0;
  return Math.ceil(num / step) * step;
}

function showPage(page) {
  if (page === 'home') {
    landingPage.style.display = 'block';
    dashboardPage.style.display = 'none';
    landingNavLinks.style.display = '';
    navHome.classList.add('active');
    navDashboard.classList.remove('active');
  } else {
    landingPage.style.display = 'none';
    dashboardPage.style.display = 'block';
    landingNavLinks.style.display = 'none';
    navHome.classList.remove('active');
    navDashboard.classList.add('active');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

navHome.addEventListener('click', () => showPage('home'));
goHomeBtn.addEventListener('click', () => showPage('home'));
navDashboard.addEventListener('click', () => showPage('dashboard'));
startBtn.addEventListener('click', () => showPage('dashboard'));

document.querySelectorAll('.app-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.app-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.dataset.tab;
    document.getElementById('tabCalc').style.display = target === 'calc' ? 'block' : 'none';
    document.getElementById('tabStock').style.display = target === 'stock' ? 'block' : 'none';
    document.getElementById('tabShip').style.display = target === 'ship' ? 'block' : 'none';
  });
});

function syncYieldFromGram() {
  const totalGram = Number(totalGramInput?.value) || 0;
  const gramPerPack = Number(gramPerPackInput?.value) || 0;
  if (totalGram > 0 && gramPerPack > 0 && yieldInput) {
    yieldInput.value = Math.max(1, Math.floor(totalGram / gramPerPack));
  }
}

packTypeInput?.addEventListener('change', () => {
  if (packTypeInput.value === 'fullprint') {
    packCostPerPcsInput.value = 1500;
  } else {
    packCostPerPcsInput.value = 500;
  }
  saveSettings();
  calculate();
});

gramPerPackPresetInput?.addEventListener('change', () => {
  if (gramPerPackPresetInput.value !== 'custom') {
    gramPerPackInput.value = gramPerPackPresetInput.value;
    syncYieldFromGram();
    saveSettings();
    calculate();
  }
});

[totalGramInput, gramPerPackInput].filter(Boolean).forEach((el) => {
  el.addEventListener('input', () => {
    syncYieldFromGram();
    saveSettings();
    calculate();
  });
});

function setMode(mode) {
  currentMode = mode === 'detail' ? 'detail' : 'quick';
  localStorage.setItem('kba_mode_single', currentMode);
  if (currentMode === 'quick') {
    tabQuick.classList.add('active');
    tabDetail.classList.remove('active');
    quickModePanel.style.display = 'block';
    detailModePanel.style.display = 'none';
  } else {
    tabQuick.classList.remove('active');
    tabDetail.classList.add('active');
    quickModePanel.style.display = 'none';
    detailModePanel.style.display = 'block';
  }
  calculate();
}

tabQuick.addEventListener('click', () => setMode('quick'));
tabDetail.addEventListener('click', () => setMode('detail'));

loadExcelBtn.addEventListener('click', () => {
  excelFileInput.value = '';
  excelFileInput.click();
});

function parseExcelNumber(value) {
  if (typeof value === 'number' && !isNaN(value)) return value;
  if (value === null || value === undefined) return NaN;
  const str = String(value).trim();
  if (!str) return NaN;
  if (/^\d{1,4}[-/][a-zA-Z0-9]{1,3}[-/]\d{2,4}$/.test(str)) return NaN;

  let cleaned = str.replace(/[Rp\s]/gi, '');
  if (cleaned.includes('.') && cleaned.includes(',')) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/\./g, '');
  } else if (/^\d{1,3}(,\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/,/g, '');
  } else {
    cleaned = cleaned.replace(/[^\d.-]/g, '');
  }

  const num = Number(cleaned);
  return isNaN(num) ? NaN : num;
}

excelFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (typeof XLSX === 'undefined') {
    showToast('Library Excel belum termuat. Cek koneksi internet.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const imported = [];
      let foundLabor = 0;
      let foundOverhead = 0;
      const seenKeys = new Set();
      const ignoreWords = ['total', 'jumlah', 'subtotal', 'saldo', 'ringkasan', 'tanggal', 'periode', 'laba', 'rugi', 'neraca', 'akun'];

      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
        rows.forEach((row) => {
          if (!Array.isArray(row)) return;
          for (let i = 0; i < row.length - 1; i++) {
            const rawName = String(row[i] ?? '').trim();
            if (!rawName || rawName.length < 2) continue;
            if (!isNaN(Number(rawName.replace(/[.,\s]/g, '')))) continue;
            const lower = rawName.toLowerCase();
            if (ignoreWords.some((w) => lower.includes(w))) continue;
            const numVal = parseExcelNumber(row[i + 1]);
            if (isNaN(numVal) || numVal < 100) continue;
            const key = `${lower}-${numVal}`;
            if (seenKeys.has(key)) continue;
            seenKeys.add(key);

            if (lower.includes('tenaga kerja') || lower.includes('upah') || lower.includes('gaji')) {
              foundLabor += numVal;
            } else if (lower.includes('gas') || lower.includes('listrik') || lower.includes('air')) {
              foundOverhead += numVal;
            } else {
              imported.push({ name: rawName, qty: 1, unit: 'paket', cost: Math.round(numVal) });
            }
            break;
          }
        });
      });

      if (imported.length === 0 && foundLabor === 0 && foundOverhead === 0) {
        showToast('Tidak ada data nama bahan & harga yang terbaca.');
        return;
      }

      ingredients = imported;
      if (foundLabor > 0) laborInput.value = Math.round(foundLabor);
      if (foundOverhead > 0) overheadInput.value = Math.round(foundOverhead);
      saveState();
      saveSettings();
      renderIngredients();
      setMode('detail');
      showToast(`Berhasil impor ${imported.length} item!`);
    } catch (err) {
      showToast('Gagal membaca file Excel/CSV.');
    }
  };
  reader.readAsArrayBuffer(file);
});

function saveState() {
  localStorage.setItem('kba_ingredients_single', JSON.stringify(ingredients));
}

function saveSettings() {
  const settings = {
    quickTotalModal: quickTotalModalInput?.value ?? '350000',
    packType: packTypeInput?.value ?? 'stiker',
    packCostPerPcs: packCostPerPcsInput?.value ?? '500',
    totalGram: totalGramInput?.value ?? '5000',
    gramPerPack: gramPerPackInput?.value ?? '100',
    labor: laborInput?.value ?? '0',
    overhead: overheadInput?.value ?? '0',
    yieldPcs: yieldInput?.value ?? '50',
    roundTo: roundInput?.value ?? '500',
    marginRange: marginRange?.value ?? '40',
    resellerMargin: resellerMarginInput?.value ?? '20',
    shopeeAdmin: shopeeAdminInput?.value ?? '2000',
    shopeeService: shopeeServiceInput?.value ?? '2500',
    shopeeProcess: shopeeProcessInput?.value ?? '1250',
    shopeePromo: shopeePromoInput?.value ?? '4250',
    tiktokAdmin: tiktokAdminInput?.value ?? '2000',
    tiktokService: tiktokServiceInput?.value ?? '2500',
    tiktokProcess: tiktokProcessInput?.value ?? '1250',
    tiktokPromo: tiktokPromoInput?.value ?? '4250'
  };
  localStorage.setItem('kba_settings_single', JSON.stringify(settings));
}

function loadSettings() {
  const saved = JSON.parse(localStorage.getItem('kba_settings_single'));
  if (!saved) return;
  if (saved.quickTotalModal !== undefined) quickTotalModalInput.value = saved.quickTotalModal;
  if (saved.packType !== undefined) packTypeInput.value = saved.packType;
  if (saved.packCostPerPcs !== undefined) packCostPerPcsInput.value = saved.packCostPerPcs;
  if (saved.totalGram !== undefined) totalGramInput.value = saved.totalGram;
  if (saved.gramPerPack !== undefined) {
    gramPerPackInput.value = saved.gramPerPack;
    const presetValues = ['50', '65', '75', '100', '500', '1000'];
    gramPerPackPresetInput.value = presetValues.includes(String(saved.gramPerPack)) ? String(saved.gramPerPack) : 'custom';
  }
  if (saved.labor !== undefined) laborInput.value = saved.labor;
  if (saved.overhead !== undefined) overheadInput.value = saved.overhead;
  if (saved.yieldPcs !== undefined && Number(saved.yieldPcs) > 0) yieldInput.value = saved.yieldPcs;
  if (saved.roundTo !== undefined) roundInput.value = saved.roundTo;
  if (saved.marginRange !== undefined) marginRange.value = saved.marginRange;
  if (saved.resellerMargin !== undefined) resellerMarginInput.value = saved.resellerMargin;
  if (saved.shopeeAdmin !== undefined) shopeeAdminInput.value = saved.shopeeAdmin;
  if (saved.shopeeService !== undefined) shopeeServiceInput.value = saved.shopeeService;
  if (saved.shopeeProcess !== undefined) shopeeProcessInput.value = saved.shopeeProcess;
  if (saved.shopeePromo !== undefined) shopeePromoInput.value = saved.shopeePromo;
  if (saved.tiktokAdmin !== undefined) tiktokAdminInput.value = saved.tiktokAdmin;
  if (saved.tiktokService !== undefined) tiktokServiceInput.value = saved.tiktokService;
  if (saved.tiktokProcess !== undefined) tiktokProcessInput.value = saved.tiktokProcess;
  if (saved.tiktokPromo !== undefined) tiktokPromoInput.value = saved.tiktokPromo;
}

function resetForm() {
  form.reset();
  ingQtyInput.value = 1;
  editIndexInput.value = -1;
  submitBtn.textContent = '+ Tambah';
  cancelEditBtn.style.display = 'none';
}

function renderIngredients() {
  itemCountBadge.textContent = `${ingredients.length} item`;
  if (ingredients.length === 0) {
    ingredientsBody.innerHTML = '<tr><td colspan="4" class="empty-state">Belum ada bahan.</td></tr>';
    return;
  }
  ingredientsBody.innerHTML = ingredients.map((item, idx) => `
    <tr>
      <td><strong>${item.name}</strong></td>
      <td>${item.qty} ${item.unit}</td>
      <td>${formatRp(item.cost)}</td>
      <td style="text-align:right; white-space:nowrap;">
        <button type="button" class="btn btn-sm btn-edit" onclick="editItem(${idx})">Edit</button>
        <button type="button" class="btn btn-sm btn-danger" onclick="deleteItem(${idx})">Hapus</button>
      </td>
    </tr>
  `).join('');
}

window.editItem = function(idx) {
  const item = ingredients[idx];
  editIndexInput.value = idx;
  ingNameInput.value = item.name;
  ingQtyInput.value = item.qty;
  ingUnitInput.value = item.unit;
  ingCostInput.value = item.cost;
  submitBtn.textContent = 'Simpan';
  cancelEditBtn.style.display = 'inline-flex';
  ingNameInput.focus();
};

window.deleteItem = function(idx) {
  ingredients.splice(idx, 1);
  saveState();
  renderIngredients();
  calculate();
  showToast('Bahan dihapus.');
};

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const newItem = {
    name: ingNameInput.value.trim(),
    qty: Number(ingQtyInput.value) || 1,
    unit: ingUnitInput.value,
    cost: Number(ingCostInput.value) || 0
  };
  const editIdx = Number(editIndexInput.value);
  if (editIdx >= 0) {
    ingredients[editIdx] = newItem;
    showToast('Perubahan disimpan!');
  } else {
    ingredients.push(newItem);
    showToast('Bahan ditambahkan!');
  }
  saveState();
  resetForm();
  renderIngredients();
  calculate();
});

cancelEditBtn.addEventListener('click', resetForm);

function calculate() {
  const totalIngredients = ingredients.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
  const labor = Number(laborInput?.value) || 0;
  const overhead = Number(overheadInput?.value) || 0;
  const quickTotal = Math.max(0, Number(quickTotalModalInput?.value) || 0);
  const yieldPcs = Number(yieldInput?.value) || 0;
  const packCostPerPcs = Math.max(0, Number(packCostPerPcsInput?.value) || 0);
  const totalPackCost = packCostPerPcs * yieldPcs;
  const roundStep = Math.max(1, Number(roundInput?.value) || 500);

  const directMargin = Number(marginRange?.value) || 0;
  const resellerMargin = Number(resellerMarginInput?.value) || 0;

  const shopeeAdmin = Math.max(0, Number(shopeeAdminInput?.value) || 0);
  const shopeeService = Math.max(0, Number(shopeeServiceInput?.value) || 0);
  const shopeeProcess = Math.max(0, Number(shopeeProcessInput?.value) || 0);
  const shopeePromo = Math.max(0, Number(shopeePromoInput?.value) || 0);
  const shopeeTotalExtra = shopeeAdmin + shopeeService + shopeeProcess + shopeePromo;

  const tiktokAdmin = Math.max(0, Number(tiktokAdminInput?.value) || 0);
  const tiktokService = Math.max(0, Number(tiktokServiceInput?.value) || 0);
  const tiktokProcess = Math.max(0, Number(tiktokProcessInput?.value) || 0);
  const tiktokPromo = Math.max(0, Number(tiktokPromoInput?.value) || 0);
  const tiktokTotalExtra = tiktokAdmin + tiktokService + tiktokProcess + tiktokPromo;

  marginLabel.textContent = `${directMargin}%`;
  document.getElementById('shopeeExtraTotal').textContent = `+ ${formatRp(shopeeTotalExtra)}`;
  document.getElementById('tiktokExtraTotal').textContent = `+ ${formatRp(tiktokTotalExtra)}`;

  const baseModal = currentMode === 'quick' ? quickTotal : (totalIngredients + labor + overhead);
  const totalModal = baseModal + totalPackCost;

  document.getElementById('totalIngredients').textContent = formatRp(totalIngredients);
  document.getElementById('totalModalText').textContent = formatRp(totalModal);

  if (totalModal <= 0 || yieldPcs <= 0) {
    document.getElementById('hppPerUnit').textContent = 'Rp 0';
    document.getElementById('bepUnits').textContent = '0 bks';
    document.getElementById('priceDirect').textContent = 'Rp 0';
    document.getElementById('profitDirect').textContent = 'Isi modal & hasil jadi dulu';
    document.getElementById('priceReseller').textContent = 'Rp 0';
    document.getElementById('profitReseller').textContent = 'Untung: Rp 0 / bks';
    document.getElementById('priceShopee').textContent = 'Rp 0';
    document.getElementById('priceTiktok').textContent = 'Rp 0';
    document.getElementById('modalPerPackText').textContent = 'Rp 0';
    document.getElementById('profitPerPackText').textContent = 'Rp 0';
    document.getElementById('totalProfitText').textContent = 'Rp 0';
    return { totalModal: 0 };
  }

  const hppPerUnit = totalModal / yieldPcs;
  const priceDirect = roundUp(hppPerUnit * (1 + directMargin / 100), roundStep);
  const profitDirect = priceDirect - hppPerUnit;
  const priceReseller = roundUp(hppPerUnit * (1 + resellerMargin / 100), roundStep);
  const profitReseller = priceReseller - hppPerUnit;
  const priceShopee = roundUp(priceDirect + shopeeTotalExtra, roundStep);
  const priceTiktok = roundUp(priceDirect + tiktokTotalExtra, roundStep);
  const bepUnits = priceDirect > 0 ? Math.ceil(totalModal / priceDirect) : 0;
  const totalProfit = profitDirect * yieldPcs;

  document.getElementById('hppPerUnit').textContent = formatRp(hppPerUnit);
  document.getElementById('bepUnits').textContent = `${bepUnits} bks`;
  document.getElementById('modalPerPackText').textContent = formatRp(hppPerUnit);
  document.getElementById('profitPerPackText').textContent = formatRp(profitDirect);
  document.getElementById('totalProfitText').textContent = formatRp(totalProfit);

  document.getElementById('priceDirect').textContent = formatRp(priceDirect);
  document.getElementById('profitDirect').textContent = `Untung bersih: ${formatRp(profitDirect)} / bks`;
  document.getElementById('priceReseller').textContent = formatRp(priceReseller);
  document.getElementById('profitReseller').textContent = `Untung: ${formatRp(profitReseller)} / bks`;
  document.getElementById('priceShopee').textContent = formatRp(priceShopee);
  document.getElementById('noteShopee').textContent = `Termasuk biaya +${formatRp(shopeeTotalExtra)}`;
  document.getElementById('priceTiktok').textContent = formatRp(priceTiktok);
  document.getElementById('noteTiktok').textContent = `Termasuk biaya +${formatRp(tiktokTotalExtra)}`;

  return {
    totalModal,
    baseModal,
    packType: packTypeInput.value === 'fullprint' ? 'Full Print (Oleh-Oleh)' : 'Stiker Biasa (Warung)',
    packCostPerPcs,
    totalPackCost,
    mode: currentMode,
    totalGram: Number(totalGramInput?.value) || 0,
    gramPerPack: Number(gramPerPackInput?.value) || 0,
    totalProfit,
    hppPerUnit,
    yieldPcs,
    priceDirect,
    priceReseller,
    priceShopee,
    priceTiktok,
    shopeeAdmin,
    shopeeService,
    shopeeProcess,
    shopeePromo,
    shopeeTotalExtra,
    tiktokAdmin,
    tiktokService,
    tiktokProcess,
    tiktokPromo,
    tiktokTotalExtra,
    profitDirect,
    bepUnits
  };
}

function renderHistory() {
  if (historyData.length === 0) {
    historyList.innerHTML = '<div class="empty-state">Belum ada catatan tersimpan.</div>';
    return;
  }
  historyList.innerHTML = historyData.map((h) => `
    <div class="history-item">
      <div>
        <strong>WA ${formatRp(h.priceDirect)}</strong> | Shopee ${formatRp(h.priceShopee)} | TikTok ${formatRp(h.priceTiktok)}
        <div class="history-meta">${h.date} • ${h.yieldPcs} bks • ${h.packType || '-'} • Untung ${formatRp(h.totalProfit || 0)}</div>
      </div>
    </div>
  `).join('');
}

const realtimeInputs = [
  quickTotalModalInput, packCostPerPcsInput, laborInput, overheadInput,
  yieldInput, roundInput, marginRange, resellerMarginInput,
  shopeeAdminInput, shopeeServiceInput, shopeeProcessInput, shopeePromoInput,
  tiktokAdminInput, tiktokServiceInput, tiktokProcessInput, tiktokPromoInput
].filter(Boolean);

realtimeInputs.forEach((el) => {
  el.addEventListener('input', () => { saveSettings(); calculate(); });
  el.addEventListener('change', () => { saveSettings(); calculate(); });
});

document.getElementById('saveHistoryBtn').addEventListener('click', () => {
  const res = calculate();
  if (res.totalModal <= 0) { showToast('Masukkan modal & hasil jadi dulu.'); return; }
  historyData.unshift({ ...res, date: new Date().toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) });
  localStorage.setItem('kba_history_single', JSON.stringify(historyData));
  renderHistory();
  showToast('Catatan tersimpan!');
});

document.getElementById('clearHistoryBtn').addEventListener('click', () => {
  historyData = [];
  localStorage.removeItem('kba_history_single');
  renderHistory();
  showToast('Semua catatan dihapus.');
});

document.getElementById('copyWaBtn').addEventListener('click', () => {
  const res = calculate();
  if (res.totalModal <= 0) { showToast('Belum ada data untuk disalin.'); return; }
  const text =
    `*Daftar Harga Keripik Bayam Anisa*\n` +
    `• Kemasan: ${res.packType} (${res.gramPerPack}g)\n` +
    `• Modal Total (${res.yieldPcs} bks): ${formatRp(res.totalModal)}\n` +
    `• Modal / Bungkus: ${formatRp(res.hppPerUnit)}\n` +
    `• Untung / Bungkus: ${formatRp(res.profitDirect)}\n` +
    `• *Total Untung Bersih: ${formatRp(res.totalProfit)}*\n\n` +
    `• *Harga Langsung (WA/Offline): ${formatRp(res.priceDirect)}*\n` +
    `• *Harga Reseller: ${formatRp(res.priceReseller)}*\n` +
    `• *Shopee: ${formatRp(res.priceShopee)}*\n` +
    `• *TikTok Shop: ${formatRp(res.priceTiktok)}*`;

  navigator.clipboard.writeText(text).then(() => showToast('Disalin untuk WhatsApp!'));
});

document.getElementById('exportExcelBtn')?.addEventListener('click', () => {
  const res = calculate();
  if (res.totalModal <= 0) { showToast('Belum ada data untuk diekspor.'); return; }
  if (typeof XLSX === 'undefined') { showToast('Library Excel belum termuat.'); return; }

  const wb = XLSX.utils.book_new();
  const rows = [
    ['Laporan Pembukuan - Keripik Bayam Anisa'],
    ['Tanggal', new Date().toLocaleString('id-ID')],
    [],
    ['RINGKASAN PRODUKSI', 'NILAI'],
    ['Jenis Kemasan', res.packType],
    ['Ukuran', `${res.gramPerPack} gram`],
    ['Modal Produksi + Kemasan', res.totalModal],
    ['Hasil Jadi', `${res.yieldPcs} pcs`],
    ['Modal / Bungkus', Math.round(res.hppPerUnit)],
    ['Untung / Bungkus', Math.round(res.profitDirect)],
    ['Total Untung Bersih', Math.round(res.totalProfit)],
    ['Harga WA / Offline', res.priceDirect],
    ['Harga Reseller', res.priceReseller],
    ['Harga Shopee', res.priceShopee],
    ['Harga TikTok Shop', res.priceTiktok]
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 30 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Ringkasan');

  const shipRows = [
    ['Tanggal', 'Mitra / Toko', 'Ukuran', 'Pcs', 'Harga/Pcs', 'Total'],
    ...shipLogs.map((s) => [s.date, s.partner, SIZE_LABELS[s.size] || s.size, s.pcs, s.price, s.pcs * s.price])
  ];
  const wsShip = XLSX.utils.aoa_to_sheet(shipRows);
  XLSX.utils.book_append_sheet(wb, wsShip, 'Pengiriman Mitra');

  XLSX.writeFile(wb, `Pembukuan-Keripik-Bayam-${new Date().toISOString().slice(0, 10)}.xlsx`);
  showToast('Excel berhasil diunduh!');
});

document.getElementById('exportPdfBtn')?.addEventListener('click', () => {
  const res = calculate();
  if (res.totalModal <= 0) { showToast('Belum ada data untuk diekspor.'); return; }
  if (!window.jspdf?.jsPDF) { showToast('Library PDF belum termuat.'); return; }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(15);
  doc.setTextColor(29, 78, 216);
  doc.text('Keripik Bayam Anisa — Laporan Harga & Pembukuan', 14, 18);

  doc.autoTable({
    startY: 26,
    head: [['Keterangan', 'Nilai']],
    body: [
      ['Jenis Kemasan', res.packType],
      ['Berat / Bungkus', `${res.gramPerPack} gram`],
      ['Hasil Jadi', `${res.yieldPcs} pcs`],
      ['Modal Total', formatRp(res.totalModal)],
      ['Modal / Bungkus', formatRp(res.hppPerUnit)],
      ['Untung / Bungkus', formatRp(res.profitDirect)],
      ['Total Untung Bersih', formatRp(res.totalProfit)],
      ['Harga WA / Offline', formatRp(res.priceDirect)],
      ['Harga Reseller', formatRp(res.priceReseller)],
      ['Harga Shopee', formatRp(res.priceShopee)],
      ['Harga TikTok Shop', formatRp(res.priceTiktok)]
    ]
  });

  doc.save(`Pembukuan-Keripik-Bayam-${new Date().toISOString().slice(0, 10)}.pdf`);
  showToast('PDF berhasil diunduh!');
});

const todayStr = new Date().toISOString().slice(0, 10);
document.getElementById('prodDate').value = todayStr;
document.getElementById('shipDate').value = todayStr;

document.getElementById('prodNet').addEventListener('input', () => {
  const net = Number(document.getElementById('prodNet').value) || 0;
  const size = Number(document.getElementById('prodPackSize').value);
  if (net > 0 && size > 0) {
    document.getElementById('prodPcsAdded').value = Math.floor(net / size);
  }
});

document.getElementById('prodPackSize').addEventListener('change', () => {
  const net = Number(document.getElementById('prodNet').value) || 0;
  const size = Number(document.getElementById('prodPackSize').value);
  if (net > 0 && size > 0) {
    document.getElementById('prodPcsAdded').value = Math.floor(net / size);
  }
});

function renderStockAndProd() {
  const prodBody = document.getElementById('prodLogBody');
  if (prodLogs.length === 0) {
    prodBody.innerHTML = '<tr><td colspan="4" class="empty-state">Belum ada catatan produksi.</td></tr>';
  } else {
    prodBody.innerHTML = prodLogs.map((p, i) => `
      <tr>
        <td>${p.date}</td>
        <td>${p.gross}g / <strong>${p.net}g</strong></td>
        <td>+${p.pcs} pcs (${SIZE_LABELS[p.size] || p.size})</td>
        <td style="text-align:right;"><button class="btn btn-sm btn-danger" onclick="deleteProd(${i})">Hapus</button></td>
      </tr>
    `).join('');
  }

  const matBody = document.getElementById('matStockBody');
  if (matLogs.length === 0) {
    matBody.innerHTML = '<tr><td colspan="4" class="empty-state">Belum ada transaksi stok bahan.</td></tr>';
  } else {
    matBody.innerHTML = matLogs.map((m, i) => `
      <tr>
        <td><strong>${m.name}</strong></td>
        <td><span class="${m.type === 'in' ? 'pill-in' : 'pill-out'}">${m.type === 'in' ? 'Masuk' : 'Keluar'}</span></td>
        <td>${m.qty} ${m.unit}</td>
        <td style="text-align:right;"><button class="btn btn-sm btn-danger" onclick="deleteMat(${i})">Hapus</button></td>
      </tr>
    `).join('');
  }

  const stockMap = {};
  Object.keys(SIZE_LABELS).forEach((k) => { stockMap[k] = 0; });
  prodLogs.forEach((p) => { stockMap[p.size] = (stockMap[p.size] || 0) + Number(p.pcs || 0); });
  shipLogs.forEach((s) => { stockMap[s.size] = (stockMap[s.size] || 0) - Number(s.pcs || 0); });

  let totalAll = 0;
  const listEl = document.getElementById('finishedStockList');
  listEl.innerHTML = Object.keys(SIZE_LABELS).map((k) => {
    const val = Math.max(0, stockMap[k]);
    totalAll += val;
    return `
      <div class="stock-size-card">
        <small>${SIZE_LABELS[k]}</small>
        <strong>${val} pcs</strong>
      </div>
    `;
  }).join('');
  document.getElementById('totalFinishedPcs').textContent = `${totalAll} pcs`;
}

function renderShipments() {
  const shipBody = document.getElementById('shipBody');
  let totalVal = 0;
  let totalPcs = 0;

  if (shipLogs.length === 0) {
    shipBody.innerHTML = '<tr><td colspan="5" class="empty-state">Belum ada pengiriman tercatat.</td></tr>';
  } else {
    shipBody.innerHTML = shipLogs.map((s, i) => {
      const sub = Number(s.pcs) * Number(s.price);
      totalVal += sub;
      totalPcs += Number(s.pcs);
      return `
        <tr>
          <td>${s.date}</td>
          <td><strong>${s.partner}</strong><br><small>${SIZE_LABELS[s.size] || s.size}</small></td>
          <td>${s.pcs} pcs</td>
          <td>${formatRp(sub)}</td>
          <td style="text-align:right;"><button class="btn btn-sm btn-danger" onclick="deleteShip(${i})">Hapus</button></td>
        </tr>
      `;
    }).join('');
  }

  document.getElementById('shipTotalValue').textContent = formatRp(totalVal);
  document.getElementById('shipTotalCount').textContent = `${shipLogs.length} kirim`;
  document.getElementById('shipTotalPcs').textContent = `${totalPcs} pcs`;
}

window.deleteProd = function(i) {
  prodLogs.splice(i, 1);
  localStorage.setItem('kba_prod_logs', JSON.stringify(prodLogs));
  renderStockAndProd();
  showToast('Catatan produksi dihapus.');
};

window.deleteMat = function(i) {
  matLogs.splice(i, 1);
  localStorage.setItem('kba_mat_logs', JSON.stringify(matLogs));
  renderStockAndProd();
  showToast('Stok bahan dihapus.');
};

window.deleteShip = function(i) {
  shipLogs.splice(i, 1);
  localStorage.setItem('kba_ship_logs', JSON.stringify(shipLogs));
  renderShipments();
  renderStockAndProd();
  showToast('Data pengiriman dihapus.');
};

document.getElementById('prodLogForm').addEventListener('submit', (e) => {
  e.preventDefault();
  prodLogs.unshift({
    date: document.getElementById('prodDate').value,
    size: document.getElementById('prodPackSize').value,
    gross: Number(document.getElementById('prodGross').value) || 0,
    net: Number(document.getElementById('prodNet').value) || 0,
    pcs: Number(document.getElementById('prodPcsAdded').value) || 0
  });
  localStorage.setItem('kba_prod_logs', JSON.stringify(prodLogs));
  e.target.reset();
  document.getElementById('prodDate').value = todayStr;
  renderStockAndProd();
  showToast('Hasil produksi & stok ditambahkan!');
});

document.getElementById('matStockForm').addEventListener('submit', (e) => {
  e.preventDefault();
  matLogs.unshift({
    name: document.getElementById('matName').value.trim(),
    type: document.getElementById('matType').value,
    qty: Number(document.getElementById('matQty').value) || 0,
    unit: document.getElementById('matUnit').value.trim()
  });
  localStorage.setItem('kba_mat_logs', JSON.stringify(matLogs));
  e.target.reset();
  document.getElementById('matQty').value = 1;
  document.getElementById('matUnit').value = 'kg';
  renderStockAndProd();
  showToast('Stok bahan dicatat!');
});

document.getElementById('shipForm').addEventListener('submit', (e) => {
  e.preventDefault();
  shipLogs.unshift({
    date: document.getElementById('shipDate').value,
    partner: document.getElementById('shipPartner').value.trim(),
    size: document.getElementById('shipSize').value,
    pcs: Number(document.getElementById('shipPcs').value) || 0,
    price: Number(document.getElementById('shipPrice').value) || 0
  });
  localStorage.setItem('kba_ship_logs', JSON.stringify(shipLogs));
  e.target.reset();
  document.getElementById('shipDate').value = todayStr;
  document.getElementById('shipPcs').value = 10;
  renderShipments();
  renderStockAndProd();
  showToast('Pengiriman dicatat & stok otomatis dikurangi!');
});

loadSettings();
renderIngredients();
setMode(currentMode);
renderHistory();
renderStockAndProd();
renderShipments();
