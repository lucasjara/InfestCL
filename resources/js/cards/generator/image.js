export function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
}

export function preloadImage(url) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('No se pudo cargar la imagen.'));
        image.src = url;
    });
}

export function loadImageForCanvas(url) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('No se pudo cargar la imagen para normalizar.'));
        image.src = url;
    });
}

export async function normalizeCardImage(url, size = 512) {
    const image = await loadImageForCanvas(url);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');

    if (!context) {
        throw new Error('No se pudo preparar el lienzo de la imagen.');
    }

    const coverScale = Math.max(size / image.width, size / image.height);
    const backgroundWidth = image.width * coverScale;
    const backgroundHeight = image.height * coverScale;

    context.save();
    context.filter = 'blur(14px) brightness(0.5)';
    context.drawImage(
        image,
        (size - backgroundWidth) / 2,
        (size - backgroundHeight) / 2,
        backgroundWidth,
        backgroundHeight
    );
    context.restore();

    const containScale = Math.min(size / image.width, size / image.height);
    const foregroundWidth = image.width * containScale;
    const foregroundHeight = image.height * containScale;

    context.drawImage(
        image,
        (size - foregroundWidth) / 2,
        (size - foregroundHeight) / 2,
        foregroundWidth,
        foregroundHeight
    );

    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => blob
                ? resolve(blob)
                : reject(new Error('No se pudo generar la imagen normalizada.')),
            'image/jpeg',
            0.85
        );
    });
}
