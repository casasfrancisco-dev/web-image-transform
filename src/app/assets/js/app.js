
import {
    loadImage,
    clearCurrentImage,
    getCurrentImage,
    formatFileSize,
    downloadResult
} from "./image.js";

import {
    initializeNavigation,
    showImagePreview,
    resetImageUI,
    setProcessingStatus,
    showResult,
    setProcessButtonEnabled,
    setDownloadButtonEnabled
} from "./ui.js";

import {
    imageToTensor,
    tensorToCanvas
} from "./preprocessing.js";

import {
    runInference
} from "./inference.js";


// DOM elements
const imageInput = document.getElementById("imageInput");
const uploadArea = document.getElementById("uploadArea");

const selectImageButton = document.getElementById("selectImage");
const clearImageButton = document.getElementById("clearImage");

const processButton = document.getElementById("processButton");
const downloadButton = document.getElementById("downloadButton");


// Application state
let currentResultCanvas = null;
let isProcessing = false;


// Initialize application
initializeNavigation();


// Open file selector
selectImageButton.addEventListener("click", () => {

    if (isProcessing) return;

    imageInput.click();

});

uploadArea.addEventListener("click", event => {

    if (isProcessing) return;

    if (event.target.closest("button")) return;

    if (!getCurrentImage()) {
        imageInput.click();
    }

});


// Select image
imageInput.addEventListener("change", async event => {

    const file = event.target.files[0];

    if (file) {
        await handleImage(file);
    }

});


// Handle image loading
async function handleImage(file) {

    if (isProcessing) return;

    try {

        const image = await loadImage(file);

        currentResultCanvas = null;

        showImagePreview(
            image,
            formatFileSize(file.size)
        );

    } catch (error) {

        console.error("Image loading error:", error);

        alert(error.message);

    }

}


// Drag and drop
uploadArea.addEventListener("dragover", event => {

    event.preventDefault();

    if (isProcessing) return;

    uploadArea.classList.add("drag-over");

});

uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("drag-over");

});

uploadArea.addEventListener("drop", async event => {

    event.preventDefault();

    uploadArea.classList.remove("drag-over");

    if (isProcessing) return;

    const file = event.dataTransfer.files[0];

    if (file) {
        await handleImage(file);
    }

});


// Clear image
clearImageButton.addEventListener("click", () => {

    if (isProcessing) return;

    clearCurrentImage();

    currentResultCanvas = null;

    resetImageUI();

});


// Process image
processButton.addEventListener("click", async () => {

    const image = getCurrentImage();

    if (!image || isProcessing) return;

    isProcessing = true;
    processButton.disabled = true;
    downloadButton.disabled = true;

    try {

        // Preprocessing
        setProcessingStatus("Preparando imagen...");

        const prepared = imageToTensor(image.element);

        // Inference
        setProcessingStatus("Ejecutando Real-ESRGAN...");

        const output = await runInference(prepared.tensor);

        // Postprocessing
        setProcessingStatus("Generando resultado...");

        const resultCanvas = tensorToCanvas(output, prepared);

        currentResultCanvas = resultCanvas;

        // Display result
        showResult(resultCanvas);

    } catch (error) {
        console.error("Processing error:", error);
        currentResultCanvas = null;
        setDownloadButtonEnabled(false);
        setProcessingStatus("Error en el procesamiento");
        alert("No se pudo procesar la imagen. Revisa la consola.");
    } finally {
        isProcessing = false;
        setProcessButtonEnabled(!!getCurrentImage());
    }

});


// Download result
downloadButton.addEventListener("click", () => {

    if (isProcessing || !currentResultCanvas) return;

    downloadResult(currentResultCanvas);

});


// Release resources
window.addEventListener("pagehide", () => {

    clearCurrentImage();

    currentResultCanvas = null;

});
