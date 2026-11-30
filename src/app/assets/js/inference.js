
import { tileToTensor } from "./preprocessing.js";
import * as ort from "onnxruntime-web/webgpu";

const MODEL_URL =
    "https://huggingface.co/Saimon8420/realesr-general-x4v3-web/resolve/main/realesr-general-x4v3-static384.onnx";

let session = null;
let sessionPromise = null;


// Load model
export async function loadModel() {

    if (session) {
        return session;
    }

    // Reuse an ongoing loading request
    if (sessionPromise) {
        return sessionPromise;
    }

    sessionPromise = ort.InferenceSession.create(
        MODEL_URL,
        {
            executionProviders: ["webgpu"]
        }
    );

    try {

        session = await sessionPromise;

        return session;

    } catch (error) {

        sessionPromise = null;

        throw new Error(
            `No se pudo cargar el modelo: ${error.message}`
        );

    }

}


// Run inference
export async function runInference(inputTensor) {

    if (!inputTensor) {
        throw new Error("No se recibió un tensor de entrada.");
    }

    const model = await loadModel();

    try {

        const results = await model.run({
            input: inputTensor
        });

        if (!results.output) {
            throw new Error("El modelo no generó una salida válida.");
        }

        return results.output;

    } catch (error) {

        throw new Error(
            `Error durante la inferencia: ${error.message}`
        );

    }

}


 
// Run inference on a single tile
export async function runTileInference(tile) {

    if (!tile) {
        throw new Error("No se recibió un bloque.");
    }

    const inputTensor = tileToTensor(tile);

    const output = await runInference(inputTensor);

    return output;

}

