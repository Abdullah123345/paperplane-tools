import { PDFDocument, degrees, rgb, StandardFonts } from "pdf-lib";
import { unzipSync, zipSync } from "fflate";
import QRCode from "qrcode";
import "./style.css";

const toolConfig = {
  merge: {
    title: "Merge PDF files",
    description: "Combine multiple PDFs into one, in the order you choose.",
    accept: ".pdf,application/pdf",
    hint: "PDF files · up to 100 MB each",
    extensions: [".pdf"],
    multiple: true,
    action: "Merge PDFs",
    emptyMessage: "Add at least two PDF files to merge.",
  },
  extract: {
    title: "Extract pages",
    description: "Keep just the pages you need, and save them as a new PDF.",
    accept: ".pdf,application/pdf",
    hint: "One PDF · up to 100 MB",
    extensions: [".pdf"],
    multiple: false,
    action: "Extract pages",
    emptyMessage: "Add one PDF to extract pages from.",
  },
  rotate: {
    title: "Rotate a PDF",
    description: "Turn every page in your PDF the right way around.",
    accept: ".pdf,application/pdf",
    hint: "One PDF · up to 100 MB",
    extensions: [".pdf"],
    multiple: false,
    action: "Rotate PDF",
    emptyMessage: "Add one PDF to rotate.",
  },
  images: {
    title: "Images to PDF",
    description: "Turn JPG and PNG images into a single, shareable PDF.",
    accept: ".jpg,.jpeg,.png,image/jpeg,image/png",
    hint: "JPG or PNG images · up to 100 MB each",
    extensions: [".jpg", ".jpeg", ".png"],
    multiple: true,
    action: "Create PDF",
    emptyMessage: "Add at least one JPG or PNG image.",
  },
  documents: {
    title: "Documents to PDF",
    description: "Convert DOCX, TXT, CSV, or HTML files into a simple, readable PDF.",
    accept: ".docx,.txt,.csv,.html,.htm",
    hint: "DOCX, TXT, CSV, or HTML · text-focused conversion",
    extensions: [".docx", ".txt", ".csv", ".html", ".htm"],
    multiple: false,
    action: "Convert to PDF",
    emptyMessage: "Add one DOCX, TXT, CSV, or HTML file.",
  },
  "pdf-text": {
    title: "PDF to text",
    description: "Extract selectable text from a PDF and save it as a plain text file.",
    accept: ".pdf,application/pdf",
    hint: "One text-based PDF · scanned pages need OCR",
    extensions: [".pdf"],
    multiple: false,
    action: "Extract text",
    emptyMessage: "Add one PDF to extract text from.",
  },
  split: {
    title: "Split PDF into pages",
    description: "Save each page as its own PDF, packaged in one ZIP download.",
    accept: ".pdf,application/pdf",
    hint: "One PDF · creates one PDF per page",
    extensions: [".pdf"],
    multiple: false,
    action: "Split PDF",
    emptyMessage: "Add one PDF to split.",
  },
  "delete-pages": {
    title: "Delete PDF pages",
    description: "Remove the pages you don’t need and save the rest.",
    accept: ".pdf,application/pdf",
    hint: "One PDF · up to 100 MB",
    extensions: [".pdf"],
    multiple: false,
    action: "Delete pages",
    emptyMessage: "Add one PDF to edit.",
  },
  "reorder-pages": {
    title: "Reorder PDF pages",
    description: "Arrange pages in a new order using page numbers and ranges.",
    accept: ".pdf,application/pdf",
    hint: "One PDF · list each page in your desired order",
    extensions: [".pdf"],
    multiple: false,
    action: "Reorder pages",
    emptyMessage: "Add one PDF to reorder.",
  },
  "page-numbers": {
    title: "Add page numbers",
    description: "Add a small page number to the bottom of every page.",
    accept: ".pdf,application/pdf",
    hint: "One PDF · up to 100 MB",
    extensions: [".pdf"],
    multiple: false,
    action: "Add numbers",
    emptyMessage: "Add one PDF to number.",
  },
  watermark: {
    title: "Add a watermark",
    description: "Stamp light diagonal text across every page of your PDF.",
    accept: ".pdf,application/pdf",
    hint: "One PDF · up to 100 MB",
    extensions: [".pdf"],
    multiple: false,
    action: "Add watermark",
    emptyMessage: "Add one PDF to watermark.",
  },
  "pdf-images": {
    title: "PDF pages to images",
    description: "Export each PDF page as a PNG image in one ZIP file.",
    accept: ".pdf,application/pdf",
    hint: "One PDF · best for sharing or previews",
    extensions: [".pdf"],
    multiple: false,
    action: "Export images",
    emptyMessage: "Add one PDF to convert.",
  },
  "image-convert": {
    title: "Convert image formats",
    description: "Convert JPG, PNG, or WebP images to another common format.",
    accept: ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",
    hint: "JPG, PNG, or WebP · multiple outputs are zipped",
    extensions: [".jpg", ".jpeg", ".png", ".webp"],
    multiple: true,
    action: "Convert images",
    emptyMessage: "Add at least one JPG, PNG, or WebP image.",
  },
  qr: {
    title: "Make a QR code",
    description: "Turn a link or short message into a QR code PNG.",
    accept: "",
    hint: "No file needed · type or paste content below",
    extensions: [],
    multiple: false,
    action: "Create QR code",
    emptyMessage: "Enter some text or a link for your QR code.",
  },
};

