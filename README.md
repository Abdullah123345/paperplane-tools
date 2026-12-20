# Paperplane PDF tools

A lightweight collection of everyday document tools built as a static website. Files and QR content are processed in the visitor's browser; this project does not send documents or images to an upload server or store them.

## What it can do

- Merge PDF files in the chosen order
- Extract selected pages (for example `1-3, 5`)
- Split a PDF into single-page files
- Delete selected pages or reorder all PDF pages
- Rotate all pages in a PDF
- Add page numbers or a text watermark
- Convert JPG and PNG images into a PDF
- Convert and resize JPG, PNG, and WebP images, with adjustable JPEG/WebP quality
- Export PDF pages as PNG images
- Convert DOCX, TXT, CSV, and HTML files to a text-focused PDF
- Extract selectable text from PDFs to a `.txt` file
- Create a QR code PNG from a link or short message

Document-to-PDF conversion preserves readable text, not the original page design, fonts, or complex layout. DOCX conversion reads the document body text; embedded images, headers, footers, and some rich formatting are not included. PDF-to-text needs selectable text and does not perform OCR on scanned pages. The text-to-PDF converter uses a basic Latin font, so some scripts or special characters may not be supported. PDF-to-image exports use browser rendering and may use substantial memory for long files.

The tools work on the user's device. The hosting service delivers the website and conversion libraries, but it does not receive the documents being processed. Avoid adding analytics or third-party scripts that collect visitor data without updating this privacy statement.

## Search visibility and advertising

The page includes a descriptive title and summary, social-sharing metadata, structured WebApplication data, and visible explanatory text to help people and search engines understand the tools. Search indexing and ranking are not immediate or guaranteed. After the site is live, add its actual public URL to Google Search Console and Bing Webmaster Tools, then submit the site's sitemap if one is configured.

A small, hidden ad slot is reserved below the tools and above the supporting content, outside the upload and action controls. It stays hidden until an ad provider is configured. To show ads, first register with a provider such as Google AdSense, wait for their approval, follow the provider's ad-placement instructions, and add any required privacy/consent disclosures. Ad networks can load third-party scripts and use cookies; this changes the privacy behavior, so update the privacy notice and test the site before enabling them. Do not place an ad over the upload area or next to a button in a way that could cause accidental clicks.

## Run it on your computer

Install Node.js 20.19+ or 22.12+, then from this project folder run:

```bash
npm install
npm run dev
```

Open the local address printed by Vite (normally `http://localhost:5173`). To test the production build locally:

```bash
npm run build
npm run preview
```

To open the development site on another device on the same home Wi-Fi, use your computer's local network IP and port `5173`, for example `http://192.168.1.20:5173`. Both devices must be on the same network. This is for local testing, not public hosting.

## Get a free public URL with GitHub Pages

GitHub Pages can host this static site for free at `https://YOUR-USERNAME.github.io/REPOSITORY/`. You will need a GitHub account and must publish this repository to GitHub:

1. Create a new empty repository on GitHub (do not add a README or license there).
2. From this folder, run `git init -b main` if this is not already a Git repository.
3. Run `git add .` and `git commit -m "Create Paperplane PDF tools"`.
4. Add your GitHub repository as the `origin` remote and push the `main` branch.
5. In the GitHub repository, open **Settings → Pages**, choose **GitHub Actions** as the build and deployment source, and allow Actions to write to Pages if GitHub asks.
6. The included Pages workflow builds and publishes the site. Once it succeeds, the public address appears under **Settings → Pages**.

GitHub Pages is the free hosting URL; a custom domain name generally costs money. The website can use that public URL while all PDF processing stays in each visitor's browser.

## Hosting from a home computer

The `npm run dev` command is intended for your own computer and home-network testing. A public site hosted from home would require the computer to stay on and connected, plus router/firewall configuration. It can expose your home network and is less reliable than static hosting, so the included GitHub Pages workflow is the recommended public setup. No backend server is needed for this app.

## Browser and file notes

Use an up-to-date browser. Files are read into browser memory, and the per-file size limit in the interface is 100 MB; large PDFs may still require substantial memory. Password-protected or damaged PDFs may not open. Image-to-PDF accepts JPG and PNG images. The image converter accepts JPG, PNG, and WebP files. Document-to-PDF accepts DOCX, TXT, CSV, and HTML files.
