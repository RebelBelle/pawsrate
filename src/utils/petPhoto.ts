export const PET_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const MAX_FILE_SIZE_MB = 10;
const PHOTO_SIZE_PX = 320;
const TRANSPARENT_FILL = '#f3f4f6';

export const preparePetPhoto = async (file: File): Promise<string> => {
  if (!PET_PHOTO_TYPES.includes(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image');
  }
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`Choose an image of ${MAX_FILE_SIZE_MB} MB or less`);
  }

  try {
    const image = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    canvas.width = PHOTO_SIZE_PX;
    canvas.height = PHOTO_SIZE_PX;

    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');

    const cropSize = Math.min(image.width, image.height);
    context.fillStyle = TRANSPARENT_FILL;
    context.fillRect(0, 0, PHOTO_SIZE_PX, PHOTO_SIZE_PX);
    context.imageSmoothingQuality = 'high';
    context.drawImage(
      image,
      (image.width - cropSize) / 2,
      (image.height - cropSize) / 2,
      cropSize,
      cropSize,
      0,
      0,
      PHOTO_SIZE_PX,
      PHOTO_SIZE_PX,
    );
    image.close();

    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    throw new Error("That image couldn't be opened, try another one");
  }
};