const elements = {
  tabs: [...document.querySelectorAll(".tool-tab")],
  panel: document.querySelector("#tool-panel"),
  title: document.querySelector("#tool-title"),
  description: document.querySelector("#tool-description"),
  dropzone: document.querySelector("#dropzone"),
  fileInput: document.querySelector("#file-input"),
  browseButton: document.querySelector("#browse-button"),
  fileHint: document.querySelector("#file-hint"),
  fileArea: document.querySelector("#file-area"),
  fileCount: document.querySelector("#file-count"),
  fileList: document.querySelector("#file-list"),
  clearButton: document.querySelector("#clear-button"),
  optionsArea: document.querySelector("#options-area"),
  pageRangeLabel: document.querySelector("#page-range-label"),
  pageRange: document.querySelector("#page-range"),
  pageCount: document.querySelector("#page-count"),
  rotateOptions: document.querySelector("#rotate-options"),
  watermarkOptions: document.querySelector("#watermark-options"),
  watermarkText: document.querySelector("#watermark-text"),
  imageOptions: document.querySelector("#image-options"),
  imageFormat: document.querySelector("#image-format"),
  imageMaxEdge: document.querySelector("#image-max-edge"),
  imageQuality: document.querySelector("#image-quality"),
  imageQualityValue: document.querySelector("#image-quality-value"),
  qrOptions: document.querySelector("#qr-options"),
  qrContent: document.querySelector("#qr-content"),
  status: document.querySelector("#status-message"),
  processButton: document.querySelector("#process-button"),
  processLabel: document.querySelector("#process-label"),
};

let activeTool = "merge";
let selectedFiles = [];
let currentPageCount = null;
let isProcessing = false;

function setStatus(message = "", kind = "info") {
  elements.status.textContent = message;
  elements.status.className = `status-message ${kind}`;
  elements.status.hidden = !message;
}

function validateFiles(files) {
  const config = toolConfig[activeTool];
  const invalid = files.find((file) => !config.extensions.some((extension) => file.name.toLowerCase().endsWith(extension)));
  if (invalid) {
    throw new Error(`“${invalid.name}” is not a supported file for ${config.title.toLowerCase()}.`);
  }

  const tooLarge = files.find((file) => file.size > 100 * 1024 * 1024);
  if (tooLarge) {
    throw new Error(`“${tooLarge.name}” is larger than the 100 MB per-file limit.`);
  }

  if (!config.multiple && files.length > 1) {
    throw new Error("This tool uses one file at a time. Please choose just one file.");
  }
  return files;
}

