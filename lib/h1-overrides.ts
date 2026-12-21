/**
 * Visible H1 for pages whose H1 matched the <title> word for word (Semrush site audit,
 * Dec 14 2026; ClickUp 1dfjb8ttb08). Keyed by page path, since the list mixes Clarion posts
 * (/blog/slug) and archive posts (/YYYY/MM/DD/slug). Only the on-page H1 changes: <title>,
 * meta description, URL, breadcrumbs, schema and related-post links keep the post's title.
 */
const h1Overrides: Record<string, string> = {
  "/blog/what-is-narcan-9-myths-facts-every-texas-family-should":
    "Narcan Myths vs. Facts: What Texas Families Need to Know",
  "/blog/drug-rehab-dallas-7-signs-time-seek": "Is It Time for Drug Rehab in Dallas? 7 Signs to Watch For",
  "/2026/05/20/why-meth-addiction-is-so-difficult": "Why Is Meth Addiction So Hard to Overcome?",
  "/2026/03/09/equine-therapy-addiction-treatment-dallas": "Equine Therapy and Addiction Treatment: A Dallas Guide",
  "/2023/09/12/transformative-power-of-forgiveness-in-recovery": "How Forgiveness Can Transform Your Recovery",
  "/2022/02/24/what-is-the-difference-between-adderall-and-meth": "Adderall vs. Meth: How the Two Drugs Differ",
};

export function h1For(path: string, title: string): string {
  return h1Overrides[path.replace(/\/+$/, "")] ?? title;
}
