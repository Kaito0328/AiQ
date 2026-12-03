export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;

export function isPdfFile(file: File): boolean {
  const hasPdfExtension = /\.pdf$/i.test(file.name);
  const mimeType = file.type.toLowerCase();
  return (
    hasPdfExtension &&
    (mimeType === "" ||
      mimeType === "application/pdf" ||
      mimeType === "application/octet-stream")
  );
}

export function readPdfAsBase64(file: File): Promise<string> {
  if (!isPdfFile(file)) {
    return Promise.reject(new Error("PDFファイルを選択してください。"));
  }
  if (file.size > MAX_PDF_SIZE_BYTES) {
    return Promise.reject(new Error("PDFは10MB以下のファイルを選択してください。"));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("PDFファイルを読み込めませんでした。"));
        return;
      }

      const separator = reader.result.indexOf(",");
      if (separator < 0) {
        reject(new Error("PDFファイルを読み込めませんでした。"));
        return;
      }

      resolve(reader.result.slice(separator + 1));
    };
    reader.onerror = () => reject(new Error("PDFファイルを読み込めませんでした。"));
    reader.onabort = () => reject(new Error("PDFファイルの読み込みが中断されました。"));
    reader.readAsDataURL(file);
  });
}