async function addFiles(fileList) {
  try {
    if (isProcessing) return;
    const incoming = validateFiles([...fileList]);
    if (!incoming.length) return;
    selectedFiles = toolConfig[activeTool].multiple
      ? [...selectedFiles, ...incoming]
      : incoming;
    setStatus("");
    currentPageCount = null;
    await renderFiles();
  } catch (error) {
    setStatus(error.message, "error");
  } finally {
    elements.fileInput.value = "";
  }
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function updateProcessButton() {
  const canProcess = activeTool === "qr"
    ? Boolean(elements.qrContent.value.trim())
    : activeTool === "merge"
    ? selectedFiles.length >= 2
    : selectedFiles.length >= 1;
  elements.processButton.disabled = !canProcess || isProcessing;
  elements.processLabel.textContent = isProcessing ? "Working…" : toolConfig[activeTool].action;
  elements.tabs.forEach((tab) => {
    tab.disabled = isProcessing;
  });
  elements.fileInput.disabled = isProcessing;
  elements.browseButton.disabled = isProcessing;
  elements.clearButton.disabled = isProcessing;
  elements.qrContent.disabled = isProcessing;
}

async function renderFiles() {
  elements.fileList.replaceChildren();
  elements.fileArea.hidden = selectedFiles.length === 0;
  elements.fileCount.textContent = `${selectedFiles.length} ${selectedFiles.length === 1 ? "file" : "files"} added`;

  selectedFiles.forEach((file, index) => {
    const row = document.createElement("li");
    row.className = "file-row";

    const icon = document.createElement("span");
    icon.className = "file-type-icon";
    icon.textContent = activeTool === "images" || activeTool === "image-convert"
      ? "IMG"
      : activeTool === "documents"
        ? file.name.split(".").pop().toUpperCase()
        : activeTool === "pdf-text"
          ? "PDF"
          : "PDF";
    icon.setAttribute("aria-hidden", "true");

    const details = document.createElement("span");
    details.className = "file-details";
    const name = document.createElement("strong");
    name.textContent = file.name;
    const size = document.createElement("span");
    size.textContent = formatSize(file.size);
    details.append(name, size);

    const actions = document.createElement("span");
    actions.className = "file-actions";
    if (toolConfig[activeTool].multiple && index > 0) {
      actions.append(createFileAction("Move up", "↑", () => moveFile(index, -1)));
    }
    if (toolConfig[activeTool].multiple && index < selectedFiles.length - 1) {
      actions.append(createFileAction("Move down", "↓", () => moveFile(index, 1)));
    }
    actions.append(createFileAction(`Remove ${file.name}`, "×", () => {
      selectedFiles.splice(index, 1);
      currentPageCount = null;
      setStatus("");
      void renderFiles();
    }));
    row.append(icon, details, actions);
    elements.fileList.append(row);
  });

  if (["extract", "delete-pages", "reorder-pages"].includes(activeTool) && selectedFiles.length) {
    await readPageCount(selectedFiles[0]);
  }
  updateProcessButton();
}

function createFileAction(label, text, callback) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "file-action";
  button.setAttribute("aria-label", label);
  button.textContent = text;
  button.addEventListener("click", callback);
  return button;
}

function moveFile(index, offset) {
  const target = index + offset;
  [selectedFiles[index], selectedFiles[target]] = [selectedFiles[target], selectedFiles[index]];
  void renderFiles();
}

