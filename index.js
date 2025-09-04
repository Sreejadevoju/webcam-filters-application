const video = document.querySelector("video");
const canvas = document.querySelector("canvas");
const captureBtn = document.getElementById("capture");
const filterSelect = document.getElementById("filter");
const gallery = document.querySelector(".gallery");
const ctx = canvas.getContext("2d");

// Access webcam
navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    .then(stream => {
        video.srcObject = stream;
    })
    .catch(err => {
        alert("Error accessing webcam: " + err);
    });

// Apply filters in real-time
filterSelect.addEventListener("change", () => {
    video.style.filter = filterSelect.value;
});

// Capture photo
captureBtn.addEventListener("click", () => {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw frame from video
    ctx.filter = filterSelect.value;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to image
    const imageURL = canvas.toDataURL("image/png");
    const img = document.createElement("img");
    img.src = imageURL;

    // Download link
    const link = document.createElement("a");
    link.href = imageURL;
    link.download = "photo.png";
    link.appendChild(img);

    gallery.appendChild(link);
});
