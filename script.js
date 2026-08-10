const form = document.getElementById("qrForm");

const input = document.getElementById("textInput");

const qrCode = document.getElementById("qrCode");

const downloadBtn = document.getElementById("downloadBtn");

const clearBtn = document.getElementById("clearBtn");

const qrActions = document.getElementById("qrActions");

const qrBgColor = document.getElementById("qrBgColor");

const qrColor = document.getElementById("qrColor");

const sizeButtons = document.querySelectorAll(".sizeBtn");
const copyBtn = document.getElementById("copyBtn");
const shareBtn = document.getElementById("shareBtn");

let qrSize = 180;


// =====================================
// SIZE BUTTONS
// =====================================

sizeButtons.forEach(button => {

    button.addEventListener("click", function(event) {

        // VERY IMPORTANT
        event.preventDefault();

        // Remove active from all buttons
        sizeButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        // Add active to clicked button
        this.classList.add("active");

        // Change selected size
        qrSize = Number(this.dataset.size);

        console.log("Selected QR Size:", qrSize);

    });

});


// =====================================
// GENERATE QR
// =====================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const text = input.value.trim();

    if (text === "") {
        return;
    }

    // Check QR library
    if (typeof QRCode === "undefined") {
        alert("QR library is not loaded.");
        console.error("QRCode is not defined");
        return;
    }

    qrCode.innerHTML = "";

    qrCode.classList.remove("show");
    qrActions.classList.remove("show");

    qrCode.style.display = "flex";

    new QRCode(qrCode, {

        text: text,

        width: qrSize,
        height: qrSize,

        colorDark: qrColor.value,
        colorLight: qrBgColor.value,

        correctLevel: QRCode.CorrectLevel.H

    });

    setTimeout(function() {

        qrCode.classList.add("show");
        qrActions.classList.add("show");

    }, 50);

});


// =====================================
// DOWNLOAD QR
// =====================================

downloadBtn.addEventListener("click", function(event) {

    event.preventDefault();

    const qrImage = qrCode.querySelector("img");

    if (qrImage) {

        const link = document.createElement("a");

        link.href = qrImage.src;

        link.download = "my-qr-code.png";

        link.click();

    }

});


// =====================================
// CLEAR
// =====================================

clearBtn.addEventListener("click", function(event) {

    event.preventDefault();

    // Clear input
    input.value = "";

    // Remove QR
    qrCode.innerHTML = "";

    // Hide QR
    qrCode.style.display = "none";

    // Remove animations
    qrCode.classList.remove("show");

    qrActions.classList.remove("show");

});
// =========================
// SERVICE WORKER
// =========================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", function() {

        navigator.serviceWorker
            .register("./service-worker.js")
            .then(function(registration) {

                console.log(
                    "Service Worker registered:",
                    registration.scope
                );

            })
            .catch(function(error) {

                console.log(
                    "Service Worker registration failed:",
                    error
                );

            });

    });

}
// =========================
// COPY QR
// =========================

copyBtn.addEventListener("click", async function () {

    const canvas = qrCode.querySelector("canvas");

    if (!canvas) {
        alert("Generate a QR code first.");
        return;
    }

    try {

        canvas.toBlob(async function (blob) {

            if (!blob) {
                alert("Unable to copy QR.");
                return;
            }

            // Modern clipboard
            if (
                navigator.clipboard &&
                window.ClipboardItem
            ) {

                const item = new ClipboardItem({
                    "image/png": blob
                });

                await navigator.clipboard.write([item]);

                copyBtn.textContent = "Copied ✓";

                setTimeout(() => {
                    copyBtn.textContent = "Copy QR";
                }, 1500);

                return;
            }

            alert("Copy image requires HTTPS.");

        }, "image/png");

    } catch (error) {

        console.error(error);

        alert("Copy QR requires HTTPS.");

    }

});
// =========================
// SHARE QR
// =========================

shareBtn.addEventListener("click", async function () {

    const canvas = qrCode.querySelector("canvas");

    if (!canvas) {
        alert("Generate a QR code first.");
        return;
    }

    canvas.toBlob(async function (blob) {

        if (!blob) {
            return;
        }

        const file = new File(
            [blob],
            "QR-Code.png",
            {
                type: "image/png"
            }
        );

        const shareData = {
            title: "QR Code",
            text: "My QR Code",
            files: [file]
        };

        try {

            if (
                navigator.share &&
                navigator.canShare &&
                navigator.canShare(shareData)
            ) {

                await navigator.share(shareData);

            } else {

                alert("Share requires HTTPS.");

            }

        } catch (error) {

            if (error.name !== "AbortError") {
                console.error(error);
            }

        }

    }, "image/png");

});
