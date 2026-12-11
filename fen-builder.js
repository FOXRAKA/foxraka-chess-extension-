const PIECE_CLASS_REGEX = /(wp|wn|wb|wr|wq|wk|bp|bn|bb|br|bq|bk)/;
const SQUARE_CLASS_REGEX = /square-(\d)(\d)/;

function buildFEN() {
  const pieces = document.querySelectorAll('.piece');
  if (pieces.length === 0) return null;

  const board = Array(8).fill(null).map(() => Array(8).fill(''));

  pieces.forEach(piece => {
    const pieceMatch = piece.className.match(PIECE_CLASS_REGEX);
    const squareMatch = piece.className.match(SQUARE_CLASS_REGEX);
    if (!pieceMatch || !squareMatch) return;

    const pieceCode = pieceMatch[1];
    const col = parseInt(squareMatch[1]) - 1;
    const row = parseInt(squareMatch[2]) - 1;

    if (row >= 0 && row < 8 && col >= 0 && col < 8) {
      const color = pieceCode[0];
      const type = pieceCode[1];
      board[row][col] = color === 'w' ? type.toUpperCase() : type;
    }
  });

  let fen = '';
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === '') empty++;
      else {
        if (empty > 0) { fen += empty; empty = 0; }
        fen += board[r][c];
      }
    }
    if (empty > 0) fen += empty;
    if (r < 7) fen += '/';
  }

  const turn = detectTurn();
  fen += ` ${turn} KQkq - 0 1`;
  return fen;
}

function detectTurn() {
  const activeClock = document.querySelector('.clock-player-turn');
  if (activeClock) {
    return activeClock.classList.contains('clock-white') ? 'w' : 'b';
  }
  const flipped = document.querySelector('chess-board.flipped, .board.flipped');
  return flipped ? 'b' : 'w';
}

// cari elemen papan untuk overlay panah
function getBoardElement() {
  return document.querySelector('chess-board') ||
         document.querySelector('.board') ||
         document.querySelector('#board-single') ||
         document.querySelector('wc-chess-board');
}

// konversi koordinat kotak ke posisi pixel di papan
function squareToPixel(square, boardEl) {
  const rect = boardEl.getBoundingClientRect();
  const isFlipped = boardEl.classList.contains('flipped');
  const file = square.charCodeAt(0) - 97; // a=0
  const rank = parseInt(square[1]) - 1;   // 1=0
  const col = isFlipped ? 7 - file : file;
  const row = isFlipped ? rank : 7 - rank;
  const size = rect.width / 8;
  return {
    x: rect.left + col * size + size / 2,
    y: rect.top + row * size + size / 2,
    size
  };
}

// ekstrak langkah terakhir dari highlight
function getLastMove() {
  const highlights = document.querySelectorAll('.highlight');
  if (highlights.length < 2) return null;
  const squares = [];
  highlights.forEach(h => {
    const m = h.className.match(SQUARE_CLASS_REGEX);
    if (m) {
      const file = String.fromCharCode(96 + parseInt(m[1]));
      const rank = 9 - parseInt(m[2]);
      squares.push(file + rank);
    }
  });
  if (squares.length >= 2) return { from: squares[0], to: squares[1] };
  return null;
}
