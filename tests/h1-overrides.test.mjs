// node --test tests/  (ClickUp 1dfjb8ttb08)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { H1_OVERRIDES, postH1 } from "../lib/h1-overrides.ts";

// The six pages and their new H1s exactly as written in the ticket.
const TICKET = {
  "/blog/what-is-narcan-9-myths-facts-every-texas-family-should": "Narcan Myths vs. Facts: What Texas Families Need to Know",
  "/blog/drug-rehab-dallas-7-signs-time-seek": "Is It Time for Drug Rehab in Dallas? 7 Signs to Watch For",
  "/2026/05/20/why-meth-addiction-is-so-difficult": "Why Is Meth Addiction So Hard to Overcome?",
  "/2026/03/09/equine-therapy-addiction-treatment-dallas": "Equine Therapy and Addiction Treatment: A Dallas Guide",
  "/2023/09/12/transformative-power-of-forgiveness-in-recovery": "How Forgiveness Can Transform Your Recovery",
  "/2022/02/24/what-is-the-difference-between-adderall-and-meth": "Adderall vs. Meth: How the Two Drugs Differ",
};

test("exactly the six ticket pages have an override, with the ticket's copy", () => {
  assert.equal(Object.keys(H1_OVERRIDES).length, 6);
  for (const [path, h1] of Object.entries(TICKET)) {
    const slug = path.split("/").pop();
    assert.equal(postH1(slug, "old title"), h1, path);
  }
});

test("any other post keeps its title as H1", () => {
  assert.equal(postH1("some-other-post", "Some Other Post"), "Some Other Post");
});

test("the four dated posts exist at the paths the ticket names", () => {
  for (const path of Object.keys(TICKET).filter((p) => !p.startsWith("/blog/"))) {
    const slug = path.split("/").pop();
    const post = JSON.parse(readFileSync(new URL(`../content/posts/${slug}.json`, import.meta.url), "utf8"));
    assert.equal(post.path, path);
    assert.notEqual(post.title, TICKET[path], "the override must differ from the title");
  }
});
