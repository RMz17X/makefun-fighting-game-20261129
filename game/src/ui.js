// Duel Senja — the HTML overlays: title screen with the mode choice and
// the match-end screen with the rematch button. The fight itself (HUD,
// banners) is drawn on the canvas; these two screens are plain DOM so the
// buttons are real buttons.
export function setupUi(callbacks) {
  const title = document.getElementById("title");
  const end = document.getElementById("end");
  const endText = document.getElementById("end-text");
  const endSub = document.getElementById("end-sub");

  document.getElementById("btn-2p").addEventListener("click", () => {
    title.classList.add("hidden");
    callbacks.start("2p");
  });
  document.getElementById("btn-cpu").addEventListener("click", () => {
    title.classList.add("hidden");
    callbacks.start("cpu");
  });
  document.getElementById("btn-rematch").addEventListener("click", () => {
    end.classList.add("hidden");
    callbacks.rematch();
  });
  document.getElementById("btn-menu").addEventListener("click", () => {
    end.classList.add("hidden");
    title.classList.remove("hidden");
    callbacks.menu();
  });

  return {
    showEnd(winner) {
      endText.textContent = `${winner.def.name} MENANG!`;
      endSub.textContent = winner.def.title;
      end.classList.remove("hidden");
    },
    showTitle() {
      title.classList.remove("hidden");
    },
    hideEnd() {
      end.classList.add("hidden");
    },
  };
}
