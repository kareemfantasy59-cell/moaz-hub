// MOAZ HUB — Multi-Page Disco Script

const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2700);
}

// Footer year
const yearEl = document.getElementById("yearNow");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Navbar scroll & mobile menu
const navbar = document.getElementById("navbar");
const mobileToggle = document.getElementById("mobileToggle");
const navLinks = document.getElementById("navLinks");

if (navbar) {
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 24);
  });
}

if (mobileToggle && navLinks) {
  mobileToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    mobileToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      mobileToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Floating Owner Sticker quotes
const floatingOwner = document.getElementById("floatingOwner");
const moazQuotes = [
  "معاذ بيقولك: سهر نضيف بطاقة مليون! 🔥",
  "الأورج جاهز والإضاءة شغالة... نورت MOAZ HUB! 🎹",
  "٠٪ كحول • ١٠٠٪ انبساط وحلال! ✨",
  "لو محتاج أي حاجة في الحفلة، قولهم إنك من طرف معاذ 😎",
];
let quoteIdx = 0;
if (floatingOwner) {
  floatingOwner.addEventListener("click", () => {
    showToast(moazQuotes[quoteIdx % moazQuotes.length]);
    quoteIdx++;
  });
}

// Disco pulse state (clean white editorial theme — no floating particle canvas)
let pulseLevel = 0;

// Web Audio API Halal Daff / Keyboard Percussion Engine
let audioCtx = null;
let masterGain = null;
let isPlaying = false;
let stepTimer = null;
let currentStep = 0;
let activeVibe = "daff";
let activeBpm = 106;

const patterns = {
  daff: ["D", "S", "T", "S", "D", "D", "T", "S"],
  saidi: ["D", "T", "S", "D", "D", "S", "T", "T"],
  chill: ["D", "-", "S", "-", "T", "-", "S", "-"],
};

const vibeLabels = {
  daff: "إيقاع دف خليجي — 106 BPM",
  saidi: "طاقة صعيدي لايف — 118 BPM",
  chill: "قعدة هادية ومود — 82 BPM",
};

const navBeatBtn = document.getElementById("navBeatBtn");
const mainPlayBtn = document.getElementById("mainPlayBtn");
const playIcon = document.getElementById("playIcon");
const playText = document.getElementById("playText");
const audioStatus = document.getElementById("audioStatus");
const activeVibeLabel = document.getElementById("activeVibeLabel");
const volumeSlider = document.getElementById("volumeSlider");
const vinylDisc = document.getElementById("vinylDisc");

function ensureAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = volumeSlider ? parseFloat(volumeSlider.value) : 0.55;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playDum(time) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(145, time);
  osc.frequency.exponentialRampToValueAtTime(52, time + 0.18);
  gain.gain.setValueAtTime(0.85, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(time);
  osc.stop(time + 0.3);
  pulseLevel = 1;
}

function playTak(time) {
  const bufferSize = audioCtx.sampleRate * 0.08;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1850, time);
  filter.Q.setValueAtTime(1.8, time);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.55, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  noise.start(time);
  pulseLevel = Math.max(pulseLevel, 0.58);
}

function playShaker(time) {
  const bufferSize = audioCtx.sampleRate * 0.04;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 4300;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.18, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  noise.start(time);
}

function startBeatLoop() {
  clearInterval(stepTimer);
  const intervalMs = (60 / activeBpm / 2) * 1000;
  stepTimer = setInterval(() => {
    const seq = patterns[activeVibe];
    const hit = seq[currentStep % seq.length];
    const now = audioCtx.currentTime;
    if (hit === "D") playDum(now);
    if (hit === "T") playTak(now);
    if (hit === "S") playShaker(now);
    currentStep++;
  }, intervalMs);
}

function togglePlayback() {
  ensureAudio();
  isPlaying = !isPlaying;

  if (isPlaying) {
    startBeatLoop();
    if (playIcon) playIcon.textContent = "❚❚";
    if (playText) playText.textContent = "إيقاف الإيقاع";
    if (navBeatBtn) navBeatBtn.classList.add("playing");
    if (vinylDisc) vinylDisc.classList.add("spinning");
    if (audioStatus) {
      audioStatus.classList.add("live");
      audioStatus.querySelector("span:last-child").textContent = "شغال لايف — ميكس معاذ";
    }
    showToast("تم تشغيل " + vibeLabels[activeVibe]);
  } else {
    clearInterval(stepTimer);
    if (playIcon) playIcon.textContent = "▶";
    if (playText) playText.textContent = "شغّل الإيقاع";
    if (navBeatBtn) navBeatBtn.classList.remove("playing");
    if (vinylDisc) vinylDisc.classList.remove("spinning");
    if (audioStatus) {
      audioStatus.classList.remove("live");
      audioStatus.querySelector("span:last-child").textContent = "متوقف — جاهز للتشغيل";
    }
  }
}

