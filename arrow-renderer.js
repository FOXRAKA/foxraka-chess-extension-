let arrowLayer = null;

function ensureArrowLayer() {
  const boardEl = getBoardElement();
  if (!boardEl) return null;

  if (arrowLayer && document.body.contains(arrowLayer)) {
    // Reposisi layer jika papan berubah ukuran
    const rect = boardEl.getBoundingClientRect();
    arrowLayer.style.left = rect.left + 'px';
    arrowLayer.style.top = rect.top + 'px';
    arrowLayer.style.width = rect.width + 'px';
    arrowLayer.style.height = rect.height + 'px';
    return arrowLayer;
  }

  if (arrowLayer) arrowLayer.remove();

  arrowLayer = document.createElement('div');
  arrowLayer.id = 'foxraka-arrow-layer';
  const rect = boardEl.getBoundingClientRect();
  arrowLayer.style.position = 'fixed';
  arrowLayer.style.left = rect.left + 'px';
  arrowLayer.style.top = rect.top + 'px';
  arrowLayer.style.width = rect.width + 'px';
  arrowLayer.style.height = rect.height + 'px';
  arrowLayer.style.pointerEvents = 'none';
  arrowLayer.style.zIndex = '999998';

  arrowLayer.innerHTML = `
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none"
         style="position:absolute;top:0;left:0;">
      <defs>
        <marker id="foxraka-arrowhead" markerWidth="6" markerHeight="6"
                refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#ff8c00"/>
        </marker>
      </defs>
      <line id="foxraka-arrow-line" x1="0" y1="0" x2="0" y2="0"
            stroke="#ff8c00" stroke-width="1.2"
            marker-end="url(#foxraka-arrowhead)"
            style="filter: drop-shadow(0 0 2px rgba(255,140,0,0.8));"/>
    </svg>
  `;

  document.body.appendChild(arrowLayer);
  return arrowLayer;
}

function drawArrow(fromSquare, toSquare) {
  const boardEl = getBoardElement();
  if (!boardEl) return;
  const layer = ensureArrowLayer();
  if (!layer) return;

  const from = squareToPixel(fromSquare, boardEl);
  const to = squareToPixel(toSquare, boardEl);
  const rect = boardEl.getBoundingClientRect();

  // Konversi ke koordinat relatif layer (0-100)
  const x1 = ((from.x - rect.left) / rect.width) * 100;
  const y1 = ((from.y - rect.top) / rect.height) * 100;
  const x2 = ((to.x - rect.left) / rect.width) * 100;
  const y2 = ((to.y - rect.top) / rect.height) * 100;

  const line = layer.querySelector('#foxraka-arrow-line');
  if (line) {
    line.setAttribute('x1', x1);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2);
    line.setAttribute('y2', y2);
    line.style.display = 'block';
  }
}

function clearArrow() {
  if (arrowLayer) {
    const line = arrowLayer.querySelector('#foxraka-arrow-line');
    if (line) line.style.display = 'none';
  }
}

function showBlunderMark(square, text) {
  const boardEl = getBoardElement();
  if (!boardEl) return;
  const pos = squareToPixel(square, boardEl);
  const mark = document.createElement('div');
  mark.className = 'foxraka-blunder';
  mark.textContent = text;
  mark.style.left = (pos.x - 10) + 'px';
  mark.style.top = (pos.y - 20) + 'px';
  mark.style.color = text.includes('Blunder') ? '#ff4466' : '#ffcc00';
  document.body.appendChild(mark);
  setTimeout(() => mark.remove(), 2000);
}
