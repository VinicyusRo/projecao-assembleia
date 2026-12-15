// Funções compartilhadas entre o telão, a prévia e as miniaturas
window.LOGO_PADRAO = '../assets/logo.png';

window.TEMAS = [
  { nome: 'Verde', css: 'linear-gradient(135deg,#0f3d2c,#1b4d3a 55%,#0b2a1e)', cor: '#0c241a', texto: '#ffffff' },
  { nome: 'Verde luz', css: 'radial-gradient(circle at 30% 20%,#2e7a58,#0f3123 70%)', cor: '#0f3123', texto: '#ffffff' },
  { nome: 'Dourado', css: 'radial-gradient(circle at 50% 115%,rgba(224,185,106,.55),transparent 60%),linear-gradient(#123828,#0c241a)', cor: '#0c241a', texto: '#ffffff' },
  { nome: 'Bege', css: 'linear-gradient(135deg,#f4f1ea,#e6d8b8)', cor: '#efe6d2', texto: '#1b4d3a' },
  { nome: 'Branco', css: 'linear-gradient(#ffffff,#f1ede3)', cor: '#ffffff', texto: '#14231b' },
  { nome: 'Noite', css: 'linear-gradient(160deg,#0b1630,#1d2f5a)', cor: '#0b1630', texto: '#ffffff' },
  { nome: 'Preto', css: null, cor: '#000000', texto: '#ffffff' }
];

const escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

window.aplicarFundo = function (el, c) {
  el.style.backgroundColor = c.fundoCor || '#000';
  if (c.fundoImg) el.style.backgroundImage = `url("${c.fundoImg}")`;
  else if (c.fundoCss) el.style.backgroundImage = c.fundoCss;
  else el.style.backgroundImage = 'none';
};

// Reduz a fonte até cada linha caber inteira; se ficar pequena demais, permite quebrar
window.ajustarFonte = function (el, caixa, max, fator = 0.88) {
  if (!caixa.clientWidth || !caixa.clientHeight) return;   // escondido: mede depois, quando aparecer
  const cabe = () => el.scrollHeight <= caixa.clientHeight * fator && el.scrollWidth <= el.clientWidth + 1;
  el.style.whiteSpace = 'pre';
  let tam = max; el.style.fontSize = tam + 'px';
  while (tam > max * 0.55 && !cabe()) { tam -= 1; el.style.fontSize = tam + 'px'; }
  if (cabe()) return;
  el.style.whiteSpace = 'pre-line';
  tam = max; el.style.fontSize = tam + 'px';
  while (tam > 5 && !cabe()) { tam -= 1; el.style.fontSize = tam + 'px'; }
};

// Sombra só quando o texto é claro (em fundos claros a sombra escura borra a letra)
window.sombraTexto = function (cor) {
  const m = /^#?([0-9a-f]{6})$/i.exec(cor || '#ffffff');
  const n = m ? parseInt(m[1], 16) : 0xffffff;
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.5 ? '0 .04em .14em rgba(0,0,0,.9), 0 0 .3em rgba(0,0,0,.5)' : '0 0 .25em rgba(255,255,255,.6)';
};

