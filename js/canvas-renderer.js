/**
 * Studio-grade HTML5 Canvas 2D renderer + zero-dependency Multi-Page PDF-1.4 exporter
 * for CardCraft Studio. Handles CJK + Latin smart wrapping, macOS code & screenshot frames,
 * pagination badges, and 4K Pro DPR scaling.
 */
import { stripInlineMarkdown } from "./markdown-parser.js";

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * CJK + Latin aware line wrapper using Canvas measureText.
 */
function wrapText(ctx, text, maxWidth) {
  const clean = stripInlineMarkdown(text);
  const lines = [];
  let current = "";

  // Tokenize into CJK characters, words, and spaces
  const tokens = clean.match(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]|[^\s\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+|\s+/g) || [];

  for (const token of tokens) {
    const candidate = current + token;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current.trimEnd());
      current = token.trimStart();
    }
  }
  if (current.trim()) {
    lines.push(current.trimEnd());
  }
  return lines;
}

export function renderSlideToCanvas(
  canvas,
  {
    slide,
    slideIndex = 0,
    totalSlides = 1,
    format,
    theme,
    brandHandle = "@YourHandle",
    showWatermark = true,
    scale = 1,
    screenshotImage = null,
  }
) {
  const W = format.width;
  const H = format.height;
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);

  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.scale(scale, scale);

  // 1. Background
  if (theme.bgType === "gradient") {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.bg[0]);
    grad.addColorStop(1, theme.bg[1]);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = theme.bg[0];
  }
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle background pattern
  if (theme.pattern === "dots") {
    ctx.fillStyle = theme.ink;
    ctx.globalAlpha = 0.06;
    for (let x = 28; x < W; x += 36) {
      for (let y = 28; y < H; y += 36) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  } else if (theme.pattern === "grid") {
    ctx.strokeStyle = theme.ink;
    ctx.globalAlpha = 0.05;
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // 3. Elevated inner card frame
  const outerPad = Math.round(Math.min(W, H) * 0.055);
  const cardX = outerPad;
  const cardY = outerPad;
  const cardW = W - outerPad * 2;
  const cardH = H - outerPad * 2;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.12)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fillStyle = theme.cardBg;
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Accent top bar
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, 10, 8);
  ctx.fillStyle = theme.accent;
  ctx.fill();
  ctx.restore();

  const innerPadX = Math.round(cardW * 0.075);
  const innerPadY = Math.round(cardH * 0.07);
  const contentX = cardX + innerPadX;
  const contentW = cardW - innerPadX * 2;
  let cursorY = cardY + innerPadY + 14;
  const footerY = cardY + cardH - innerPadY + 8;
  const maxContentY = footerY - 54;

  // 4. Header row: Eyebrow tag + slide number pill
  if (slide.tag) {
    ctx.font = `700 22px ${theme.fontBody}`;
    const tagText = slide.tag.toUpperCase();
    const tagW = ctx.measureText(tagText).width + 36;
    drawRoundedRect(ctx, contentX, cursorY - 26, tagW, 40, 999);
    ctx.fillStyle = theme.accentSoft;
    ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.fillText(tagText, contentX + 18, cursorY + 2);
  }

  if (totalSlides > 1) {
    const pageStr = `${String(slideIndex + 1).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}`;
    ctx.font = `700 22px ${theme.fontBody}`;
    const pw = ctx.measureText(pageStr).width;
    ctx.fillStyle = theme.muted;
    ctx.fillText(pageStr, contentX + contentW - pw, cursorY + 2);
  }

  cursorY += 54;

  // 5. Render AST blocks
  const isWide = W > H;
  const h1Size = isWide ? 54 : 62;
  const h2Size = isWide ? 40 : 46;
  const bodySize = isWide ? 26 : 30;
  const lineGap = isWide ? 1.42 : 1.48;

  for (const block of slide.blocks || []) {
    if (cursorY > maxContentY) break;

    if (block.type === "h1") {
      ctx.font = `800 ${h1Size}px ${theme.fontHeading}`;
      ctx.fillStyle = theme.ink;
      const lines = wrapText(ctx, block.text, contentW);
      for (const line of lines) {
        if (cursorY > maxContentY) break;
        ctx.fillText(line, contentX, cursorY + h1Size * 0.85);
        cursorY += h1Size * 1.2;
      }
      cursorY += 20;
    } else if (block.type === "h2") {
      ctx.font = `700 ${h2Size}px ${theme.fontHeading}`;
      ctx.fillStyle = theme.ink;
      const lines = wrapText(ctx, block.text, contentW);
      for (const line of lines) {
        if (cursorY > maxContentY) break;
        ctx.fillText(line, contentX, cursorY + h2Size * 0.85);
        cursorY += h2Size * 1.24;
      }
      cursorY += 16;
    } else if (block.type === "p") {
      ctx.font = `400 ${bodySize}px ${theme.fontBody}`;
      ctx.fillStyle = theme.muted;
      const lines = wrapText(ctx, block.text, contentW);
      for (const line of lines) {
        if (cursorY > maxContentY) break;
        ctx.fillText(line, contentX, cursorY + bodySize * 0.85);
        cursorY += bodySize * lineGap;
      }
      cursorY += 18;
    } else if (block.type === "quote") {
      ctx.font = `600 ${bodySize}px ${theme.fontBody}`;
      const qPad = 24;
      const lines = wrapText(ctx, block.text, contentW - qPad * 2 - 14);
      const boxH = lines.length * (bodySize * lineGap) + qPad * 1.6;
      if (cursorY + boxH <= maxContentY + 30) {
        drawRoundedRect(ctx, contentX, cursorY, contentW, boxH, 16);
        ctx.fillStyle = theme.accentSoft;
        ctx.fill();
        drawRoundedRect(ctx, contentX, cursorY, 8, boxH, 4);
        ctx.fillStyle = theme.accent;
        ctx.fill();

        ctx.fillStyle = theme.ink;
        let qy = cursorY + qPad + bodySize * 0.6;
        for (const line of lines) {
          ctx.fillText(line, contentX + qPad + 10, qy);
          qy += bodySize * lineGap;
        }
        cursorY += boxH + 24;
      }
    } else if (block.type === "ul" || block.type === "ol") {
      ctx.font = `500 ${bodySize}px ${theme.fontBody}`;
      block.items.forEach((item, idx) => {
        if (cursorY > maxContentY) return;
        const marker = block.type === "ol" ? `${idx + 1}.` : "•";
        ctx.fillStyle = theme.accent;
        ctx.font = `800 ${bodySize}px ${theme.fontBody}`;
        ctx.fillText(marker, contentX + 4, cursorY + bodySize * 0.85);

        ctx.fillStyle = theme.ink;
        ctx.font = `500 ${bodySize}px ${theme.fontBody}`;
        const lines = wrapText(ctx, item, contentW - 48);
        for (const line of lines) {
          if (cursorY > maxContentY) break;
          ctx.fillText(line, contentX + 46, cursorY + bodySize * 0.85);
          cursorY += bodySize * lineGap;
        }
        cursorY += 12;
      });
      cursorY += 10;
    } else if (block.type === "code") {
      const codeFont = isWide ? 20 : 22;
      const codeLines = block.text.split("\n").slice(0, 12);
      const headerH = 42;
      const codeBoxH = headerH + codeLines.length * (codeFont * 1.5) + 28;
      if (cursorY + codeBoxH <= maxContentY + 40) {
        drawRoundedRect(ctx, contentX, cursorY, contentW, codeBoxH, 18);
        ctx.fillStyle = theme.codeBg;
        ctx.fill();

        // macOS traffic lights
        const dots = ["#ef4444", "#f59e0b", "#22c55e"];
        dots.forEach((c, di) => {
          ctx.beginPath();
          ctx.arc(contentX + 26 + di * 22, cursorY + 22, 6.5, 0, Math.PI * 2);
          ctx.fillStyle = c;
          ctx.fill();
        });
        ctx.font = `600 16px ui-monospace, Consolas, monospace`;
        ctx.fillStyle = "#94a3b8";
        ctx.fillText(block.lang || "code", contentX + 100, cursorY + 27);

        ctx.font = `500 ${codeFont}px ui-monospace, "Cascadia Code", Consolas, monospace`;
        ctx.fillStyle = theme.codeInk;
        let cy = cursorY + headerH + codeFont + 4;
        for (const cl of codeLines) {
          ctx.fillText(cl.slice(0, 68), contentX + 24, cy);
          cy += codeFont * 1.5;
        }
        cursorY += codeBoxH + 24;
      }
    }
  }

  // 6. Optional uploaded screenshot mockup in macOS frame (if space remains)
  if (screenshotImage && cursorY < maxContentY - 120) {
    const availH = maxContentY - cursorY - 16;
    const frameHeader = 34;
    const imgMaxH = availH - frameHeader;
    const ratio = screenshotImage.width / screenshotImage.height;
    let drawW = contentW;
    let drawH = drawW / ratio;
    if (drawH > imgMaxH) {
      drawH = imgMaxH;
      drawW = drawH * ratio;
    }
    const fx = contentX + (contentW - drawW) / 2;
    const fy = cursorY;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.22)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    drawRoundedRect(ctx, fx, fy, drawW, drawH + frameHeader, 16);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.restore();

    ["#ef4444", "#f59e0b", "#22c55e"].forEach((c, di) => {
      ctx.beginPath();
      ctx.arc(fx + 20 + di * 18, fy + 17, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });

    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, fy + frameHeader, drawW, drawH);
    ctx.clip();
    ctx.drawImage(screenshotImage, fx, fy + frameHeader, drawW, drawH);
    ctx.restore();
  }

  // 7. Footer bar (Brand handle + optional subtle watermark)
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(contentX, footerY - 34);
  ctx.lineTo(contentX + contentW, footerY - 34);
  ctx.stroke();

  ctx.font = `700 22px ${theme.fontBody}`;
  ctx.fillStyle = theme.ink;
  ctx.fillText(brandHandle || "@CardCraft", contentX, footerY);

  if (showWatermark) {
    const wm = "CardCraft Studio · cardcraft";
    ctx.font = `500 18px ${theme.fontBody}`;
    ctx.fillStyle = theme.muted;
    const ww = ctx.measureText(wm).width;
    ctx.fillText(wm, contentX + contentW - ww, footerY);
  }

  ctx.restore();
}

