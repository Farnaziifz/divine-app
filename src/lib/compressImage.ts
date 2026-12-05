const MAX_SIDE = 1600;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/**
 * عکس‌های موبایل ۳ تا ۱۰ مگابایت‌اند. قبل از آپلود به ۱۶۰۰px و JPEG کوچک می‌کنیم
 * (آپلود سریع‌تر روی اینترنت موبایل؛ بک‌اند هم حد ۱۰ مگابایت دارد).
 * اگر مرورگر نتواند decode کند، همان فایل اصلی برگردانده می‌شود.
 */
export async function compressImage(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
    if (!blob) return file;
    // اگر فایل اصلی از قبل کوچک‌تر است و زیر سقف سرور می‌ماند، دست‌نخورده بفرست
    if (blob.size >= file.size && file.size <= MAX_UPLOAD_BYTES) return file;
    return toFile(blob, file);
  } catch {
    return file;
  }
}

const toFile = (blob: Blob, src: File) =>
  new File([blob], src.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
