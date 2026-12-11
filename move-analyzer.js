let previousEval = null;
let previousFEN = null;

// Klasifikasi kualitas langkah berdasarkan selisih evaluasi (centipawn)
function classifyMove(evalBefore, evalAfter, mover) {
  if (evalBefore === null || evalAfter === null) return null;

  let delta;
  if (mover === 'w') {
    delta = evalAfter - evalBefore; // putih: makin besar makin bagus
  } else {
    delta = evalBefore - evalAfter; // hitam: makin kecil makin bagus
  }

  if (delta <= -300) return { label: 'Blunder', emoji: '❌', color: '#ff4466' };
  if (delta <= -150) return { label: 'Mistake', emoji: '⚠️', color: '#ff8800' };
  if (delta <= -50)  return { label: 'Inaccuracy', emoji: '🔸', color: '#ffcc00' };
  if (delta >= 100)  return { label: 'Excellent', emoji: '⭐', color: '#00ff88' };
  if (delta >= 30)   return { label: 'Good', emoji: '✅', color: '#88ff88' };
  return { label: 'Normal', emoji: '➖', color: '#888' };
}

function recordEval(fen, evalScore, turn) {
  if (previousFEN && previousEval !== null && fen !== previousFEN) {
    const mover = turn === 'w' ? 'b' : 'w'; // yang baru jalan adalah lawan turn sekarang
    const quality = classifyMove(previousEval, evalScore, mover);
    if (quality) {
      console.log(`[Foxraka] Langkah ${mover}: ${quality.label}`);
    }
  }
  previousFEN = fen;
  previousEval = evalScore;
}
