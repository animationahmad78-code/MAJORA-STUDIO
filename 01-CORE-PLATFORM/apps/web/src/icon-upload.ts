export async function prepareIcon(file: File, removeWhiteBackground = false): Promise<string> {
  if (!['image/png', 'image/webp', 'image/jpeg'].includes(file.type)) throw new Error('آیکون باید تصویر PNG، WebP یا JPEG باشد. برای پس‌زمینهٔ شفاف، PNG یا WebP انتخاب کنید.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('ویرایش تصویر در این مرورگر ممکن نیست.');
    const ratio = Math.min(112 / bitmap.width, 112 / bitmap.height);
    const width = bitmap.width * ratio, height = bitmap.height * ratio;
    context.drawImage(bitmap, (128 - width) / 2, (128 - height) / 2, width, height);
    if (removeWhiteBackground) {
      const image = context.getImageData(0, 0, 128, 128);
      for (let index = 0; index < image.data.length; index += 4) {
        const brightness = Math.min(image.data[index], image.data[index + 1], image.data[index + 2]);
        if (brightness > 230) image.data[index + 3] = Math.round(image.data[index + 3] * Math.max(0, (250 - brightness) / 20));
      }
      context.putImageData(image, 0, 0);
    }
    return canvas.toDataURL('image/png');
  } finally { bitmap.close(); }
}
