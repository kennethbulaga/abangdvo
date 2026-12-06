const WEBP_QUALITY_STEPS = [0.82, 0.68, 0.55, 0.42] as const;

function canvasToWebPBlob(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/webp", quality);
  });
}

export async function compressImageToWebP(
  file: File,
  maxBytes = 150_000,
  maxWidth = 1280
): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`"${file.name}" is not a valid image file.`);
  }

  const bitmap = await createImageBitmap(file);

  try {
    const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
    const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
    const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize image compressor.");
    }

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

    for (const quality of WEBP_QUALITY_STEPS) {
      const blob = await canvasToWebPBlob(canvas, quality);
      if (blob && blob.size <= maxBytes) {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
        return new File([blob], `${baseName}.webp`, { type: "image/webp" });
      }
    }

    throw new Error(
      `"${file.name}" exceeds 150 KB even after WebP compression. Please choose a smaller photo.`
    );
  } finally {
    bitmap.close();
  }
}
