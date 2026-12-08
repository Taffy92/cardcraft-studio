import { FORMATS, THEMES, TEMPLATES } from "./themes.js";
import { parseMarkdownToSlides } from "./markdown-parser.js";
import { renderSlideToCanvas, buildMultiPagePdfFromJpegs } from "./canvas-renderer.js";
import { verifyProLicense } from "./license.js";

const PRO_STORAGE_KEY = "cardcraft_studio_pro_key_v1";

const state = {
  markdown: TEMPLATES.xhs_ai.markdown,
  formatId: TEMPLATES.xhs_ai.format,
  themeId: TEMPLATES.xhs_ai.theme,
  brandHandle: "@YourHandle",
  activeSlide: 0,
  slides: [],
  screenshotImage: null,
  isPro: false,
  proKey: "",
  hd4k: false,
  hideWatermark: false,
};

function loadProFromStorage() {
  try {
    const saved = localStorage.getItem(PRO_STORAGE_KEY);
    if (saved) {
      const check = verifyProLicense(saved);
      if (check.valid) {
        state.isPro = true;
        state.proKey = check.key;
        state.hideWatermark = true;
      }
    }
  } catch {
    // Ignore storage errors
  }
}

function getFormat() {
  return FORMATS.find((f) => f.id === state.formatId) || FORMATS[0];
}

function getTheme() {
  return THEMES.find((t) => t.id === state.themeId) || THEMES[0];
}

function updateSlidesAndRender() {
  state.slides = parseMarkdownToSlides(state.markdown);
  if (state.activeSlide >= state.slides.length) {
    state.activeSlide = Math.max(0, state.slides.length - 1);
  }
  renderSlidePills();
  renderPreview();
}

function renderPreview() {
  const canvas = document.querySelector("#preview-canvas");
  if (!canvas || !state.slides.length) return;
  const format = getFormat();
  const theme = getTheme();
  const slide = state.slides[state.activeSlide];

  renderSlideToCanvas(canvas, {
    slide,
    slideIndex: state.activeSlide,
    totalSlides: state.slides.length,
    format,
    theme,
    brandHandle: state.brandHandle,
    showWatermark: !(state.isPro && state.hideWatermark),
    scale: 1,
    screenshotImage: state.screenshotImage,
  });

  const info = document.querySelector("#preview-meta");
  if (info) {
    const exportScale = state.isPro && state.hd4k ? 2 : 1;
    info.textContent = `Slide ${state.activeSlide + 1} / ${state.slides.length} · ${format.width * exportScale}×${format.height * exportScale}px · ${theme.name}`;
  }
}

function renderSlidePills() {
  const bar = document.querySelector("#slide-tabs");
  if (!bar) return;
  bar.innerHTML = state.slides
    .map(
      (s, i) =>
        `<button type="button" class="slide-tab ${i === state.activeSlide ? "active" : ""}" data-idx="${i}">Slide ${i + 1}</button>`
    )
    .join("");
}

function renderFormatSelect() {
  const sel = document.querySelector("#format-select");
  if (!sel) return;
  sel.innerHTML = FORMATS.map(
    (f) => `<option value="${f.id}" ${f.id === state.formatId ? "selected" : ""}>${f.label} (${f.width}×${f.height})</option>`
  ).join("");
}

function renderThemeGrid() {
  const grid = document.querySelector("#theme-grid");
  if (!grid) return;
  grid.innerHTML = THEMES.map((t) => {
    const locked = t.pro && !state.isPro;
    return `
      <button type="button" class="theme-chip ${t.id === state.themeId ? "active" : ""} ${locked ? "locked" : ""}" data-theme="${t.id}">
        <span class="swatch" style="background: linear-gradient(135deg, ${t.bg[0]}, ${t.accent});"></span>
        <span>${t.name}</span>
        ${locked ? `<span class="pro-tag">PRO</span>` : ""}
      </button>`;
  }).join("");
}

function renderTemplateButtons() {
  const row = document.querySelector("#template-row");
  if (!row) return;
  row.innerHTML = Object.entries(TEMPLATES)
    .map(([id, tpl]) => `<button type="button" class="tpl-btn" data-tpl="${id}">${tpl.label}</button>`)
    .join("");
}