if (navBeatBtn) navBeatBtn.addEventListener("click", togglePlayback);
if (mainPlayBtn) mainPlayBtn.addEventListener("click", togglePlayback);
if (volumeSlider) {
  volumeSlider.addEventListener("input", () => {
    if (masterGain) masterGain.gain.value = parseFloat(volumeSlider.value);
  });
}

// Equalizer bars (Vibes page)
const eqBarsContainer = document.getElementById("eqBars");
if (eqBarsContainer) {
  const barCount = window.innerWidth <= 768 ? 18 : 28;
  const eqBars = [];
  for (let i = 0; i < barCount; i++) {
    const bar = document.createElement("div");
    bar.className = "eq-bar";
    eqBarsContainer.appendChild(bar);
    eqBars.push(bar);
  }
  setInterval(() => {
    eqBars.forEach((bar, i) => {
      if (!isPlaying) {
        bar.style.height = `${14 + Math.sin(i * 0.55) * 7}%`;
        return;
      }
      const wave = Math.sin(Date.now() * 0.009 + i * 0.45) * 0.5 + 0.5;
      const boost = pulseLevel * 44;
      bar.style.height = `${Math.min(96, Math.max(15, 18 + wave * 42 + boost * (0.55 + Math.random() * 0.45)))}%`;
    });
  }, 75);
}

// Vibe mode buttons
document.querySelectorAll(".vibe-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".vibe-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeVibe = btn.dataset.vibe;
    activeBpm = parseInt(btn.dataset.bpm, 10);
    if (activeVibeLabel) activeVibeLabel.textContent = vibeLabels[activeVibe];
    currentStep = 0;
    if (isPlaying) startBeatLoop();
    showToast("تم التبديل إلى: " + vibeLabels[activeVibe]);
  });
});

// Disco light theme switcher (persisted)
const savedTheme = localStorage.getItem("moaz_disco_theme");
if (savedTheme) document.body.className = savedTheme;

document.querySelectorAll("[data-theme]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.body.className = btn.dataset.theme;
    localStorage.setItem("moaz_disco_theme", btn.dataset.theme);
    showToast("تم تغيير ألوان إضاءة الديسكو! ✨");
  });
});

// Events filter
const eventFilters = document.getElementById("eventFilters");
if (eventFilters) {
  eventFilters.querySelectorAll(".pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      eventFilters.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const filter = pill.dataset.filter;
      document.querySelectorAll(".event-card").forEach((card) => {
        card.style.display = filter === "all" || card.dataset.type === filter ? "flex" : "none";
      });
    });
  });
}

