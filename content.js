let isEnabled = false;
let autoPlayEnabled = false;
let currentDepth = 12;
let lastFEN = '';
let pollInterval = null;
let analysisPanel = null;
let lastBestMove = null;
let isBotGame = false;

// FUNGSI DETEKSI BOT (Dipindah ke sini biar tidak error)
function isPlayingBot() {
  const botIndicators = ['.bot-avatar', '[class*="bot-"]', '.game-review-bot', '.computer-opponent', '[data-cy="bot-opponent"]'];
  for (const sel of botIndicators) {
    if (document.querySelector(sel)) return true;
  }
  const opponentArea = document.querySelector('.player-component.opponent, .opponent-info');
  if (opponentArea && /bot|komputer|computer/i.test(opponentArea.textContent)) return true;
  if (window.location.href.includes('/play/computer') || window.location.href.includes('/play/bot')) return true;
  return false;
}

chrome.storage.local.get(['enabled', 'depth', 'autoPlay'], (result) => {
  isEnabled = result.enabled || false;
  autoPlayEnabled = result.autoPlay || false;
  currentDepth = result.depth || 12;
  if (isEnabled) startPolling();
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.action === 'toggle') {
    isEnabled = message.enabled;
    currentDepth = message.depth || currentDepth;
    if (isEnabled) startPolling();
    else { stopPolling(); removePanel(); clearArrow(); }
  }
  if (message.action === 'setDepth') currentDepth = message.depth;
  if (message.action === 'setAutoPlay') {
    autoPlayEnabled = message.autoPlay;
    if (autoPlayEnabled && !isBotGame) {
      showError('Auto play hanya aktif di mode Bot. Lawan manusia terdeteksi.');
      autoPlayEnabled = false;
      chrome.storage.local.set({ autoPlay: false });
    }
  }
});

function startPolling() {
  if (pollInterval) clearInterval(pollInterval);
  analyzeCurrentPosition();
  pollInterval = setInterval(analyzeCurrentPosition, 700);
}

function stopPolling() {
  if (pollInterval) { clearInterval(pollInterval); pollInterval = null; }
}

async function analyzeCurrentPosition() {
  const fen = buildFEN();
  if (!fen || fen === lastFEN) return;

  isBotGame = isPlayingBot();
  lastFEN = fen;
  showLoading();

  try {
    const response = await fetch('https://chess-api.com/v1', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fen, depth: Math.min(currentDepth, 18) })
    });
    const data = await response.json();

    if (data && data.move) {
      lastBestMove = data.move;
      const evalScore = data.eval?.value ?? null;

      const from = data.move.slice(0, 2);
      const to = data.move.slice(2, 4);
      drawArrow(from, to);

      showBestMove(data.move, data.eval, data.depth);

      if (autoPlayEnabled && isBotGame) {
        executeMove(from, to);
      }
    } else {
      showError('Tidak ada respons engine');
    }
  } catch (error) {
    showError('Error: ' + error.message);
  }
}

function executeMove(from, to) {
  const boardEl = getBoardElement();
  if (!boardEl) return;
  const fromPos = squareToPixel(from, boardEl);
  const toPos = squareToPixel(to, boardEl);

  function simulateClick(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return;
    ['mousedown', 'mouseup', 'click'].forEach(type => {
      el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }));
    });
  }

  setTimeout(() => simulateClick(fromPos.x, fromPos.y), 100);
  setTimeout(() => simulateClick(toPos.x, toPos.y), 300);
}

function createPanel() {
  if (analysisPanel && document.body.contains(analysisPanel)) return analysisPanel;
  analysisPanel = document.createElement('div');
  analysisPanel.id = 'foxraka-panel';
  analysisPanel.style.cssText = `
    position: fixed; bottom: 20px; right: 20px; z-index: 999999;
    background: #1a1a2e; color: #e8e8e8; padding: 16px 20px;
    border-radius: 12px; border: 2px solid #ff8c00;
    font-family: 'Segoe UI', sans-serif; font-size: 14px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.6); min-width: 240px; max-width: 320px;
  `;
  document.body.appendChild(analysisPanel);
  return analysisPanel;
}

function showLoading() {
  const panel = createPanel();
  panel.innerHTML = `<div style="color:#ff8c00;font-weight:bold;">🦊 Foxraka</div><div style="color:#ffcc00;">⏳ Menganalisis...</div>`;
}

function showBestMove(move, evaluation, depth) {
  const panel = createPanel();
  let evalText = '';
  if (evaluation) {
    if (evaluation.type === 'mate') evalText = `Mate dalam ${Math.abs(evaluation.value)}`;
    else evalText = `${evaluation.value > 0 ? '+' : ''}${(evaluation.value / 100).toFixed(2)}`;
  }
  const botBadge = isBotGame ? '<span style="color:#00ff88;">🤖 Mode Bot</span>' : '<span style="color:#ff4466;">👤 Lawan Manusia — Auto Play OFF</span>';

  panel.innerHTML = `
    <div style="color:#ff8c00;font-weight:bold;margin-bottom:6px;">🦊 Foxraka</div>
    <div style="font-size:24px;color:#00ff88;font-weight:bold;margin:6px 0;">${move}</div>
    <div style="color:#ffcc00;font-size:12px;">Eval: ${evalText} · Depth: ${depth || '-'}</div>
    <div style="font-size:11px;margin-top:6px;">${botBadge}</div>
  `;
}

function showError(msg) {
  const panel = createPanel();
  panel.innerHTML = `<div style="color:#ff8c00;font-weight:bold;">🦊 Foxraka</div><div style="color:#ff4466;font-size:12px;">${msg}</div>`;
}

function removePanel() {
  if (analysisPanel) { analysisPanel.remove(); analysisPanel = null; }
}

console.log('[Foxraka] Content script loaded.');
