const ALLOWED_TAGS = new Set([
  'p',
  'ul',
  'ol',
  'li',
  'b',
  'strong',
  'em',
  'i',
  'br',
  'a',
  'button',
  'span',
  'svg',
  'use',
]);

/**
 * Strip dangerous tags, event handlers, and unsafe URL schemes from FAQ HTML.
 * Preserves the simple formatting tags and payment copy buttons used in Kaptai Eco Valley FAQs.
 */
export function sanitizeFaqHtml(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';

  // Remove script/style/iframe/object/embed blocks entirely
  let html = raw
    .replace(/<(script|style|iframe|object|embed|svg\s+[^>]*onload)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // Filter tags and attributes
  html = html.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';
    const isClosing = full.startsWith('</');
    if (isClosing) return `</${tag}>`;

    const safeAttrs: string[] = [];

    // Extract attributes safely (supports double-quoted, single-quoted, or unquoted)
    const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let match: RegExpExecArray | null;
    while ((match = attrRegex.exec(rawAttrs)) !== null) {
      const name = match[1].toLowerCase();
      const val = (match[2] ?? match[3] ?? match[4] ?? '').trim();

      // Always drop inline event handlers and style
      if (name.startsWith('on') || name === 'style') continue;

      if (tag === 'a' && name === 'href') {
        if (isSafeHref(val)) {
          safeAttrs.push(`href="${escapeAttr(val)}"`);
        }
      } else if (tag === 'a' && name === 'target' && val === '_blank') {
        safeAttrs.push('target="_blank" rel="noopener noreferrer"');
      } else if (tag === 'button' && name === 'class' && val === 'copy') {
        safeAttrs.push('class="copy"');
      } else if (tag === 'button' && name === 'type' && val === 'button') {
        safeAttrs.push('type="button"');
      } else if (tag === 'button' && name === 'data-copy') {
        safeAttrs.push(`data-copy="${escapeAttr(val)}"`);
      } else if (tag === 'span' && name === 'class' && (val === 'bn' || val === 'en')) {
        safeAttrs.push(`class="${val}"`);
      } else if (tag === 'span' && name === 'lang' && (val === 'bn' || val === 'en')) {
        safeAttrs.push(`lang="${val}"`);
      } else if (tag === 'svg' && name === 'class' && val === 'i') {
        safeAttrs.push('class="i"');
      } else if (tag === 'svg' && name === 'aria-hidden' && val === 'true') {
        safeAttrs.push('aria-hidden="true"');
      } else if (tag === 'use' && name === 'href' && val.startsWith('#i-')) {
        safeAttrs.push(`href="${escapeAttr(val)}"`);
      }
    }

    const attrStr = safeAttrs.length > 0 ? ' ' + safeAttrs.join(' ') : '';
    const selfClose = tag === 'br' || tag === 'use' ? ' /' : '';
    return `<${tag}${attrStr}${selfClose}>`;
  });

  return html;
}

function isSafeHref(href: string): boolean {
  const lower = href.trim().toLowerCase();
  if (!lower) return false;
  if (lower.startsWith('#') || lower.startsWith('/')) return true;
  if (lower.startsWith('mailto:') || lower.startsWith('tel:')) return true;
  try {
    const parsed = new URL(href);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
