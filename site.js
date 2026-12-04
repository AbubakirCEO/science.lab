
(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const slides = [...document.querySelectorAll(".slide")];

  let current = 0;
  let members = [
    "Abubakir Abdug‘aniyev",
    "Mufassal Usmonova",
    "Shoxruxbek Orifjonov",
    "E’zoza Abdiqahhorova"
  ];

  const initialMembers = [...members];

  try {
    const saved = JSON.parse(
      localStorage.getItem("winterScienceMembers")
    );
    if (Array.isArray(saved)) members = saved;
  } catch (_) {}

  function toast(message) {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(
      () => el.classList.remove("show"), 2500
    );
  }

  // SLAYDLAR

  function showSlide(number) {
    current = Math.max(0, Math.min(slides.length - 1, number));

    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === current);
      if (i === current) slide.scrollTop = 0;
    });

    $("counter").textContent =
      String(current + 1).padStart(2, "0") +
      " / " + String(slides.length).padStart(2, "0");

    $("progress").style.width =
      ((current + 1) / slides.length * 100) + "%";

    $("prevBtn").disabled = current === 0;
    $("nextBtn").disabled = current === slides.length - 1;

    loadSlidePhoto();
    stopSpeech();
  }

  $("prevBtn").addEventListener(
    "click", () => showSlide(current - 1)
  );

  $("nextBtn").addEventListener(
    "click", () => showSlide(current + 1)
  );

  $("menuBtn").addEventListener("click", () => {
    const menu = slides.map((slide, i) =>
      `${i + 1}. ${slide.dataset.title}`
    ).join("\n");

    const answer = prompt(
      "Slayd raqamini kiriting:\n\n" + menu,
      String(current + 1)
    );

    if (answer === null || answer.trim() === "") return;

    const number = Number(answer);
    if (Number.isInteger(number) &&
        number >= 1 && number <= slides.length) {
      showSlide(number - 1);
    } else {
      toast("Slayd raqami noto‘g‘ri");
    }
  });

  document.addEventListener("keydown", event => {
    if ($("admin").classList.contains("open")) return;

    if (["ArrowRight", "PageDown"].includes(event.key)) {
      showSlide(current + 1);
    }

    if (["ArrowLeft", "PageUp"].includes(event.key)) {
      showSlide(current - 1);
    }

    if (event.key === "Home") showSlide(0);
    if (event.key === "End") showSlide(slides.length - 1);
  });

  // TO‘LIQ EKRAN

  $("fullBtn").addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (_) {
      toast("Bu brauzerda to‘liq ekran ishlamadi");
    }
  });

  // FON RASMLARI: oldindan yuklash va xatolikda fallback

  const photo = $("photo");
  const photoCache = new Map();

  function loadSlidePhoto() {
    const url = slides[current].dataset.photo;
    if (!url) {
      photo.style.opacity = "0";
      return;
    }

    if (photoCache.get(url) === "failed") {
      photo.style.opacity = "0";
      return;
    }

    photo.onload = () => photo.style.opacity = ".20";
    photo.onerror = () => {
      photoCache.set(url, "failed");
      photo.style.opacity = "0";
    };

    photo.src = url;
  }

  slides.forEach(slide => {
    if (slide.dataset.photo) {
      const img = new Image();
      img.src = slide.dataset.photo;
      img.onerror = () => photoCache.set(
        slide.dataset.photo, "failed"
      );
    }
  });

  // JAMOA A'ZOLARI

  function saveMembers() {
    try {
      localStorage.setItem(
        "winterScienceMembers",
        JSON.stringify(members)
      );
    } catch (_) {
      toast("Brauzer xotirasiga saqlab bo‘lmadi");
    }
  }

  function renderMembers() {
    const list = $("memberList");
    list.replaceChildren();

    members.forEach((name, index) => {
      const row = document.createElement("div");
      row.className = "member-row";

      const label = document.createElement("span");
      label.textContent = name;

      const edit = document.createElement("button");
      edit.className = "control";
      edit.textContent = "Tahrirlash";
      edit.addEventListener("click", () => {
        const next = prompt("Ismni tahrirlash:", name);
        if (next && next.trim()) {
          members[index] = next.trim();
          saveMembers();
          renderMembers();
          renderHero();
        }
      });

      const remove = document.createElement("button");
      remove.className = "control danger";
      remove.textContent = "O‘chirish";
      remove.addEventListener("click", () => {
        members.splice(index, 1);
        saveMembers();
        renderMembers();
        renderHero();
      });

      row.append(label, edit, remove);
      list.appendChild(row);
    });
  }

  function renderHero() {
    const box = $("memberHero");
    box.replaceChildren();

    members.forEach(name => {
      const span = document.createElement("span");
      span.textContent = name;
      box.appendChild(span);
    });

    attachSecret();
  }

  let tapCount = 0;
  let tapTimer;

  function attachSecret() {
    const target = [...$("memberHero").children].find(
      el => el.textContent === "Abubakir Abdug‘aniyev"
    );

    if (!target) return;

    target.onclick = () => {
      tapCount++;
      clearTimeout(tapTimer);

      tapTimer = setTimeout(() => {
        tapCount = 0;
      }, 1800);

      if (tapCount >= 5) {
        tapCount = 0;
        renderMembers();
        $("admin").classList.add("open");
      }
    };
  }

  $("addMember").addEventListener("click", () => {
    const input = $("newMember");
    const name = input.value.trim();

    if (!name) {
      toast("Avval ism kiriting");
      return;
    }

    members.push(name);
    input.value = "";
    saveMembers();
    renderMembers();
    renderHero();
    toast("A'zo qo‘shildi");
  });

  $("resetMembers").addEventListener("click", () => {
    members = [...initialMembers];
    saveMembers();
    renderMembers();
    renderHero();
    toast("Boshlang‘ich ro‘yxat tiklandi");
  });

  $("closeAdmin").addEventListener("click", () => {
    $("admin").classList.remove("open");
  });

  $("admin").addEventListener("click", event => {
    if (event.target === $("admin")) {
      $("admin").classList.remove("open");
    }
  });

  // OVOZLI TAQDIMOTCHI

  const speech = window.speechSynthesis;
  let speechQueue = [];
  let speechIndex = 0;
  let speechActive = false;
  let speechPaused = false;
  let speechGeneration = 0;

  function getSlideText() {
    const slide = slides[current];
    const clone = slide.cloneNode(true);

    clone.querySelectorAll(
      "iframe,button,.model-caption"
    ).forEach(el => el.remove());

    return (clone.innerText || clone.textContent || "")
      .replace(/H₂O/g, "H ikki O")
      .replace(/NaCl/g, "natriy xlorid")
      .replace(/Na⁺/g, "natriy ioni")
      .replace(/Cl⁻/g, "xlorid ioni")
      .replace(/Ca²⁺/g, "kalsiy ioni")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getVoice() {
    const voices = speech.getVoices();

    return voices.find(v =>
      /^uz(-|$)/i.test(v.lang)
    ) || voices.find(v =>
      /uzbek/i.test(v.name)
    ) || null;
  }

  function setSpeechStatus(message) {
    $("speechStatus").textContent = message;
  }

  function speakNextSentence(generation) {
    if (!speechActive || generation !== speechGeneration) return;

    if (speechIndex >= speechQueue.length) {
      speechActive = false;
      speechPaused = false;
      setSpeechStatus("Slayd yakunlandi");
      return;
    }

    const sentence = speechQueue[speechIndex++];
    const utterance = new SpeechSynthesisUtterance(sentence);
    const selectedVoice = getVoice();

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      utterance.lang = "uz-UZ";
    }

    utterance.rate = Number($("speechRate").value);
    utterance.volume = Number($("speechVolume").value);
    utterance.pitch = /[!?]/.test(sentence) ? 1.08 : 1;

    utterance.onstart = () => {
      if (generation === speechGeneration) {
        setSpeechStatus("O‘qilmoqda");
      }
    };

    utterance.onend = () => {
      if (generation === speechGeneration && speechActive) {
        speakNextSentence(generation);
      }
    };

    utterance.onerror = event => {
      if (generation !== speechGeneration) return;
      if (event.error === "canceled" || event.error === "interrupted") return;
      speechActive = false;
      setSpeechStatus("Ovoz ijrosida xatolik");
    };

    speech.speak(utterance);
  }

  function stopSpeech() {
    speechGeneration++;
    speechActive = false;
    speechPaused = false;
    speechQueue = [];
    speechIndex = 0;

    if ("speechSynthesis" in window) speech.cancel();

    setSpeechStatus("Tayyor");
  }

  $("presenterToggle").addEventListener("click", () => {
    $("presenter").hidden = !$("presenter").hidden;
  });

  $("voiceClose").addEventListener("click", () => {
    $("presenter").hidden = true;
  });

  $("speakStart").addEventListener("click", () => {
    if (!("speechSynthesis" in window)) {
      setSpeechStatus("Brauzer ovozli o‘qishni qo‘llamaydi");
      return;
    }

    stopSpeech();

    speechQueue = getSlideText()
      .split(/(?<=[.!?])\s+/)
      .filter(sentence => sentence.trim().length > 0);

    speechIndex = 0;

    if (!speechQueue.length) {
      setSpeechStatus("O‘qiladigan matn topilmadi");
      return;
    }

    speechActive = true;
    speechPaused = false;
    speakNextSentence(speechGeneration);
  });

  $("speakPause").addEventListener("click", () => {
    if (speech.speaking && !speechPaused) {
      speech.pause();
      speechPaused = true;
      setSpeechStatus("Pauza");
    }
  });

  $("speakResume").addEventListener("click", () => {
    if (speechPaused) {
      speech.resume();
      speechPaused = false;
      speechActive = true;
      setSpeechStatus("Davom etmoqda");
    }
  });

  $("speakStop").addEventListener("click", () => {
    stopSpeech();
    setSpeechStatus("To‘xtatildi");
  });

  $("speakNext").addEventListener("click", () => {
    showSlide(current + 1);
    setSpeechStatus("Keyingi slayd ochildi");
  });

  // QOR EFFEKTI: faqat yuqori qismda

  const canvas = $("snow");
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let flakes = [];
  let snowEnabled = true;
  let lastTime = 0;

  function resizeSnow() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);

    width = window.innerWidth;
    height = Math.max(100, window.innerHeight * 0.20);

    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    makeSnow();
  }

  function makeFlake() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 2.4,
      speed: 0.35 + Math.random() * 1.4,
      drift: (Math.random() - 0.5) * 0.6,
      phase: Math.random() * 6,
      alpha: 0.3 + Math.random() * 0.6
    };
  }

  function makeSnow() {
    flakes = Array.from(
      { length: Math.min(150, Math.max(45, Math.round(width / 8))) },
      makeFlake
    );
  }

  function animateSnow(time) {
    requestAnimationFrame(animateSnow);

    if (!snowEnabled) return;

    const delta = Math.min((time - lastTime) / 16.67 || 1, 2);
    lastTime = time;

    ctx.clearRect(0, 0, width, height);

    flakes.forEach(f => {
      f.phase += 0.015 * delta;
      f.x += (f.drift + Math.sin(f.phase) * 0.3) * delta;
      f.y += f.speed * delta;

      if (f.y > height + 5) {
        f.y = -5;
        f.x = Math.random() * width;
      }

      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;

      ctx.beginPath();
      ctx.fillStyle = `rgba(235,249,255,${f.alpha})`;
      ctx.shadowBlur = f.r * 3;
      ctx.shadowColor = "#b8edff";
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.shadowBlur = 0;
  }

  $("snowToggle").addEventListener("click", () => {
    snowEnabled = !snowEnabled;
    $("snowToggle").style.opacity = snowEnabled ? "1" : ".5";

    if (snowEnabled) makeSnow();
    else ctx.clearRect(0, 0, width, height);
  });

  function snowBurst(x, y) {
    if (!snowEnabled || y > height) return;

    for (let i = 0; i < 12; i++) {
      flakes.push({
        x, y,
        r: 0.8 + Math.random() * 2,
        speed: 0.7 + Math.random() * 1.8,
        drift: (Math.random() - 0.5) * 3,
        phase: Math.random() * 6,
        alpha: 0.8
      });
    }

    if (flakes.length > 200) flakes.splice(0, flakes.length - 200);
  }

  document.addEventListener("pointerdown", event => {
    snowBurst(event.clientX, event.clientY);
  }, { passive: true });

  window.addEventListener("resize", resizeSnow);

  // ISHGA TUSHIRISH

  renderHero();
  resizeSnow();
  loadSlidePhoto();
  showSlide(0);
  requestAnimationFrame(animateSnow);

})();
