/* O til do nome: quatro pontos de uma curva de Bézier que o visitante pode mover. */
{
  const svg = document.getElementById('nome');
  const linha2 = document.getElementById('linha2');
  const til = document.getElementById('til');
  const final = document.querySelector('#til-final path');
  const caixa = document.getElementById('alcas');
  const codigo = document.getElementById('codigo');
  const refazer = document.getElementById('refazer');
  const NS = 'http://www.w3.org/2000/svg';

  const ORIGINAL = [[2790, -1980], [2990, -2350], [3260, -1700], [3480, -2090]];
  const RETO = [[2790, -2035], [3020, -2035], [3250, -2035], [3480, -2035]];
  const NOMES = ['Início do til', 'Primeira curva do til', 'Segunda curva do til', 'Fim do til'];
  const LIMITE = { x: [200, 3600], y: [-2650, -150] };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const estreito = matchMedia('(max-width: 760px)');

  let pontos = ORIGINAL.map(p => [...p]);
  let quadro = 0;

  const novo = (tag, classe, pai) => {
    const e = document.createElementNS(NS, tag);
    e.setAttribute('class', classe);
    pai.append(e);
    return e;
  };
  const hastes = [novo('line', 'haste', caixa), novo('line', 'haste', caixa)];
  const alcas = NOMES.map((nome) => {
    const g = novo('g', 'alca', caixa);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `${nome}. Mova com as setas do teclado`);
    return { g, alvo: novo('circle', 'alvo', g), ponto: novo('circle', 'ponto', g) };
  });

  const desenhar = () => {
    const [a, b, c, d] = pontos.map(p => p.map(Math.round).join(' '));
    til.setAttribute('d', `M${a}C${b} ${c} ${d}`);
    final.setAttribute('d', `M${a}C${b} ${c} ${d}`);
    codigo.textContent = `M${a} C${b} ${c} ${d}`;
    [[0, 1], [3, 2]].forEach(([de, ate], i) => {
      const l = hastes[i];
      l.setAttribute('x1', pontos[de][0]); l.setAttribute('y1', pontos[de][1]);
      l.setAttribute('x2', pontos[ate][0]); l.setAttribute('y2', pontos[ate][1]);
    });
    alcas.forEach(({ g }, i) => g.setAttribute('transform', `translate(${pontos[i]})`));
  };

  // No celular o nome quebra em duas linhas para continuar grande.
  const ajustar = () => {
    svg.setAttribute('viewBox', estreito.matches ? '100 -2440 5000 4990' : '100 -2440 10250 2470');
    linha2.setAttribute('transform', estreito.matches ? 'translate(0 2520)' : 'translate(5230 0)');
    const escala = svg.getScreenCTM()?.a || 1;
    alcas.forEach(({ alvo, ponto }) => {
      alvo.setAttribute('r', 22 / escala);
      ponto.setAttribute('r', (estreito.matches ? 5 : 6.5) / escala);
    });
  };

  const animar = (de, para, ms) => {
    cancelAnimationFrame(quadro);
    if (calmo.matches) { pontos = para.map(p => [...p]); desenhar(); return; }
    const inicio = performance.now();
    const passo = (agora) => {
      const t = Math.min(1, Math.max(0, (agora - inicio) / ms));
      const k = t === 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t); // mola curta
      pontos = para.map((p, i) => p.map((v, j) => de[i][j] + (v - de[i][j]) * k));
      desenhar();
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
  };

  const mover = (i, x, y) => {
    cancelAnimationFrame(quadro);
    const prende = (v, [min, max]) => Math.min(max, Math.max(min, v));
    pontos[i] = [prende(x, LIMITE.x), prende(y, LIMITE.y)];
    refazer.hidden = false;
    desenhar();
  };

  alcas.forEach(({ g }, i) => {
    let folga = null;
    const local = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    g.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const p = local(e);
      folga = [pontos[i][0] - p.x, pontos[i][1] - p.y];
      g.setPointerCapture(e.pointerId);
    });
    g.addEventListener('pointermove', (e) => {
      if (!folga) return;
      const p = local(e);
      mover(i, p.x + folga[0], p.y + folga[1]);
    });
    const soltar = () => { folga = null; };
    g.addEventListener('pointerup', soltar);
    g.addEventListener('pointercancel', soltar);
    g.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = e.shiftKey ? 150 : 50;
      mover(i, pontos[i][0] + d[0] * n, pontos[i][1] + d[1] * n);
    });
  });

  refazer.addEventListener('click', () => {
    animar(pontos.map(p => [...p]), ORIGINAL, 1100);
    refazer.hidden = true;
    alcas[0].g.focus({ preventScroll: true });
  });

  const aoRedimensionar = new ResizeObserver(ajustar);
  aoRedimensionar.observe(svg);
  ajustar();
  desenhar();
  if (!calmo.matches) animar(RETO, ORIGINAL, 1500);
}
