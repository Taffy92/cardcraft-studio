/**
 * Zero-dependency Markdown-to-Slides AST parser for CardCraft Studio.
 * Splits slides on horizontal rules (`---`), extracts optional `[TAG: ...]` eyebrows,
 * H1/H2 headings, blockquotes, bullet/numbered lists, paragraphs, and fenced code blocks.
 */

export function parseMarkdownToSlides(markdown) {
  const raw = String(markdown || "").replace(/\r\n/g, "\n").trim();
  if (!raw) {
    return [{ tag: "CARDCRAFT", blocks: [{ type: "h1", text: "Start typing Markdown..." }] }];
  }

  // Split on standalone `---` lines outside fenced code blocks
  const slidesRaw = [];
  let currentLines = [];
  let inCode = false;

  for (const line of raw.split("\n")) {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      currentLines.push(line);
      continue;
    }
    if (!inCode && /^\s*---\s*$/.test(line)) {
      slidesRaw.push(currentLines.join("\n").trim());
      currentLines = [];
      continue;
    }
    currentLines.push(line);
  }
  if (currentLines.length > 0) {
    slidesRaw.push(currentLines.join("\n").trim());
  }

  return slidesRaw
    .filter(Boolean)
    .map((chunk) => parseSingleSlide(chunk));
}

function parseSingleSlide(text) {
  const lines = text.split("\n");
  let tag = "";
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Optional eyebrow tag: [TAG: ...]
    const tagMatch = trimmed.match(/^\[TAG:\s*(.+?)\]$/i);
    if (tagMatch && !tag) {
      tag = tagMatch[1].trim();
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim() || "code";
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing ```
      blocks.push({ type: "code", lang, text: codeLines.join("\n") });
      continue;
    }

    // Headings
    if (trimmed.startsWith("# ")) {
      blocks.push({ type: "h1", text: trimmed.slice(2).trim() });
      i += 1;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push({ type: "h2", text: trimmed.slice(3).trim() });
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Regular paragraph
    const paraLines = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("> ") &&
      !lines[i].trim().startsWith("```") &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^\[TAG:/i.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: "p", text: paraLines.join(" ") });
  }

  return { tag, blocks };
}

/**
 * Strip simple Markdown inline formatting (**bold**, `code`) for clean Canvas measurement
 * while preserving readable text.
 */
export function stripInlineMarkdown(str) {
  return String(str || "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/`(.+?)`/g, "$1");
}