async function readPageCount(file) {
  const verb = activeTool === "delete-pages" ? "Select pages to remove" : activeTool === "reorder-pages" ? "Enter the complete new order" : "Enter page numbers or ranges";
  elements.pageCount.textContent = "Reading page count…";
  try {
    const pdf = await PDFDocument.load(await file.arrayBuffer());
    currentPageCount = pdf.getPageCount();
    elements.pageCount.textContent = `${currentPageCount} ${currentPageCount === 1 ? "page" : "pages"} in this PDF. ${verb}, separated by commas.`;
  } catch (error) {
    currentPageCount = null;
    elements.pageCount.textContent = "Could not read this PDF. It may be damaged or password-protected.";
    setStatus(error.message || "This PDF could not be opened.", "error");
  }
}

function setTool(tool) {
  activeTool = tool;
  selectedFiles = [];
  currentPageCount = null;
  setStatus("");
  const config = toolConfig[tool];

  elements.tabs.forEach((tab) => {
    const selected = tab.dataset.tool === tool;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  elements.panel.setAttribute("aria-labelledby", `tab-${tool}`);
  elements.title.textContent = config.title;
  elements.description.textContent = config.description;
  elements.fileInput.accept = config.accept;
  elements.fileInput.multiple = config.multiple;
  elements.fileHint.textContent = config.hint;
  elements.dropzone.hidden = tool === "qr";
  elements.fileArea.hidden = true;
  elements.optionsArea.hidden = !["extract", "delete-pages", "reorder-pages"].includes(tool);
  elements.rotateOptions.hidden = tool !== "rotate";
  elements.watermarkOptions.hidden = tool !== "watermark";
  elements.imageOptions.hidden = tool !== "image-convert";
  elements.qrOptions.hidden = tool !== "qr";
  elements.pageRangeLabel.textContent = tool === "delete-pages"
    ? "Pages to delete"
    : tool === "reorder-pages"
      ? "New page order"
      : "Pages to extract";
  elements.pageRange.placeholder = tool === "reorder-pages" ? "For example: 3, 1-2, 4" : "For example: 1-3, 5";
  elements.pageCount.textContent = tool === "delete-pages"
    ? "Enter page numbers or ranges to remove."
    : tool === "reorder-pages"
      ? "Enter every page exactly once in the desired order."
      : "Use page numbers or ranges, separated by commas.";
  elements.pageRange.value = "";
  elements.watermarkText.value = "";
  elements.qrContent.value = "";
  elements.fileInput.disabled = tool === "qr";
  elements.browseButton.disabled = tool === "qr";
  void renderFiles();
  updateProcessButton();
}

function parsePageRange(input, pageCount) {
  if (!input.trim()) throw new Error("Enter the pages you want to extract.");
  const pages = [];
  const parts = input.split(",");
  for (const rawPart of parts) {
    const part = rawPart.trim();
    const range = part.match(/^(\d+)\s*-\s*(\d+)$/);
    const single = part.match(/^\d+$/);
    let start;
    let end;
    if (range) {
      start = Number(range[1]);
      end = Number(range[2]);
      if (start > end) throw new Error(`Page range “${part}” must go from a smaller page number to a larger one.`);
    } else if (single) {
      start = Number(part);
      end = start;
    } else {
      throw new Error(`“${part}” is not a valid page number or range. Try “1-3, 5”.`);
    }
    if (start < 1 || end > pageCount) throw new Error(`Page numbers must be between 1 and ${pageCount}.`);
    for (let page = start; page <= end; page += 1) {
      if (!pages.includes(page - 1)) pages.push(page - 1);
    }
  }
  return pages;
}

function parsePageOrder(input, pageCount) {
  const pages = [];
  for (const rawPart of input.split(",")) {
    const part = rawPart.trim();
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error(`“${part}” is not a valid page number or range.`);
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start > end) throw new Error(`Page range “${part}” must go from a smaller page number to a larger one.`);
    if (start < 1 || end > pageCount) throw new Error(`Page numbers must be between 1 and ${pageCount}.`);
    for (let page = start; page <= end; page += 1) {
      if (pages.includes(page - 1)) throw new Error(`Page ${page} is listed more than once.`);
      pages.push(page - 1);
    }
  }
  if (pages.length !== pageCount) throw new Error(`List all ${pageCount} pages exactly once to set a new order.`);
  return pages;
}

function outputName(file, suffix, extension = "pdf") {
  const base = file.name.replace(/\.[^.]+$/, "");
  return `${base}-${suffix}.${extension}`;
}

function downloadFile(bytes, filename, type = "application/pdf") {
  const blob = new Blob([bytes], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function extractDocumentText(file) {
  const extension = file.name.toLowerCase().split(".").pop();

  if (extension === "docx") {
    let archive;
    try {
      archive = unzipSync(new Uint8Array(await file.arrayBuffer()));
    } catch {
      throw new Error("This DOCX file could not be opened. Check that it is a valid, unprotected Word document.");
    }
    const documentXml = archive["word/document.xml"];
    if (!documentXml) throw new Error("This DOCX file does not contain a readable Word document.");
    const xml = new DOMParser().parseFromString(new TextDecoder().decode(documentXml), "application/xml");
    if (xml.querySelector("parsererror")) throw new Error("The Word document contains invalid document data.");

    return [...xml.getElementsByTagNameNS("*", "p")].map((paragraph) => {
      let text = "";
      const appendText = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          text += node.nodeValue;
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        if (node.localName === "tab") text += "  ";
        else if (node.localName === "br" || node.localName === "cr") text += "\n";
        else [...node.childNodes].forEach(appendText);
      };
      [...paragraph.childNodes].forEach(appendText);
      return text;
    }).join("\n");
  }

  const content = await file.text();
  if (extension === "html" || extension === "htm") {
    const withLineBreaks = content
      .replace(/<\/(?:p|div|li|h[1-6]|tr|section|article)\s*>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n");
    const html = new DOMParser().parseFromString(withLineBreaks, "text/html");
    html.querySelectorAll("script, style, noscript").forEach((element) => element.remove());
    return html.body.textContent.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  return content.replace(/\u0000/g, "");
}

function wrapTextLine(text, font, fontSize, maxWidth) {
  if (!text.trim()) return [""];
  const lines = [];
  let line = "";
  for (const word of text.trim().split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
      line = word;
      continue;
    }
    let fragment = "";
    for (const character of word) {
      if (fragment && font.widthOfTextAtSize(fragment + character, fontSize) > maxWidth) {
        lines.push(fragment);
        fragment = character;
      } else {
        fragment += character;
      }
    }
    line = fragment;
  }
  if (line) lines.push(line);
  return lines;
}

async function createTextPdf(text) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontSize = 10;
  const lineHeight = 14;
  const margin = 48;
  const pageWidth = 612;
  const pageHeight = 792;
  let page = pdf.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  for (const paragraph of text.split(/\r\n|\r|\n/)) {
    const lines = wrapTextLine(paragraph, font, fontSize, pageWidth - margin * 2);
    for (const line of lines) {
      if (y < margin) {
        page = pdf.addPage([pageWidth, pageHeight]);
        y = pageHeight - margin;
      }
      if (line) page.drawText(line, { x: margin, y, size: fontSize, font });
      y -= lineHeight;
    }
  }
  return pdf.save();
}

async function extractPdfText(file) {
  const pdfjsLib = await loadPdfJs();
  const loadingTask = pdfjsLib.getDocument({ data: await file.arrayBuffer() });
  const pdfDocument = await loadingTask.promise;
  const pages = [];
  try {
    for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
      const page = await pdfDocument.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = content.items
        .filter((item) => "str" in item)
        .map((item) => item.str)
        .join(" ")
        .replace(/[ \t]+/g, " ")
        .trim();
      pages.push(`--- Page ${pageNumber} ---\n${text}`);
    }
  } finally {
    await loadingTask.destroy();
  }
  return pages.join("\n\n");
}

async function loadPdfJs() {
  const [pdfjsLib, worker] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjsLib;
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Your browser could not create this image format."));
    }, type, quality);
  });
}