function updateProUi() {
  const badge = document.querySelector("#pro-status-badge");
  const openBtn = document.querySelector("#open-pro-modal-btn");
  const hd4kCheck = document.querySelector("#hd4k-toggle");
  const wmCheck = document.querySelector("#watermark-toggle");

  if (badge) {
    badge.textContent = state.isPro ? "PRO UNLOCKED ✓" : "FREE TIER";
    badge.className = `status-pill ${state.isPro ? "pro-active" : ""}`;
  }
  if (openBtn) {
    openBtn.textContent = state.isPro ? "Manage Pro Key" : "Unlock Pro ($9 / ¥29)";
  }
  if (hd4kCheck) {
    hd4kCheck.disabled = !state.isPro;
    hd4kCheck.checked = state.isPro && state.hd4k;
  }
  if (wmCheck) {
    wmCheck.disabled = !state.isPro;
    wmCheck.checked = state.isPro && state.hideWatermark;
  }
  renderThemeGrid();
  renderPreview();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportSinglePng(slideIdx) {
  const format = getFormat();
  const theme = getTheme();
  const scale = state.isPro && state.hd4k ? 2 : 1;
  const offscreen = document.createElement("canvas");
  renderSlideToCanvas(offscreen, {
    slide: state.slides[slideIdx],
    slideIndex: slideIdx,
    totalSlides: state.slides.length,
    format,
    theme,
    brandHandle: state.brandHandle,
    showWatermark: !(state.isPro && state.hideWatermark),
    scale,
    screenshotImage: state.screenshotImage,
  });
  offscreen.toBlob((blob) => {
    if (blob) {
      downloadBlob(blob, `cardcraft-slide-${String(slideIdx + 1).padStart(2, "0")}.png`);
    }
  }, "image/png");
}

function exportAllPdf() {
  const format = getFormat();
  const theme = getTheme();
  const scale = state.isPro && state.hd4k ? 1.5 : 1;
  const offscreen = document.createElement("canvas");
  const jpegs = state.slides.map((slide, idx) => {
    renderSlideToCanvas(offscreen, {
      slide,
      slideIndex: idx,
      totalSlides: state.slides.length,
      format,
      theme,
      brandHandle: state.brandHandle,
      showWatermark: !(state.isPro && state.hideWatermark),
      scale,
      screenshotImage: state.screenshotImage,
    });
    return {
      dataUrl: offscreen.toDataURL("image/jpeg", 0.92),
      width: offscreen.width,
      height: offscreen.height,
    };
  });
  const pdfW = Math.round(format.width * 0.5);
  const pdfH = Math.round(format.height * 0.5);
  const blob = buildMultiPagePdfFromJpegs(jpegs, pdfW, pdfH);
  downloadBlob(blob, `cardcraft-carousel-${state.slides.length}-slides.pdf`);
}

function openProModal() {
  const modal = document.querySelector("#pro-modal");
  if (modal && typeof modal.showModal === "function") {
    modal.showModal();
  }
}

function wireEvents() {
  const editor = document.querySelector("#md-editor");
  if (editor) {
    editor.value = state.markdown;
    editor.addEventListener("input", () => {
      state.markdown = editor.value;
      updateSlidesAndRender();
    });
  }

  document.querySelector("#brand-input")?.addEventListener("input", (e) => {
    state.brandHandle = e.target.value;
    renderPreview();
  });

  document.querySelector("#format-select")?.addEventListener("change", (e) => {
    state.formatId = e.target.value;
    renderPreview();
  });

  document.querySelector("#theme-grid")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".theme-chip");
    if (!btn) return;
    const t = THEMES.find((x) => x.id === btn.dataset.theme);
    if (!t) return;
    if (t.pro && !state.isPro) {
      openProModal();
      return;
    }
    state.themeId = t.id;
    renderThemeGrid();
    renderPreview();
  });

  document.querySelector("#template-row")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".tpl-btn");
    if (!btn) return;
    const tpl = TEMPLATES[btn.dataset.tpl];
    if (!tpl) return;
    state.markdown = tpl.markdown;
    state.formatId = tpl.format;
    state.themeId = tpl.theme;
    state.activeSlide = 0;
    if (editor) editor.value = state.markdown;
    renderFormatSelect();
    renderThemeGrid();
    updateSlidesAndRender();
  });

  document.querySelector("#slide-tabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".slide-tab");
    if (!btn) return;
    state.activeSlide = Number(btn.dataset.idx);
    renderSlidePills();
    renderPreview();
  });

  document.querySelector("#screenshot-input")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      state.screenshotImage = img;
      renderPreview();
      const clearBtn = document.querySelector("#clear-screenshot-btn");
      if (clearBtn) clearBtn.hidden = false;
    };
    img.src = URL.createObjectURL(file);
  });

  document.querySelector("#clear-screenshot-btn")?.addEventListener("click", () => {
    state.screenshotImage = null;
    const input = document.querySelector("#screenshot-input");
    if (input) input.value = "";
    const clearBtn = document.querySelector("#clear-screenshot-btn");
    if (clearBtn) clearBtn.hidden = true;
    renderPreview();
  });

  document.querySelector("#hd4k-toggle")?.addEventListener("change", (e) => {
    state.hd4k = e.target.checked;
    renderPreview();
  });

  document.querySelector("#watermark-toggle")?.addEventListener("change", (e) => {
    state.hideWatermark = e.target.checked;
    renderPreview();
  });

  document.querySelector("#export-png-btn")?.addEventListener("click", () => {
    exportSinglePng(state.activeSlide);
  });

  document.querySelector("#export-all-png-btn")?.addEventListener("click", () => {
    state.slides.forEach((_, idx) => {
      setTimeout(() => exportSinglePng(idx), idx * 250);
    });
  });

  document.querySelector("#export-pdf-btn")?.addEventListener("click", () => {
    exportAllPdf();
  });

  document.querySelector("#open-pro-modal-btn")?.addEventListener("click", openProModal);
  document.querySelector("#close-pro-modal-btn")?.addEventListener("click", () => {
    document.querySelector("#pro-modal")?.close();
  });

  document.querySelector("#activate-pro-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.querySelector("#pro-key-input");
    const msg = document.querySelector("#pro-key-msg");
    const res = verifyProLicense(input?.value || "");
    if (!res.valid) {
      if (msg) {
        msg.textContent = res.reason;
        msg.className = "key-msg error";
      }
      return;
    }
    state.isPro = true;
    state.proKey = res.key;
    state.hideWatermark = true;
    try {
      localStorage.setItem(PRO_STORAGE_KEY, res.key);
    } catch {
      // ignore
    }
    if (msg) {
      msg.textContent = `Pro Unlocked (${res.key})! All 12 themes, 4K export & watermark removal are now active.`;
      msg.className = "key-msg success";
    }
    updateProUi();
  });
}

function init() {
  loadProFromStorage();
  renderFormatSelect();
  renderTemplateButtons();
  renderThemeGrid();
  wireEvents();
  updateProUi();
  updateSlidesAndRender();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
