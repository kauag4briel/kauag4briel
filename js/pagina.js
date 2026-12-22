{
  const { contatos = {}, certificados = [] } = window.PORTFOLIO || {};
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

  /* As duas portas do sistema do sindicato */
  const PORTAS = {
    associado: {
      tela: 'assets/projetos/sindicato-associado-celular.webp',
      alt: 'Entrada do portal do associado, com CPF e senha',
      itens: ['Aluguel de máquinas', 'Pagamento por PIX, boleto ou cartão', 'Cursos do SENAR', 'Convênios', 'Propriedades'],
    },
    gestao: {
      tela: 'assets/projetos/sindicato-gestao-celular.webp',
      alt: 'Entrada do portal do sindicato, com e-mail e senha',
      itens: ['Associados', 'Frota e manutenção', 'Almoxarifado', 'Financeiro', 'Cursos, comunicação e relatórios'],
    },
  };
  const abas = [...document.querySelectorAll('.portas [role=tab]')];
  const painel = document.getElementById('porta');
  const itens = document.getElementById('porta-lista');
  const tela = document.getElementById('porta-tela');
  new Image().src = PORTAS.gestao.tela;

  const abrir = (aba) => {
    abas.forEach((a) => {
      a.setAttribute('aria-selected', a === aba);
      a.tabIndex = a === aba ? 0 : -1;
    });
    const p = PORTAS[aba.dataset.porta];
    painel.setAttribute('aria-labelledby', aba.id);
    itens.replaceChildren(...p.itens.map(t => criar('li', t)));
    tela.src = p.tela; tela.alt = p.alt;
    itens.classList.remove('troca');
    void itens.offsetWidth;
    itens.classList.add('troca');
  };
  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => abrir(aba));
    aba.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const outra = abas[(i + 1) % abas.length];
      abrir(outra); outra.focus();
    });
  });
}
