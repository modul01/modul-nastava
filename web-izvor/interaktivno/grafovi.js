/* Isti koordinatni sustav služi svim četirima funkcijama. */
window.MODUL_GRAFOVI = {
  html(oznaka) {
    const functions = oznaka === '4.1' ? ['sin', 'cos'] : ['tg', 'ctg'];
    return `<section class="grafovi"><h3>Istraži graf</h3>
      <label>Funkcija <select>${functions.map(f => `<option value="${f}">${f} x</option>`).join('')}</select></label>
      <div class="graf-crtez"></div><p class="graf-opis"></p></section>`;
  },
  bind(root) {
    const section = root.querySelector('.grafovi');
    if (!section) return;
    const select = section.querySelector('select');
    const functions = {sin: Math.sin, cos: Math.cos, tg: Math.tan, ctg: x => 1 / Math.tan(x)};
    const explanation = {
      sin: 'Sinus počinje u ishodištu. Svaka vrijednost na grafu odgovara visini točke na kružnici.',
      cos: 'Kosinus za x = 0 ima vrijednost 1. Početna točka na kružnici ima apscisu 1.',
      tg: 'Isprekidane crte su asimptote. Na tim je mjestima kosinus nula, pa tangens nije definiran.',
      ctg: 'Isprekidane crte su asimptote. Na tim je mjestima sinus nula, pa kotangens nije definiran.'
    };
    function draw() {
      const kind = select.value, pi = Math.PI;
      const limit = 2.2 * pi, ymax = ['sin', 'cos'].includes(kind) ? 1.5 : 4;
      const x = t => 360 + t * 322 / limit;
      const y = t => 147 - t * 110 / ymax;
      const asymptotes = kind === 'tg' ? [-1.5,-.5,.5,1.5] : kind === 'ctg' ? [-2,-1,0,1,2] : [];
      const cuts = [-limit, ...asymptotes.map(t => t * pi), limit];
      const paths = cuts.slice(1).map((right, j) => {
        let path = '', connected = false;
        for (let n = 0; n <= 300; n++) {
          const t = cuts[j] + (right - cuts[j]) * n / 300;
          const value = functions[kind](t);
          if (!Number.isFinite(value) || Math.abs(value) > ymax) {
            connected = false;
            continue;
          }
          path += `${connected ? 'L' : 'M'}${x(t).toFixed(2)} ${y(value).toFixed(2)} `;
          connected = true;
        }
        return `<path d="${path}" fill="none" stroke="#5947a8" stroke-width="2.5"/>`;
      });
      const ticks = Array.from({length: 9}, (_, i) => i-4).map(n => {
        const label = ['−2π','−3π/2','−π','−π/2','0','π/2','π','3π/2','2π'][n+4];
        return `<path d="M${x(n*pi/2)} 143v8" stroke="#334155"/><text x="${x(n*pi/2)}" y="169" text-anchor="middle">${label}</text>`;
      });
      const verticalTicks = [-1,1].map(n => `<path d="M356 ${y(n)}h8" stroke="#334155"/><text x="347" y="${y(n)+4}" text-anchor="end">${n}</text>`);
      section.querySelector('.graf-crtez').innerHTML = `<svg viewBox="0 0 720 284" role="img" aria-label="Graf funkcije ${kind}"><path d="M18 147H701 M360 18V268" stroke="#334155"/><text x="700" y="139">x</text><text x="370" y="22">y</text>${ticks.join('')}${verticalTicks.join('')}${asymptotes.map(a => `<path d="M${x(a*pi)} 33V257" stroke="#97704e" stroke-dasharray="5 4"/>`).join('')}${paths.join('')}</svg>`;
      section.querySelector('.graf-opis').textContent = explanation[kind];
    }
    select.addEventListener('change', draw);
    draw();
  }
};
