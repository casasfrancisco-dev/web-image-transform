
import * as ort from "onnxruntime-web/webgpu";

const SIZE = 384;


// Image to Tensor
export function imageToTensor(image) {

    if (!image || !image.naturalWidth || !image.naturalHeight) {
        throw new Error("La imagen no es válida.");
    }

    const canvas = document.createElement("canvas");

    canvas.width = SIZE;
    canvas.height = SIZE;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        throw new Error("No se pudo crear el contexto del canvas.");
    }

    // Maintain aspect ratio
    const scale = Math.min(
        SIZE / image.naturalWidth,
        SIZE / image.naturalHeight
    );

    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));

    const x = Math.floor((SIZE - width) / 2);
    const y = Math.floor((SIZE - height) / 2);

    // Black padding
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, SIZE, SIZE);

    ctx.drawImage(image, x, y, width, height);

    const pixels = ctx.getImageData(0, 0, SIZE, SIZE).data;

    const plane = SIZE * SIZE;
    const tensorData = new Float32Array(3 * plane);

    // RGBA -> RGB and HWC -> CHW
    for (let i = 0; i < plane; i++) {

        tensorData[i] = pixels[i * 4] / 255;
        tensorData[plane + i] = pixels[i * 4 + 1] / 255;
        tensorData[2 * plane + i] = pixels[i * 4 + 2] / 255;

    }

    return {
        tensor: new ort.Tensor(
            "float32",
            tensorData,
            [1, 3, SIZE, SIZE]
        ),
        width,
        height,
        x,
        y
    };
}


// Generate image tiles
export function generateTiles(image, tileSize = SIZE, overlap = 32) {

    if (!image || !image.naturalWidth || !image.naturalHeight) {
        throw new Error("La imagen no es válida.");
    }

    if (tileSize <= 0 || overlap < 0 || overlap >= tileSize) {
        throw new Error("Los parámetros de tiling no son válidos.");
    }

    const tiles = [];

    const width = image.naturalWidth;
    const height = image.naturalHeight;

    const step = tileSize - overlap;

    for (let y = 0; y < height; y += step) {

        for (let x = 0; x < width; x += step) {

            const tileWidth = Math.min(tileSize, width - x);
            const tileHeight = Math.min(tileSize, height - y);

            const canvas = document.createElement("canvas");

            canvas.width = tileSize;
            canvas.height = tileSize;

            const ctx = canvas.getContext("2d");

            if (!ctx) {
                throw new Error("No se pudo crear el canvas del bloque.");
            }

            // Black padding
            ctx.fillStyle = "black";
            ctx.fillRect(0, 0, tileSize, tileSize);

            ctx.drawImage(
                image,
                x, y,
                tileWidth, tileHeight,
                0, 0,
                tileWidth, tileHeight
            );

            tiles.push({
                canvas,
                x,
                y,
                width: tileWidth,
                height: tileHeight
            });

            // Stop when this tile already reaches the image edge
            if (x + tileSize >= width) {
                break;
            }

        }

        if (y + tileSize >= height) {
            break;
        }

    }

    return tiles;
}


// Tile to Tensor
export function tileToTensor(tile) {

    if (
        !tile?.canvas ||
        tile.canvas.width !== SIZE ||
        tile.canvas.height !== SIZE
    ) {
        throw new Error("El bloque no tiene dimensiones válidas.");
    }

    const ctx = tile.canvas.getContext("2d");

    if (!ctx) {
        throw new Error("No se pudo crear el contexto del bloque.");
    }

    const pixels = ctx.getImageData(0, 0, SIZE, SIZE).data;

    const plane = SIZE * SIZE;
    const tensorData = new Float32Array(3 * plane);

    // RGBA -> RGB and HWC -> CHW
    for (let i = 0; i < plane; i++) {

        tensorData[i] = pixels[i * 4] / 255;
        tensorData[plane + i] = pixels[i * 4 + 1] / 255;
        tensorData[2 * plane + i] = pixels[i * 4 + 2] / 255;

    }

    return new ort.Tensor(
        "float32",
        tensorData,
        [1, 3, SIZE, SIZE]
    );
}