async function exportPdfPagesAsImages(file) {
  const pdfjsLib = await loadPdfJs();
  const loadingTask = pdfjsLib.getDocument({ data: await file.arrayBuffer() });
  const pdfDocument = await loadingTask.promise;
  const images = {};
  try {
    for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
      const page = await pdfDocument.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(1.5, 2400 / Math.max(baseViewport.width, baseViewport.height));
      const viewport = page.getViewport({ scale });
      const canvas = window.document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d");
      await page.render({ canvasContext: context, viewport }).promise;
      const blob = await canvasToBlob(canvas, "image/png");
      images[`page-${String(pageNumber).padStart(3, "0")}.png`] = new Uint8Array(await blob.arrayBuffer());
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }
  return zipSync(images, { level: 0 });
}

async function convertImages(files, mimeType, maxEdge, quality) {
  const outputs = {};
  const extension = mimeType.split("/")[1];
  for (const file of files) {
    const bitmap = await createImageBitmap(file);
    if (bitmap.width * bitmap.height > 40_000_000) {
      bitmap.close();
      throw new Error(`“${file.name}” is too large to safely convert in this browser.`);
    }
    const scale = maxEdge > 0 ? Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height)) : 1;
    const canvas = window.document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (mimeType === "image/jpeg") {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const blob = await canvasToBlob(canvas, mimeType, quality);
    if (blob.type !== mimeType) throw new Error(`This browser can’t export ${extension.toUpperCase()} images.`);
    const base = file.name.replace(/\.[^.]+$/, "");
    let name = `${base}.${extension}`;
    let suffix = 2;
    while (Object.hasOwn(outputs, name)) {
      name = `${base}-${suffix}.${extension}`;
      suffix += 1;
    }
    outputs[name] = new Uint8Array(await blob.arrayBuffer());
    canvas.width = 0;
    canvas.height = 0;
  }
  return outputs;
}