// ---------- Aviso (cartaz) com fundo e estilo próprios ----------
window.AVISO_PADRAO = {
  titulo: 'Novo aviso', texto: '', fundoTipo: 'tema', fundoTema: 0, fundoCor: '#1b4d3a', fundoImg: null,
  escurecer: 0, corTitulo: '#ffffff', corTexto: '#f4f1ea', tamanho: 100, posicao: 'centro', destaque: true
};
window.fundoDoAviso = function (a) {
  if (a.fundoTipo === 'img' && a.fundoImg) return `#000 url('${String(a.fundoImg).replace(/'/g, '%27')}') center / cover no-repeat`;
  if (a.fundoTipo === 'cor') return a.fundoCor || '#000';
  const t = TEMAS[a.fundoTema || 0] || TEMAS[0];
  return t.css ? `${t.css}, ${t.cor}` : t.cor;
};
window.htmlAviso = function (aviso) {
  const a = Object.assign({}, AVISO_PADRAO, aviso);
  const k = (a.tamanho || 100) / 100;
  const pos = {
    centro: 'justify-content:center;align-items:center;text-align:center',
    baixo: 'justify-content:flex-end;align-items:center;text-align:center',
    topo: 'justify-content:flex-start;align-items:center;text-align:center',
    esquerda: 'justify-content:center;align-items:flex-start;text-align:left'
  }[a.posicao] || '';
  const sombra = a.fundoTipo === 'img' ? 'text-shadow:0 .08em .3em rgba(0,0,0,.6);' : '';
  const linha = a.destaque ? `<div style="width:9cqw;height:.55cqw;background:#E0B96A;border-radius:1cqw;margin:1.6cqw 0"></div>` : '<div style="height:1.4cqw"></div>';
  return `<div style="position:absolute;inset:0;container-type:size;overflow:hidden;font-family:'Segoe UI',system-ui,Arial,sans-serif">
    <div style="position:absolute;inset:0;background:${fundoDoAviso(a)}"></div>
    <div style="position:absolute;inset:0;background:rgba(0,0,0,${(a.escurecer || 0) / 100})"></div>
    <div style="position:absolute;inset:7cqh 7cqw;display:flex;flex-direction:column;${pos};${sombra}">
      <div style="font-weight:800;font-size:${(7 * k).toFixed(2)}cqw;line-height:1.05;color:${a.corTitulo};white-space:pre-line">${escH(a.titulo)}</div>
      ${a.texto ? linha + `<div style="font-weight:500;font-size:${(3.6 * k).toFixed(2)}cqw;line-height:1.3;color:${a.corTexto};white-space:pre-line;max-width:80cqw">${escH(a.texto)}</div>` : ''}
    </div></div>`;
};

