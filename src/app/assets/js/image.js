
let currentImage = null;


// Load image
export async function loadImage(file) {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!file || !allowedTypes.includes(file.type)) {
        throw new Error("Selecciona una imagen JPG, PNG o WEBP.");
    }

    const imageURL = URL.createObjectURL(file);

    const image = new Image();

    try {

        await new Promise((resolve, reject) => {

            image.onload = resolve;
            image.onerror = reject;

            image.src = imageURL;

        });

    } catch (error) {

        URL.revokeObjectURL(imageURL);

        throw new Error("No se pudo cargar la imagen.");

    }

    // Release previous image
    if (currentImage) {
        URL.revokeObjectURL(currentImage.url);
    }

    currentImage = {
        file: file,
        url: imageURL,
        element: image,
        width: image.naturalWidth,
        height: image.naturalHeight
    };

    return currentImage;
}


// Get current image
export function getCurrentImage() {

    return currentImage;

}


// Clear current image
export function clearCurrentImage() {

    if (currentImage) {

        URL.revokeObjectURL(currentImage.url);

        currentImage = null;

    }

}


// Format file size
export function formatFileSize(bytes) {

    if (bytes < 1024 * 1024) {

        return `${(bytes / 1024).toFixed(1)} KB`;

    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

}


// Download processed image
export function downloadResult(canvas) {

    if (!currentImage || !canvas) return;

    const filename = currentImage.file.name
        .replace(/\.[^/.]+$/, "");

    canvas.toBlob(blob => {

        if (!blob) {

            console.error("No se pudo generar la imagen.");

            alert("No se pudo generar la imagen para descargar.");

            return;

        }

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = `${filename}-enhanced.png`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        // Release URL after download starts
        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

    }, "image/png");

}
