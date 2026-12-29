// Demonstração do agente de atendimento: conversa digitada aos poucos.
{
const CENAS = [
  ['Vender', 'Domingo, 21h14', 'No WhatsApp', [['c', 'Boa noite, vocês instalam ar-condicionado em apartamento?'], ['a', 'Boa noite! Instalamos, sim. Qual o tamanho do ambiente e em que andar fica?'], ['c', '14 m², terceiro andar'], ['a', 'Para esse espaço costuma servir um de 9.000 BTUs. A visita confirma. Terça às 14h ou às 16h?'], ['c', 'Às 16h'], ['a', 'Marcado! Na terça de manhã eu te lembro por aqui.']], ['Visita marcada na agenda', 'Cliente cadastrado', 'Resumo enviado para a equipe']],
  ['Agendar', 'Sábado, 6h50', 'No WhatsApp', [['c', 'Oi, preciso remarcar meu horário de hoje'], ['a', 'Oi, Júlia! Sem problema. Tenho hoje às 17h ou segunda às 9h30.'], ['c', 'Segunda'], ['a', 'Pronto, ficou para segunda às 9h30 com a Carla.'], ['c', 'Obrigada!'], ['a', 'Eu que agradeço. Bom fim de semana!']], ['Horário trocado na agenda', 'Vaga de hoje oferecida à lista de espera', 'Lembrete programado']],
  ['Organizar', 'Sexta, 18h05', 'Conversa com o dono', [['c', 'Como foi hoje?'], ['a', 'Foram 38 pedidos. Três clientes ainda não pagaram.'], ['c', 'Cobra eles pra mim, com educação'], ['a', 'Enviado para os três. Um já respondeu que paga amanhã.'], ['c', 'Falta alguma coisa no estoque?'], ['a', 'O filtro acaba na semana que vem. Deixei o pedido de compra pronto para você aprovar.']], ['3 lembretes de pagamento enviados', 'Pedido de compra preparado', 'Relatório do dia salvo']],
  ['Ligação', 'Quinta, 22h40', 'Ligação atendida', [['a', 'Olá, aqui é o assistente virtual da empresa. Como posso ajudar?'], ['c', 'Meu portão travou aberto, preciso de alguém'], ['a', 'Entendi, é urgente. Me confirma a rua e o número?'], ['c', 'Rua das Palmeiras, 210'], ['a', 'Anotado. Estou avisando o técnico de plantão agora, e ele te liga em seguida.']], ['Técnico de plantão avisado', 'Chamado urgente aberto', 'Ligação resumida em texto']]
];
const $ = i => document.getElementById(i), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let vez = 0, cena = 0, na = false;
const espera = ms => new Promise(r => setTimeout(r, ms));
const fala = ([q, t]) => { const p = document.createElement('p'); if (q == 'a') p.className = 'ag'; p.textContent = t; $('msgs').append(p); };
const item = t => { const l = document.createElement('li'); l.textContent = t; $('feito').append(l); };
async function toca(i) {
  const eu = ++vez, [, hora, onde, falas, feitos] = CENAS[cena = i];
  [...$('cen').children].forEach((b, k) => b.setAttribute('aria-pressed', k == i));
  $('hora').textContent = hora; $('quem').lastElementChild.textContent = onde; $('msgs').replaceChildren(); $('feito').replaceChildren();
  if (calmo) { falas.forEach(fala); feitos.forEach(item); return; }
  for (const f of falas) {
    if (f[0] == 'a') { await espera(500); if (eu != vez) return; const d = document.createElement('div'); d.className = 'dig'; d.innerHTML = '<i style="--k:0"></i><i style="--k:1"></i><i style="--k:2"></i>'; $('msgs').append(d); await espera(850); d.remove(); } else await espera(1150);
    if (eu != vez) return; fala(f);
  }
  for (const f of feitos) { await espera(550); if (eu != vez) return; item(f); }
  await espera(6500); if (eu == vez && na) toca((i + 1) % CENAS.length); else if (eu == vez) vez = -1;
}
CENAS.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.onclick = () => toca(i); $('cen').append(b); });
[...$('cen').children].forEach((b, k) => b.setAttribute('aria-pressed', !k)); $('hora').textContent = CENAS[0][1];
new IntersectionObserver(([e]) => { na = e.isIntersecting; if (na && vez <= 0) { vez = 0; toca(cena); } }, { threshold: .35 }).observe($('msgs'));
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { e.target.closest('.ia').classList.add('chegou'); o.disconnect(); } }, { threshold: .4 }).observe(document.querySelector('.sem'));
document.querySelectorAll('[data-tipo]').forEach(a => a.addEventListener('click', () => { $(a.dataset.tipo).checked = true; }));
}
