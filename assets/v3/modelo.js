document.documentElement.classList.add('js');
const balao = document.getElementById('balao');
window.zap = msg => { balao.innerHTML = '<strong>No site pronto, este botão abre o WhatsApp da empresa com a mensagem:</strong><br>'; balao.append('“' + msg + '”'); balao.hidden = false; clearTimeout(zap.t); zap.t = setTimeout(() => balao.hidden = true, 5500); };
document.addEventListener('click', e => { const b = e.target.closest('[data-zap]'); if (b) zap(b.dataset.zap); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('viu'); io.unobserve(e.target); } }), { threshold: .15 });
document.querySelectorAll('.sobe').forEach(e => io.observe(e));
