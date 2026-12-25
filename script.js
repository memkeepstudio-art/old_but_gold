const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* تنفيذ دالة مرة واحدة عند ظهور العنصر على الشاشة */
function onVisible(element, callback, threshold = 0.2) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    callback();
  }, { threshold });
  observer.observe(element);
}

/* ===== ظهور العناصر ===== */
document.querySelectorAll(".reveal").forEach((el) => {
  onVisible(el, () => el.classList.add("visible"));
});

/* ===== كتابة الرسالة حرفًا بحرف ===== */
const letter = document.querySelector(".letter");
const lines = [...letter.querySelectorAll(".line")];
const texts = lines.map((line) => line.textContent);
const body = letter.querySelector(".letter-body");

/* تصغير الخط عند الحاجة حتى لا يخرج أي سطر عن الورقة */
function fitLines() {
  const current = lines.map((line) => line.textContent);
  lines.forEach((line, i) => (line.textContent = texts[i]));
  body.style.setProperty("--fit", 1);
  const widest = Math.max(...lines.map((line) => line.offsetWidth));
  body.style.setProperty("--fit", Math.min(1, body.clientWidth / widest));
  lines.forEach((line, i) => (line.textContent = current[i]));
}

async function typeLetter() {
  for (const [i, line] of lines.entries()) {
    line.classList.add("typing");
    // الحرف مع تشكيله وحدة واحدة
    const letters = texts[i].match(/\P{M}\p{M}*/gu);
    let written = "";
    for (const char of letters) {
      written += char;
      line.textContent = written; // يحافظ على اتصال الحروف العربية
      await wait(char === "." || char === "،" ? 220 : 60);
    }
    line.classList.remove("typing");
  }
  letter.classList.add("done");
}

document.fonts.ready.then(() => {
  fitLines();
  window.addEventListener("resize", fitLines);
  if (reduceMotion) return;
  letter.classList.add("animate");
  lines.forEach((line) => (line.textContent = ""));
  onVisible(letter, typeLetter, 0.4);
});

/* ===== تشغيل الأغنية ===== */
const song = document.querySelector("#song");
const songSection = document.querySelector(".song");
const hint = document.querySelector(".hint");

document.querySelectorAll("[data-play]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!song.paused) return song.pause();
    song.play().catch(() => (hint.textContent = "تعذّر تشغيل الأغنية"));
  });
});
song.addEventListener("play", () => songSection.classList.add("playing"));
song.addEventListener("pause", () => songSection.classList.remove("playing"));
