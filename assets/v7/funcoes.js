// Funções do site: o cliente mexe de um lado, e a empresa recebe do outro.
{
const C = $('fc'), D = $('fd'), fio = $('fio'), rs = n => 'R$ ' + n.toLocaleString('pt-BR'), esp = ms => new Promise(r => setTimeout(r, ms)); let vez = 0;
const pulsa = () => { fio.classList.remove('vai'); void fio.offsetWidth; fio.classList.add('vai'); };
const vazio = t => D.innerHTML = `<p class="vz">${t}</p>`;
const marca = (g, b) => [...g.querySelectorAll('button')].forEach(x => x.setAttribute('aria-pressed', x === b));
const chega = async (eu, html, feitos = []) => { pulsa(); await esp(420); if (eu !== vez) return; D.innerHTML = html + '<ul class="tk"></ul>'; for (const t of feitos) { await esp(480); if (eu !== vez) return; const l = document.createElement('li'); l.textContent = t; D.lastElementChild.append(l); } };
// o que fica marcado no pedido de orçamento
const ACAO = { orcar: 'calcular orçamento', agenda: 'marcar horário', pedido: 'receber pedidos', etapas: 'mostrar o andamento do serviço', rotina: 'avisar a minha equipe' };
const F = {
  orcar(eu) {
    let tipo = 'Pintura simples', k = 24;
    C.innerHTML = '<h3>Quanto custa pintar?</h3><label for="fm">Área das paredes <output id="fo"></output></label><input type="range" id="fm" min="20" max="200" step="5" value="80"><div class="op" role="group" aria-label="Tipo de pintura"><button type="button" aria-pressed="true" data-k="24">Pintura simples</button><button type="button" aria-pressed="false" data-k="37">Com reparo na parede</button></div><p class="val" id="fv" aria-live="polite"></p><button class="bt" type="button">Pedir a visita</button>';
    vazio('Mude a área e peça a visita. O pedido aparece aqui com tudo o que o cliente informou.');
    const faixa = () => { const m = +$('fm').value, a = Math.round(m * k / 50) * 50; return [m, rs(a), rs(Math.round(a * 1.2 / 50) * 50)]; }, faz = () => { const [m, a, b] = faixa(); $('fo').textContent = m + ' m²'; $('fv').innerHTML = `<small>Fica entre</small>${a} e ${b}`; };
    $('fm').oninput = faz; C.querySelectorAll('.op button').forEach(b => b.onclick = () => { marca(b.parentNode, b); tipo = b.textContent; k = +b.dataset.k; faz(); }); faz();
    C.querySelector('.bt').onclick = () => { const [m, a, b] = faixa(); chega(eu, `<ul class="rg"><li class="nv">Novo pedido de visita<small>Agora</small></li><li>${tipo}, ${m} m²<small>Ele já viu a faixa: ${a} a ${b}</small></li></ul>`, ['Medida e tipo de serviço já anotados', 'Você chega sabendo o que levar']); };
  },
  agenda(eu) {
    const dias = { Terça: [0, 1, 1, 0], Quarta: [1, 0, 1, 1], Quinta: [0, 1, 0, 1] }, H = ['9h', '11h', '14h', '16h']; let dia = 'Terça', h = null;
    C.innerHTML = '<h3>Escolha um horário</h3><label>Dia</label><div class="op" id="f1"></div><label>Horário</label><div class="op" id="f2"></div><button class="bt" type="button" disabled>Escolha um horário</button>';
    const bt = C.querySelector('.bt');
    const lista = n => `<ul class="rg">${H.map((x, i) => !dias[dia][i] ? `<li class="lv">${x}<small>Ocupado</small></li>` : n && x === h ? `<li class="nv">${x}<small>Novo cliente, marcou pelo site</small></li>` : `<li class="lv">${x}<small>Livre</small></li>`).join('')}</ul>`;
    const horas = () => { h = null; bt.disabled = true; bt.textContent = 'Escolha um horário'; $('f2').innerHTML = H.map((x, i) => `<button type="button" aria-pressed="false"${dias[dia][i] ? '' : ' disabled'}>${x}</button>`).join(''); $('f2').querySelectorAll('button').forEach(b => b.onclick = () => { marca($('f2'), b); h = b.textContent; bt.disabled = false; bt.textContent = `Confirmar ${dia.toLowerCase()} às ${h}`; }); D.innerHTML = lista(); };
    $('f1').innerHTML = Object.keys(dias).map((d, i) => `<button type="button" aria-pressed="${!i}">${d}</button>`).join(''); $('f1').querySelectorAll('button').forEach(b => b.onclick = () => { eu = ++vez; marca($('f1'), b); dia = b.textContent; horas(); }); horas();
    bt.onclick = () => { bt.disabled = true; bt.textContent = 'Horário marcado'; chega(eu, lista(true), ['Lembrete programado para a véspera']); };
  },
  pedido(eu) {
    const I = [['Cesta de café', 89, 12], ['Bolo de cenoura', 45, 6], ['Caixa de doces', 60, 9]], q = [1, 0, 0];
    C.innerHTML = '<h3>Monte o pedido</h3>' + I.map(([n, p], i) => `<div class="it"><span>${n}<small>${rs(p)}</small></span><div><button type="button" data-i="${i}" data-d="-1" aria-label="Tirar ${n}">−</button><b></b><button type="button" data-i="${i}" data-d="1" aria-label="Acrescentar ${n}">+</button></div></div>`).join('') + '<p class="tt" aria-live="polite"><span>Total</span><span id="fv"></span></p><button class="bt" type="button">Enviar o pedido</button>';
    vazio('Monte o pedido e envie. Ele chega somado, e o estoque baixa junto.');
    const tot = () => I.reduce((s, x, i) => s + x[1] * q[i], 0), faz = () => { C.querySelectorAll('.it b').forEach((b, i) => b.textContent = q[i]); $('fv').textContent = rs(tot()); C.querySelector('.bt').disabled = !tot(); };
    C.querySelectorAll('.it button').forEach(b => b.onclick = () => { const i = +b.dataset.i; q[i] = Math.min(I[i][2], Math.max(0, q[i] + +b.dataset.d)); faz(); }); faz();
    C.querySelector('.bt').onclick = () => chega(eu, `<ul class="rg"><li class="nv">Pedido 128, ${rs(tot())}<small>${I.map((x, i) => q[i] && `${q[i]} × ${x[0]}`).filter(Boolean).join(', ')}</small></li>${I.map((x, i) => q[i] ? `<li>${x[0]}<small>Restam ${x[2] - q[i]} no estoque</small></li>` : '').join('')}</ul>`, ['Total somado e conferido']);
  },
  etapas() {
    const E = ['Recebemos o aparelho', 'Em conserto', 'Em teste', 'Pronto para retirar'], M = ['Recebemos o seu aparelho. Avisamos a cada etapa.', 'O conserto começou.', 'Consertado! Estamos testando.', 'Ficou pronto. Pode retirar até as 18h.']; let n = 0;
    const faz = () => { C.innerHTML = `<h3>Onde está o meu serviço?</h3><ul class="et">${E.map((e, i) => `<li class="${i < n ? 'ok' : i === n ? 'ok ag' : ''}">${e}</li>`).join('')}</ul><p class="nt">${M[n]}</p>`; };
    faz(); D.innerHTML = '<ul class="rg"><li>Serviço 1042<small>Micro-ondas, entrada hoje</small></li></ul><ul class="tk"></ul><button class="bt" type="button">Passar para a próxima etapa</button>';
    const b = D.querySelector('.bt'); b.style.marginTop = 'auto'; b.onclick = () => { n = (n + 1) % E.length; if (!n) D.querySelector('.tk').replaceChildren(); else { const l = document.createElement('li'); l.textContent = `Cliente avisado: ${E[n].toLowerCase()}`; D.querySelector('.tk').append(l); } faz(); b.textContent = n === E.length - 1 ? 'Recomeçar' : 'Passar para a próxima etapa'; };
  },
  rotina(eu) {
    C.innerHTML = '<h3>Fale com a gente</h3><label>O que você precisa?</label><div class="op" role="group" aria-label="Assunto"><button type="button" aria-pressed="true">Manutenção</button><button type="button" aria-pressed="false">Instalação</button><button type="button" aria-pressed="false">Segunda via</button></div><label>Para quando?</label><div class="op" role="group" aria-label="Prazo"><button type="button" aria-pressed="true">Hoje</button><button type="button" aria-pressed="false">Esta semana</button></div><button class="bt" type="button">Enviar</button>';
    vazio('Envie o pedido e veja quantas tarefas deixam de ser feitas à mão.');
    C.querySelectorAll('.op').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => marca(g, b)));
    C.querySelector('.bt').onclick = () => { const [a, p] = [...C.querySelectorAll('[aria-pressed=true]')].map(b => b.textContent), S = a === 'Segunda via'; chega(eu, `<ul class="rg"><li class="nv">${a}, ${p.toLowerCase()}<small>Chegou pelo site</small></li></ul>`, ['Cliente cadastrado', 'Pedido lançado na planilha', ...(S ? ['Segunda via separada para envio'] : [p === 'Hoje' ? 'Equipe avisada como urgente' : 'Equipe avisada', 'Ordem de serviço aberta']), 'Retorno agendado para daqui a três dias']); };
  }
};
const abre = b => { marca($('fl'), b); b.scrollIntoView && innerWidth < 1181 && $('fl').scrollTo({ left: b.offsetLeft - 22, behavior: 'smooth' }); F[b.dataset.f](++vez); };
$('fl').querySelectorAll('button').forEach(b => b.onclick = () => abre(b)); F.orcar(++vez);
$('fq').addEventListener('click', () => window.marcaPedido?.('um site', ACAO[$('fl').querySelector('[aria-pressed=true]').dataset.f]));
}