// ---------- Painéis do rotativo: aniversariantes e visitantes ----------
// Uma pessoa por tela: foto ou iniciais num círculo à esquerda e o nome bem grande à direita.
const urlCss = u => `url('${String(u).replace(/'/g, '%27')}')`;
window.htmlPainel = function (p, logo, aSeguir) {
  const I = window.Igreja;
  const fonte = `'Projecao Inter','Inter','Segoe UI',system-ui,Arial,sans-serif`;
  // fundo ocupa a tela toda; o conteúdo fica num quadro 16:9 centralizado (não deforma em telas mais largas)
  const moldura = conteudo => `<div style="position:absolute;inset:0;container-type:size;overflow:hidden;font-family:${fonte};color:#fff;background:#0f2a20">
    <div style="position:absolute;left:-9cqw;top:-16cqw;width:30cqw;height:30cqw;border-radius:50%;background:#16382b"></div>
    <div style="position:absolute;right:-12cqw;bottom:-22cqw;width:36cqw;height:36cqw;border-radius:50%;background:#14352a"></div>
    <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(100cqw,177.78cqh);height:min(100cqh,56.25cqw)">
      <div style="position:absolute;inset:0;container-type:size">${conteudo}</div>
    </div></div>`;
  const logoImg = `<img src="${escH(logo || LOGO_PADRAO)}" style="position:absolute;top:4.5cqh;right:4cqw;width:7cqw;height:7cqw;object-fit:contain;background:#fff;border-radius:50%;box-shadow:0 .4cqw 1.6cqw rgba(0,0,0,.3)">`;
  // "A seguir" numa pílula de uma linha, no rodapé, sem cobrir os cartões
  const seguir = aSeguir ? `
    <div data-seguir style="position:absolute;right:4cqw;bottom:2.4cqh;height:6.4cqh;display:flex;align-items:center;gap:1cqw;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:4cqh;padding:0 1.6cqw;max-width:46cqw">
      <span style="color:#E0B96A;font-weight:800;font-size:1.35cqw;letter-spacing:.1em;white-space:nowrap" data-contagem>${aSeguir.segundos != null ? 'A SEGUIR • EM ' + String(aSeguir.segundos).padStart(2, '0') + 'S' : 'A SEGUIR'}</span>
      <span style="font-weight:700;font-size:1.8cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escH(aSeguir.nome)}</span>
    </div>` : '';
  // nome bem grande, do tamanho que cabe (sem cortar letras: nada de overflow escondido)
  const tamNome = nome => {
    const n = nome.length, maiorPalavra = Math.max(...nome.split(/\s+/).map(w => w.length), 1);
    return Math.min(n <= 12 ? 8.6 : n <= 18 ? 7.4 : n <= 26 ? 6.2 : n <= 36 ? 5.2 : 4.4, 54 / (maiorPalavra * 0.62));
  };
  const chip = (txt, ouro) => `<span style="display:inline-flex;align-items:center;background:${ouro ? '#E0B96A' : 'rgba(255,255,255,.12)'};color:${ouro ? '#14231B' : '#fff'};border:${ouro ? 'none' : '.12cqw solid rgba(255,255,255,.2)'};font-weight:800;font-size:1.55cqw;letter-spacing:.06em;padding:.55cqw 1.3cqw;border-radius:3cqw;white-space:nowrap">${txt}</span>`;
  // rodapé: bolinhas de página + "VISITANTE 2 DE 5 • ..."
  const rodapeUm = (rotulo, resumo) => `<div style="position:absolute;left:4cqw;bottom:2.4cqh;height:6.4cqh;max-width:${aSeguir ? 42 : 90}cqw;display:flex;align-items:center;gap:1.2cqw;font-size:1.5cqw;font-weight:700;color:#9fbfae;letter-spacing:.08em;white-space:nowrap">
        ${p.total > 1 ? `<span style="display:flex;gap:.5cqw">${Array.from({ length: Math.min(p.total, 12) }, (_, i) => `<span style="width:${i === p.pagina - 1 ? 2.2 : .8}cqw;height:.8cqw;border-radius:1cqw;background:${i === p.pagina - 1 ? '#E0B96A' : 'rgba(255,255,255,.25)'}"></span>`).join('')}</span>` : ''}
        <span style="overflow:hidden;text-overflow:ellipsis">${p.total > 1 ? `${rotulo} ${p.pagina} DE ${p.total}${resumo ? ' • ' : ''}` : ''}${resumo}</span>
      </div>`;
  // círculo grande com aros dourados: foto da pessoa ou as iniciais
  const circulo = (ini, foto, selo) => `<div style="flex:none;position:relative;width:27cqw;height:27cqw">
          <div style="position:absolute;inset:-2.6cqw;border-radius:50%;border:.15cqw solid rgba(224,185,106,.25)"></div>
          <div style="position:absolute;inset:-1.2cqw;border-radius:50%;border:.3cqw solid #E0B96A"></div>
          ${foto ? `<div style="position:absolute;inset:0;border-radius:50%;background:#e9e2d0 ${urlCss(foto)} center / cover no-repeat;box-shadow:0 1.2cqw 3.5cqw rgba(0,0,0,.35)"></div>`
            : `<div style="position:absolute;inset:0;border-radius:50%;background:linear-gradient(160deg,#f4eedf,#e2d5b6);box-shadow:0 1.2cqw 3.5cqw rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;color:#1B4D3A;font-weight:800;font-size:${ini.length > 1 ? 10.5 : 12.5}cqw;letter-spacing:-.03em;line-height:1">${escH(ini)}</div>`}
          ${selo ? `<span style="position:absolute;left:50%;bottom:-1.6cqw;transform:translateX(-50%);background:#E0B96A;color:#14231B;font-weight:800;font-size:1.9cqw;letter-spacing:.06em;padding:.7cqw 1.8cqw;border-radius:3cqw;white-space:nowrap;box-shadow:0 .4cqw 1.2cqw rgba(0,0,0,.3)">${selo}</span>` : ''}
        </div>`;

  if (p.tipo === 'aniv') {
    // Um aniversariante por tela (mesmo estilo dos visitantes): foto ou iniciais à esquerda, nome bem grande à direita
    const x0 = p.itens[0] || { m: { nome: '' }, diff: 1, data: new Date() };
    const x = Object.assign({}, x0, { data: typeof x0.data === 'string' ? new Date(x0.data + 'T12:00:00') : new Date(x0.data) });
    const hoje = x.diff === 0, casal = !!x.m.casal;
    const nome = (I.nomeBonito ? I.nomeBonito(x.m.nome) : x.m.nome) || 'Aniversariante';
    const ini = I.iniciais(nome).slice(0, 2) || '?';
    const saudacao = casal ? 'Feliz aniversário de casamento!' : 'Feliz aniversário!';
    const bencao = casal ? 'Que Deus continue abençoando esta união com amor, paz e alegria.'
      : 'Que este novo ciclo seja repleto da presença, da graça e do amor de Deus.';
    const chips = casal ? chip('CASAMENTO', false) : '';
    const quantos = p.quantos || p.total || 1;
    return moldura(`
      <div style="position:absolute;left:4cqw;top:4.5cqh;right:14cqw;color:#E0B96A;font-weight:800;letter-spacing:.14em;font-size:1.9cqw;line-height:1.2;text-transform:uppercase">Aniversariantes da semana • ${escH(I.periodo())}</div>
      ${logoImg}
      <div style="position:absolute;left:5cqw;right:5cqw;top:15cqh;bottom:13cqh;display:flex;align-items:center;gap:5cqw">
        ${circulo(ini, x.m.foto, hoje ? 'É HOJE!' : '')}
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start">
          <div style="font-weight:500;font-size:3.2cqw;line-height:1.25;color:#d8e6dd">${saudacao}</div>
          <div style="font-weight:800;font-size:${tamNome(nome)}cqw;line-height:1.14;letter-spacing:-.025em;padding:.15em 0 .12em;overflow-wrap:anywhere">${escH(nome)}</div>
          <div style="color:#E0B96A;font-weight:800;font-size:2.4cqw;letter-spacing:.06em;text-transform:uppercase;line-height:1.2">${escH(I.rotuloData(x))}</div>
          <div style="width:9cqw;height:.55cqw;background:#E0B96A;border-radius:1cqw;margin:1.6cqw 0 1.6cqw"></div>
          <div style="font-weight:500;font-size:2.5cqw;line-height:1.3;color:#d8e6dd;padding-bottom:.1em">${bencao}</div>
          ${chips ? `<div style="display:flex;gap:1cqw;margin-top:2.2cqw">${chips}</div>` : ''}
        </div>
      </div>${rodapeUm('ANIVERSARIANTE', quantos > 1 ? '' : '1 ANIVERSARIANTE NA SEMANA')}${seguir}`);
  }
  if (p.tipo === 'visit') {
    // Um visitante por tela: monograma à esquerda, nome bem grande à direita
    const v = p.itens[0] || {};
    const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    const nome = I.nomeVisitante(v), qtd = I.pessoas(v);
    const varios = qtd > 1 || /^fam[ií]lia\b/i.test(nome);
    const saudacao = varios ? 'Sejam bem-vindos!' : 'Seja bem-vindo(a)!';
    const desc = I.descVisitante(v);
    const ini = I.iniciais(nome).slice(0, 2) || 'V';
    const tam = tamNome(nome);
    const chips = [v.primeira ? chip('1ª VISITA', true) : '', qtd > 1 ? chip(qtd + ' PESSOAS', false) : ''].filter(Boolean).join('');
    const rodape = rodapeUm('VISITANTE', `${p.quantos} ${p.quantos > 1 ? 'VISITANTES' : 'VISITANTE'} HOJE`);
    return moldura(`
      <div style="position:absolute;left:4cqw;top:4.5cqh;right:14cqw;color:#E0B96A;font-weight:800;letter-spacing:.14em;font-size:1.9cqw;line-height:1.2;text-transform:uppercase">Boas-vindas • ${escH(hoje)}</div>
      ${logoImg}
      <div style="position:absolute;left:5cqw;right:5cqw;top:15cqh;bottom:13cqh;display:flex;align-items:center;gap:5cqw">
        ${circulo(ini, null, '')}
        <div style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start">
          <div style="font-weight:500;font-size:3.2cqw;line-height:1.25;color:#d8e6dd">${saudacao}</div>
          <div style="font-weight:800;font-size:${tam}cqw;line-height:1.14;letter-spacing:-.025em;padding:.15em 0 .12em;overflow-wrap:anywhere">${escH(nome)}</div>
          <div style="width:9cqw;height:.55cqw;background:#E0B96A;border-radius:1cqw;margin:1.4cqw 0 1.6cqw"></div>
          ${desc ? `<div style="font-weight:500;font-size:2.7cqw;line-height:1.3;color:#d8e6dd;padding-bottom:.1em">${escH(desc)}</div>` : `<div style="font-weight:500;font-size:2.7cqw;line-height:1.3;color:#d8e6dd;padding-bottom:.1em">Que alegria ter você conosco hoje.</div>`}
          ${chips ? `<div style="display:flex;gap:1cqw;margin-top:2.2cqw">${chips}</div>` : ''}
        </div>
      </div>${rodape}${seguir}`);
  }
  return '';
};