/**
 * Zero-dependency Multi-Page PDF-1.4 Builder.
 * Embeds an array of JPEG data-URLs into a standards-compliant multi-page PDF Blob
 * (ideal for LinkedIn Document Carousels!).
 */
export function buildMultiPagePdfFromJpegs(jpegDataUrls, pageWidthPt = 540, pageHeightPt = 675) {
  const encoder = new TextEncoder();
  const chunks = [];
  let offset = 0;

  const pushStr = (s) => {
    const b = encoder.encode(s);
    chunks.push(b);
    offset += b.length;
  };
  const pushBytes = (b) => {
    chunks.push(b);
    offset += b.length;
  };

  const base64ToBytes = (dataUrl) => {
    const b64 = dataUrl.split(",")[1];
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return out;
  };

  pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");
  const xrefOffsets = [0];

  const startObj = (id) => {
    xrefOffsets[id] = offset;
    pushStr(`${id} 0 obj\n`);
  };

  const n = jpegDataUrls.length;
  // Object IDs:
  // 1: Catalog, 2: Pages
  // For each page i (0..n-1):
  //   pageObj = 3 + i*3
  //   imgObj  = 4 + i*3
  //   cntObj  = 5 + i*3
  startObj(1);
  pushStr("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  const kids = [];
  for (let i = 0; i < n; i += 1) kids.push(`${3 + i * 3} 0 R`);
  startObj(2);
  pushStr(`<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${n} >>\nendobj\n`);

  for (let i = 0; i < n; i += 1) {
    const pageObj = 3 + i * 3;
    const imgObj = 4 + i * 3;
    const cntObj = 5 + i * 3;
    const jpgBytes = base64ToBytes(jpegDataUrls[i].dataUrl);
    const imgW = jpegDataUrls[i].width;
    const imgH = jpegDataUrls[i].height;

    startObj(pageObj);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt} ${pageHeightPt}] ` +
        `/Resources << /XObject << /Im0 ${imgObj} 0 R >> >> /Contents ${cntObj} 0 R >>\nendobj\n`
    );

    startObj(imgObj);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgBytes.length} >>\nstream\n`
    );
    pushBytes(jpgBytes);
    pushStr("\nendstream\nendobj\n");

    const contentStream = `q\n${pageWidthPt} 0 0 ${pageHeightPt} 0 0 cm\n/Im0 Do\nQ\n`;
    startObj(cntObj);
    pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);
  }

  const xrefStart = offset;
  const totalObjs = 2 + n * 3;
  pushStr(`xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`);
  for (let id = 1; id <= totalObjs; id += 1) {
    pushStr(`${String(xrefOffsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

  return new Blob(chunks, { type: "application/pdf" });
}
