// Peças comuns dos modelos: mostra a mensagem que a empresa receberia.
window.$ = i => document.getElementById(i);
const msgEl = document.createElement('div'); msgEl.className = 'msg'; msgEl.hidden = true; msgEl.setAttribute('role', 'status'); document.body.append(msgEl);
window.conversa = t => { msgEl.innerHTML = '<strong>No site da sua empresa, a conversa abre com esta mensagem:</strong>'; msgEl.append(t); msgEl.hidden = false; clearTimeout(conversa.t); conversa.t = setTimeout(() => msgEl.hidden = true, 7000); };
document.addEventListener('click', e => { const b = e.target.closest('[data-msg]'); if (b) { e.preventDefault(); conversa(b.dataset.msg); } });
