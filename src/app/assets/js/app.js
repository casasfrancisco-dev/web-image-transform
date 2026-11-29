
// Modules
import {
    loadImage,
    clearCurrentImage,
    getCurrentImage,
    formatFileSize
} from "./image.js";

import {
    initializeNavigation,
    showImagePreview,
    resetImageUI,
    setProcessingStatus
} from "./ui.js";


// DOM elements
const imageInput = document.getElementById("imageInput");
const uploadArea = document.getElementById("uploadArea");

const selectImageButton = document.getElementById("selectImage");
const clearImageButton = document.getElementById("clearImage");

const processButton = document.getElementById("processButton");
const downloadButton = document.getElementById("downloadButton");


// Initialize application
initializeNavigation();


// Open file selector
selectImageButton.addEventListener("click", () => {
    imageInput.click();
});

uploadArea.addEventListener("click", event => {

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

    try {

        const image = await loadImage(file);

        showImagePreview(image, formatFileSize(file.size));

    } catch (error) {

        alert(error.message);

    }

}


// Drag and drop
uploadArea.addEventListener("dragover", event => {

    event.preventDefault();
    uploadArea.classList.add("drag-over");

});

uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("drag-over");

});

uploadArea.addEventListener("drop", async event => {

    event.preventDefault();

    uploadArea.classList.remove("drag-over");

    const file = event.dataTransfer.files[0];

    if (file) {
        await handleImage(file);
    }

});


// Clear image
clearImageButton.addEventListener("click", () => {

    clearCurrentImage();
    resetImageUI();

});


// Processing placeholder
processButton.addEventListener("click", () => {

    const image = getCurrentImage();

    if (!image) return;

    setProcessingStatus("Procesamiento pendiente de integración");

});


// Download placeholder
downloadButton.addEventListener("click", () => {

    // Will be implemented when image processing is integrated.

});


// Release resources
window.addEventListener("pagehide", () => {

    clearCurrentImage();

});
