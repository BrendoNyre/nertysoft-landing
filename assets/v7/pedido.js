// Pedido de orçamento: monta a mensagem com o que a pessoa marcou e abre o WhatsApp.
{
/* ===== TROQUE AQUI: WhatsApp com 55 + DDD + número, só dígitos ===== */
const WHATSAPP = '5547991288861';
const P = $('ped'), n = WHATSAPP.match(/^55(\d\d)(\d{4,5})(\d{4})$/), link = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
const oi = 'Olá! Vi o site da NertySoft e quero conversar sobre um projeto.';
$('num').textContent = `WhatsApp (${n[1]}) ${n[2]}-${n[3]}`; $('dir').textContent = `(${n[1]}) ${n[2]}-${n[3]}`; $('num').href = $('dir').href = link(oi);
const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const texto = () => {
  const t = P.querySelector('[name=tipo]:checked'), f = [...P.querySelectorAll('[name=faz]:checked')].map(i => i.value), emp = $('emp').value.trim(), ram = $('ram').value.trim().replace(/[.\s]+$/, ''), mais = $('mais').value.trim();
  const L = [`Olá! Vi o site da NertySoft e quero um orçamento${t?.value ? ' para ' + t.value : ''}.`];
  if (t && !t.value) L.push('Ainda não sei o que é melhor para o meu caso.');
  if (f.length) L.push(`${t?.value ? 'Preciso que ele sirva para' : 'Preciso de algo para'} ${lista(f)}.`);
  if (emp) L.push(`Minha empresa: ${emp}${ram ? ` (${ram})` : ''}.`); else if (ram) L.push(`O que a minha empresa faz: ${ram}.`);
  if (mais) L.push(mais);
  return L.join('\n');
};
const mostra = () => { $('bal').textContent = texto(); };
P.addEventListener('input', mostra); P.addEventListener('change', mostra);
P.addEventListener('submit', e => { e.preventDefault(); const a = document.createElement('a'); a.href = link(texto()); a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); });
// os botões da página já deixam marcado o que a pessoa estava vendo
window.marcaPedido = (tipo, faz) => { P.querySelectorAll('[name=tipo]').forEach(i => i.checked = i.value === tipo); if (faz) P.querySelectorAll('[name=faz]').forEach(i => { if (i.value === faz) i.checked = true; }); mostra(); };
document.querySelectorAll('[data-quero]').forEach(a => a.addEventListener('click', () => window.marcaPedido(a.dataset.quero)));
mostra();
}
