/** 발급 서류 인쇄 · PDF · 이미지 저장 단추 */
import { useState } from "react";
import { FileDown, Image, Printer } from "lucide-react";
import {
  downloadIssuanceImage,
  issuanceDownloadName,
  runIssuancePrint,
  type IssuanceImageFormat,
} from "./issuancePrint";

export type IssuanceExportLang = "ko" | "en";

export const ISS_EXPORT_LABELS = {
  ko: {
    print: "인쇄",
    pdf: "PDF 다운로드",
    pdfHint: "인쇄 창에서「PDF로 저장」을 고르세요",
    png: "이미지(PNG) 다운로드",
    jpg: "이미지(JPG) 다운로드",
    imageError: "이미지를 만들지 못했어요. 다시 시도해 주세요.",
  },
  en: {
    print: "Print",
    pdf: "Download PDF",
    pdfHint: "In the print dialog, choose “Save as PDF”",
    png: "Download image (PNG)",
    jpg: "Download image (JPG)",
    imageError: "Could not create the image. Please try again.",
  },
} as const;

interface Props {
  fileTitle: string;
  bodyClass: string;
  sourceRef: { current: HTMLElement | null };
  lang?: IssuanceExportLang;
  disabled?: boolean;
  /** 객실 배치도처럼 가로 A4 */
  wide?: boolean;
  documentTitle?: string;
}

export default function IssuanceExportButtons({
  fileTitle,
  bodyClass,
  sourceRef,
  lang = "ko",
  disabled,
  wide,
  documentTitle,
}: Props) {
  const t = ISS_EXPORT_LABELS[lang] ?? ISS_EXPORT_LABELS.ko;
  const [busy, setBusy] = useState<IssuanceImageFormat | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const prefix = documentTitle ? `${documentTitle} ` : "";

  const saveImage = async (format: IssuanceImageFormat) => {
    const source = sourceRef.current;
    if (!source || disabled) return;
    setErr(null);
    setBusy(format);
    try {
      await downloadIssuanceImage({
        source,
        filename: issuanceDownloadName(fileTitle, format),
        format,
        wide,
      });
    } catch {
      setErr(t.imageError);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn line sm"
        disabled={disabled}
        onClick={() => runIssuancePrint(fileTitle, bodyClass)}
        aria-label={`${prefix}${t.print}`}
      >
        <Printer size={14} /> {t.print}
      </button>
      <button
        type="button"
        className="btn line sm"
        disabled={disabled}
        onClick={() => runIssuancePrint(fileTitle, bodyClass)}
        title={t.pdfHint}
        aria-label={`${prefix}${t.pdf}`}
      >
        <FileDown size={14} /> {t.pdf}
      </button>
      <button
        type="button"
        className="btn line sm"
        disabled={disabled || busy !== null}
        onClick={() => void saveImage("png")}
        aria-label={`${prefix}${t.png}`}
      >
        <Image size={14} /> {busy === "png" ? "…" : t.png}
      </button>
      <button
        type="button"
        className="btn line sm"
        disabled={disabled || busy !== null}
        onClick={() => void saveImage("jpg")}
        aria-label={`${prefix}${t.jpg}`}
      >
        <Image size={14} /> {busy === "jpg" ? "…" : t.jpg}
      </button>
      {err ? <p className="warn sm" role="alert">{err}</p> : null}
    </>
  );
}
