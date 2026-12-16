// ui/hoja.js — con una hoja abierta a la derecha, la cámara se corre para que tu héroe quede al centro de lo que sigue a la vista.
const LATERAL = (() => {
  let k = 0, meta = 0, r = 0, puesto = false;
  const ancho = () => { const w = $i('win'), c = document.querySelector('#cajon.on .cj'), e = !w.hidden ? w : c; return e ? Math.min(e.offsetWidth, innerWidth * .5) : 0 };
  function camara(dt) {
    if ((r -= dt) <= 0) { r = .1; meta = G.cine ? 0 : ancho() * .3 }
    k += (meta - k) * (1 - Math.exp(-dt * 9)); if (Math.abs(meta - k) < .4) k = meta;
    if (k > .4) { cam.setViewOffset(innerWidth, innerHeight, k, 0, innerWidth, innerHeight); puesto = true } else if (puesto) { cam.clearViewOffset(); puesto = false }
  }
  return { camara };
})();
