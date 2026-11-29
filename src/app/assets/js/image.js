
let currentImage = null;


// Load image
export async function loadImage(file) {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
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