// Menu catalog & persisted quick cart
const menuGrid = document.getElementById("menuGrid");
if (menuGrid) {
  const menuData = {
    halalbar: [
      { name: "بيرا شعير كلاسيك 0.0%", price: 75, tag: "0% كحول", desc: "بيرة شعير أصلية مثلجة برغوة كثيفة وطعم غني — حلال ١٠٠٪ وخالية تماماً من الكحول." },
      { name: "بيرا تفاح أخضر فوارة", price: 85, tag: "0% كحول", desc: "مشروب شعير بنكهة التفاح الأخضر المنعش يُقدم في ماج ثلجي." },
      { name: "بيرا رمان وتوت أحمر", price: 90, tag: "الأكثر طلباً", desc: "ميكس شعير مع خلاصة الرمان والتوت البري بطعم فخم ومنعش." },
      { name: "خمر عنب أحمر حلال (فوار)", price: 145, tag: "0% كحول", desc: "عصير عنب أحمر معتّق بدون تخمير أو كحول في كأس كريستال فاخر." },
      { name: "خمر عنب أبيض سباركلينج", price: 140, tag: "0% كحول", desc: "نبيذ عنب أبيض فوار حلال بفقاعات ناعمة ولمسة كمثرى وليمون." },
      { name: "شامبانيا موآز الذهبية 0%", price: 165, tag: "سيجنتشر", desc: "زجاجة احتفالات فاخرة بنكهة الخوخ والتفاح الفوار بدون أي كحول." },
    ],
    mocktails: [
      { name: "موآز نيون موخيتو", price: 95, desc: "نعناع طازج، ليمون، شراب بلو كوراكاو بدون كحول مع دخان ثلج جاف." },
      { name: "روبي الرمان السباركلينج", price: 105, desc: "عصير رمان طبيعي مع مياه فوارة ولمسة توت أحمر وريحان." },
      { name: "صن رايز الاستوائي", price: 110, desc: "طبقات مانجو، أناناس، وبرتقال فريش بتتدرج ألوانها تحت الليزر." },
      { name: "بينك باشن فيز", price: 115, desc: "باشن فروت حامض-حلو مع ليموناضة وردية وكريم ثلج ناعم." },
      { name: "جرين إيمرالد", price: 100, desc: "تفاح أخضر وكيوي مع صودا النعناع — منعش جداً." },
      { name: "سعودي شامبين حلال", price: 120, desc: "تفاح فوار طبيعي 0% كحول مع شرائح فواكه موسمية ونعناع." },
    ],
    coffee: [
      { name: "آيس سبانش لاتيه", price: 85, desc: "إسبريسو مزدوج مع حليب مكثف بارد ورغوة ناعمة." },
      { name: "كراميل ماكياتو مثلج", price: 90, desc: "طبقات حليب، إسبريسو، وصوص كراميل محمّص." },
      { name: "هوت تشوكليت بالمارشميلو", price: 80, desc: "شوكولاتة بلجيكية غنية مع مارشميلو مشوي على الوش." },
      { name: "ماتشا لاتيه بارد", price: 105, desc: "شاي ماتشا ياباني أصلي مع حليب بارد وفانيليا خفيفة." },
      { name: "قهوة تركي سبيشال", price: 50, desc: "تحميصة معاذ الخاصة بوش غني ومظبوط على المزاج." },
      { name: "شاي كرك بالزعفران", price: 65, desc: "حليب متبل بالهيل والزعفران لطاقة السهر." },
    ],
    snacks: [
      { name: "بلاتر ناشوز الشلة", price: 195, desc: "تورتيلا مقرمشة مع صوص شيدر ساخن، هالابينو، جواكامولي وساور كريم." },
      { name: "سماش برجر موآز", price: 175, desc: "قطعتين لحم أنجوس حلال، جبنة شيدر سايحة، بصل مكرمل وصوص خاص." },
      { name: "تشيكن ستريبس بوكس", price: 160, desc: "أصابع دجاج كريسبي متبلة مع بطاطس ويدجز و٣ صوصات." },
      { name: "لوديد فرايز", price: 135, desc: "بطاطس مقرمشة مغطاة بجبنة سايحة وقطع دجاج مشوي." },
      { name: "سلايدرز ميكس (4 قطع)", price: 210, desc: "ميني برجر لحم وفراخ مثالي للمشاركة على الترابيزة." },
      { name: "حلقات بصل مقرمشة", price: 85, desc: "مع صوص رانش وباربكيو مدخن." },
    ],
    desserts: [
      { name: "مولتن كيك نيون", price: 120, desc: "كيك شوكولاتة دافي بقلب سايح مع بولة آيس كريم فانيليا." },
      { name: "وافل لوتس وكراميل", price: 115, desc: "وافل بلجيكي مقرمش مع زبدة لوتس ومكسرات محمصة." },
      { name: "تشيز كيك توت أزرق", price: 110, desc: "كريمة غنية على قاعدة بسكويت مع صوص توت طبيعي." },
      { name: "براوني ساندويتش", price: 105, desc: "براونيز شوكولاتة داكنة مع آيس كريم وصوص نوتيلا." },
      { name: "سان سباستيان", price: 130, desc: "تشيز كيك محروقة ناعمة تُقدم مع صوص شوكولاتة بلجيكية." },
      { name: "فروت سالاد بريستيج", price: 95, desc: "تشكيلة فواكه طازجة مع عسل طبيعي وآيس كريم مانجو." },
    ],
  };

  const cartCountEl = document.getElementById("cartCount");
  const cartTotalEl = document.getElementById("cartTotal");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const checkoutCartBtn = document.getElementById("checkoutCartBtn");
  const cartReceiptEl = document.getElementById("cartReceipt");

  let cart = JSON.parse(localStorage.getItem("moaz_cart") || '{"count":0,"total":0,"items":[]}');
  if (!Array.isArray(cart.items)) cart.items = [];

  function syncCartUI() {
    if (cartCountEl) cartCountEl.textContent = cart.count;
    if (cartTotalEl) cartTotalEl.textContent = cart.total;
  }
  syncCartUI();

  function renderMenu(cat) {
    const items = menuData[cat] || [];
    menuGrid.innerHTML = items
      .map(
        (item) => `
        <article class="menu-item">
          <div>
            ${item.tag ? `<span class="menu-badge-tag">${item.tag}</span>` : ""}
            <div class="menu-item-top">
              <h3>${item.name}</h3>
              <span class="menu-price">${item.price} ج.م</span>
            </div>
            <p>${item.desc}</p>
          </div>
          <button class="btn-add-item" type="button" data-name="${item.name}" data-price="${item.price}">
            + إضافة للسلة السريعة
          </button>
        </article>
      `
      )
      .join("");

    menuGrid.querySelectorAll(".btn-add-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        cart.count++;
        cart.total += parseInt(btn.dataset.price, 10);
        cart.items.push(btn.dataset.name);
        localStorage.setItem("moaz_cart", JSON.stringify(cart));
        if (cartReceiptEl) cartReceiptEl.hidden = true;
        syncCartUI();
        showToast(`تمت إضافة "${btn.dataset.name}" للسلة`);
      });
    });
  }

  renderMenu("halalbar");

  document.querySelectorAll("#menuTabs .pill").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#menuTabs .pill").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderMenu(tab.dataset.cat);
    });
  });

  if (checkoutCartBtn) {
    checkoutCartBtn.addEventListener("click", () => {
      if (cart.count === 0) {
        showToast("السلة فاضية! اختار مشروب أو سناكس الأول.");
        return;
      }
      const orderCode = "ORD-" + Math.floor(100 + Math.random() * 900);
      if (cartReceiptEl) {
        cartReceiptEl.hidden = false;
        cartReceiptEl.innerHTML = `
          <strong>تم تجهيز طلبك (${orderCode}) ✓</strong>
          <div>الأصناف (${cart.count}): ${cart.items.join(" • ")}</div>
          <div>الإجمالي: <strong>${cart.total} ج.م</strong> — اعرض الكود للبارمان</div>
        `;
      }
      showToast(`تم إرسال الطلب ${orderCode} للبار!`);
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", () => {
      cart = { count: 0, total: 0, items: [] };
      localStorage.setItem("moaz_cart", JSON.stringify(cart));
      if (cartReceiptEl) cartReceiptEl.hidden = true;
      syncCartUI();
      showToast("تم مسح السلة السريعة");
    });
  }
}

