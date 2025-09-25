const video = document.querySelector("video")
const canvas = document.querySelector("canvas")
const ctx = canvas.getContext("2d")
const captureBtn = document.getElementById("capture")
const timerBtn = document.getElementById("timer")
const fullscreenBtn = document.getElementById("fullscreen")
const filterSelect = document.getElementById("filter")
const captionInput = document.getElementById("caption")
const stickerSelect = document.getElementById("sticker")
const gallery = document.querySelector(".gallery")
const slideshowBtn = document.getElementById("slideshow")
const collageBtn = document.getElementById("collage")
const downloadAllBtn = document.getElementById("downloadAll")
const themeToggleBtn = document.getElementById("themeToggle")

let slideshowInterval
let darkMode = true

navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    .then(stream => video.srcObject = stream)
    .catch(err => alert("Error accessing webcam: " + err))

filterSelect.addEventListener("change", () => {
    video.style.filter = filterSelect.value
})

function saveGallery() {
    localStorage.setItem("gallery", gallery.innerHTML)
}

function loadGallery() {
    gallery.innerHTML = localStorage.getItem("gallery") || ""
}

function takePhoto() {
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    ctx.filter = filterSelect.value
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    ctx.filter = "none"
    if (stickerSelect.value) {
        ctx.font = "80px serif"
        ctx.fillText(stickerSelect.value, 40, 80)
    }
    if (captionInput.value) {
        ctx.font = "40px Arial"
        ctx.fillStyle = "white"
        ctx.fillText(captionInput.value, 50, canvas.height - 50)
    }
    const imageURL = canvas.toDataURL("image/png")
    const container = document.createElement("div")
    container.className = "photo-item"
    const img = document.createElement("img")
    img.src = imageURL
    const link = document.createElement("a")
    link.href = imageURL
    link.download = "photo.png"
    link.textContent = "Download"
    const delBtn = document.createElement("button")
    delBtn.textContent = "❌"
    delBtn.onclick = () => {
        container.remove()
        saveGallery()
    }
    container.appendChild(img)
    container.appendChild(link)
    container.appendChild(delBtn)
    gallery.appendChild(container)
    saveGallery()
}

captureBtn.addEventListener("click", takePhoto)

timerBtn.addEventListener("click", () => {
    let count = 3
    const overlay = document.createElement("div")
    overlay.className = "countdown"
    document.body.appendChild(overlay)
    const interval = setInterval(() => {
        overlay.textContent = count
        count--
        if (count < 0) {
            clearInterval(interval)
            overlay.remove()
            takePhoto()
        }
    }, 1000)
})

fullscreenBtn.addEventListener("click", () => {
    if (video.requestFullscreen) video.requestFullscreen()
})

slideshowBtn.addEventListener("click", () => {
    const photos = document.querySelectorAll(".gallery img")
    if (!photos.length) return
    let i = 0
    if (slideshowInterval) {
        clearInterval(slideshowInterval)
        slideshowInterval = null
        return
    }
    const overlay = document.createElement("div")
    overlay.className = "slideshow-overlay"
    const img = document.createElement("img")
    overlay.appendChild(img)
    document.body.appendChild(overlay)
    slideshowInterval = setInterval(() => {
        img.src = photos[i % photos.length].src
        i++
    }, 2000)
    overlay.addEventListener("click", () => {
        clearInterval(slideshowInterval)
        slideshowInterval = null
        overlay.remove()
    })
})

collageBtn.addEventListener("click", () => {
    const photos = document.querySelectorAll(".gallery img")
    if (photos.length < 2) return alert("Need at least 2 photos")
    const c = document.createElement("canvas")
    const cx = c.getContext("2d")
    const size = 200
    c.width = size * 2
    c.height = size * 2
    for (let i = 0; i < 4 && i < photos.length; i++) {
        cx.drawImage(photos[i], (i % 2) * size, Math.floor(i / 2) * size, size, size)
    }
    const img = document.createElement("img")
    img.src = c.toDataURL("image/png")
    const container = document.createElement("div")
    container.className = "photo-item"
    container.appendChild(img)
    gallery.appendChild(container)
    saveGallery()
})

downloadAllBtn.addEventListener("click", async () => {
    const zip = new JSZip()
    const photos = document.querySelectorAll(".gallery img")
    for (let i = 0; i < photos.length; i++) {
        const res = await fetch(photos[i].src)
        const blob = await res.blob()
        zip.file(`photo${i + 1}.png`, blob)
    }
    const content = await zip.generateAsync({ type: "blob" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(content)
    link.download = "gallery.zip"
    link.click()
})

themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("light")
    darkMode = !darkMode
})

loadGallery()
