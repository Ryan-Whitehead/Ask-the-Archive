import type { ArchiveDoc } from "./types.js";

export type Chunk = {
  id: string;
  docId: string;
  index: number;
  text: string;
  source: ArchiveDoc["source"];
  title: string;
  url: string;
};

const MAX_WORDS = 250; // Maximum words per chunk
const MIN_STANDALONE_WORDS = 8; // Paragraphs shorter than this merge forward
const OVERLAP_MAX_WORDS = 60; // only carry small paragraphs forward as overlap

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/**
 * Split an oversized paragraph into smaller pieces at sentence boundaries
 */
function splitOversizedParagraph(
  paragraph: string,
  maxWords: number,
): string[] {
  // If the paragraph is already small enough, return it as-is
  if (wordCount(paragraph) <= maxWords) return [paragraph];

  // Split into sentences (handles ., !, ?)
  const sentences = paragraph.match(/[^.!?]+[.!?]+/g) ?? [paragraph];
  const pieces: string[] = [];
  let current = "";

  for (const s of sentences) {
    // If adding this sentence would exceed maxWords AND we have content
    if (wordCount(current + s) > maxWords && current) {
      pieces.push(current.trim());
      current = s;
    } else {
      current += s;
    }
  }

  // Don't forget the last piece
  if (current) pieces.push(current.trim());

  return pieces;
}

export function chunkDocument(doc: ArchiveDoc): Chunk[] {
  // Step 1: Split into paragraphs and clean up
  const paragraphs = doc.text
    .split("\n\n")
    .map((p) => p.trim())
    .filter(Boolean);

  // Step 2: Merge short paragraphs with the next one
  const merged: string[] = [];
  let pending = "";

  for (const p of paragraphs) {
    if (wordCount(p) < MIN_STANDALONE_WORDS) {
      // This paragraph is too short - merge it with the next one
      pending += (pending ? " " : "") + p;
    } else {
      // This paragraph is long enough - push it (with any pending short text)
      merged.push(pending ? `${pending} ${p}` : p);
      pending = "";
    }
  }
  if (pending) merged.push(pending); // Handle any trailing short paragraph

  // Step 3: Split oversized paragraphs at sentence boundaries
  const splitParagraphs: string[] = [];
  for (const p of merged) {
    // Each oversized paragraph becomes multiple smaller pieces
    const pieces = splitOversizedParagraph(p, MAX_WORDS);
    splitParagraphs.push(...pieces);
  }

  // Step 4: Pack paragraphs into chunks up to MAX_WORDS, with 1-paragraph overlap
  const chunks: string[] = [];
  let current: string[] = [];
  let currentWords = 0;

  for (const p of splitParagraphs) {
    const pWords = wordCount(p);

    // If adding this paragraph would exceed the limit AND we have content
    if (currentWords + pWords > MAX_WORDS && current.length > 0) {
      // Save the current chunk
      chunks.push(current.join("\n\n"));

      // Start new chunk with overlap (carry the last paragraph forward)
      const lastParagraph = current[current.length - 1]!;
      const shouldOverlap = wordCount(lastParagraph) <= OVERLAP_MAX_WORDS;

      current = shouldOverlap ? [lastParagraph, p] : [p];
      currentWords = (shouldOverlap ? wordCount(lastParagraph) : 0) + pWords;
    } else {
      // Add paragraph to current chunk
      current.push(p);
      currentWords += pWords;
    }
  }

  // Don't forget the last chunk
  if (current.length > 0) {
    chunks.push(current.join("\n\n"));
  }

  // Step 5: Convert chunks to Chunk objects with metadata
  return chunks.map((text, index) => ({
    id: `${doc.id}-${index}`,
    docId: doc.id,
    index,
    text,
    source: doc.source,
    title: doc.title,
    url: doc.url,
  }));
}
