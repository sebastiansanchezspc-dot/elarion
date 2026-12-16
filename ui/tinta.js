// ui/tinta.js — antes pintaba papel y tela para la interfaz; el estilo «Cielo claro» vive entero en ui/tinta.css.
// Se conserva el lienzo que usan otras pantallas y la llamada por clase, que ya no cambia colores.
const TINTA = { clase() { }, lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return `url(${c.toDataURL('image/jpeg', .9)})` } };

// Cambia en el sitio sólo lo que es distinto, en vez de rehacer todo el HTML: los dibujos no parpadean ni se vuelven a cargar
// y los botones siguen siendo los mismos mientras los tocas. Lo que lleva la clase hx-fx es un efecto suelto y no se toca.
function pintaEn(el, html) { const t = document.createElement('template'); t.innerHTML = html; iguala(el, t.content) }
function iguala(a, b) {
  const suelto = n => n && n.nodeType === 1 && n.classList.contains('hx-fx'), quien = n => n.nodeType === 1 ? n.nodeName + (n.dataset ? n.dataset.a || '' : '') + '|' + (n.classList[0] || '') : n.nodeType; let x = a.firstChild;
  for (const y of [...b.childNodes]) { while (suelto(x)) x = x.nextSibling;
    if (!x || quien(x) !== quien(y)) { a.insertBefore(y, x || null); continue }
    const z = x.nextSibling; if (x.nodeType !== 1) { if (x.data !== y.data) x.data = y.data }
    else { for (const { name } of [...x.attributes]) if (!y.hasAttribute(name)) x.removeAttribute(name); for (const { name, value } of y.attributes) if (x.getAttribute(name) !== value) x.setAttribute(name, value); iguala(x, y) }
    x = z }
  while (x) { const z = x.nextSibling; if (!suelto(x)) x.remove(); x = z }
}
// De lado, el iPhone deja el mismo margen en los dos costados aunque la isla esté en uno solo: aquí se sabe en cuál está.
(() => { const ve = () => { const a = typeof window.orientation === 'number' ? window.orientation : (screen.orientation || {}).angle; document.documentElement.dataset.isla = a === 90 ? 'izq' : a === -90 || a === 270 ? 'der' : '' }; ve(); addEventListener('orientationchange', ve); addEventListener('resize', ve) })();
