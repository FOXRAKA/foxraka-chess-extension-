// content.js
// Berjalan di halaman Chess.com, membaca papan, minta analisis Stockfish

let isEnabled = false;
let lastFEN = '';
let pollInterval = null;
let analysisPanel = null;

// Muat preferensi dari storage
chrome.storage.local.get(['enabled', 'depth'], (result) => {
  isEnabled = result.enabled || false;
  const depth = result.depth || 12;
  if (isEnabled) startPolling(depth);
});

// Dengar perubahan dari popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggle') {
    isEnabled = message.enabled;
    if (isEnabled) {
      startPolling(message.depth || 12);
    } else {
      stopPolling();
      removePanel();
    }
  }
  if (message.action === 'setDepth' && isEnabled) {
    // Restart polling dengan depth baru
    stopPolling();
    startPolling(message.depth);
  }
});

function startPolling(depth) {
  if (pollInterval) clearInterval(pollInterval);
  
  // Polling pertama langsung
  analyzeCurrentPosition(depth);
  
  // Polling setiap 700ms (sesuai rekomendasi dari proyek serupa) [citation:5]
  pollInterval = setInterval(() => {
    analyzeCurrentPosition(depth);
  }, 700);
}

function stopPolling() {
  if (pollInterval) {
    clearInterval(pollInterval);
    pollInterval = null;
  }
}

async function analyzeCurrentPosition(depth) {
  const fen = buildFEN();
  
  // Jika tidak ada papan atau posisi tidak berubah, skip
  if (!fen || fen === lastFEN) return;
  
  lastFEN = fen;
  console.log('[Foxraka] FEN:', fen);
  
  showLoading();
  
  try {
    // Gunakan Chess-API.com (Stockfish hosted, gratis) [citation:5]
    // Alternatif: stockfish.online
    const response = await fetch('https://chess-api.com/v1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fen: fen,
        depth: Math.min(depth, 18) // batasi depth biar responsif
      })
    });
    
    const data = await response.json();
    
    if (data && data.move) {
      showBestMove(data.move, data.eval, data.depth);
    } else {
      showError('Tidak ada respons dari engine');
    }
  } catch (error) {
    console.error('[Foxraka] Error:', error);
    showError('Gagal menghubungi engine: ' + error.message);
  }
}

function createPanel() {
  if (analysisPanel) return analysisPanel;
  
  analysisPanel = document.createElement('div');
  analysisPanel.id = 'foxraka-panel';
  analysisPanel.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 999999;
    background: #1a1a2e;
    color: #e8e8e8;
    padding: 16px 20px;
    border-radius: 12px;
    border: 2px solid #ff8c00;
    font-family: 'Segoe UI', sans-serif;
    font-size: 14px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.6);
    min-width: 220px;
    max-width: 300px;
  `;
  document.body.appendChild(analysisPanel);
  return analysisPanel;
}

function showLoading() {
  const panel = createPanel();
  panel.innerHTML = `
    <div style="color:#ff8c00; font-weight:bold; margin-bottom:8px;">🦊 Foxraka</div>
    <div style="color:#ffcc00;">⏳ Menganalisis...</div>
  `;
}

function showBestMove(move, evaluation, depth) {
  const panel = createPanel();
  
  // Evaluasi: bisa berupa angka centipawn atau mate
  let evalText = '';
  if (evaluation !== undefined && evaluation !== null) {
    if (evaluation.type === 'mate') {
      evalText = `Mate dalam ${Math.abs(evaluation.value)}`;
    } else {
      const score = (evaluation.value / 100).toFixed(2);
      evalText = `${score > 0 ? '+' : ''}${score}`;
    }
  }
  
  panel.innerHTML = `
    <div style="color:#ff8c00; font-weight:bold; margin-bottom:8px;">🦊 Foxraka</div>
    <div style="font-size:24px; color:#00ff88; font-weight:bold; margin:8px 0;">
      ${move}
    </div>
    <div style="color:#ffcc00; font-size:12px;">
      Evaluasi: ${evalText} · Depth: ${depth || '-'}
    </div>
    <div style="color:#888; font-size:10px; margin-top:8px;">
      ⚠️ Hanya untuk latihan/analisis
    </div>
  `;
}

function showError(msg) {
  const panel = createPanel();
  panel.innerHTML = `
    <div style="color:#ff8c00; font-weight:bold; margin-bottom:8px;">🦊 Foxraka</div>
    <div style="color:#ff4466; font-size:12px;">${msg}</div>
  `;
}

function removePanel() {
  if (analysisPanel) {
    analysisPanel.remove();
    analysisPanel = null;
  }
}

console.log('[Foxraka] Content script loaded. Menunggu diaktifkan...');
