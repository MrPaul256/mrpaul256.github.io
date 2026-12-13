/* Mr. Paul ICT Academy — marks packs that are not uploaded yet as "Coming soon".
   To publish a pack, just upload the PDF with the exact name shown in the card
   (e.g. cambridge/Year5.pdf or primary/P3-Computer.pdf). Nothing else to change. */
(() => {
  "use strict";
  if (location.protocol === "file:") return; // can't check files when opened from disk
  const WA = "256759438124";
  document.querySelectorAll(".dl-card[data-file]").forEach(async card => {
    const file = card.dataset.file;
    let ok = false;
    try {
      const res = await fetch(file, { method: "HEAD", cache: "no-cache" });
      ok = res.ok;
    } catch (e) { ok = true; } // network hiccup: leave the card as it is
    if (ok) return;
    card.classList.add("soon");
    const btn = card.querySelector(".dl-btn");
    if (btn) {
      btn.textContent = "🔔 Coming soon · Notify me";
      btn.href = `https://wa.me/${WA}?text=${encodeURIComponent(`Hello Mr. Paul, please notify me when the ${card.dataset.label} holiday work is available. My name is: `)}`;
    }
  });
})();
