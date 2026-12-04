
// Navigation
export function initializeNavigation() {

    const navLinks = document.querySelectorAll(".nav-link");
    const transformPage = document.getElementById("transform");
    const pageContainer = document.getElementById("featuresContainer");

    const pageFiles = {
        model: `${import.meta.env.BASE_URL}pages/model.html`,
        flow: `${import.meta.env.BASE_URL}pages/processing-flow.html`
    };
    
    const loadedPages = {};

    navLinks.forEach(button => {

        button.addEventListener("click", async () => {

            const page = button.dataset.page;

            // Load information page
            if (page !== "transform") {

                try {
                    if (!loadedPages[page]) {

                        const response = await fetch(pageFiles[page]);

                        if (!response.ok) {
                            throw new Error(`Error al cargar ${page}`);
                        }

                        loadedPages[page] = await response.text();
                    }

                    pageContainer.innerHTML = loadedPages[page];

                } catch (error) {
                    console.error(error);
                    alert("No se pudo cargar la página.");
                    return;
                }
            }

            // Update navigation
            navLinks.forEach(item => item.classList.remove("active"));
            button.classList.add("active");

            // Hide all pages
            document.querySelectorAll(".page")
                .forEach(item => item.classList.remove("active"));

            // Show selected page
            if (page === "transform") {
                transformPage.classList.add("active");
            } else {
                document.getElementById(page).classList.add("active");
            }

        });

    });
}



// Image preview
export function showImagePreview(image, formattedSize) {

    const uploadContent = document.getElementById("uploadContent");
    const imagePreview = document.getElementById("imagePreview");

    const originalImage = document.getElementById("originalImage");
    const comparisonOriginal = document.getElementById("comparisonOriginal");

    const imageInfo = document.getElementById("imageInfo");
    document.getElementById("originalDimensions").textContent =
    `${image.width} × ${image.height} px`;

    originalImage.src = image.url;
    comparisonOriginal.src = image.url;

    uploadContent.classList.add("hidden");
    imagePreview.classList.remove("hidden");

    comparisonOriginal.classList.remove("hidden");

    document.getElementById("originalPlaceholder")
        .classList.add("hidden");

    imageInfo.textContent =
        `${image.file.name} · ${image.width} × ${image.height} px · ${formattedSize}`;

    setProcessingStatus("Imagen cargada");
    setProcessButtonEnabled(true);
}


// Reset interface
export function resetImageUI() {

    document.getElementById("originalDimensions").textContent = "—";
    document.getElementById("resultDimensions").textContent = "—";

    document.getElementById("imageInput").value = "";

    document.getElementById("originalImage").src = "";
    document.getElementById("comparisonOriginal").src = "";

    document.getElementById("uploadContent")
        .classList.remove("hidden");

    document.getElementById("imagePreview")
        .classList.add("hidden");

    document.getElementById("comparisonOriginal")
        .classList.add("hidden");

    document.getElementById("originalPlaceholder")
        .classList.remove("hidden");

    document.getElementById("resultPlaceholder")
        .classList.remove("hidden");

    document.getElementById("resultImage")
        .classList.add("hidden");

    document.getElementById("resultImage").src = "";

    document.getElementById("imageInfo").textContent = "";

    setProcessingStatus("Esperando imagen");

    setProcessButtonEnabled(false);
    setDownloadButtonEnabled(false);
}


// Processing status
export function setProcessingStatus(message) {
    document.getElementById("processingStatus").textContent = message;
}


// Button states
export function setProcessButtonEnabled(enabled) {
    document.getElementById("processButton").disabled = !enabled;
}

export function setDownloadButtonEnabled(enabled) {
    document.getElementById("downloadButton").disabled = !enabled;
}


// Display processed image
export function showResult(canvas) {

    const resultImage = document.getElementById("resultImage");
    const resultPlaceholder = document.getElementById("resultPlaceholder");

    resultImage.src = canvas.toDataURL("image/png");

    resultImage.classList.remove("hidden");
    resultPlaceholder.classList.add("hidden");
    document.getElementById("resultDimensions").textContent =
    `${canvas.width} × ${canvas.height} px`;

    setProcessingStatus("Procesamiento completado");
    setDownloadButtonEnabled(true);
}