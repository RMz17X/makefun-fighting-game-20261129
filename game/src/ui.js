// Duel Senja — title overlay and match-end overlay wiring.
export function setupUi(callbacks) {
  const title = document.getElementById('title');
  const end = document.getElementById('end');
  const endText = document.getElementById('end-text');

  document.getElementById('btn-2p').addEventListener('click', () => callbacks.onMode('2p'));
  document.getElementById('btn-cpu').addEventListener('click', () => callbacks.onMode('cpu'));
  document.getElementById('btn-rematch').addEventListener('click', () => callbacks.onRematch());
  document.getElementById('btn-menu').addEventListener('click', () => callbacks.onMenu());

  return {
    hideTitle() { title.style.display = 'none'; },
    showTitle() { title.style.display = 'flex'; },
    hideEnd() { end.style.display = 'none'; },
    showEnd(winner) {
      endText.textContent = `${winner.name} MENANG!`;
      end.style.display = 'flex';
    },
  };
}
