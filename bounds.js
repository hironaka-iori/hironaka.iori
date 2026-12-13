// The site receives only the two public numbers. No GitHub authentication is needed.
(() => {
  const local = new URL('bounds.json', document.currentScript.src);
  const source = location.hostname.endsWith('.chatgpt.site')
    ? 'https://raw.githubusercontent.com/hironaka-iori/hironaka.iori/main/bounds.json'
    : local;
  const result = document.getElementById('bound');
  const label = document.getElementById('bound-label');
  let active = false;
  let lastCheck = 0;
  async function refresh() {
    if (active || document.hidden || Date.now() - lastCheck < 60000) return;
    active = true;
    lastCheck = Date.now();
    try {
      const response = await fetch(source, {cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
      if (!response.ok) return;
      const {lower,upper} = await response.json();
      if (!Number.isInteger(lower) || !Number.isInteger(upper) ||
          lower < 1 || upper > 511 || lower > upper) return;
      const exact = lower === upper;
      const tex = exact ? 'a(9) = ' + lower : lower + ' \\leq a(9) \\leq ' + upper;
      if (window.katex) window.katex.render(tex, result, {trust:false});
      else result.textContent = exact ? 'a(9) = ' + lower : lower + ' ≤ a(9) ≤ ' + upper;
      label.textContent = exact ? 'Reported value' : 'Reported bounds';
    } catch {
      // Preserve the last valid display if the file is unavailable or malformed.
    } finally {
      active = false;
    }
  }
  refresh();
  document.addEventListener('visibilitychange', refresh);
  setInterval(refresh, 15 * 60 * 1000);
})();

