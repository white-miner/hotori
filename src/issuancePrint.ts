/** 발급 서류 인쇄·이미지 저장 — 견적서·청구서·숙박확인서·손해내역서·객실 배치도 공통 */

import { toJpeg, toPng } from "html-to-image";

export const ISS_PRINTING_CLASS = "iss-printing";
export const ISS_EXPORTING_CLASS = "iss-exporting";
export const ISS_PRINT_SURFACE_CLASS = "iss-print-surface";
export const ISS_EXPORT_SRC_CLASS = "iss-export-src";
export const ISS_EXPORT_WIDE_CLASS = "iss-export-src-wide";

export type IssuanceImageFormat = "png" | "jpg";

export function issuanceDownloadName(title: string, ext: IssuanceImageFormat): string {
  const base =
    title
      .trim()
      .replace(/[\\/:*?"<>|]+/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 80) || "document";
  return `${base}.${ext}`;
}

export function runIssuancePrint(title: string, bodyClass: string): void {
  const prevTitle = document.title;
  document.title = title;
  document.body.classList.add(ISS_PRINTING_CLASS, bodyClass);
  let cleaned = false;
  const done = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove(ISS_PRINTING_CLASS, bodyClass);
    document.title = prevTitle;
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
  window.setTimeout(done, 1500);
}

function waitPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function clickDownload(dataUrl: string, filename: string): void {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function downloadIssuanceImage(opts: {
  source: HTMLElement;
  filename: string;
  format: IssuanceImageFormat;
  wide?: boolean;
}): Promise<void> {
  const { source, filename, format, wide } = opts;
  document.body.classList.add(ISS_EXPORTING_CLASS);
  source.classList.add(ISS_EXPORT_SRC_CLASS);
  if (wide) source.classList.add(ISS_EXPORT_WIDE_CLASS);
  try {
    await waitPaint();
    const common = { backgroundColor: "#ffffff", pixelRatio: 2, cacheBust: true };
    const dataUrl =
      format === "jpg"
        ? await toJpeg(source, { ...common, quality: 0.92 })
        : await toPng(source, common);
    if (!dataUrl) throw new Error("empty-image");
    clickDownload(dataUrl, filename);
  } finally {
    source.classList.remove(ISS_EXPORT_SRC_CLASS, ISS_EXPORT_WIDE_CLASS);
    document.body.classList.remove(ISS_EXPORTING_CLASS);
  }
}