async function processFiles() {
  const missingInput = activeTool === "qr"
    ? !elements.qrContent.value.trim()
    : !selectedFiles.length || (activeTool === "merge" && selectedFiles.length < 2);
  if (missingInput) {
    setStatus(toolConfig[activeTool].emptyMessage, "error");
    return;
  }

  isProcessing = true;
  updateProcessButton();
  setStatus("Working on your file in this browser…");
  try {
    let bytes;
    let filename;
    let downloadType = "application/pdf";
    if (activeTool === "qr") {
      const png = await QRCode.toDataURL(elements.qrContent.value.trim(), {
        errorCorrectionLevel: "M",
        margin: 3,
        width: 640,
        color: { dark: "#20332d", light: "#ffffff" },
      });
      const base64 = png.slice(png.indexOf(",") + 1);
      bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
      filename = "paperplane-qr-code.png";
      downloadType = "image/png";
    } else if (activeTool === "merge") {
      const merged = await PDFDocument.create();
      for (const file of selectedFiles) {
        const source = await PDFDocument.load(await file.arrayBuffer());
        const copiedPages = await merged.copyPages(source, source.getPageIndices());
        copiedPages.forEach((page) => merged.addPage(page));
      }
      bytes = await merged.save();
      filename = "merged.pdf";
    } else if (activeTool === "extract") {
      const source = await PDFDocument.load(await selectedFiles[0].arrayBuffer());
      const pages = parsePageRange(elements.pageRange.value, source.getPageCount());
      const extracted = await PDFDocument.create();
      const copiedPages = await extracted.copyPages(source, pages);
      copiedPages.forEach((page) => extracted.addPage(page));
      bytes = await extracted.save();
      filename = "extracted-pages.pdf";
    } else if (activeTool === "delete-pages") {
      const source = await PDFDocument.load(await selectedFiles[0].arrayBuffer());
      const removed = new Set(parsePageRange(elements.pageRange.value, source.getPageCount()));
      const keep = source.getPageIndices().filter((index) => !removed.has(index));
      if (!keep.length) throw new Error("You can’t delete every page. Leave at least one page in the PDF.");
      const result = await PDFDocument.create();
      const copied = await result.copyPages(source, keep);
      copied.forEach((page) => result.addPage(page));
      bytes = await result.save();
      filename = outputName(selectedFiles[0], "edited");
    } else if (activeTool === "reorder-pages") {
      const source = await PDFDocument.load(await selectedFiles[0].arrayBuffer());
      const order = parsePageOrder(elements.pageRange.value, source.getPageCount());
      const result = await PDFDocument.create();
      const copied = await result.copyPages(source, order);
      copied.forEach((page) => result.addPage(page));
      bytes = await result.save();
      filename = outputName(selectedFiles[0], "reordered");
    } else if (activeTool === "split") {
      const source = await PDFDocument.load(await selectedFiles[0].arrayBuffer());
      const archive = {};
      for (const index of source.getPageIndices()) {
        const singlePage = await PDFDocument.create();
        const [copied] = await singlePage.copyPages(source, [index]);
        singlePage.addPage(copied);
        archive[`page-${String(index + 1).padStart(3, "0")}.pdf`] = await singlePage.save();
      }
      bytes = zipSync(archive, { level: 0 });
      filename = outputName(selectedFiles[0], "split", "zip");
      downloadType = "application/zip";
    } else if (activeTool === "rotate") {
      const pdf = await PDFDocument.load(await selectedFiles[0].arrayBuffer());
      const rotation = Number(document.querySelector('input[name="rotation"]:checked').value);
      pdf.getPages().forEach((page) => {
        page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
      });
      bytes = await pdf.save();
      filename = "rotated.pdf";
    } else if (activeTool === "images") {
      const pdf = await PDFDocument.create();
      for (const file of selectedFiles) {
        const imageBytes = await file.arrayBuffer();
        const image = file.type === "image/png" || file.name.toLowerCase().endsWith(".png")
          ? await pdf.embedPng(imageBytes)
          : await pdf.embedJpg(imageBytes);
        const page = pdf.addPage([image.width, image.height]);
        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
      }
      bytes = await pdf.save();
      filename = "images.pdf";
    } else if (activeTool === "image-convert") {
      const maxEdge = Number(elements.imageMaxEdge.value);
      if (!Number.isInteger(maxEdge) || maxEdge < 0 || maxEdge > 12000) {
        throw new Error("Maximum image edge must be a whole number from 0 to 12,000 pixels.");
      }
      const quality = Number(elements.imageQuality.value) / 100;
      const converted = await convertImages(selectedFiles, elements.imageFormat.value, maxEdge, quality);
      if (Object.keys(converted).length === 1) {
        [filename] = Object.keys(converted);
        bytes = converted[filename];
        downloadType = elements.imageFormat.value;
      } else {
        bytes = zipSync(converted, { level: 0 });
        filename = "converted-images.zip";
        downloadType = "application/zip";
      }
    } else if (activeTool === "documents") {
      const text = await extractDocumentText(selectedFiles[0]);
      if (!text.trim()) throw new Error("No readable text was found in this document.");
      bytes = await createTextPdf(text);
      filename = `${selectedFiles[0].name.replace(/\.[^.]+$/, "")}.pdf`;
    } else if (activeTool === "pdf-text") {
      const text = await extractPdfText(selectedFiles[0]);
      if (!text.replace(/--- Page \d+ ---/g, "").trim()) {
        throw new Error("No selectable text was found. This may be a scanned PDF; OCR is not available yet.");
      }
      bytes = new TextEncoder().encode(text);
      filename = `${selectedFiles[0].name.replace(/\.pdf$/i, "")}.txt`;
      downloadType = "text/plain;charset=utf-8";
    } else if (activeTool === "pdf-images") {
      bytes = await exportPdfPagesAsImages(selectedFiles[0]);
      filename = outputName(selectedFiles[0], "pages", "zip");
      downloadType = "application/zip";
    } else if (activeTool === "page-numbers") {
      const pdf = await PDFDocument.load(await selectedFiles[0].arrayBuffer());
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const pages = pdf.getPages();
      pages.forEach((page, index) => {
        const { width } = page.getSize();
        const label = `${index + 1} / ${pages.length}`;
        const size = 9;
        page.drawText(label, {
          x: width - 48 - font.widthOfTextAtSize(label, size),
          y: 24,
          size,
          font,
          color: rgb(0.35, 0.4, 0.37),
        });
      });
      bytes = await pdf.save();
      filename = outputName(selectedFiles[0], "numbered");
    } else if (activeTool === "watermark") {
      const label = elements.watermarkText.value.trim();
      if (!label) throw new Error("Enter the watermark text first.");
      const pdf = await PDFDocument.load(await selectedFiles[0].arrayBuffer());
      const font = await pdf.embedFont(StandardFonts.HelveticaBold);
      pdf.getPages().forEach((page) => {
        const { width, height } = page.getSize();
        const size = Math.min(44, Math.max(20, width / Math.max(label.length, 1) * 1.4));
        const textWidth = font.widthOfTextAtSize(label, size);
        page.drawText(label, {
          x: Math.max(24, (width - textWidth) / 2),
          y: height / 2,
          size,
          font,
          rotate: degrees(35),
          color: rgb(0.72, 0.76, 0.73),
        });
      });
      bytes = await pdf.save();
      filename = outputName(selectedFiles[0], "watermarked");
    }
    downloadFile(bytes, filename, downloadType);
    setStatus("Done — your download is ready. Your files stayed on this device.", "success");
  } catch (error) {
    const message = error.message || "Something went wrong while processing this file.";
    setStatus(message.includes("WinAnsi") || message.includes("cannot encode")
      ? "This document contains characters that the basic PDF font cannot represent. Try saving a text-only copy with Latin characters."
      : message, "error");
  } finally {
    isProcessing = false;
    updateProcessButton();
  }
}

