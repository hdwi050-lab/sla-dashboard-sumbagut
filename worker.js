// SLA Dashboard Worker
// Serves the dashboard HTML page
// Data di-fetch langsung dari GitHub raw oleh browser

const HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>SLA Dashboard - Kendala Sistem SUMBAGUT</title>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI','Inter',sans-serif;background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);color:#e0e0e0;min-height:100vh;padding:20px}
.container{max-width:1400px;margin:0 auto}
.header{text-align:center;padding:20px 0 15px;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:20px}
.header h1{font-size:28px;background:linear-gradient(90deg,#00f5ff,#ff00ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:6px}
.header .subtitle{color:#888;font-size:13px}

/* Filter Bar */
.filter-bar{background:rgba(255,255,255,0.05);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:20px 24px;margin-bottom:25px;display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between}
.filter-group{display:flex;flex-direction:column;gap:6px;flex:1;min-width:160px}
.filter-group label{font-size:12px;color:#888;text-transform:uppercase;letter-spacing:.5px;font-weight:600}
.filter-group input[type="date"]{background:rgba(0,0,0,0.3);border:1px solid rgba(0,245,255,0.3);border-radius:8px;padding:10px 14px;color:#e0e0e0;font-size:14px;font-family:inherit;color-scheme:dark;cursor:pointer;transition:border-color .2s}
.filter-group input[type="date"]:hover,.filter-group input[type="date"]:focus{border-color:#00f5ff;outline:none}
.filter-group select{background:rgba(0,0,0,0.3);border:1px solid rgba(168,85,247,0.3);border-radius:8px;padding:10px 14px;color:#e0e0e0;font-size:14px;font-family:inherit;cursor:pointer;transition:border-color .2s}
.filter-group select:hover,.filter-group select:focus{border-color:#a855f7;outline:none}
.preset-buttons{display:flex;gap:8px;flex-wrap:wrap}
.preset-btn{background:rgba(0,245,255,0.1);border:1px solid rgba(0,245,255,0.3);color:#00f5ff;padding:8px 14px;border-radius:8px;font-size:12px;cursor:pointer;transition:all .2s;font-weight:600}
.preset-btn:hover{background:rgba(0,245,255,0.25);transform:translateY(-1px)}
.preset-btn.active{background:rgba(0,245,255,0.3);border-color:#00f5ff;box-shadow:0 0 15px rgba(0,245,255,0.3)}

.kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:15px;margin-bottom:25px}
.kpi-card{background:rgba(255,255,255,0.05);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:18px;text-align:center;transition:transform .3s,box-shadow .3s}
.kpi-card:hover{transform:translateY(-3px);box-shadow:0 8px 30px rgba(0,245,255,0.15)}
.kpi-card .icon{font-size:24px;margin-bottom:6px}
.kpi-card .value{font-size:28px;font-weight:700;margin-bottom:3px;transition:all .3s}
.kpi-card .label{font-size:11px;color:#888;text-transform:uppercase;letter-spacing:1px}
.cyan .value{color:#00f5ff}.green .value{color:#00ff88}.yellow .value{color:#ffd700}
.red .value{color:#ff4757}.purple .value{color:#a855f7}.orange .value{color:#ff8c00}

.charts-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:18px;margin-bottom:25px}
.chart-card{background:rgba(255,255,255,0.05);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:20px}
.chart-card h3{font-size:15px;margin-bottom:16px;color:#e0e0e0;display:flex;align-items:center;gap:10px}
.chart-card h3::before{content:'';width:3px;height:18px;background:linear-gradient(180deg,#00f5ff,#a855f7);border-radius:2px}
.chart-container{position:relative;height:260px}

.sla-bar{margin:12px 0}
.sla-bar .sla-label{display:flex;justify-content:space-between;margin-bottom:5px;font-size:12px}
.sla-bar .sla-track{background:rgba(255,255,255,0.1);border-radius:8px;height:10px;overflow:hidden}
.sla-bar .sla-fill{height:100%;border-radius:8px;transition:width .6s ease-out}
.sla-fill.green{background:linear-gradient(90deg,#00ff88,#00cc6a)}
.sla-fill.yellow{background:linear-gradient(90deg,#ffd700,#ffaa00)}
.sla-fill.red{background:linear-gradient(90deg,#ff4757,#ff6b81)}

.table-section{background:rgba(255,255,255,0.05);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:20px;margin-bottom:25px}
.table-section h3{font-size:16px;margin-bottom:16px;display:flex;align-items:center;gap:10px}
.table-section h3::before{content:'';width:3px;height:20px;background:linear-gradient(180deg,#ff4757,#ffd700);border-radius:2px}
.data-table{width:100%;border-collapse:collapse;font-size:12px}
.data-table th{text-align:left;padding:10px 12px;background:rgba(0,245,255,0.1);color:#00f5ff;font-weight:600;text-transform:uppercase;font-size:10px;letter-spacing:.5px}
.data-table th:first-child{border-radius:6px 0 0 6px}
.data-table th:last-child{border-radius:0 6px 6px 0}
.data-table td{padding:10px 12px;border-bottom:1px solid rgba(255,255,255,0.05)}
.data-table tr:hover{background:rgba(255,255,255,0.03)}
.badge-over{background:rgba(255,71,87,0.2);color:#ff4757;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:600;border:1px solid rgba(255,71,87,0.3)}
.badge-good{background:rgba(0,255,136,0.15);color:#00ff88;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:600;border:1px solid rgba(0,255,136,0.3)}

.footer{text-align:center;padding:16px;color:#666;font-size:11px;border-top:1px solid rgba(255,255,255,0.1);margin-top:20px}
.no-data{text-align:center;padding:40px;color:#666;font-size:14px}
.loading{color:#00f5ff}

@media (max-width:768px){
  .filter-bar{flex-direction:column;align-items:stretch}
  .preset-buttons{justify-content:center}
}
</style>
</head>
<body>
<div class="container">

<div class="header">
<h1>⚡ SLA DASHBOARD KENDALA SISTEM</h1>
<div class="subtitle">SUMBAGUT Region • <span style="color:#00ff88">⚡ Live Data</span> • Update otomatis dari Feishu Base</div>
</div>

<!-- FILTER BAR -->
<div class="filter-bar">
  <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end;flex:1">
    <div class="filter-group">
      <label>📅 Tanggal Mulai</label>
      <input type="date" id="startDate">
    </div>
    <div class="filter-group">
      <label>📅 Tanggal Akhir</label>
      <input type="date" id="endDate">
    </div>
    <div class="filter-group">
      <label>🏢 Cabang / Dropoint</label>
      <select id="dpFilter"><option value="all">Semua Dropoint</option></select>
    </div>
    <div class="filter-group">
      <label>👤 Agent</label>
      <select id="agentFilter"><option value="all">Semua Agent</option></select>
    </div>
  </div>
  <div style="display:flex;flex-direction:column;gap:8px">
    <div style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:.5px;font-weight:600">Quick Select</div>
    <div class="preset-buttons">
      <button class="preset-btn" onclick="setPreset('7d')">7 Hari</button>
      <button class="preset-btn" onclick="setPreset('30d')">30 Hari</button>
      <button class="preset-btn" onclick="setPreset('month')">Bulan Ini</button>
      <button class="preset-btn" onclick="setPreset('lastMonth')">Bulan Lalu</button>
      <button class="preset-btn" onclick="setPreset('all')">Semua</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-left:10px">
      <div style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:.5px;font-weight:600">Realtime</div>
      <button class="preset-btn" onclick="manualRefresh()" style="background:rgba(0,255,136,0.1);border-color:rgba(0,255,136,0.3);color:#00ff88">
        🔄 Refresh
      </button>
    </div>
  </div>
</div>

<!-- KPI CARDS -->
<div class="kpi-grid">
<div class="kpi-card cyan"><div class="icon">📋</div><div class="value" id="kpiTotal">0</div><div class="label">Total Tiket</div></div>
<div class="kpi-card green"><div class="icon">✅</div><div class="value" id="kpiApproved">0</div><div class="label">Selesai</div></div>
<div class="kpi-card yellow"><div class="icon">⏳</div><div class="value" id="kpiPending">0</div><div class="label">Pending</div></div>
<div class="kpi-card red"><div class="icon">❌</div><div class="value" id="kpiRejected">0</div><div class="label">Rejected</div></div>
<div class="kpi-card purple"><div class="icon">⏱️</div><div class="value" id="kpiAvg">0h</div><div class="label">Avg Resolution</div></div>
<div class="kpi-card orange"><div class="icon">🎯</div><div class="value" id="kpiSla">0%</div><div class="label">SLA 24 Jam</div></div>
</div>

<!-- SLA PROGRESS -->
<div class="table-section">
<h3>📊 Pencapaian SLA</h3>
<div class="sla-bar"><div class="sla-label"><span>SLA 1 Jam (Super Fast)</span><span id="sla1Text">0/0 (0%)</span></div><div class="sla-track"><div class="sla-fill" id="sla1Bar" style="width:0%"></div></div></div>
<div class="sla-bar"><div class="sla-label"><span>SLA 4 Jam (Fast Response)</span><span id="sla4Text">0/0 (0%)</span></div><div class="sla-track"><div class="sla-fill" id="sla4Bar" style="width:0%"></div></div></div>
<div class="sla-bar"><div class="sla-label"><span>SLA 24 Jam (Resolution)</span><span id="sla24Text">0/0 (0%)</span></div><div class="sla-track"><div class="sla-fill" id="sla24Bar" style="width:0%"></div></div></div>
<div style="margin-top:12px;display:flex;gap:25px;flex-wrap:wrap;font-size:12px;color:#aaa;">
<span>Median: <strong id="valMedian" style="color:#00f5ff">0 jam</strong></span>
<span>Tercepat: <strong id="valMin" style="color:#00ff88">0 jam</strong></span>
<span>Terlama: <strong id="valMax" style="color:#ff4757">0 jam</strong></span>
</div>
</div>

<!-- CHARTS ROW 1 -->
<div class="charts-grid">
<div class="chart-card"><h3>📈 Tren Harian Tiket</h3><div class="chart-container"><canvas id="dailyChart"></canvas></div></div>
<div class="chart-card"><h3>📋 Tipe Pengajuan Terbanyak</h3><div class="chart-container"><canvas id="typeChart"></canvas></div></div>
</div>

<!-- CHARTS ROW 2 -->
<div class="charts-grid">
<div class="chart-card"><h3>👥 Performa per Agent</h3><div class="chart-container"><canvas id="agentChart"></canvas></div></div>
<div class="chart-card"><h3>🌅 Distribusi Waktu Pengajuan</h3><div class="chart-container"><canvas id="waktuChart"></canvas></div></div>
</div>

<!-- TOP DROPOINTS -->
<div class="table-section">
<h3>📍 Top 10 Dropoint dengan Pengajuan Terbanyak</h3>
<table class="data-table">
<thead><tr><th style="width:45px">Rank</th><th>Dropoint</th><th style="width:90px;text-align:center">Jumlah</th><th style="width:180px">Kontribusi</th></tr></thead>
<tbody id="dpTableBody"></tbody>
</table>
</div>

<!-- OVER SLA -->
<div class="table-section">
<h3>⚠️ Tiket Over SLA (>24 Jam) - <span id="overCount">0</span> tiket</h3>
<table class="data-table">
<thead><tr><th>Request No.</th><th>Perihal</th><th>Dropoint</th><th>Agent</th><th style="width:100px;text-align:center">Waktu</th></tr></thead>
<tbody id="overTableBody"></tbody>
</table>
</div>

<div class="footer">Generated by HERBIE 🤖 • Data Source: Form Kendala Sistem SUMBAGUT (Feishu Base) • <span id="totalRecords">0</span> records loaded</div>
</div>

<script>
// === EMBEDDED DATA ===
// === REALTIME DATA FETCH ===
// API endpoint - sesuaikan dengan Cloudflare Worker URL kamu
const API_ENDPOINT = './data.json';

// Fallback data (jika API tidak tersedia, pakai data terakhir yang di-cache)
let RAW_DATA = [];
let lastFetchTime = null;

// Fetch data dari API
async function fetchData() {
  const loadingEl = document.getElementById('totalRecords');
  if (loadingEl) {
    loadingEl.innerHTML = '<span class="loading">🔄 Loading data dari Feishu Base...</span>';
  }
  
  try {
    const response = await fetch(API_ENDPOINT + '?t=' + Date.now(), {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) {
      throw new Error('HTTP error: ' + response.status);
    }
    
    const result = await response.json();
    
    // Handle both formats: 
    // 1. API format: {success: true, data: [...], count: N}
    // 2. Direct array format: [...]
    let newData = [];
    let count = 0;
    let isCached = false;
    
    if (Array.isArray(result)) {
      newData = result;
      count = result.length;
    } else if (result.data && Array.isArray(result.data)) {
      newData = result.data;
      count = result.count || result.data.length;
      isCached = result.cached || false;
    } else if (result.success && result.data) {
      newData = result.data;
      count = result.count || result.data.length;
      isCached = result.cached || false;
    } else {
      throw new Error('Data format tidak dikenali');
    }
    
    if (newData.length === 0) {
      throw new Error('Tidak ada data');
    }
    
    RAW_DATA = newData;
    lastFetchTime = new Date();
    updateLastSyncInfo(count, isCached);
    return true;
  } catch (error) {
    console.warn('Gagal fetch data:', error.message);
    showSyncError(error.message);
    if (RAW_DATA.length > 0) {
      return true;
    }
    return false;
  }
}

function updateLastSyncInfo(count, cached) {
  const el = document.getElementById('totalRecords');
  if (!el) return;
  
  const timeStr = lastFetchTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const cacheBadge = cached ? ' <span style="color:#ffd700">(cache)</span>' : ' <span style="color:#00ff88">(live)</span>';
  el.innerHTML = \`\${count} records • Sync terakhir: \${timeStr} WIB\${cacheBadge}\`;
}

function showSyncError(msg) {
  const el = document.getElementById('totalRecords');
  if (!el) return;
  el.innerHTML = \`<span style="color:#ff4757">⚠️ Offline mode: \${msg}</span>\`;
}

// Auto refresh setiap 60 detik
let autoRefreshInterval = null;
function startAutoRefresh(seconds = 60) {
  if (autoRefreshInterval) clearInterval(autoRefreshInterval);
  autoRefreshInterval = setInterval(async () => {
    const success = await fetchData();
    if (success) {
      applyFiltersAndUpdate();
    }
  }, seconds * 1000);
}



// === STATE ===
let filteredData = [];
let charts = {};



async function manualRefresh() {
  const success = await fetchData();
  if (success) {
    applyFiltersAndUpdate();
  }
}

// Re-apply current filters and update dashboard (dipanggil saat auto-refresh)
function applyFiltersAndUpdate() {
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  const dpFilter = document.getElementById('dpFilter').value;
  const agentFilter = document.getElementById('agentFilter').value;
  
  // Re-populate filter dropdowns
  populateFilters();
  
  // Restore filter values
  if (dpFilter) document.getElementById('dpFilter').value = dpFilter;
  if (agentFilter) document.getElementById('agentFilter').value = agentFilter;
  
  // Re-apply date filters
  if (startDate) document.getElementById('startDate').value = startDate;
  if (endDate) document.getElementById('endDate').value = endDate;
  
  updateDashboard();
  updateChartsData();
}

// === INIT ===
document.addEventListener('DOMContentLoaded', async () => {
  initFilters();
  initCharts();
  
  // Fetch realtime data dulu
  const hasData = await fetchData();
  
  if (!hasData || RAW_DATA.length === 0) {
    // Fallback: tampilkan pesan jika tidak ada data sama sekali
    const footerEl = document.getElementById('totalRecords');
    if (footerEl) {
      footerEl.innerHTML = '<span style="color:#ff4757">⚠️ Belum ada data. Pastikan API sudah di-config dengan benar.</span>';
    }
  }
  
  // Default: last 30 days from latest data
  const latest = RAW_DATA.length > 0 ? Math.max(...RAW_DATA.map(r => r.s)) : Date.now();
  const latestDate = new Date(latest);
  const thirtyDaysAgo = new Date(latest);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  document.getElementById('startDate').value = formatDate(thirtyDaysAgo);
  document.getElementById('endDate').value = formatDate(latestDate);
  
  applyFilter();
  document.getElementById('totalRecords').textContent = RAW_DATA.length.toLocaleString();
});

function formatDate(d) {
  return d.toISOString().split('T')[0];
}

function initFilters() {
  // Populate dropoint filter
  const dpSet = new Set(RAW_DATA.map(r => r.d).filter(d => d));
  const dpSel = document.getElementById('dpFilter');
  [...dpSet].sort().forEach(dp => {
    const opt = document.createElement('option');
    opt.value = dp; opt.textContent = dp;
    dpSel.appendChild(opt);
  });
  
  // Populate agent filter  
  const agSet = new Set(RAW_DATA.map(r => r.a).filter(a => a));
  const agSel = document.getElementById('agentFilter');
  [...agSet].sort().forEach(a => {
    const opt = document.createElement('option');
    opt.value = a; opt.textContent = a;
    agSel.appendChild(opt);
  });
  
  // Listeners
  ['startDate','endDate','dpFilter','agentFilter'].forEach(id => {
    document.getElementById(id).addEventListener('change', applyFilter);
  });
}

function setPreset(preset) {
  const latest = new Date(Math.max(...RAW_DATA.map(r => r.s)));
  let start = new Date(latest);
  
  switch(preset) {
    case '7d': start.setDate(start.getDate() - 7); break;
    case '30d': start.setDate(start.getDate() - 30); break;
    case 'month': start = new Date(latest.getFullYear(), latest.getMonth(), 1); break;
    case 'lastMonth':
      start = new Date(latest.getFullYear(), latest.getMonth() - 1, 1);
      const endLM = new Date(latest.getFullYear(), latest.getMonth(), 0);
      document.getElementById('endDate').value = formatDate(endLM);
      break;
    case 'all':
      start = new Date(Math.min(...RAW_DATA.map(r => r.s)));
      break;
  }
  
  document.getElementById('startDate').value = formatDate(start);
  if (preset !== 'lastMonth') {
    document.getElementById('endDate').value = formatDate(latest);
  }
  
  // Update active button
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  
  applyFilter();
}

function applyFilter() {
  const startVal = document.getElementById('startDate').value;
  const endVal = document.getElementById('endDate').value;
  const dpVal = document.getElementById('dpFilter').value;
  const agVal = document.getElementById('agentFilter').value;
  
  if (!startVal || !endVal) return;
  
  const startTs = new Date(startVal + 'T00:00:00').getTime();
  const endTs = new Date(endVal + 'T23:59:59').getTime();
  
  filteredData = RAW_DATA.filter(r => {
    if (r.s < startTs || r.s > endTs) return false;
    if (dpVal !== 'all' && r.d !== dpVal) return false;
    if (agVal !== 'all' && r.a !== agVal) return false;
    return true;
  });
  
  updateDashboard();
}

function updateDashboard() {
  const data = filteredData;
  const total = data.length;
  
  // Status counts
  let approved = 0, rejected = 0, pending = 0;
  const completed = [];
  const byType = {};
  const byAgent = {};
  const byWaktu = {};
  const byDropoint = {};
  const byDay = {};
  const overSLA = [];
  
  data.forEach(r => {
    if (r.st === 'Approved') approved++;
    else if (r.st === 'Rejected') rejected++;
    else if (['Under Review','PENDING','Pending','IN_PROGRESS'].includes(r.st)) pending++;
    
    if (r.t) byType[r.t] = (byType[r.t] || 0) + 1;
    if (r.a) byAgent[r.a] = (byAgent[r.a] || 0) + 1;
    if (r.w) byWaktu[r.w] = (byWaktu[r.w] || 0) + 1;
    if (r.d) byDropoint[r.d] = (byDropoint[r.d] || 0) + 1;
    
    const day = new Date(r.s).toISOString().slice(0, 10);
    byDay[day] = (byDay[day] || 0) + 1;
    
    if (r.st === 'Approved' && r.rh > 0) {
      completed.push(r.rh);
      if (r.rh > 24) overSLA.push(r);
    }
  });
  
  // KPIs
  document.getElementById('kpiTotal').textContent = total.toLocaleString();
  document.getElementById('kpiApproved').textContent = approved.toLocaleString();
  document.getElementById('kpiPending').textContent = pending.toLocaleString();
  document.getElementById('kpiRejected').textContent = rejected.toLocaleString();
  
  const n = completed.length;
  const avg = n > 0 ? completed.reduce((a,b) => a+b, 0) / n : 0;
  const med = n > 0 ? [...completed].sort((a,b)=>a-b)[Math.floor(n/2)] : 0;
  const mn = n > 0 ? Math.min(...completed) : 0;
  const mx = n > 0 ? Math.max(...completed) : 0;
  
  document.getElementById('kpiAvg').textContent = avg.toFixed(1) + 'h';
  
  const w1 = completed.filter(h => h <= 1).length;
  const w4 = completed.filter(h => h <= 4).length;
  const w24 = completed.filter(h => h <= 24).length;
  
  const p1 = n > 0 ? (w1/n*100) : 0;
  const p4 = n > 0 ? (w4/n*100) : 0;
  const p24 = n > 0 ? (w24/n*100) : 0;
  
  document.getElementById('kpiSla').textContent = p24.toFixed(0) + '%';
  
  // SLA bars
  document.getElementById('sla1Text').textContent = w1 + '/' + n + ' (' + p1.toFixed(1) + '%)';
  document.getElementById('sla4Text').textContent = w4 + '/' + n + ' (' + p4.toFixed(1) + '%)';
  document.getElementById('sla24Text').textContent = w24 + '/' + n + ' (' + p24.toFixed(1) + '%)';
  
  const bar1 = document.getElementById('sla1Bar');
  const bar4 = document.getElementById('sla4Bar');
  const bar24 = document.getElementById('sla24Bar');
  
  bar1.style.width = p1 + '%';
  bar4.style.width = p4 + '%';
  bar24.style.width = p24 + '%';
  
  bar1.className = 'sla-fill ' + (p1 >= 80 ? 'green' : p1 >= 50 ? 'yellow' : 'red');
  bar4.className = 'sla-fill ' + (p4 >= 80 ? 'green' : p4 >= 50 ? 'yellow' : 'red');
  bar24.className = 'sla-fill ' + (p24 >= 90 ? 'green' : p24 >= 70 ? 'yellow' : 'red');
  
  document.getElementById('valMedian').textContent = med.toFixed(1) + ' jam';
  document.getElementById('valMin').textContent = mn.toFixed(1) + ' jam';
  document.getElementById('valMax').textContent = mx.toFixed(1) + ' jam';
  
  // Charts
  updateCharts(byDay, byType, byAgent, byWaktu);
  
  // Dropoint table
  updateDpTable(byDropoint, total);
  
  // Over SLA table
  updateOverTable(overSLA);
  document.getElementById('overCount').textContent = overSLA.length;
}

function initCharts() {
  Chart.defaults.color = '#888';
  Chart.defaults.borderColor = 'rgba(255,255,255,0.05)';
  
  const commonOpt = { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}} };
  
  charts.daily = new Chart(document.getElementById('dailyChart'), {
    type:'line',
    data:{labels:[],datasets:[{label:'Tiket',data:[],borderColor:'#00f5ff',backgroundColor:'rgba(0,245,255,0.1)',fill:true,tension:0.4,pointBackgroundColor:'#00f5ff',pointBorderColor:'#fff',pointBorderWidth:2,pointRadius:3}]},
    options:{...commonOpt, scales:{y:{beginAtZero:true,grid:{color:'rgba(255,255,255,0.05)'}},x:{grid:{display:false}}}}
  });
  
  charts.type = new Chart(document.getElementById('typeChart'), {
    type:'bar',
    data:{labels:[],datasets:[{label:'Jumlah',data:[],backgroundColor:['rgba(0,245,255,0.7)','rgba(168,85,247,0.7)','rgba(255,215,0,0.7)','rgba(0,255,136,0.7)','rgba(255,71,87,0.7)','rgba(255,140,0,0.7)','rgba(54,162,235,0.7)','rgba(255,99,132,0.7)'],borderRadius:6}]},
    options:{...commonOpt, indexAxis:'y', scales:{x:{beginAtZero:true,grid:{color:'rgba(255,255,255,0.05)'}},y:{grid:{display:false}}}}
  });
  
  charts.agent = new Chart(document.getElementById('agentChart'), {
    type:'doughnut',
    data:{labels:[],datasets:[{data:[],backgroundColor:['#00f5ff','#a855f7','#ffd700','#00ff88','#ff8c00','#ff6b81','#36a2eb'],borderWidth:0}]},
    options:{responsive:true,maintainAspectRatio:false,cutout:'60%',plugins:{legend:{position:'right',labels:{boxWidth:10,padding:8,font:{size:11}}}}}
  });
  
  charts.waktu = new Chart(document.getElementById('waktuChart'), {
    type:'polarArea',
    data:{labels:[],datasets:[{data:[],backgroundColor:['rgba(255,215,0,0.7)','rgba(0,245,255,0.7)','rgba(255,140,0,0.7)','rgba(168,85,247,0.7)'],borderWidth:0}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'right',labels:{boxWidth:10,padding:8,font:{size:11}}}}}
  });
}

function updateCharts(byDay, byType, byAgent, byWaktu) {
  // Daily chart - sort dates
  const days = Object.keys(byDay).sort();
  charts.daily.data.labels = days.map(d => d.slice(5)); // MM-DD
  charts.daily.data.datasets[0].data = days.map(d => byDay[d]);
  charts.daily.update('none');
  
  // Type chart - top 8
  const typeEntries = Object.entries(byType).sort((a,b) => b[1]-a[1]).slice(0,8);
  charts.type.data.labels = typeEntries.map(e => e[0]);
  charts.type.data.datasets[0].data = typeEntries.map(e => e[1]);
  charts.type.update('none');
  
  // Agent chart
  const agEntries = Object.entries(byAgent).sort((a,b) => b[1]-a[1]);
  charts.agent.data.labels = agEntries.map(e => e[0]);
  charts.agent.data.datasets[0].data = agEntries.map(e => e[1]);
  charts.agent.update('none');
  
  // Waktu chart
  const wEntries = Object.entries(byWaktu).sort((a,b) => b[1]-a[1]);
  charts.waktu.data.labels = wEntries.map(e => e[0]);
  charts.waktu.data.datasets[0].data = wEntries.map(e => e[1]);
  charts.waktu.update('none');
}

function updateDpTable(byDropoint, total) {
  const tbody = document.getElementById('dpTableBody');
  const entries = Object.entries(byDropoint).sort((a,b) => b[1]-a[1]).slice(0,10);
  
  if (entries.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="no-data">Tidak ada data untuk periode yang dipilih</td></tr>';
    return;
  }
  
  const colors = ['#ffd700','#c0c0c0','#cd7f32','#00f5ff','#a855f7'];
  tbody.innerHTML = entries.map((e, i) => {
    const pct = total > 0 ? (e[1]/total*100).toFixed(1) : 0;
    const color = i < 5 ? colors[i] : '#888';
    return \`<tr>
<td><span style="color:\${color};font-weight:700;font-size:14px">#\${i+1}</span></td>
<td>\${e[0]}</td>
<td style="text-align:center;font-weight:600">\${e[1]}</td>
<td><div style="background:rgba(255,255,255,0.1);border-radius:4px;height:7px;width:100%;"><div style="background:linear-gradient(90deg,#00f5ff,#a855f7);height:100%;border-radius:4px;width:\${pct}%;"></div></div></td>
</tr>\`;
  }).join('');
}

function updateOverTable(overSLA) {
  const tbody = document.getElementById('overTableBody');
  const sorted = overSLA.sort((a,b) => b.rh - a.rh).slice(0, 20);
  
  if (sorted.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#00ff88;padding:25px;">🎉 Tidak ada tiket yang melebihi SLA 24 jam!</td></tr>';
    return;
  }
  
  tbody.innerHTML = sorted.map(r => \`
<tr>
<td>\${r.r}</td>
<td>\${r.p || '-'}</td>
<td>\${r.d || '-'}</td>
<td>\${r.a || '-'}</td>
<td style="text-align:center;"><span class="badge-over">\${r.rh.toFixed(1)} jam</span></td>
</tr>
\`).join('');
}
</script>
</body>
</html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Health check
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', time: new Date().toISOString() }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Serve dashboard HTML untuk semua path
    return new Response(HTML, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      }
    });
  }
};
