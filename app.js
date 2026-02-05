(() => {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const debounce = (fn, delay = 220) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  };

  const nowIso = () => new Date().toISOString();
  const prettyTime = (iso) => new Date(iso).toLocaleString();

  const HISTORY_KEY = "qr_history_v1";
  const HISTORY_LIMIT = 60;


  const qrStage = $("#qrStage");
  const payloadHint = $("#payloadHint");
  const statusBadge = $("#statusBadge");

  const fgColor = $("#fgColor");
  const bgColor = $("#bgColor");
  const qrSize = $("#qrSize");
  const eccLevel = $("#eccLevel");

  const downloadPngBtn = $("#downloadPngBtn");
  const downloadJpgBtn = $("#downloadJpgBtn");
  const downloadSvgBtn = $("#downloadSvgBtn");
  const saveToHistoryBtn = $("#saveToHistoryBtn");
  const clearInputsBtn = $("#clearInputsBtn");

  const historyList = $("#historyList");
  const clearHistoryBtn = $("#clearHistoryBtn");
  const exportHistoryBtn = $("#exportHistoryBtn");
  const importHistoryInput = $("#importHistoryInput");

  const toggleThemeBtn = $("#toggleThemeBtn");
  const toggleLangBtn = $("#toggleLangBtn");


  const urlInput = $("#urlInput");
  const textInput = $("#textInput");
  const wifiSsid = $("#wifiSsid");
  const wifiSecurity = $("#wifiSecurity");
  const wifiPass = $("#wifiPass");
  const wifiHidden = $("#wifiHidden");
  const cFirst = $("#cFirst");
  const cLast = $("#cLast");
  const cPhone = $("#cPhone");
  const cEmail = $("#cEmail");
  const cOrg = $("#cOrg");
  const cWeb = $("#cWeb");
  const locLat = $("#locLat");
  const locLng = $("#locLng");
  const locLabel = $("#locLabel");
  const useMyLocationBtn = $("#useMyLocationBtn");
  const batchInput = $("#batchInput");
  const batchGenerateBtn = $("#batchGenerateBtn");
  const batchZipBtn = $("#batchZipBtn");
  const batchGrid = $("#batchGrid");
  const scanOutput = $("#scanOutput");
  const saveScanBtn = $("#saveScanBtn");

  
  let activeTab = "url";
  let lastPayload = "";
  let scanner = null;
  let batchItems = []; 
  let currentLang = localStorage.getItem("lang") || "en";

  const translations = {
    en: {
      title: "Scan me",
      subtitle: "Generate • Customize • Download • Scan • Save history",
      langBtn: "🌐 EN",
      themeBtn: "🌙 Theme",
      tabs: {
        url: "URL",
        text: "Text",
        wifi: "WiFi",
        contact: "Contact",
        location: "Location",
        batch: "Batch",
        scanner: "Scanner"
      },
      url: {
        title: "URL QR",
        label: "Website URL",
        hint: "Tip: It works even if you paste a long link."
      },
      text: {
        title: "Text QR",
        label: "Text",
        placeholder: "Write any text..."
      },
      wifi: {
        title: "WiFi QR",
        ssid: "SSID (WiFi Name)",
        security: "Security",
        noPass: "No Password",
        pass: "Password",
        hidden: "Hidden network",
        hint: "Your phone can join WiFi automatically after scanning."
      },
      contact: {
        title: "Contact (vCard)",
        first: "First Name",
        last: "Last Name",
        phone: "Phone",
        email: "Email",
        org: "Company",
        web: "Website",
        hint: "This creates a vCard that saves directly to contacts on many phones."
      },
      location: {
        title: "Location (Geo)",
        lat: "Latitude",
        lng: "Longitude",
        label: "Label (optional)",
        btn: "Use my current location",
        hint: "Opens map apps on scan. Needs GPS permission for “Use my location”."
      },
      batch: {
        title: "Batch Generation",
        label: "One item per line",
        btn: "Generate Batch",
        zip: "Download All (ZIP)"
      },
      scanner: {
        title: "QR Scanner",
        result: "Last scan",
        btn: "Save scan to history",
        hint: "Works best on HTTPS or localhost (browser camera rules).",
        placeholder: "Scanned content appears here..."
      },
      customize: {
        title: "Customize",
        fg: "Foreground",
        bg: "Background",
        size: "Size",
        ecc: "Error Correction"
      },
      preview: "Preview",
      history: "History",
      actions: {
        save: "Save to History",
        clear: "Clear Inputs",
        export: "Export",
        import: "Import",
        clearHistory: "Clear"
      },
      status: {
        ready: "Ready",
        waiting: "Waiting for input",
        generated: "Generated",
        cleared: "Cleared",
        noDownload: "Nothing to download",
        noHistory: "No history yet — generate something and save it.",
        historyExported: "History exported",
        historyImported: "History imported",
        importFailed: "Import failed",
        geoNotSupported: "Geolocation not supported",
        gettingLoc: "Getting location…",
        locFilled: "Location filled",
        locDenied: "Location permission denied",
        batchEmpty: "Batch: nothing to generate",
        batchGenerating: "Batch: generating...",
        batchReady: "Batch ready",
        zipBuilding: "Building ZIP…",
        zipDownloaded: "ZIP downloaded",
        zipFailed: "ZIP failed (try fewer items)",
        scanned: "Scanned!",
        noScan: "No scan to save",
        scanSaved: "Scan saved"
      },
      footer: "Built by Ahmed Sameh"
    },
    ar: {
      title: "إفحصني (Scan me)",
      subtitle: "توليد • تخصيص • تحميل • فحص • حفظ السجل",
      langBtn: "🌐 AR",
      themeBtn: "🌙 المظهر",
      tabs: {
        url: "رابط",
        text: "نص",
        wifi: "واي فاي",
        contact: "جهة اتصال",
        location: "موقع",
        batch: "دفعة",
        scanner: "ماسح"
      },
      url: {
        title: "رمز رابط (URL)",
        label: "رابط الموقع",
        hint: "نصيحة: يعمل حتى لو قمت بلصق رابط طويل."
      },
      text: {
        title: "رمز نصي",
        label: "النص",
        placeholder: "اكتب أي نص هنا..."
      },
      wifi: {
        title: "رمز واي فاي",
        ssid: "اسم الشبكة (SSID)",
        security: "الأمان",
        noPass: "بدون كلمة سر",
        pass: "كلمة السر",
        hidden: "شبكة مخفية",
        hint: "يمكن لهاتفك الانضمام للواي فاي تلقائياً بعد الفحص."
      },
      contact: {
        title: "جهة اتصال (vCard)",
        first: "الاسم الأول",
        last: "الاسم الأخير",
        phone: "الهاتف",
        email: "البريد الإلكتروني",
        org: "الشركة",
        web: "الموقع الإلكتروني",
        hint: "هذا ينشئ بطاقة اتصال تحفظ مباشرة في جهات الاتصال."
      },
      location: {
        title: "الموقع (Geo)",
        lat: "خط العرض",
        lng: "خط الطول",
        label: "تسمية (اختياري)",
        btn: "استخدم موقعي الحالي",
        hint: "يفتح تطبيقات الخرائط عند الفحص. يحتاج إذن الموقع."
      },
      batch: {
        title: "توليد دفعات",
        label: "عنصر واحد في كل سطر",
        btn: "توليد الدفعة",
        zip: "تحميل الكل (ZIP)"
      },
      scanner: {
        title: "ماسح الرموز",
        result: "آخر فحص",
        btn: "حفظ الفحص في السجل",
        hint: "يعمل بشكل أفضل على HTTPS أو localhost.",
        placeholder: "المحتوى الممسوح سيظهر هنا..."
      },
      customize: {
        title: "تخصيص",
        fg: "اللون الأمامي",
        bg: "اللون الخلفي",
        size: "الحجم",
        ecc: "تصحيح الأخطاء"
      },
      preview: "معاينة",
      history: "السجل",
      actions: {
        save: "حفظ في السجل",
        clear: "مسح المدخلات",
        export: "تصدير",
        import: "استيراد",
        clearHistory: "مسح"
      },
      status: {
        ready: "جاهز",
        waiting: "في انتظار المدخلات",
        generated: "تم التوليد",
        cleared: "تم المسح",
        noDownload: "لا يوجد شيء للتحميل",
        noHistory: "لا يوجد سجل بعد - قم بتوليد شيء وحفظه.",
        historyExported: "تم تصدير السجل",
        historyImported: "تم استيراد السجل",
        importFailed: "فشل الاستيراد",
        geoNotSupported: "تحديد الموقع غير مدعوم",
        gettingLoc: "جاري تحديد الموقع...",
        locFilled: "تم ملء الموقع",
        locDenied: "تم رفض إذن الموقع",
        batchEmpty: "الدفعة: لا يوجد شيء لتوليده",
        batchGenerating: "الدفعة: جاري التوليد...",
        batchReady: "الدفعة جاهزة",
        zipBuilding: "جاري بناء ملف ZIP...",
        zipDownloaded: "تم تحميل ملف ZIP",
        zipFailed: "فشل ملف ZIP (حاول تقليل العناصر)",
        scanned: "تم الفحص!",
        noScan: "لا يوجد فحص لحفظه",
        scanSaved: "تم حفظ الفحص"
      },
      footer: "تم التطوير بواسطة أحمد سامح"
    }
  };

  const applyLanguage = (lang) => {
    const t = translations[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    
    $("#mainTitle").textContent = t.title;
    $("#mainSubtitle").textContent = t.subtitle;
    $("#toggleLangBtn").textContent = t.langBtn;
    $("#toggleThemeBtn").textContent = t.themeBtn;
    
    // Tabs
    $("#tab-url-btn").textContent = t.tabs.url;
    $("#tab-text-btn").textContent = t.tabs.text;
    $("#tab-wifi-btn").textContent = t.tabs.wifi;
    $("#tab-contact-btn").textContent = t.tabs.contact;
    $("#tab-location-btn").textContent = t.tabs.location;
    $("#tab-batch-btn").textContent = t.tabs.batch;
    $("#tab-scanner-btn").textContent = t.tabs.scanner;
    
    // URL
    $("#urlTitle").textContent = t.url.title;
    $("#urlLabel").textContent = t.url.label;
    $("#urlHint").textContent = t.url.hint;
    
    // Text
    $("#textTitle").textContent = t.text.title;
    $("#textLabel").textContent = t.text.label;
    $("#textInput").placeholder = t.text.placeholder;
    
    // WiFi
    $("#wifiTitle").textContent = t.wifi.title;
    $("#wifiSsidLabel").textContent = t.wifi.ssid;
    $("#wifiSecurityLabel").textContent = t.wifi.security;
    $("#wifiNoPassOption").textContent = t.wifi.noPass;
    $("#wifiPassLabel").textContent = t.wifi.pass;
    $("#wifiHiddenLabel").textContent = t.wifi.hidden;
    $("#wifiHint").textContent = t.wifi.hint;
    
    // Contact
    $("#contactTitle").textContent = t.contact.title;
    $("#contactFirstLabel").textContent = t.contact.first;
    $("#contactLastLabel").textContent = t.contact.last;
    $("#contactPhoneLabel").textContent = t.contact.phone;
    $("#contactEmailLabel").textContent = t.contact.email;
    $("#contactOrgLabel").textContent = t.contact.org;
    $("#contactWebLabel").textContent = t.contact.web;
    $("#contactHint").textContent = t.contact.hint;
    
    // Location
    $("#locationTitle").textContent = t.location.title;
    $("#locLatLabel").textContent = t.location.lat;
    $("#locLngLabel").textContent = t.location.lng;
    $("#locLabelLabel").textContent = t.location.label;
    $("#useMyLocationBtnText").textContent = t.location.btn;
    $("#locationHint").textContent = t.location.hint;
    
    // Batch
    $("#batchTitle").textContent = t.batch.title;
    $("#batchLabel").textContent = t.batch.label;
    $("#batchGenerateBtnText").textContent = t.batch.btn;
    $("#batchZipBtnText").textContent = t.batch.zip;
    
    // Scanner
    $("#scannerTitle").textContent = t.scanner.title;
    $("#scanResultTitle").textContent = t.scanner.result;
    $("#saveScanBtnText").textContent = t.scanner.btn;
    $("#scannerHint").textContent = t.scanner.hint;
    $("#scanOutput").placeholder = t.scanner.placeholder;
    
    // Customize
    $("#customizeTitle").textContent = t.customize.title;
    $("#fgColorLabel").textContent = t.customize.fg;
    $("#bgColorLabel").textContent = t.customize.bg;
    $("#qrSizeLabel").textContent = t.customize.size;
    $("#eccLevelLabel").textContent = t.customize.ecc;
    
    // Preview & History
    $("#previewTitle").textContent = t.preview;
    $("#historyTitle").textContent = t.history;
    $("#saveToHistoryBtnText").textContent = t.actions.save;
    $("#clearInputsBtnText").textContent = t.actions.clear;
    $("#exportHistoryBtn").textContent = t.actions.export;
    $("#importLabel").textContent = t.actions.import;
    $("#clearHistoryBtn").textContent = t.actions.clearHistory;
    
    $("#footerText").textContent = t.footer;
    
    // Update status if needed
    if (statusBadge.textContent === translations.en.status.ready || statusBadge.textContent === translations.ar.status.ready) {
      setStatus(t.status.ready, "neutral");
    }
  };

  const qr = new QRCodeStyling({
    width: Number(qrSize.value),
    height: Number(qrSize.value),
    type: "svg", 
    data: "",
    margin: 10,
    qrOptions: { errorCorrectionLevel: eccLevel.value },
    dotsOptions: { color: fgColor.value, type: "rounded" },
    backgroundOptions: { color: bgColor.value }
  });


  qr.append(qrStage);


  const savedTheme = localStorage.getItem("theme") || "dark";
  if (savedTheme === "light") document.documentElement.setAttribute("data-theme", "light");

  toggleThemeBtn.addEventListener("click", () => {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (isLight) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
  });

  toggleLangBtn.addEventListener("click", () => {
    currentLang = currentLang === "en" ? "ar" : "en";
    localStorage.setItem("lang", currentLang);
    applyLanguage(currentLang);
  });

 
  $$(".tab").forEach(btn => {
    btn.addEventListener("click", () => {
      $$(".tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const tab = btn.dataset.tab;
      activeTab = tab;

      $$(".tab-pane").forEach(p => p.classList.remove("show"));
      $(`#tab-${tab}`).classList.add("show");

     
      if (tab === "scanner") startScanner();
      else stopScanner();

      
      generateFromActiveTab();
    });
  });


  const buildUrlPayload = () => (urlInput.value || "").trim();

  const buildTextPayload = () => (textInput.value || "").trim();

  const escapeWifi = (s = "") => s.replace(/([\\;,:"])/g, "\\$1");

  const buildWifiPayload = () => {
    const ssid = escapeWifi((wifiSsid.value || "").trim());
    const sec = wifiSecurity.value;
    const pass = escapeWifi((wifiPass.value || "").trim());
    const hidden = wifiHidden.checked ? "true" : "false";

    if (!ssid) return "";
    if (sec !== "nopass" && !pass) return ""; 

    return `WIFI:T:${sec};S:${ssid};P:${pass};H:${hidden};;`;
  };

  const buildVCardPayload = () => {
    const first = (cFirst.value || "").trim();
    const last = (cLast.value || "").trim();
    const phone = (cPhone.value || "").trim();
    const email = (cEmail.value || "").trim();
    const org = (cOrg.value || "").trim();
    const web = (cWeb.value || "").trim();

   
    if (![first, last, phone, email, org, web].some(Boolean)) return "";

  
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${last};${first};;;`,
      `FN:${[first, last].filter(Boolean).join(" ")}`.trim(),
      phone ? `TEL;TYPE=CELL:${phone}` : "",
      email ? `EMAIL:${email}` : "",
      org ? `ORG:${org}` : "",
      web ? `URL:${web}` : "",
      "END:VCARD"
    ].filter(Boolean);

    return lines.join("\n");
  };

  const buildLocationPayload = () => {
    const lat = String(locLat.value || "").trim();
    const lng = String(locLng.value || "").trim();
    const label = (locLabel.value || "").trim();

    if (!lat || !lng) return "";
   

    const q = label ? `?q=${lat},${lng}(${encodeURIComponent(label)})` : "";
    return `geo:${lat},${lng}${q}`;
  };

  const getActivePayload = () => {
    switch (activeTab) {
      case "url": return buildUrlPayload();
      case "text": return buildTextPayload();
      case "wifi": return buildWifiPayload();
      case "contact": return buildVCardPayload();
      case "location": return buildLocationPayload();
      case "scanner": return (scanOutput.value || "").trim();
      case "batch": return ""; 
      default: return "";
    }
  };

 
  const updateQrOptions = () => {
    qr.update({
      width: Number(qrSize.value),
      height: Number(qrSize.value),
      qrOptions: { errorCorrectionLevel: eccLevel.value },
      dotsOptions: { color: fgColor.value, type: "rounded" },
      backgroundOptions: { color: bgColor.value }
    });
  };

  const setStatus = (text, type = "neutral") => {
    statusBadge.textContent = text;
    statusBadge.style.borderColor =
      type === "ok" ? "rgba(34,197,94,0.35)" :
      type === "warn" ? "rgba(245,158,11,0.35)" :
      "var(--line)";
    statusBadge.style.background =
      type === "ok" ? "rgba(34,197,94,0.12)" :
      type === "warn" ? "rgba(245,158,11,0.12)" :
      "var(--card2)";
  };

  const animateStage = () => {
    qrStage.classList.remove("generate");
  
    void qrStage.offsetWidth;
    qrStage.classList.add("generate");
  };

  const generateFromActiveTab = () => {
    const t = translations[currentLang];
    if (activeTab === "batch") {
      if (lastPayload) {
        setStatus(t.status.ready, "neutral");
        payloadHint.textContent = t.batch.title;
      } else {
        setStatus(t.status.ready, "neutral");
        payloadHint.textContent = t.batch.title;
      }
      return;
    }

    const payload = getActivePayload();

    if (!payload) {
      qr.update({ data: "" });
      lastPayload = "";
      setStatus(t.status.waiting, "warn");
      payloadHint.textContent = t.status.waiting;
      return;
    }

    lastPayload = payload;
    qr.update({ data: payload });
    animateStage();

    setStatus(t.status.generated, "ok");
    payloadHint.textContent = payload.length > 90
      ? `Payload: ${payload.slice(0, 90)}…`
      : `Payload: ${payload}`;
  };

  const generateDebounced = debounce(generateFromActiveTab, 170);


  const bindRealtime = (...elements) => {
    elements.forEach(el => {
      el.addEventListener("input", generateDebounced);
      el.addEventListener("change", generateDebounced);
    });
  };

  bindRealtime(
    urlInput, textInput,
    wifiSsid, wifiSecurity, wifiPass, wifiHidden,
    cFirst, cLast, cPhone, cEmail, cOrg, cWeb,
    locLat, locLng, locLabel,
    scanOutput
  );

  
  [fgColor, bgColor, qrSize, eccLevel].forEach(el => {
    el.addEventListener("input", () => {
      updateQrOptions();
    
      if (lastPayload) animateStage();
    });
    el.addEventListener("change", () => {
      updateQrOptions();
      if (lastPayload) animateStage();
    });
  });

 
  const safeBaseName = () => {
    const type = activeTab.toUpperCase();
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    return `qr-${type}-${stamp}`;
  };

  const ensurePayloadOrWarn = () => {
    const payload = (activeTab === "batch") ? "" : getActivePayload();
    if (!payload) {
      setStatus(translations[currentLang].status.noDownload, "warn");
      return false;
    }
    return true;
  };

  downloadPngBtn.addEventListener("click", () => {
    if (!ensurePayloadOrWarn()) return;
    qr.download({ name: safeBaseName(), extension: "png" });
  });

  downloadJpgBtn.addEventListener("click", () => {
    if (!ensurePayloadOrWarn()) return;
    qr.download({ name: safeBaseName(), extension: "jpeg" }); 
  });

  downloadSvgBtn.addEventListener("click", () => {
    if (!ensurePayloadOrWarn()) return;
    qr.download({ name: safeBaseName(), extension: "svg" });
  });


  const loadHistory = () => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    } catch {
      return [];
    }
  };

  const saveHistory = (items) => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, HISTORY_LIMIT)));
  };

  const pushToHistory = (entry) => {
    const items = loadHistory();
    items.unshift(entry);
    saveHistory(items);
    renderHistory();
  };

  const renderHistory = () => {
    const items = loadHistory();
    if (!items.length) {
      historyList.innerHTML = `<div class="hint">${translations[currentLang].status.noHistory}</div>`;
      return;
    }

    historyList.innerHTML = "";
    items.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "history-item";
      
      const meta = document.createElement("div");
      meta.className = "history-meta";
      meta.innerHTML = `<span>${item.type}</span><span>${prettyTime(item.createdAt)}</span>`;
      
      const content = document.createElement("div");
      content.className = "small";
      content.style.wordBreak = "break-all";
      content.textContent = item.payload;
      
      const row = document.createElement("div");
      row.className = "history-actions-row";
      
      const loadBtn = document.createElement("button");
      loadBtn.className = "ghost-btn";
      loadBtn.textContent = "Load";
      loadBtn.onclick = () => {
        if (item.type === "SCAN") {
          scanOutput.value = item.payload;
          activeTab = "scanner";
          $$(".tab").forEach(b => b.classList.remove("active"));
          $("[data-tab='scanner']").classList.add("active");
          $$(".tab-pane").forEach(p => p.classList.remove("show"));
          $("#tab-scanner").classList.add("show");
        } else {
          // Simplified loading logic for demo
          textInput.value = item.payload;
          activeTab = "text";
          $$(".tab").forEach(b => b.classList.remove("active"));
          $("[data-tab='text']").classList.add("active");
          $$(".tab-pane").forEach(p => p.classList.remove("show"));
          $("#tab-text").classList.add("show");
        }
        generateFromActiveTab();
      };
      
      const delBtn = document.createElement("button");
      delBtn.className = "danger-btn";
      delBtn.textContent = "Delete";
      delBtn.onclick = () => {
        const h = loadHistory();
        h.splice(index, 1);
        saveHistory(h);
        renderHistory();
      };
      
      row.append(loadBtn, delBtn);
      card.append(meta, content, row);
      historyList.append(card);
    });
  };

  saveToHistoryBtn.addEventListener("click", () => {
    const payload = getActivePayload();
    if (!payload) return;
    pushToHistory({
      type: activeTab.toUpperCase(),
      payload,
      createdAt: nowIso()
    });
  });

  clearHistoryBtn.addEventListener("click", () => {
    if (confirm("Clear all history?")) {
      saveHistory([]);
      renderHistory();
    }
  });

  exportHistoryBtn.addEventListener("click", () => {
    const items = loadHistory();
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qr-history-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus(translations[currentLang].status.historyExported, "ok");
  });

  importHistoryInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const imported = JSON.parse(text);
      if (!Array.isArray(imported)) throw new Error("Invalid format");

      const merged = [...imported, ...loadHistory()]
        .filter(x => x && typeof x === "object" && typeof x.payload === "string")
        .slice(0, HISTORY_LIMIT);

      saveHistory(merged);
      renderHistory();
      setStatus(translations[currentLang].status.historyImported, "ok");
    } catch {
      setStatus(translations[currentLang].status.importFailed, "warn");
    } finally {
      importHistoryInput.value = "";
    }
  });


  clearInputsBtn.addEventListener("click", () => {
    urlInput.value = "";
    textInput.value = "";
    wifiSsid.value = "";
    wifiPass.value = "";
    wifiHidden.checked = false;

    cFirst.value = "";
    cLast.value = "";
    cPhone.value = "";
    cEmail.value = "";
    cOrg.value = "";
    cWeb.value = "";

    locLat.value = "";
    locLng.value = "";
    locLabel.value = "";

    batchInput.value = "";
    batchGrid.innerHTML = "";
    batchItems = [];

    scanOutput.value = "";

    generateFromActiveTab();
    setStatus(translations[currentLang].status.cleared, "neutral");
  });


  useMyLocationBtn.addEventListener("click", () => {
    const t = translations[currentLang];
    if (!navigator.geolocation) {
      setStatus(t.status.geoNotSupported, "warn");
      return;
    }

    setStatus(t.status.gettingLoc, "neutral");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        locLat.value = pos.coords.latitude.toFixed(6);
        locLng.value = pos.coords.longitude.toFixed(6);
        setStatus(t.status.locFilled, "ok");
        generateFromActiveTab();
      },
      () => setStatus(t.status.locDenied, "warn"),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });


  const makeFileSafe = (s) =>
    (s || "item")
      .toLowerCase()
      .replace(/https?:\/\//g, "")
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "item";

  batchGenerateBtn.addEventListener("click", () => {
    const t = translations[currentLang];
    const lines = (batchInput.value || "")
      .split("\n")
      .map(l => l.trim())
      .filter(Boolean);

    batchGrid.innerHTML = "";
    batchItems = [];

    if (!lines.length) {
      setStatus(t.status.batchEmpty, "warn");
      return;
    }

    setStatus(t.status.batchGenerating, "neutral");

    lines.forEach((payload, idx) => {
      const card = document.createElement("div");
      card.className = "batch-card";

      const preview = document.createElement("div");
      preview.className = "batch-preview";

      const info = document.createElement("div");
      info.className = "small";
      info.textContent = payload.length > 90 ? payload.slice(0, 90) + "…" : payload;

      const actions = document.createElement("div");
      actions.className = "downloads";

      const dlPng = document.createElement("button");
      dlPng.className = "primary-btn";
      dlPng.textContent = "PNG";

      const dlJpg = document.createElement("button");
      dlJpg.className = "ghost-btn";
      dlJpg.textContent = "JPG";

      const dlSvg = document.createElement("button");
      dlSvg.className = "ghost-btn";
      dlSvg.textContent = "SVG";

      actions.append(dlPng, dlJpg, dlSvg);

      card.append(preview, info, actions);
      batchGrid.appendChild(card);

      const qrItem = new QRCodeStyling({
        width: 210,
        height: 210,
        type: "svg",
        data: payload,
        margin: 10,
        qrOptions: { errorCorrectionLevel: eccLevel.value },
        dotsOptions: { color: fgColor.value, type: "rounded" },
        backgroundOptions: { color: bgColor.value }
      });

      qrItem.append(preview);

      const base = `batch-${idx + 1}-${makeFileSafe(payload)}`;

      dlPng.addEventListener("click", () => qrItem.download({ name: base, extension: "png" }));
      dlJpg.addEventListener("click", () => qrItem.download({ name: base, extension: "jpeg" }));
      dlSvg.addEventListener("click", () => qrItem.download({ name: base, extension: "svg" }));

      batchItems.push({ payload, qrInstance: qrItem, fileSafeName: base });
    });

    setStatus(t.status.batchReady, "ok");
  });


  batchZipBtn.addEventListener("click", async () => {
    const t = translations[currentLang];
    if (!batchItems.length) {
      setStatus(t.status.batchEmpty, "warn");
      return;
    }

    setStatus(t.status.zipBuilding, "neutral");

    try {
      const zip = new JSZip();
      const folder = zip.folder("qr-batch");

      for (const item of batchItems) {
        const blob = await item.qrInstance.getRawData("png");
        folder.file(`${item.fileSafeName}.png`, blob);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });

      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `qr-batch-${new Date().toISOString().slice(0,10)}.zip`;
      a.click();
      URL.revokeObjectURL(url);

      setStatus(t.status.zipDownloaded, "ok");
    } catch (err) {
      console.error(err);
      setStatus(t.status.zipFailed, "warn");
    }
  });


  const startScanner = () => {
    if (scanner) return;

    scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 240, height: 240 } },
       false
    );

    scanner.render((decodedText) => {
      scanOutput.value = decodedText;
      setStatus(translations[currentLang].status.scanned, "ok");
    
      lastPayload = decodedText;
      qr.update({ data: decodedText });
      animateStage();
    });
  };

  const stopScanner = async () => {
    if (!scanner) return;
    try {
      await scanner.clear();
    } catch { /* ignore */ }
    scanner = null;
    const reader = $("#reader");
    if (reader) reader.innerHTML = "";
  };

  saveScanBtn.addEventListener("click", () => {
    const payload = (scanOutput.value || "").trim();
    if (!payload) {
      setStatus(translations[currentLang].status.noScan, "warn");
      return;
    }

    pushToHistory({
      type: "SCAN",
      payload,
      createdAt: nowIso()
    });

    setStatus(translations[currentLang].status.scanSaved, "ok");
  });

  
  const init = () => {
    applyLanguage(currentLang);
    renderHistory();
    updateQrOptions();
    generateFromActiveTab();
  };

  init();
})();