elements.tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => setTool(tab.dataset.tool));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? elements.tabs.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : -1) + elements.tabs.length) % elements.tabs.length;
    elements.tabs[nextIndex].focus();
    setTool(elements.tabs[nextIndex].dataset.tool);
  });
});

elements.browseButton.addEventListener("click", () => elements.fileInput.click());
elements.fileInput.addEventListener("change", (event) => void addFiles(event.target.files));
elements.clearButton.addEventListener("click", () => {
  selectedFiles = [];
  currentPageCount = null;
  setStatus("");
  void renderFiles();
});
elements.processButton.addEventListener("click", () => void processFiles());
elements.pageRange.addEventListener("input", () => {
  if (elements.status.classList.contains("error")) setStatus("");
});
elements.watermarkText.addEventListener("input", updateProcessButton);
elements.qrContent.addEventListener("input", updateProcessButton);
elements.imageQuality.addEventListener("input", () => {
  elements.imageQualityValue.textContent = `${elements.imageQuality.value}%`;
});

elements.dropzone.addEventListener("click", (event) => {
  if (event.target === elements.fileInput || event.target.closest("button")) return;
  elements.fileInput.click();
});
elements.dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  elements.dropzone.classList.add("is-dragging");
});
elements.dropzone.addEventListener("dragleave", (event) => {
  if (!elements.dropzone.contains(event.relatedTarget)) elements.dropzone.classList.remove("is-dragging");
});
elements.dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  elements.dropzone.classList.remove("is-dragging");
  void addFiles(event.dataTransfer.files);
});

updateProcessButton();
