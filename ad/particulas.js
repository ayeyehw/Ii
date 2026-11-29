let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const box = document.getElementById("particulas");
for (let i = 0; i < 46; i++) { const d = document.createElement("i"), r = 1 + rnd() * 2.4;
  Object.assign(d.style, { left: rnd() * 1080 + "px", top: rnd() * 1080 + "px", width: r + "px", height: r + "px", opacity: (0.12 + rnd() * 0.4).toFixed(2) }); box.appendChild(d); }
