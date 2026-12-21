/**
 * Reference links that show their citation, not their URL (ClickUp 1dfjb8ttb08,
 * Semrush site audit of Dec 14, 2026).
 *
 * Every Clarion post ends with a References list in which each source is
 * written as
 *
 *   <li id="ref2"><p>Citation text. - <a href="https://…">https://…</a></p></li>
 *
 * The link text is the bare URL, so Semrush counts each one under "Links with
 * no anchor text" (53 links on 12 posts in that audit). Inside the References
 * section only, a link whose visible text is its own href (a trailing slash
 * aside) becomes a link around the citation text in front of it, and the
 * " - " separator goes. A reference with no citation text is labelled with the
 * site's name (`samhsa.gov`). The link's attributes, rel and target included,
 * are kept exactly as they came.
 *
 * Nothing else is touched: links in the body of the post, references that
 * already have real link text, and any reference holding more than one link
 * (which one would the citation belong to?) are left as they are. So once
 * Clarion writes the document title as link text at the source (ClarionLabs.ai
 * PR 3101), this pass finds nothing to do.
 *
 * Dependency-free on purpose, so it can be tested with plain `node --test`.
 */

/** A References (or Sources) heading, as Clarion writes it. */
const REFERENCES_HEADING = /<h([1-6])\b[^>]*>\s*(?:references|sources)\s*:?\s*<\/h\1>/gi;

/**
 * Where the References section is: from the end of its heading to the next
 * heading of the same or a higher level, or the end of the body. The last such
 * heading wins, since a table of contents can also say "References".
 */
function referencesRange(html: string): [number, number] | null {
  let last: RegExpExecArray | null = null;
  REFERENCES_HEADING.lastIndex = 0;
  for (let m = REFERENCES_HEADING.exec(html); m; m = REFERENCES_HEADING.exec(html)) last = m;
  if (!last) return null;
  const level = Number(last[1]);
  const start = last.index + last[0].length;
  const next = html.slice(start).search(new RegExp(`<h[1-${level}]\\b`, "i"));
  return [start, next === -1 ? html.length : start + next];
}

/** Collapses the few entities a URL can carry in HTML, for comparing. */
function decode(s: string): string {
  return s
    .replace(/&amp;/gi, "&")
    .replace(/&#x2f;|&#47;/gi, "/")
    .replace(/&nbsp;/gi, " ");
}

/** The link's visible text is its own href, a trailing slash aside. */
export function isBareUrlText(text: string, href: string): boolean {
  const norm = (s: string) => decode(s).trim().replace(/\/+$/, "").toLowerCase();
  const t = norm(text);
  return t.length > 0 && t === norm(href);
}

/** `https://www.samhsa.gov/…` → `samhsa.gov`. */
export function siteName(href: string): string {
  const m = /^[a-z][a-z0-9+.-]*:\/\/([^/?#:]+)/i.exec(decode(href).trim());
  return m ? m[1].toLowerCase().replace(/^www\./, "") : href;
}

/**
 * One reference's inner HTML with its bare-URL link rewritten, or exactly as it
 * came when there is nothing to fix.
 */
export function fixReference(inner: string): string {
  const links = [...inner.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  if (links.length !== 1) return inner;
  const [whole, attrs, text] = links[0];
  const href = /\shref\s*=\s*(["'])([^"']*)\1/i.exec(attrs)?.[2] ?? "";
  if (!href || /<[a-z]/i.test(text) || !isBareUrlText(text, href)) return inner;

  const at = links[0].index ?? 0;
  let before = inner.slice(0, at);
  const after = inner.slice(at + whole.length);

  // Clarion's editor wraps a list item's text in one <p>; that stays outside
  // the link, as does a "[2] " marker on a Sources paragraph.
  const open = /^(\s*<p\b[^>]*>)/i.exec(before)?.[1] ?? "";
  before = before.slice(open.length);
  const marker = /^(\s*\[\d+\]\s*)/.exec(before)?.[1] ?? "";
  before = before.slice(marker.length);

  // The citation is everything in front of the link, minus the " - " (or a
  // bare space) that separated the two. Hyphens inside the citation, as in
  // "ASAM - American Society of Addiction Medicine.", stay.
  const citation = before.replace(/(?:\s|&nbsp;)*[-\u2013\u2014]?(?:\s|&nbsp;)*$/i, "").trim();
  const label = citation || siteName(href);
  return `${open}${marker}<a${attrs}>${label}</a>${after}`;
}

/**
 * The body with every bare-URL link in its References section given its
 * citation as link text. Never throws: on any failure the body comes back as it
 * was.
 */
export function fixReferenceLinks(html: string): string {
  if (!html) return html;
  try {
    const range = referencesRange(html);
    if (!range) return html;
    const [start, end] = range;
    let section = html.slice(start, end);

    // A list item is fixed as a whole (even when its text sits in a <p>); a
    // Sources paragraph outside any list is fixed on its own.
    const lists: string[] = [];
    section = section.replace(/<(ol|ul)\b[^>]*>[\s\S]*?<\/\1>/gi, (list: string) => {
      lists.push(
        list.replace(/<li\b([^>]*)>([\s\S]*?)<\/li>/gi, (_m, attrs: string, inner: string) =>
          `<li${attrs}>${fixReference(inner)}</li>`,
        ),
      );
      return `\u0000${lists.length - 1}\u0000`;
    });
    section = section.replace(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi, (_m, attrs: string, inner: string) =>
      `<p${attrs}>${fixReference(inner)}</p>`,
    );
    section = section.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => lists[Number(i)]);

    return html.slice(0, start) + section + html.slice(end);
  } catch {
    return html;
  }
}