// Booking page logic & URL ?plan= prefill
const bookingForm = document.getElementById("bookingForm");
if (bookingForm) {
  const bookingDateInput = document.getElementById("bookingDate");
  const bookingPlanSelect = document.getElementById("bookingPlan");
  const todayISO = new Date().toISOString().split("T")[0];
  bookingDateInput.min = todayISO;
  bookingDateInput.value = todayISO;

  const urlPlan = new URLSearchParams(window.location.search).get("plan");
  if (urlPlan) {
    const match = Array.from(bookingPlanSelect.options).find((o) => o.value === urlPlan);
    if (match) bookingPlanSelect.value = urlPlan;
  }

  document.querySelectorAll(".select-plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      bookingPlanSelect.value = btn.dataset.plan;
      document.getElementById("bookingFormAnchor")?.scrollIntoView({ behavior: "smooth" });
      showToast("تم اختيار الباقة: " + btn.dataset.plan);
    });
  });

  const ticketCard = document.getElementById("ticketCard");
  const ticketCodeEl = document.getElementById("ticketCode");
  const ticketDetailsEl = document.getElementById("ticketDetails");
  const copyCodeBtn = document.getElementById("copyCodeBtn");
  const newBookingBtn = document.getElementById("newBookingBtn");

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("guestName").value.trim();
    const phone = document.getElementById("guestPhone").value.trim();
    const date = bookingDateInput.value;
    const count = document.getElementById("guestCount").value;
    const plan = bookingPlanSelect.value;

    const code = "MH-" + Math.floor(1000 + Math.random() * 9000);
    ticketCodeEl.textContent = code;
    ticketDetailsEl.innerHTML = `
      <div><strong>الاسم:</strong> ${name}</div>
      <div><strong>الموبايل:</strong> <span dir="ltr">${phone}</span></div>
      <div><strong>التاريخ:</strong> ${date}</div>
      <div><strong>عدد الأفراد:</strong> ${count}</div>
      <div><strong>الباقة/السهرة:</strong> ${plan}</div>
    `;
    bookingForm.hidden = true;
    ticketCard.hidden = false;
    showToast("مبروك! تذكرتك مختومة من معاذ 🎉");
  });

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(ticketCodeEl.textContent);
      showToast("تم نسخ كود الحجز: " + ticketCodeEl.textContent);
    });
  }

  if (newBookingBtn) {
    newBookingBtn.addEventListener("click", () => {
      bookingForm.reset();
      bookingDateInput.value = todayISO;
      ticketCard.hidden = true;
      bookingForm.hidden = false;
    });
  }
}
