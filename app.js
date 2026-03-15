const gunEl = document.getElementById("gun");
const saatEl = document.getElementById("saat");
const dakikaEl = document.getElementById("dakika");
const saniyeEl = document.getElementById("saniye");

const openMemory = document.getElementById("openMemory");
const closeSheet = document.getElementById("closeSheet");
const sheetOverlay = document.getElementById("sheetOverlay");

const photoTab = document.getElementById("photoTab");
const audioTab = document.getElementById("audioTab");
const photoPanel = document.getElementById("photoPanel");
const audioPanel = document.getElementById("audioPanel");

const fileInput = document.getElementById("fileInput");
const fileNameText = document.getElementById("fileNameText");
const startRecord = document.getElementById("startRecord");
const stopRecord = document.getElementById("stopRecord");
const recordText = document.getElementById("recordText");
const audioPreview = document.getElementById("audioPreview");
const sendBtn = document.getElementById("sendBtn");
const resultMsg = document.getElementById("resultMsg");

const hedefTarih = new Date("2026-03-28T12:00:00+03:00");

let currentType = "photo";
let mediaRecorder = null;
let currentStream = null;
let audioChunks = [];
let audioBlob = null;

function ikiBasamak(sayi) {
  return String(sayi).padStart(2, "0");
}

function sayaciGuncelle() {
  if (!gunEl || !saatEl || !dakikaEl || !saniyeEl) return;

  const simdi = new Date();
  const fark = hedefTarih - simdi;

  if (fark <= 0) {
    gunEl.textContent = "00";
    saatEl.textContent = "00";
    dakikaEl.textContent = "00";
    saniyeEl.textContent = "00";
    return;
  }

  const toplamSaniye = Math.floor(fark / 1000);

  const gun = Math.floor(toplamSaniye / 86400);
  const saat = Math.floor((toplamSaniye % 86400) / 3600);
  const dakika = Math.floor((toplamSaniye % 3600) / 60);
  const saniye = toplamSaniye % 60;

  gunEl.textContent = ikiBasamak(gun);
  saatEl.textContent = ikiBasamak(saat);
  dakikaEl.textContent = ikiBasamak(dakika);
  saniyeEl.textContent = ikiBasamak(saniye);
}

function sheetAc() {
  if (!sheetOverlay) return;
  sheetOverlay.classList.add("active");
  sheetOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function sheetKapat() {
  if (!sheetOverlay) return;
  sheetOverlay.classList.remove("active");
  sheetOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

if (openMemory) {
  openMemory.addEventListener("click", sheetAc);
}

if (closeSheet) {
  closeSheet.addEventListener("click", sheetKapat);
}

if (sheetOverlay) {
  sheetOverlay.addEventListener("click", (event) => {
    if (event.target === sheetOverlay) {
      sheetKapat();
    }
  });
}

function sekmeyiGoster(type) {
  currentType = type;

  if (photoTab) photoTab.classList.toggle("active", type === "photo");
  if (audioTab) audioTab.classList.toggle("active", type === "audio");

  if (photoPanel) photoPanel.classList.toggle("hidden", type !== "photo");
  if (audioPanel) audioPanel.classList.toggle("hidden", type !== "audio");

  if (resultMsg) resultMsg.textContent = "";
}

if (photoTab) {
  photoTab.addEventListener("click", () => sekmeyiGoster("photo"));
}

if (audioTab) {
  audioTab.addEventListener("click", () => sekmeyiGoster("audio"));
}

if (fileInput) {
  fileInput.addEventListener("change", () => {
    const selectedFile = fileInput.files?.[0];

    if (fileNameText) {
      fileNameText.textContent = selectedFile
        ? `Seçilen dosya: ${selectedFile.name}`
        : "Henüz fotoğraf seçilmedi";
    }

    if (resultMsg) {
      resultMsg.textContent = "";
    }
  });
}

function mikrofonAkisiniKapat() {
  if (currentStream) {
    currentStream.getTracks().forEach((track) => track.stop());
    currentStream = null;
  }
}

if (!window.MediaRecorder && recordText) {
  recordText.textContent = "Bu cihazda ses kaydı desteklenmiyor.";

  if (startRecord) startRecord.disabled = true;
  if (stopRecord) stopRecord.disabled = true;
}

if (startRecord) {
  startRecord.addEventListener("click", async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      currentStream = stream;

      audioChunks = [];
      audioBlob = null;

      if (audioPreview) {
        audioPreview.src = "";
        audioPreview.classList.add("hidden");
      }

      mediaRecorder = new MediaRecorder(stream);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        audioBlob = new Blob(audioChunks, {
          type: mediaRecorder.mimeType || "audio/webm"
        });

        const audioUrl = URL.createObjectURL(audioBlob);

        if (audioPreview) {
          audioPreview.src = audioUrl;
          audioPreview.classList.remove("hidden");
        }

        if (recordText) {
          recordText.textContent = "Kayıt hazır";
        }

        mikrofonAkisiniKapat();
      };

      mediaRecorder.start();

      if (recordText) {
        recordText.textContent = "Kayıt yapılıyor...";
      }

      startRecord.disabled = true;
      if (stopRecord) stopRecord.disabled = false;

      if (resultMsg) {
        resultMsg.textContent = "";
      }
    } catch (error) {
      console.error(error);
      mikrofonAkisiniKapat();

      if (recordText) {
        recordText.textContent = "Mikrofon izni verilmedi.";
      }
    }
  });
}

if (stopRecord) {
  stopRecord.addEventListener("click", () => {
    if (!mediaRecorder || mediaRecorder.state === "inactive") return;

    mediaRecorder.stop();

    if (startRecord) startRecord.disabled = false;
    stopRecord.disabled = true;

    if (recordText) {
      recordText.textContent = "Kayıt durduruldu";
    }
  });
}

if (sendBtn) {
  sendBtn.addEventListener("click", () => {
    if (!resultMsg) return;

    if (currentType === "photo") {
      const selectedFile = fileInput?.files?.[0];

      if (!selectedFile) {
        resultMsg.textContent = "Lütfen önce fotoğraf seçin.";
        return;
      }
    }

    if (currentType === "audio" && !audioBlob) {
      resultMsg.textContent = "Lütfen önce ses kaydı alın.";
      return;
    }

    resultMsg.textContent =
      "Hazır görünüyor. İstersen sonraki adımda yükleme bağlantısını ekleriz.";
  });
}

function baslat() {
  sekmeyiGoster("photo");
  sayaciGuncelle();
  setInterval(sayaciGuncelle, 1000);
}

window.addEventListener("load", baslat);
window.addEventListener("beforeunload", mikrofonAkisiniKapat);


const konumLink = document.querySelector(".konum");
const instagramLink = document.querySelector(".instagram");
const whatsappLink = document.querySelector(".whatsapp");

if (konumLink) {
  konumLink.addEventListener("click", () => {
    console.log("Konum tıklandı");
  });
}

if (instagramLink) {
  instagramLink.addEventListener("click", () => {
    console.log("Instagram tıklandı");
  });
}

if (whatsappLink) {
  whatsappLink.addEventListener("click", () => {
    console.log("WhatsApp tıklandı");
  });
}

window.addEventListener("load", baslat);
window.addEventListener("beforeunload", mikrofonAkisiniKapat);