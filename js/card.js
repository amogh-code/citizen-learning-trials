// The sheet you take home: what your memory did, and five questions for the next study claim.
import { sprite, wild } from './moth.js?v=5f2a0fb';
import { kept } from './keep.js?v=5f2a0fb';

const ASK = ['Who picked the sides?', 'How many people?', 'Same time for both?', 'When did they stop looking?', 'Who went home early?'];
export async function card() {
  const c = document.getElementById('card'), save = document.getElementById('save'), x = c.getContext('2d'), W = 1080, H = 1350; await document.fonts.load('800 80px "Anek Latin"').catch(() => {});
  const text = (say, X, Y, size, { weight = 800, colour = '#2d3111', align = 'left', stretch = 'condensed' } = {}) => { x.font = `${weight} ${stretch} ${size}px "Anek Latin", sans-serif`; x.fillStyle = colour; x.textAlign = align; x.fillText(say, X, Y); };
  const moth = (tone, i, X, Y, s) => { const p = sprite(wild(i * 17 + 3, tone), s, 140); x.drawImage(p.wings, X - p.wings.width / 2, Y - p.wings.height / 2); x.drawImage(p.body, X - p.body.width / 2, Y - p.body.height / 2); };
  function draw() {
    const k = kept(), did = k.alone !== undefined; x.fillStyle = '#f58ba5'; x.fillRect(0, 0, W, H); x.fillStyle = '#7b7f23'; x.fillRect(0, 1180, W, 170); x.fillStyle = '#2d3111'; x.fillRect(0, 1250, W, 100);
    x.fillStyle = '#fff8ef'; x.beginPath(); x.moveTo(70, 90); x.quadraticCurveTo(540, 112, 1010, 90); x.lineTo(1004, 1200); for (let i = 6; i >= 0; i--) x.quadraticCurveTo(76 + 928 * (i + 0.5) / 7, 1200 + (i % 2 ? 26 : 2), 76 + 928 * i / 7, 1200); x.closePath(); x.fill();
    const G = x.createRadialGradient(540, 100, 10, 540, 100, 620); G.addColorStop(0, 'rgba(255,217,94,.8)'); G.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = G; x.fill();
    x.strokeStyle = '#2d3111'; x.lineWidth = 16; x.lineCap = 'round'; for (const X of [44, 1036]) { x.beginPath(); x.moveTo(X, 60); x.lineTo(X, 1290); x.stroke(); } x.lineWidth = 5; x.beginPath(); x.moveTo(44, 74); x.quadraticCurveTo(540, 108, 1036, 74); x.stroke();
    text(!did ? 'What will your memory do?' : k.won === 'same' ? 'Both ways worked the same.' : k.won === 'mixed' ? 'Mixed up won for me.' : 'One at a time won for me.', 540, 226, 82, { align: 'center' });
    for (const [side, key, tone, say] of [[0, 'alone', 'olive', 'one at a time'], [1, 'mixed', 'pink', 'mixed up']]) { for (let i = 0; i < 8; i++) { const X = 160 + side * 430 + (i % 4) * 110, Y = 320 + (i >> 2) * 96; if (did && i < k[key]) moth(tone, i, X, Y, 42); else { x.fillStyle = 'rgba(45,49,17,.15)'; x.beginPath(); x.arc(X, Y, 15, 0, 7); x.fill(); } } text(did ? `${k[key]} of 8 ${say}` : say, 325 + side * 430, 520, 42, { align: 'center', weight: 700 }); }
    x.fillStyle = 'rgba(45,49,17,.85)'; x.fillRect(120, 566, 840, 5);
    text('Ask any study claim', 120, 656, 66); ASK.forEach((q, i) => { const Y = 748 + i * 84; moth((k.done || []).includes([0, 1, 2, 3, 5][i]) ? 'pink' : 'pale', i + 3, 158, Y - 16, 36); text(q, 222, Y, 54, { weight: 700 }); });
    text('Citizen Learning Trials', 540, 1318, 40, { colour: '#fff8ef', align: 'center', weight: 700 });
    c.setAttribute('aria-label', (did ? `Your sheet: ${k.alone} of 8 one at a time, ${k.mixed} of 8 mixed up. ` : 'Your sheet, still empty. ') + ASK.join(' ')); save.textContent = did ? 'Save my sheet' : 'Fill it: learn the moths'; save.dataset.did = did ? 1 : '';
  }
  save.onclick = () => { if (!save.dataset.did) { document.getElementById('hero').scrollIntoView(); return; } c.toBlob(async blob => { const file = new File([blob], 'my-moth-sheet.png', { type: 'image/png' }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch { /* closed the share sheet */ } return; } const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); save.textContent = 'Saved'; setTimeout(draw, 1600); }); };
  addEventListener('kept', draw); draw();
}
