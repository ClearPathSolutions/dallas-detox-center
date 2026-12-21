// node --test tests/  (ClickUp 1dfjb8ttb08)
import { test } from "node:test";
import assert from "node:assert/strict";
import { fixReferenceLinks, fixReference, isBareUrlText, siteName } from "../lib/reference-links.ts";

const A = 'rel="noopener noreferrer" target="_blank"';

test("the ticket's before/after example", () => {
  const before = `<h2 id="references">References</h2><ol><li id="ref2"><p>National Institute on Drug Abuse (NIDA). Supporting scientific research on drug use and addiction. - <a href="https://nida.nih.gov" ${A}>https://nida.nih.gov</a></p></li></ol>`;
  const after = `<h2 id="references">References</h2><ol><li id="ref2"><p><a href="https://nida.nih.gov" ${A}>National Institute on Drug Abuse (NIDA). Supporting scientific research on drug use and addiction.</a></p></li></ol>`;
  assert.equal(fixReferenceLinks(before), after);
});

test("a hyphen inside the citation stays; only the separator goes", () => {
  const html = `<h2>References</h2><ol><li id="ref3"><p>American Society of Addiction Medicine. ASAM - American Society of Addiction Medicine. - <a href="https://www.asam.org" ${A}>https://www.asam.org</a></p></li></ol>`;
  assert.match(fixReferenceLinks(html), />American Society of Addiction Medicine\. ASAM - American Society of Addiction Medicine\.<\/a><\/p>/);
});

test("a reference with no dash before its link still gets its citation", () => {
  const html = `<h2>References</h2><ol><li id="ref1"><p>Substance Abuse and Mental Health Services Administration. Recovery and Support. <a href="https://www.samhsa.gov/find-help/recovery" ${A}>https://www.samhsa.gov/find-help/recovery</a></p></li></ol>`;
  assert.equal(
    fixReferenceLinks(html),
    `<h2>References</h2><ol><li id="ref1"><p><a href="https://www.samhsa.gov/find-help/recovery" ${A}>Substance Abuse and Mental Health Services Administration. Recovery and Support.</a></p></li></ol>`,
  );
});

test("no citation text: the site's name is the link text", () => {
  const html = `<h2>References</h2><ol><li id="ref1"><p><a href="https://www.samhsa.gov/" ${A}>https://www.samhsa.gov/</a></p></li><li id="ref2">- <a href="https://nida.nih.gov">https://nida.nih.gov</a></li></ol>`;
  const out = fixReferenceLinks(html);
  assert.match(out, /<li id="ref1"><p><a href="https:\/\/www\.samhsa\.gov\/" [^>]*>samhsa\.gov<\/a><\/p><\/li>/);
  assert.match(out, /<li id="ref2"><a href="https:\/\/nida\.nih\.gov">nida\.nih\.gov<\/a><\/li>/);
});

test("a trailing slash difference still counts as bare URL text", () => {
  assert.equal(isBareUrlText("https://nida.nih.gov/", "https://nida.nih.gov"), true);
  assert.equal(isBareUrlText("https://nida.nih.gov", "https://nida.nih.gov/"), true);
  assert.equal(isBareUrlText("https://a.org/x?a=1&amp;b=2", "https://a.org/x?a=1&amp;b=2"), true);
  assert.equal(isBareUrlText("NIDA", "https://nida.nih.gov"), false);
  assert.equal(isBareUrlText("", ""), false);
});

test("rel, target and the [n] anchor ids are kept", () => {
  const html = `<p>Text<a href="#ref1">[1]</a></p><h2 id="references">References</h2><ol><li id="ref1"><p>NIDA. Fentanyl. - <a href="https://nida.nih.gov/research-topics/fentanyl" rel="noopener noreferrer" target="_blank">https://nida.nih.gov/research-topics/fentanyl</a></p></li></ol>`;
  const out = fixReferenceLinks(html);
  assert.ok(out.startsWith('<p>Text<a href="#ref1">[1]</a></p>'));
  assert.match(out, /<li id="ref1"><p><a href="https:\/\/nida\.nih\.gov\/research-topics\/fentanyl" rel="noopener noreferrer" target="_blank">NIDA\. Fentanyl\.<\/a><\/p><\/li>/);
});

test("links outside References are never touched, bare URL text or not", () => {
  const body = `<p>See <a href="https://nida.nih.gov">https://nida.nih.gov</a> and <a href="/admissions">admissions</a>.</p>`;
  const html = `${body}<h2>References</h2><ol><li><p>NIDA. - <a href="https://nida.nih.gov">https://nida.nih.gov</a></p></li></ol><h2>Get help today</h2><p><a href="https://x.org">https://x.org</a></p>`;
  const out = fixReferenceLinks(html);
  assert.ok(out.startsWith(body));
  assert.ok(out.endsWith(`<h2>Get help today</h2><p><a href="https://x.org">https://x.org</a></p>`));
  assert.match(out, /<li><p><a href="https:\/\/nida\.nih\.gov">NIDA\.<\/a><\/p><\/li>/);
});

test("references that already have link text, or two links, are left alone", () => {
  const html = `<h2>References</h2><ol><li><p>NIDA. - <a href="https://nida.nih.gov">Fentanyl DrugFacts</a></p></li><li><p>Two. <a href="https://a.org">https://a.org</a> <a href="https://b.org">https://b.org</a></p></li></ol>`;
  assert.equal(fixReferenceLinks(html), html);
});

test("a Sources paragraph keeps its [n] marker outside the link", () => {
  assert.equal(
    fixReference(`[2] CDC. Overdose data. - <a href="https://www.cdc.gov/od">https://www.cdc.gov/od</a>`),
    `[2] <a href="https://www.cdc.gov/od">CDC. Overdose data.</a>`,
  );
});

test("no References heading, empty input: unchanged", () => {
  const html = `<p><a href="https://nida.nih.gov">https://nida.nih.gov</a></p>`;
  assert.equal(fixReferenceLinks(html), html);
  assert.equal(fixReferenceLinks(""), "");
});

test("already-clean output (Clarion's own fix) is a no-op", () => {
  const html = `<h2 id="references">References</h2><ol><li id="ref1"><p><a href="https://nida.nih.gov" ${A}>National Institute on Drug Abuse. Fentanyl.</a></p></li></ol>`;
  assert.equal(fixReferenceLinks(html), html);
});

test("siteName", () => {
  assert.equal(siteName("https://www.samhsa.gov/find-help"), "samhsa.gov");
  assert.equal(siteName("http://NIDA.nih.gov"), "nida.nih.gov");
});
