{
  const { foto, contatos = {}, certificados = [] } = window.PORTFOLIO || {};
  const criar = (tag, texto) => {
    const e = document.createElement(tag);
    if (texto) e.textContent = texto;
    return e;
  };

  /* Contatos: só entram os que estiverem preenchidos em conteudo.js */
  const lista = document.getElementById('contatos');
  const linhas = [
    contatos.whatsapp && ['WhatsApp', `https://wa.me/${contatos.whatsapp}`, `+${contatos.whatsapp}`],
    contatos.email && ['E-mail', `mailto:${contatos.email}`, contatos.email],
    contatos.instagram && ['Instagram', `https://instagram.com/${contatos.instagram}`, `@${contatos.instagram}`],
    contatos.linkedin && ['LinkedIn', `https://linkedin.com/in/${contatos.linkedin}`, contatos.linkedin],
  ].filter(Boolean).map(([nome, href, texto]) => {
    const li = criar('li');
    const a = criar('a', texto);
    a.href = href;
    if (href.startsWith('https')) { a.target = '_blank'; a.rel = 'noopener'; }
    li.append(criar('span', nome), a);
    return li;
  });
  lista.prepend(...linhas);

  /* Certificados e visor ampliado */
  const grade = document.getElementById('certificados');
  const visor = document.getElementById('visor');
  grade.hidden = !certificados.length;
  certificados.forEach(({ titulo, detalhe, imagem }) => {
    const li = criar('li');
    const botao = criar('button');
    botao.type = 'button';
    const img = criar('img');
    img.src = imagem; img.alt = ''; img.loading = 'lazy';
    botao.append(img, criar('strong', titulo), criar('span', detalhe));
    botao.addEventListener('click', () => {
      visor.querySelector('img').src = imagem;
      visor.querySelector('img').alt = `Certificado: ${titulo}`;
      visor.querySelector('p').textContent = [titulo, detalhe].filter(Boolean).join(', ');
      visor.showModal();
    });
    li.append(botao);
    grade.append(li);
  });
  document.getElementById('fechar').addEventListener('click', () => visor.close());
  visor.addEventListener('click', (e) => { if (e.target === visor) visor.close(); });

  /* Com foto cadastrada, ela ocupa o lugar do celular na abertura */
  const centro = document.getElementById('centro');
  if (foto) {
    const img = criar('img');
    img.src = foto; img.alt = 'Kauã Gabriel';
    centro.classList.add('foto');
    centro.replaceChildren(img);
  } else if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    document.querySelector('.palco').addEventListener('pointermove', (e) => {
      centro.style.setProperty('--ry', (e.clientX / innerWidth - 0.5) * 26 - 8 + 'deg');
      centro.style.setProperty('--rx', 10 - (e.clientY / innerHeight) * 12 + 'deg');
    });
  }

  /* Formulário de orçamento: monta a mensagem e abre o WhatsApp */
  const form = document.getElementById('orcamento');
  if (contatos.whatsapp) {
    form.hidden = false;
    document.getElementById('contato').classList.add('com-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const valor = (id) => document.getElementById(id).value.trim();
      const texto = `Oi, Kauã! Sou ${valor('f-nome')}. Preciso de: ${valor('f-tipo')}.\n\n${valor('f-ideia')}`;
      const a = criar('a');
      a.href = `https://wa.me/${contatos.whatsapp}?text=${encodeURIComponent(texto)}`;
      a.target = '_blank'; a.rel = 'noopener';
      a.click();
    });
  }
}
