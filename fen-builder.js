// fen-builder.js
// Membaca papan Chess.com dari DOM dan menghasilkan FEN string

const PIECE_CLASS_REGEX = /(wp|wn|wb|wr|wq|wk|bp|bn|bb|br|bq|bk)/;
const SQUARE_CLASS_REGEX = /square-(\d)(\d)/;

function buildFEN() {
  // Chess.com menyimpan setiap bidak dalam elemen dengan class seperti "piece wp square-52"
  // square-52 artinya kolom 5 (file e), baris 2 (rank 7 dari atas)
  const pieces = document.querySelectorAll('.piece');
  
  if (pieces.length === 0) {
    return null; // Papan belum loaded atau bukan halaman game
  }

  // Inisialisasi papan kosong 8x8
  const board = Array(8).fill(null).map(() => Array(8).fill(''));

  pieces.forEach(piece => {
    const className = piece.className;
    const pieceMatch = className.match(PIECE_CLASS_REGEX);
    const squareMatch = className.match(SQUARE_CLASS_REGEX);

    if (!pieceMatch || !squareMatch) return;

    const pieceCode = pieceMatch[1]; // contoh: "wp" = white pawn
    const col = parseInt(squareMatch[1]) - 1; // 1-8 jadi 0-7
    const row = parseInt(squareMatch[2]) - 1; // 1-8 jadi 0-7

    if (row >= 0 && row < 8 && col >= 0 && col < 8) {
      // Konversi ke notasi FEN: putih = huruf besar, hitam = huruf kecil
      const color = pieceCode[0]; // 'w' atau 'b'
      const type = pieceCode[1]; // 'p', 'n', 'b', 'r', 'q', 'k'
      board[row][col] = color === 'w' ? type.toUpperCase() : type;
    }
  });

  // Konversi board array ke string FEN
  let fen = '';
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === '') {
        empty++;
      } else {
        if (empty > 0) { fen += empty; empty = 0; }
        fen += board[r][c];
      }
    }
    if (empty > 0) fen += empty;
    if (r < 7) fen += '/';
  }

  // Deteksi giliran: Chess.com menandai papan dengan class "flipped" kalau kita main hitam
  // Default: putih jalan. Untuk sederhananya, kita coba deteksi dari highlight langkah terakhir
  const isBlackTurn = detectBlackTurn();
  const turn = isBlackTurn ? 'b' : 'w';

  // Castling rights & en passant: untuk simplisitas, kita set default
  // (Ini bisa menyebabkan analisis kurang akurat di kasus langka)
  fen += ` ${turn} KQkq - 0 1`;

  return fen;
}

function detectBlackTurn() {
  // Chess.com menandai papan dengan class "flipped" saat kita bermain sebagai hitam
  const boardEl = document.querySelector('chess-board, .board');
  if (boardEl && boardEl.classList.contains('flipped')) {
    // Kalau papan flipped, kita hitam. Tapi giliran siapa?
    // Kita cek highlight langkah terakhir: jika bidak putih yang terakhir jalan, berarti sekarang hitam
    // Implementasi sederhana: cek elemen highlight
    const lastMoveHighlight = document.querySelector('.highlight');
    if (lastMoveHighlight) {
      const pieceInHighlight = lastMoveHighlight.querySelector('.piece');
      if (pieceInHighlight) {
        const cls = pieceInHighlight.className;
        // Jika bidak di highlight adalah putih, berarti sekarang giliran hitam
        if (cls.includes('w')) return true;
        if (cls.includes('b')) return false;
      }
    }
  }
  // Fallback: cek siapa yang punya "clock" aktif (bisa dilihat dari class)
  const activeClock = document.querySelector('.clock-player-turn');
  if (activeClock) {
    const isWhiteClock = activeClock.classList.contains('clock-white');
    return !isWhiteClock; // jika clock hitam aktif, berarti hitam jalan
  }
  return false;
}