// Tensor to Canvas
export function tensorToCanvas(output, crop) {

    const [, channels, outputHeight, outputWidth] = output.dims;

    if (channels < 3) {
        throw new Error("El modelo no generó tres canales de color.");
    }

    const data = output.data;

    const factorX = outputWidth / SIZE;
    const factorY = outputHeight / SIZE;

    // Calculate crop boundaries
    const startX = Math.round(crop.x * factorX);
    const startY = Math.round(crop.y * factorY);

    const endX = Math.round((crop.x + crop.width) * factorX);
    const endY = Math.round((crop.y + crop.height) * factorY);

    const width = Math.min(outputWidth, endX) - startX;
    const height = Math.min(outputHeight, endY) - startY;

    if (width <= 0 || height <= 0) {
        throw new Error("Las dimensiones del resultado no son válidas.");
    }

    const plane = outputHeight * outputWidth;

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        throw new Error("No se pudo crear el canvas del resultado.");
    }

    const pixels = ctx.createImageData(width, height);

    for (let y = 0; y < height; y++) {

        for (let x = 0; x < width; x++) {

            const sourceIndex =
                (startY + y) * outputWidth + startX + x;

            const targetIndex = (y * width + x) * 4;

            // RGB values
            pixels.data[targetIndex] = Math.round(
                Math.max(0, Math.min(1, data[sourceIndex])) * 255
            );

            pixels.data[targetIndex + 1] = Math.round(
                Math.max(0, Math.min(1, data[plane + sourceIndex])) * 255
            );

            pixels.data[targetIndex + 2] = Math.round(
                Math.max(0, Math.min(1, data[2 * plane + sourceIndex])) * 255
            );

            pixels.data[targetIndex + 3] = 255;

        }

    }

    ctx.putImageData(pixels, 0, 0);

    return canvas;
}


// Crop tile output
export function cropTileOutput(
    output,
    tile,
    imageWidth,
    imageHeight,
    tileSize = SIZE,
    overlap = 32
) {

    if (!tile || !output) {
        throw new Error("Faltan datos para recortar el bloque.");
    }

    // Remove overlap from left and top
    const left = tile.x > 0 ? overlap : 0;
    const top = tile.y > 0 ? overlap : 0;

    // Remove black padding at image edges
    const right = tile.x + tile.width >= imageWidth
        ? tileSize - tile.width
        : 0;

    const bottom = tile.y + tile.height >= imageHeight
        ? tileSize - tile.height
        : 0;

    const crop = {
        x: left,
        y: top,
        width: tileSize - left - right,
        height: tileSize - top - bottom
    };

    return tensorToCanvas(output, crop);
}

// Reconstruct final image
export function reconstructImage(
    processedTiles,
    imageWidth,
    imageHeight,
    scale = 4,
    overlap = 32
) {

    if (!processedTiles || processedTiles.length === 0) {
        throw new Error("No hay bloques procesados.");
    }

    const canvas = document.createElement("canvas");

    canvas.width = imageWidth * scale;
    canvas.height = imageHeight * scale;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        throw new Error("No se pudo crear el canvas final.");
    }

    // Place each processed tile
    for (const item of processedTiles) {

        const { tile, canvas: tileCanvas } = item;

        if (!tile || !tileCanvas) {
            throw new Error("Hay un bloque procesado inválido.");
        }

        // Adjust position after removing overlap
        const x = tile.x * scale + (tile.x > 0 ? overlap * scale : 0);
        const y = tile.y * scale + (tile.y > 0 ? overlap * scale : 0);

        ctx.drawImage(tileCanvas, x, y);

    }

    return canvas;
}
