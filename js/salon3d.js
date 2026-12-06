// Section « Salon 3D » : charge la 3D seulement quand on approche du bas de la page.
const sec = document.getElementById('salon3d');
if (sec) {
  const canvas = sec.querySelector('canvas');
  const steps = [...sec.querySelectorAll('.s3-steps li')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const marks = [2.1, 3.7, 5.3, 6.9, 8.7]; // fin de chaque étape (secondes)
  const mark = T => {
    const i = marks.findIndex(m => T < m); const cur = i < 0 ? steps.length - 1 : i;
    steps.forEach((s, k) => { s.classList.toggle('on', k === cur); s.classList.toggle('done', k < cur); });
  };
  const fallback = () => { sec.classList.add('s3-fallback'); steps.forEach(s => s.classList.add('done')); };
  const ok = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  if (!ok) fallback();
  else new IntersectionObserver(async ([e], ob) => {
    if (!e.isIntersecting) return; ob.disconnect();
    try {
      const { createRoom } = await import('./room3d.js');
      const room = createRoom(canvas, { onTime: mark });
      sec.classList.add('s3-ready');
      new IntersectionObserver(([v], o2) => { if (v.isIntersecting) { reduce ? room.skip() : room.play(); o2.disconnect(); } }, { threshold: .35 }).observe(canvas);
      sec.querySelector('.s3-replay').addEventListener('click', () => room.replay());
    } catch (err) { fallback(); }
  }, { rootMargin: '400px 0px' }).observe(sec);
}
