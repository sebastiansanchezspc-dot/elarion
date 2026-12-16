// ui/tinta.js — antes pintaba papel y tela para la interfaz; el estilo «Cielo claro» vive entero en ui/tinta.css.
// Se conserva el lienzo que usan otras pantallas y la llamada por clase, que ya no cambia colores.
const TINTA = { clase() { }, lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return `url(${c.toDataURL('image/jpeg', .9)})` } };
