/**
 * Visible H1s that differ from the post's title (ClickUp 1dfjb8ttb08, Semrush
 * site audit of Dec 14, 2026: "Duplicate content in h1 and title").
 *
 * On these posts the H1 was the <title> word for word. Only the on-page H1
 * changes: the <title>, meta description, URL, schema headline and every
 * listing of the post keep using the post's own title. Copy is Michael's, as
 * written in the ticket.
 *
 * Keyed by post slug: the Clarion slug for /blog/<slug>, and the last path
 * segment for the dated WordPress-era posts (/YYYY/MM/DD/<slug>).
 */
export const H1_OVERRIDES: Readonly<Record<string, string>> = {
  // /blog/…
  "what-is-narcan-9-myths-facts-every-texas-family-should":
    "Narcan Myths vs. Facts: What Texas Families Need to Know",
  "drug-rehab-dallas-7-signs-time-seek": "Is It Time for Drug Rehab in Dallas? 7 Signs to Watch For",
  // /2026/05/20/…, /2026/03/09/…, /2023/09/12/…, /2022/02/24/…
  "why-meth-addiction-is-so-difficult": "Why Is Meth Addiction So Hard to Overcome?",
  "equine-therapy-addiction-treatment-dallas": "Equine Therapy and Addiction Treatment: A Dallas Guide",
  "transformative-power-of-forgiveness-in-recovery": "How Forgiveness Can Transform Your Recovery",
  "what-is-the-difference-between-adderall-and-meth": "Adderall vs. Meth: How the Two Drugs Differ",
};

/** The H1 to show for a post: its override when there is one, else its title. */
export function postH1(slug: string, title: string): string {
  return H1_OVERRIDES[slug] ?? title;
}
