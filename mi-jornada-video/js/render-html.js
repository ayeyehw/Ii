// h() que genera HTML (versión JavaScript). Misma firma que React.createElement.
const UNITLESS = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flex', 'flexGrow', 'flexShrink', 'order', 'scale']);
const kebab = (s) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const KEEP = new Set(['viewBox', 'xmlns']);
function css(style) {
  return Object.entries(style).filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${kebab(k)}:${typeof v === 'number' && !UNITLESS.has(k) && v !== 0 ? v + 'px' : v}`).join(';');
}
export function h(tag, props, ...children) {
  let attrs = '';
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'key' || v === undefined || v === null || v === false) continue;
    if (k === 'style') attrs += ` style="${escape(css(v))}"`;
    else attrs += ` ${k === 'className' ? 'class' : KEEP.has(k) ? k : kebab(k)}="${escape(v)}"`;
  }
  const inner = children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false).map((c) => (typeof c === 'object' ? c.html : escape(c))).join('');
  return {html: `<${tag}${attrs}>${inner}</${tag}>`};
}
