(function () {
    "use strict";

    // The layout, styles and most of this file are shared with the Beach dashboard. The data
    // underneath is this house's: Home Assistant entities named in config.js, reached through the
    // Spring proxy, and the Open-Meteo forecast Spring fetches for the configured location.
    const config = window.HA_CONFIG || {};
    const dash = config.dashboard || {};

    /* ---- Icons: small inline SVG set, swapped in for <i data-icon> placeholders ---- */
    const ICONS = {
        home: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10.5V20h5v-6h2v6h5v-9.5"/>',
        weather: '<circle cx="12" cy="9" r="3.4"/><path d="M12 2.8v1.8M12 13.6v1.8M5.5 9h1.8M16.7 9h1.8M7.4 4.4l1.3 1.3M15.6 4.4l-1.3 1.3M7.4 13.6l1.3-1.3M15.6 13.6l-1.3-1.3"/><path d="M6.5 21a3.6 3.6 0 0 1 .4-7.2 4.6 4.6 0 0 1 8.7 1.4A3.1 3.1 0 0 1 15.2 21Z"/>',
        drop: '<path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3Z"/>',
        lights: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.2 11.1c.6.5 1 1.2 1 2h4.4c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
        security: '<path d="M12 3l7 3v5c0 5-3.4 7.8-7 9-3.6-1.2-7-4-7-9V6l7-3Z"/><path d="M9 12l2 2 4-4.5"/>',
        media: '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.3v7.4l6-3.7Z"/>',
        calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8 3v4M16 3v4"/>',
        kitchen: '<path d="M7.5 10.5a4 4 0 1 1 3-6.6 4 4 0 0 1 3 0 4 4 0 1 1 3 6.6"/><path d="M7 10.5h10V17H7Z"/><path d="M7 17h10v3H7Z"/>',
        basket: '<path d="M5 9h14l-1.2 9.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 9Z"/><path d="m9 9 3-6 3 6"/><path d="M10 13v3"/><path d="M14 13v3"/>',
        timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/><path d="M9 2h6M12 2v3"/>',
        warn: '<path d="M12 3 22 20H2Z"/><path d="M12 9v5M12 17v.01"/>',
        theme: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.9-.9 1.9-1.9 0-.5-.2-.9-.5-1.2-.3-.3-.4-.7-.4-1.1 0-.9.7-1.5 1.6-1.5H16a4 4 0 0 0 4-4c0-4.6-3.9-8.3-8-8.3Z"/><circle cx="7.6" cy="10.6" r="1"/><circle cx="10.4" cy="7.4" r="1"/><circle cx="15" cy="8" r="1"/><circle cx="16.4" cy="12.2" r="1"/>',
        fan: '<path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"/><circle cx="12" cy="12" r="0.8"/>',
        camera: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 10.2 21 8v8l-5-2.2Z"/><circle cx="9" cy="12" r="2.3"/>',
        play: '<path d="M9 6.5v11l9-5.5Z"/>',
        pause: '<rect x="7.5" y="6" width="3.2" height="12" rx="1"/><rect x="13.3" y="6" width="3.2" height="12" rx="1"/>',
        prev: '<path d="M15.5 6 7 12l8.5 6Z"/><rect x="5" y="6" width="2" height="12" rx="0.6"/>',
        next: '<path d="M8.5 6 17 12l-8.5 6Z"/><rect x="17" y="6" width="2" height="12" rx="0.6"/>',
        volume: '<path d="M4 9.5v5h3.4l4.6 3.8V5.7L7.4 9.5Z"/><path d="M16.5 9.2a4 4 0 0 1 0 5.6"/>',
        chevron: '<path d="M6 15l6-6 6 6"/>',
        wind: '<path d="M3 8h10a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
        dishwasher: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 8h14"/><circle cx="12" cy="14" r="3.5"/><path d="M8 5.5h.01M11 5.5h.01"/>',
        check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
        close: '<path d="M6 6l12 12M18 6 6 18"/>',
        music: '<path d="M9 18V5.2L20 3v12.8"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="15.8" r="2.5"/>',
        coffee: '<path d="M4 9h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M17 10h1.5a2 2 0 0 1 0 4H17"/><path d="M7 4c0 1-1 1-1 2M11 4c0 1-1 1-1 2"/>',
        movie: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 6 5 10M13 6l-2 4M19 6l-2 4"/>',
        umbrella: '<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9Z"/><path d="M12 12v7a2 2 0 0 1-3.5 1.3M12 3v-1"/>',
        moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
        party: '<path d="M4 20 14 4l1.5 3L7 20Z"/><circle cx="17" cy="6" r="1"/><circle cx="19" cy="10" r="1"/><circle cx="15" cy="9" r="1"/>',
    };

    function icon(name, cls) {
        const clsAttr = cls ? ` class="${cls}"` : "";
        return `<svg${clsAttr} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
    }

    function hydrateIcons(root) {
        root.querySelectorAll("i[data-icon]").forEach((el) => {
            el.outerHTML = icon(el.dataset.icon, el.dataset.iconClass);
        });
    }

    function escapeHtml(value) {
        return String(value === null || value === undefined ? "" : value).replace(
            /[&<>"']/g,
            (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
        );
    }

    function setAll(selector, fn) {
        document.querySelectorAll(selector).forEach(fn);
    }

    /* ---- Markup built from config (the Beach server renders these; here they come from config.js) ---- */
    function buildLightsGrid() {
        const grid = document.querySelector("[data-lights-grid]");
        if (!grid) {
            return;
        }
        const fans = (dash.fanGroups || []).map((group) => {
            const lightChips = (group.lights || []).map((light, i) => `
                <span class="fan-status-chip ${i === 0 ? "chip-warm" : "chip-cool"}" data-chip="light${i}">${icon("lights")}<span>${escapeHtml(light.name)} Off</span></span>`).join("");
            return `
                <button type="button" class="card fan-card" data-fan-card="${escapeHtml(group.fanKey)}">
                    <div class="card-head">
                        <h3>${escapeHtml(group.name)}</h3>
                        <span class="icon-badge">${icon("fan")}</span>
                    </div>
                    <div class="fan-card-status">
                        <span class="fan-status-chip" data-chip="speed">${icon("fan")}<span>Off</span></span>
                        ${lightChips}
                    </div>
                </button>`;
        }).join("");
        // A toggle with `buttons` is one card with several on/off buttons (e.g. Den: Tree, Clauses).
        const toggles = (dash.lightToggles || []).map((toggle) => toggle.buttons ? `
            <div class="card fan-card">
                <div class="card-head">
                    <h3>${escapeHtml(toggle.name)}</h3>
                    <span class="icon-badge">${icon("lights")}</span>
                </div>
                <div class="fan-card-status">
                    ${toggle.buttons.map((b) => `
                    <button type="button" class="chip-btn" data-light-toggle="${escapeHtml(b.key)}" aria-pressed="false">
                        <span class="fan-status-chip" data-toggle-chip data-toggle-label="${escapeHtml(b.name)}">${icon("lights")}<span>${escapeHtml(b.name)} Off</span></span>
                        <span class="fence-status-note" data-toggle-note hidden></span>
                    </button>`).join("")}
                </div>
            </div>` : `
            <button type="button" class="card fan-card fence-card" data-light-toggle="${escapeHtml(toggle.key)}" aria-pressed="false">
                <div class="card-head">
                    <h3>${escapeHtml(toggle.name)}</h3>
                    <span class="icon-badge">${icon("lights")}</span>
                </div>
                <div class="fan-card-status">
                    <span class="fan-status-chip" data-toggle-chip>${icon("lights")}<span>Off</span></span>
                </div>
                <span class="fence-status-note" data-toggle-note hidden></span>
            </button>`).join("");
        grid.innerHTML = fans + toggles;
    }

    function buildTimerWheels() {
        document.querySelectorAll("[data-timer-wheel]").forEach((wheel) => {
            const count = Number(wheel.dataset.count) || 60;
            const padded = wheel.hasAttribute("data-padded");
            let items = "";
            for (let i = 0; i < count; i++) {
                items += `<div class="timer-wheel-item">${padded ? String(i).padStart(2, "0") : i}</div>`;
            }
            wheel.innerHTML = `<div class="timer-wheel-spacer"></div>${items}<div class="timer-wheel-spacer"></div>`;
        });
    }

    const THEMES = [
        ["auto", "Automatic", "Picks the theme for the time of year (dates are in config.js)"],
        ["dusk", "Dusk"], ["night", "Night"],
        ["christmas", "Christmas"], ["halloween", "Halloween"], ["fireworks", "4th of July"], ["valentine", "Valentine's"],
        ["autumn", "Autumn"], ["spring", "Spring"], ["summer", "Summer Night"], ["newyear", "New Year's"],
        ["live", "Live", "Colors shift automatically through the day"],
    ];

    function buildThemeGrid() {
        const grid = document.querySelector("[data-theme-grid]");
        if (!grid) {
            return;
        }
        grid.innerHTML = THEMES.map(([key, label, title]) => `
            <button type="button" class="theme-swatch${key === "auto" ? " is-selected" : ""}" data-theme-choice="${key}"${title ? ` title="${escapeHtml(title)}"` : ""}>
                <span class="swatch-preview" data-theme="${key}" style="background:${key === "auto"
                    ? "linear-gradient(90deg,#0f4f72,#3d1020,#ff8a1f,#ff4b5c,#ff6fa3,#2a6f55,#ffd24a)"
                    : "linear-gradient(135deg,var(--bg-a),var(--bg-c) 55%,var(--sand))"}"></span>
                <span class="swatch-name">${label}<span class="swatch-check">${icon("check")}</span></span>
            </button>`).join("");
    }

    hydrateIcons(document);
    buildLightsGrid();
    buildTimerWheels();
    buildThemeGrid();

    /* ---- Home Assistant, through the Spring proxy ---- */
    function entityId(key) {
        return config.entities ? config.entities[key] : null;
    }

    function toProxyPath(path) {
        return path.replace(/^\/api\//, "/");
    }

    async function haGet(path) {
        if (!config.apiBaseUrl) {
            throw new Error("Home Assistant API not configured");
        }
        const res = await fetch(`${config.apiBaseUrl}${toProxyPath(path)}`);
        if (!res.ok) {
            throw new Error(`Home Assistant request failed: ${res.status}`);
        }
        return res.json();
    }

    async function haPost(path, body) {
        if (!config.apiBaseUrl) {
            return null;
        }
        const res = await fetch(`${config.apiBaseUrl}${toProxyPath(path)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        if (!res.ok) {
            throw new Error(`Home Assistant request failed: ${res.status}`);
        }
        return res.json();
    }

    // One state per key, null when the entity is missing, unplugged or Home Assistant is down.
    async function getStates(keys) {
        return Promise.all(keys.map(async (key) => {
            const id = entityId(key);
            if (!id) {
                return null;
            }
            try {
                return await haGet(`/api/states/${encodeURIComponent(id)}`);
            } catch (err) {
                return null;
            }
        }));
    }

    function isAvailable(state) {
        return Boolean(state) && !["unavailable", "unknown"].includes(state.state);
    }

    /* ---- Tab routing ---- */
    const pages = [...document.querySelectorAll("[data-page]")];
    const navItems = [...document.querySelectorAll("[data-target]")];
    const navRail = document.querySelector("[data-nav-rail]");
    const navIndicator = document.querySelector("[data-nav-indicator]");

    function moveIndicator(pageName) {
        if (!navRail || !navIndicator) {
            return;
        }
        const activeItem = navRail.querySelector(`.nav-item[data-target="${pageName}"]`);
        if (!activeItem) {
            navIndicator.style.opacity = "0";
            return;
        }
        navIndicator.style.opacity = "1";
        navIndicator.style.transform = `translateY(${activeItem.offsetTop}px)`;
        navIndicator.style.height = `${activeItem.offsetHeight}px`;
    }

    let lastHourly = [];
    let lastDaily = [];
    let cameraViewerKey = null;
    let cameraViewerTimer = null;
    let lightsPollTimer = null;
    let kitchenPollTimer = null;
    let groceryPollTimer = null;
    const LIGHTS_POLL_MS = 5000;
    const KITCHEN_POLL_MS = 30000;

    function showPage(name) {
        const pageName = pages.some((page) => page.dataset.page === name) ? name : "home";
        pages.forEach((page) => page.classList.toggle("is-active", page.dataset.page === pageName));
        navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.target === pageName));
        moveIndicator(pageName);
        if (pageName === "weather") {
            if (!radarMap) {
                initRadar();
            } else {
                setTimeout(() => radarMap.invalidateSize(), 50);
            }
        }
        if (pageName === "home" || pageName === "weather") {
            renderChart(lastHourly);
        }
        if (pageName === "security") {
            refreshCameraSnapshots();
        } else {
            closeCameraViewer();
        }
        if (pageName === "lights") {
            startLightsPolling();
        } else {
            stopLightsPolling();
        }
        if (pageName === "kitchen") {
            startKitchenPolling();
        } else {
            stopKitchenPolling();
        }
        if (pageName === "grocery") {
            startGroceryPolling();
        } else {
            stopGroceryPolling();
        }
        if (location.hash.slice(1) !== pageName) {
            history.replaceState(null, "", "#" + pageName);
        }
    }

    navItems.forEach((item) => {
        item.addEventListener("click", () => showPage(item.dataset.target));
        if (item.getAttribute("role") === "button") {
            item.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    showPage(item.dataset.target);
                }
            });
        }
    });

    /* ---- Rain radar (Leaflet + LibreWXR radar/nowcast) ----
       Centred on the forecast grid point Open-Meteo reports back, so config.js still carries no
       coordinates. Until the first forecast arrives the map sits on a wide default view. */
    const RADAR_REFRESH_MS = 5 * 60 * 1000;
    const RADAR_FRAME_MS = 400;
    const RADAR_FADE_MS = 180;
    const RADAR_PLAY_ICON = icon("play");
    const RADAR_PAUSE_ICON = icon("pause");
    let radarAutoPlayPending = true;
    let radarMap = null;
    let radarMarker = null;
    let radarCenter = null;
    let radarHost = "https://api.librewxr.net";
    let radarFrames = [];
    let radarPastCount = 0;
    let radarFrameIndex = 0;
    let radarPlaying = false;
    let radarTimer = null;
    const radarLayerCache = new Map();

    function radarLayerFor(frame) {
        let layer = radarLayerCache.get(frame.path);
        if (!layer) {
            layer = L.tileLayer(`${radarHost}${frame.path}/256/{z}/{x}/{y}/6/1_1.png`, { opacity: 0 });
            layer.addTo(radarMap);
            radarLayerCache.set(frame.path, layer);
        }
        return layer;
    }

    function pruneRadarLayerCache() {
        const validPaths = new Set(radarFrames.map((f) => f.path));
        radarLayerCache.forEach((layer, path) => {
            if (!validPaths.has(path)) {
                radarMap.removeLayer(layer);
                radarLayerCache.delete(path);
            }
        });
    }

    function preloadRadarFrames() {
        radarFrames.forEach((frame) => radarLayerFor(frame));
    }

    let radarSliderAnim = null;
    function animateSliderTo(slider, target, duration) {
        if (!slider) {
            return;
        }
        const start = parseFloat(slider.value);
        if (radarSliderAnim) {
            cancelAnimationFrame(radarSliderAnim);
            radarSliderAnim = null;
        }
        if (!isFinite(start) || start === target) {
            slider.value = String(target);
            return;
        }
        const startTime = performance.now();
        const step = (now) => {
            const t = Math.min(1, (now - startTime) / duration);
            slider.value = String(start + (target - start) * t);
            if (t < 1) {
                radarSliderAnim = requestAnimationFrame(step);
            } else {
                slider.value = String(target);
                radarSliderAnim = null;
            }
        };
        radarSliderAnim = requestAnimationFrame(step);
    }

    function placeRadarCenter() {
        if (!radarMap || !radarCenter) {
            return;
        }
        radarMap.setView(radarCenter, 7);
        if (!radarMarker) {
            radarMarker = L.circleMarker(radarCenter, {
                radius: 6,
                color: "#75d4f2",
                fillColor: "#75d4f2",
                fillOpacity: 1,
                weight: 2,
            }).addTo(radarMap);
        } else {
            radarMarker.setLatLng(radarCenter);
        }
    }

    function initRadar() {
        const container = document.querySelector("[data-radar-map]");
        if (!container || typeof L === "undefined" || radarMap) {
            return;
        }
        radarMap = L.map(container, { zoomControl: false, attributionControl: false }).setView([39.5, -98.35], 4);
        L.tileLayer("https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap, &copy; CARTO",
            maxZoom: 19,
        }).addTo(radarMap);
        placeRadarCenter();

        const playBtn = document.querySelector("[data-radar-play]");
        if (playBtn) {
            playBtn.addEventListener("click", toggleRadarPlay);
        }
        const slider = document.querySelector("[data-radar-slider]");
        if (slider) {
            slider.addEventListener("input", () => {
                stopRadarPlayback();
                showRadarFrame(Math.round(parseFloat(slider.value)));
            });
        }

        loadRadarFrames();
        setInterval(loadRadarFrames, RADAR_REFRESH_MS);
    }

    function loadRadarFrames() {
        if (!radarMap || !config.radarApiUrl) {
            return;
        }
        fetch(config.radarApiUrl)
            .then((res) => res.json())
            .then((data) => {
                radarHost = data.host || radarHost;
                const past = (data.radar && data.radar.past) || [];
                const nowcast = (data.radar && data.radar.nowcast) || [];
                radarFrames = [...past, ...nowcast];
                radarPastCount = past.length;
                pruneRadarLayerCache();
                if (radarFrames.length === 0) {
                    setAll("[data-radar-time]", (el) => { el.textContent = "Radar unavailable"; });
                    return;
                }
                const slider = document.querySelector("[data-radar-slider]");
                if (slider) {
                    slider.max = String(radarFrames.length - 1);
                }
                showRadarFrame(radarPastCount > 0 ? radarPastCount - 1 : radarFrames.length - 1);
                setTimeout(() => radarMap.invalidateSize(), 50);
                preloadRadarFrames();
                if (radarAutoPlayPending) {
                    radarAutoPlayPending = false;
                    toggleRadarPlay();
                }
            })
            .catch(() => {
                setAll("[data-radar-time]", (el) => { el.textContent = "Radar unavailable"; });
            });
    }

    function showRadarFrame(index, syncSlider) {
        if (!radarMap || !radarFrames[index]) {
            return;
        }
        const previousFrame = radarFrames[radarFrameIndex];
        radarFrameIndex = index;
        const frame = radarFrames[index];

        radarLayerFor(frame).setOpacity(0.65);
        if (previousFrame && previousFrame.path !== frame.path) {
            const prevLayer = radarLayerCache.get(previousFrame.path);
            if (prevLayer) {
                prevLayer.setOpacity(0);
            }
        }

        if (syncSlider !== false) {
            const slider = document.querySelector("[data-radar-slider]");
            if (slider) {
                slider.value = String(index);
            }
        }

        const label = new Date(frame.time * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
        setAll("[data-radar-time]", (el) => { el.textContent = label; });
    }

    function stopRadarPlayback() {
        radarPlaying = false;
        clearInterval(radarTimer);
        const btn = document.querySelector("[data-radar-play]");
        if (btn) {
            btn.classList.remove("is-playing");
            btn.innerHTML = RADAR_PLAY_ICON;
        }
    }

    function toggleRadarPlay() {
        radarPlaying = !radarPlaying;
        const btn = document.querySelector("[data-radar-play]");
        if (btn) {
            btn.classList.toggle("is-playing", radarPlaying);
            btn.innerHTML = radarPlaying ? RADAR_PAUSE_ICON : RADAR_PLAY_ICON;
        }
        if (radarPlaying) {
            radarTimer = setInterval(() => {
                const nextIndex = (radarFrameIndex + 1) % radarFrames.length;
                showRadarFrame(nextIndex, false);
                animateSliderTo(document.querySelector("[data-radar-slider]"), nextIndex, RADAR_FADE_MS);
            }, RADAR_FRAME_MS);
        } else {
            clearInterval(radarTimer);
        }
    }

    /* ---- Live clock, date ---- */
    const clockEl = document.querySelector("[data-clock]");
    const dateEl = document.querySelector("[data-date]");

    function tick() {
        const now = new Date();
        if (clockEl) {
            clockEl.textContent = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
        }
        if (dateEl) {
            dateEl.textContent = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
        }
    }

    /* ---- Trash and recycling nights, flagged on the sun arc card ---- */
    const binSchedule = {
        trashDays: [0, 3], // Sunday and Wednesday nights.
        recyclingDay: 2, // Tuesday night.
        recyclingAnchorDate: [2026, 3, 28], // Every other Tuesday, counted from 28 April 2026.
    };

    function binsTonight(date) {
        const day = date.getDay();
        const bins = [];
        if (binSchedule.trashDays.includes(day)) {
            bins.push("Trash");
        }
        if (day === binSchedule.recyclingDay) {
            const [y, m, d] = binSchedule.recyclingAnchorDate;
            const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
            const weeks = Math.round((today - new Date(y, m, d)) / (7 * 86400000));
            if (weeks % 2 === 0) {
                bins.push("Recycling");
            }
        }
        return bins;
    }

    function renderBinAlert() {
        const bins = binsTonight(new Date());
        setAll("[data-bin-alert]", (el) => {
            el.hidden = bins.length === 0;
            if (bins.length) {
                el.innerHTML = `<span class="bin-alert-icon">${bins.includes("Recycling") ? "♻️" : "🗑️"}</span>` +
                    `<span><span class="bin-alert-label">Tonight</span>Take out the ${bins.join(" + ").toLowerCase()}</span>`;
            }
        });
    }

    function tickAll() {
        tick();
        renderBinAlert();
    }

    tickAll();
    setInterval(tickAll, 15000);

    /* ---- Live theme (continuous time-of-day color drift) ---- */
    const LIVE_VAR_NAMES = [
        "ink", "muted", "line", "surface", "surface-strong", "surface-soft", "page",
        "accent", "accent-ink", "accent-soft", "sand", "bg-a", "bg-b", "bg-c", "bg-d",
    ];

    const LIVE_STOPS = [
        { time: 120, vars: { // 02:00 deep night
            ink: [216, 212, 204, 1], muted: [100, 96, 88, 1], line: [170, 145, 110, 0.09],
            surface: [7, 6, 9, 0.92], "surface-strong": [13, 11, 15, 0.96], "surface-soft": [9, 8, 11, 0.68],
            page: [3, 3, 5, 1], accent: [120, 95, 66, 1], "accent-ink": [20, 13, 7, 1], "accent-soft": [120, 95, 66, 0.1],
            sand: [95, 80, 60, 1], "bg-a": [2, 2, 4, 1], "bg-b": [8, 7, 11, 1], "bg-c": [14, 11, 9, 1], "bg-d": [5, 4, 8, 1],
        } },
        { time: 330, vars: { // 05:30 pre-dawn
            ink: [224, 235, 242, 1], muted: [117, 140, 155, 1], line: [140, 180, 205, 0.13],
            surface: [9, 19, 31, 0.86], "surface-strong": [15, 31, 47, 0.94], "surface-soft": [11, 23, 35, 0.6],
            page: [5, 14, 24, 1], accent: [95, 140, 168, 1], "accent-ink": [9, 25, 36, 1], "accent-soft": [95, 140, 168, 0.13],
            sand: [140, 148, 120, 1], "bg-a": [4, 11, 20, 1], "bg-b": [11, 28, 42, 1], "bg-c": [20, 45, 62, 1], "bg-d": [9, 23, 36, 1],
        } },
        { time: 450, vars: { // 07:30 morning
            ink: [240, 250, 255, 1], muted: [168, 201, 216, 1], line: [150, 205, 230, 0.2],
            surface: [13, 42, 66, 0.78], "surface-strong": [20, 62, 90, 0.9], "surface-soft": [13, 46, 70, 0.52],
            page: [9, 32, 50, 1], accent: [120, 205, 238, 1], "accent-ink": [8, 32, 46, 1], "accent-soft": [120, 205, 238, 0.17],
            sand: [231, 216, 163, 1], "bg-a": [8, 28, 46, 1], "bg-b": [16, 52, 76, 1], "bg-c": [48, 112, 140, 1], "bg-d": [14, 50, 74, 1],
        } },
        { time: 720, vars: { // 12:00 midday
            ink: [244, 252, 255, 1], muted: [176, 220, 232, 1], line: [150, 220, 238, 0.2],
            surface: [10, 40, 62, 0.76], "surface-strong": [16, 60, 86, 0.88], "surface-soft": [10, 45, 68, 0.5],
            page: [10, 38, 58, 1], accent: [110, 210, 240, 1], "accent-ink": [7, 34, 48, 1], "accent-soft": [110, 210, 240, 0.18],
            sand: [240, 224, 168, 1], "bg-a": [9, 32, 52, 1], "bg-b": [18, 58, 82, 1], "bg-c": [54, 130, 155, 1], "bg-d": [16, 56, 80, 1],
        } },
        { time: 1020, vars: { // 17:00 late afternoon
            ink: [250, 248, 242, 1], muted: [198, 196, 168, 1], line: [220, 205, 150, 0.2],
            surface: [26, 32, 40, 0.78], "surface-strong": [38, 46, 54, 0.9], "surface-soft": [26, 32, 40, 0.54],
            page: [18, 22, 28, 1], accent: [235, 190, 110, 1], "accent-ink": [30, 20, 6, 1], "accent-soft": [235, 190, 110, 0.18],
            sand: [240, 200, 130, 1], "bg-a": [14, 18, 26, 1], "bg-b": [46, 44, 44, 1], "bg-c": [120, 90, 60, 1], "bg-d": [44, 36, 40, 1],
        } },
        { time: 1110, vars: { // 18:30 early sunset
            ink: [255, 244, 236, 1], muted: [224, 180, 158, 1], line: [255, 178, 130, 0.2],
            surface: [38, 20, 32, 0.82], "surface-strong": [60, 28, 42, 0.92], "surface-soft": [38, 20, 32, 0.56],
            page: [30, 16, 26, 1], accent: [255, 140, 92, 1], "accent-ink": [44, 17, 7, 1], "accent-soft": [255, 140, 92, 0.18],
            sand: [242, 178, 90, 1], "bg-a": [24, 14, 32, 1], "bg-b": [70, 32, 55, 1], "bg-c": [170, 75, 45, 1], "bg-d": [78, 32, 55, 1],
        } },
        { time: 1200, vars: { // 20:00 sunset peak
            ink: [255, 243, 236, 1], muted: [224, 185, 168, 1], line: [255, 178, 130, 0.2],
            surface: [38, 18, 30, 0.82], "surface-strong": [63, 27, 40, 0.94], "surface-soft": [38, 18, 30, 0.58],
            page: [36, 19, 31, 1], accent: [255, 138, 92, 1], "accent-ink": [47, 18, 6, 1], "accent-soft": [255, 138, 92, 0.18],
            sand: [242, 178, 90, 1], "bg-a": [28, 16, 48, 1], "bg-b": [74, 31, 61, 1], "bg-c": [179, 80, 47, 1], "bg-d": [92, 36, 64, 1],
        } },
        { time: 1290, vars: { // 21:30 dusk
            ink: [238, 225, 222, 1], muted: [150, 128, 120, 1], line: [200, 150, 120, 0.16],
            surface: [22, 15, 20, 0.86], "surface-strong": [35, 22, 28, 0.94], "surface-soft": [24, 16, 21, 0.62],
            page: [14, 9, 14, 1], accent: [200, 120, 90, 1], "accent-ink": [30, 13, 8, 1], "accent-soft": [200, 120, 90, 0.15],
            sand: [180, 130, 80, 1], "bg-a": [10, 7, 14, 1], "bg-b": [35, 18, 32, 1], "bg-c": [75, 42, 38, 1], "bg-d": [25, 14, 26, 1],
        } },
        { time: 1380, vars: { // 23:00 night settling
            ink: [224, 218, 206, 1], muted: [120, 112, 100, 1], line: [190, 160, 120, 0.12],
            surface: [12, 10, 14, 0.9], "surface-strong": [20, 16, 20, 0.95], "surface-soft": [14, 12, 16, 0.65],
            page: [5, 4, 7, 1], accent: [150, 105, 66, 1], "accent-ink": [22, 14, 8, 1], "accent-soft": [150, 105, 66, 0.12],
            sand: [110, 88, 62, 1], "bg-a": [3, 3, 5, 1], "bg-b": [11, 9, 14, 1], "bg-c": [18, 13, 10, 1], "bg-d": [7, 6, 10, 1],
        } },
    ];

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function formatLiveColor(c) {
        const r = Math.round(c[0]);
        const g = Math.round(c[1]);
        const b = Math.round(c[2]);
        return c[3] >= 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${c[3].toFixed(2)})`;
    }

    function applyLiveTheme() {
        const now = new Date();
        const minutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

        let from = LIVE_STOPS[LIVE_STOPS.length - 1];
        let to = LIVE_STOPS[0];
        let span = 1440 - from.time + to.time;
        let elapsed = minutes >= from.time ? minutes - from.time : minutes + 1440 - from.time;

        for (let i = 0; i < LIVE_STOPS.length - 1; i++) {
            if (minutes >= LIVE_STOPS[i].time && minutes < LIVE_STOPS[i + 1].time) {
                from = LIVE_STOPS[i];
                to = LIVE_STOPS[i + 1];
                span = to.time - from.time;
                elapsed = minutes - from.time;
                break;
            }
        }

        const t = span > 0 ? elapsed / span : 0;
        const root = document.documentElement.style;
        LIVE_VAR_NAMES.forEach((name) => {
            const a = from.vars[name];
            const b = to.vars[name];
            const mixed = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
            root.setProperty(`--${name}`, formatLiveColor(mixed));
        });
    }

    function clearLiveTheme() {
        const root = document.documentElement.style;
        LIVE_VAR_NAMES.forEach((name) => root.removeProperty(`--${name}`));
    }

    /* ---- Theme switcher ---- */
    const THEME_KEY = "dashboard-theme";
    const swatches = [...document.querySelectorAll("[data-theme-choice]")];
    let liveThemeTimer = null;

    function readStorage(key) {
        try {
            return localStorage.getItem(key);
        } catch (err) {
            return null;
        }
    }

    function writeStorage(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (err) {
            // Storage unavailable; the choice just won't survive a reload.
        }
    }

    /* ---- Time of day for the seasonal themes: every theme except Live dims and warms through the day ---- */
    // [minute of day, brightness]: full colour around midday, down to about a third in the small hours.
    const SHADE_STOPS = [
        [120, 0.34], [330, 0.5], [450, 0.85], [720, 1], [1020, 0.95], [1110, 0.88], [1200, 0.82], [1290, 0.62], [1380, 0.44],
    ];
    const SHADE_DIM_ONLY = ["ink", "muted", "accent", "accent-soft", "sand", "line"];

    function parseColor(text) {
        const s = text.trim();
        let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
        if (m) {
            const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
            return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
        }
        m = s.match(/^rgba?\(([^)]+)\)$/i);
        if (m) {
            const p = m[1].split(",").map((v) => parseFloat(v));
            return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
        }
        return null;
    }

    function shadeBrightness(minutes) {
        const n = SHADE_STOPS.length;
        for (let i = 0; i < n; i++) {
            const [t0, b0] = SHADE_STOPS[i];
            const [t1, b1] = SHADE_STOPS[(i + 1) % n];
            const end = i + 1 < n ? t1 : t1 + 1440;
            const m = minutes >= t0 ? minutes : minutes + 1440;
            if (m >= t0 && m < end) {
                return lerp(b0, b1, (m - t0) / (end - t0));
            }
        }
        return 1;
    }

    // Warm cast around sunrise (~07:00) and sunset (~19:30), 0 to 1.
    function shadeWarmth(minutes) {
        return Math.max(0, 1 - Math.abs(minutes - 420) / 90, 1 - Math.abs(minutes - 1170) / 90);
    }

    function applyShade() {
        const root = document.documentElement;
        LIVE_VAR_NAMES.forEach((name) => root.style.removeProperty(`--${name}`));
        const now = new Date();
        const minutes = now.getHours() * 60 + now.getMinutes();
        const b = shadeBrightness(minutes);
        const warm = shadeWarmth(minutes);
        const cs = getComputedStyle(root);
        LIVE_VAR_NAMES.forEach((name) => {
            const base = parseColor(cs.getPropertyValue(`--${name}`));
            if (!base || name === "accent-ink") {
                return;
            }
            let k = b;
            if (name === "ink") k = 0.8 + 0.2 * b;
            else if (name === "muted") k = 0.72 + 0.28 * b;
            else if (name === "accent" || name === "accent-soft") k = 0.55 + 0.45 * b;
            else if (name === "sand") k = 0.5 + 0.5 * b;
            else if (name === "line") k = 0.6 + 0.4 * b;
            const tint = SHADE_DIM_ONLY.includes(name) ? 0 : warm;
            const mixed = [
                Math.min(255, base[0] * k * (1 + 0.08 * tint)),
                base[1] * k,
                base[2] * k * (1 - 0.1 * tint),
                base[3],
            ];
            root.style.setProperty(`--${name}`, formatLiveColor(mixed));
        });
        // Decorations fade with the light.
        root.style.setProperty("--fx-opacity", (0.35 + 0.65 * b).toFixed(3));
    }

    /* ---- Which theme "Automatic" picks today ---- */
    function scheduledTheme(date) {
        const md = (date.getMonth() + 1) * 100 + date.getDate();
        const toNumber = (text) => {
            const [m, d] = text.split("-").map(Number);
            return m * 100 + d;
        };
        for (const rule of dash.themeSchedule || []) {
            const from = toNumber(rule.from);
            const to = toNumber(rule.to);
            const inside = from <= to ? md >= from && md <= to : md >= from || md <= to;
            if (inside) {
                return rule.theme;
            }
        }
        return dash.defaultTheme || "dusk";
    }

    let themeChoice = "auto";
    let effectiveTheme = null;

    function applyTheme(choice, persist) {
        themeChoice = choice;
        const theme = choice === "auto" ? scheduledTheme(new Date()) : choice;
        effectiveTheme = theme;

        if (liveThemeTimer) {
            clearInterval(liveThemeTimer);
            liveThemeTimer = null;
        }
        clearLiveTheme();

        if (theme === "dusk") {
            document.documentElement.removeAttribute("data-theme");
        } else {
            document.documentElement.setAttribute("data-theme", theme);
        }

        if (window.ThemeFx) {
            window.ThemeFx.apply(theme);
        }

        if (theme === "live") {
            document.documentElement.style.removeProperty("--fx-opacity");
            applyLiveTheme();
            liveThemeTimer = setInterval(applyLiveTheme, 12000);
        } else {
            applyShade();
        }

        swatches.forEach((swatch) => swatch.classList.toggle("is-selected", swatch.dataset.themeChoice === choice));
        if (persist) {
            writeStorage(THEME_KEY, choice);
        }
    }

    /* ---- Decoration toggles (remembered on this device, whatever the theme) ---- */
    const FX_OPTIONS = { particles: "fx-no-particles", garland: "fx-no-garland", border: "fx-no-border" };

    function applyFxOptions() {
        Object.keys(FX_OPTIONS).forEach((name) => {
            const on = readStorage(`dashboard-fx-${name}`) !== "off";
            document.documentElement.classList.toggle(FX_OPTIONS[name], !on);
            document.querySelectorAll(`[data-fx-toggle="${name}"]`).forEach((btn) => btn.setAttribute("aria-checked", String(on)));
            if (name === "particles" && window.ThemeFx) {
                window.ThemeFx.setParticles(on);
            }
        });
    }

    document.querySelectorAll("[data-fx-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const key = `dashboard-fx-${btn.dataset.fxToggle}`;
            writeStorage(key, readStorage(key) === "off" ? "on" : "off");
            applyFxOptions();
        });
    });

    applyFxOptions();

    const savedTheme = readStorage(THEME_KEY);
    applyTheme(savedTheme && THEMES.some(([key]) => key === savedTheme) ? savedTheme : "auto", false);

    swatches.forEach((swatch) => {
        swatch.addEventListener("click", () => applyTheme(swatch.dataset.themeChoice, true));
    });

    // The dashboard runs all day: keep the shade current, and let Automatic roll over at midnight.
    setInterval(() => {
        if (themeChoice === "auto" && scheduledTheme(new Date()) !== effectiveTheme) {
            applyTheme("auto", false);
        } else if (effectiveTheme !== "live") {
            applyShade();
        }
    }, 60 * 1000);

    /* ---- Sliders with live value readout ---- */
    document.querySelectorAll("[data-slider]").forEach((slider) => {
        const output = document.querySelector(`[data-slider-value="${slider.dataset.slider}"]`);
        if (!output) return;
        const unit = output.dataset.unit || "";
        const render = () => { output.textContent = slider.value + unit; };
        slider.addEventListener("input", render);
        render();
    });

    /* ---- Simple toggle buttons ---- */
    document.querySelectorAll("[data-toggle-active]").forEach((btn) => {
        btn.addEventListener("click", () => btn.classList.toggle("is-active"));
    });

    document.querySelectorAll("[data-play-pause]").forEach((btn) => {
        btn.addEventListener("click", () => btn.classList.toggle("is-playing"));
    });

    /* ---- Modal ---- */
    function openModal(title, bodyHtml, variant) {
        const modal = document.querySelector("[data-modal]");
        const titleEl = document.querySelector("[data-modal-title]");
        const bodyEl = document.querySelector("[data-modal-body]");
        const card = modal ? modal.querySelector(".modal-card") : null;
        if (!modal || !titleEl || !bodyEl) {
            return;
        }
        titleEl.textContent = title;
        bodyEl.innerHTML = bodyHtml;
        if (card) {
            card.classList.toggle("is-wide", variant === "is-wide");
        }
        modal.hidden = false;
    }

    function closeModal() {
        const modal = document.querySelector("[data-modal]");
        if (modal) {
            modal.hidden = true;
        }
        openFanId = null;
    }

    document.querySelectorAll("[data-modal-close]").forEach((el) => {
        el.addEventListener("click", closeModal);
    });

    /* ---- Ceiling fans: fan speed plus its two lights, backed by Home Assistant ---- */
    const FAN_STATE = {};
    let openFanId = null;

    (dash.fanGroups || []).forEach((group) => {
        FAN_STATE[group.fanKey] = {
            name: group.name,
            speed: 0,
            step: 10,
            lights: (group.lights || []).map((light) => ({ key: light.key, name: light.name, value: 0 })),
        };
        const card = document.querySelector(`[data-fan-card="${group.fanKey}"]`);
        if (card) {
            card.addEventListener("click", () => openFanModal(group.fanKey));
        }
    });

    function fanPercent(state) {
        if (!state || state.state !== "on") {
            return 0;
        }
        const pct = Number(state.attributes && state.attributes.percentage);
        return Number.isFinite(pct) ? Math.round(pct) : 100;
    }

    function lightPercent(state) {
        if (!state || state.state !== "on") {
            return 0;
        }
        const brightness = Number(state.attributes && state.attributes.brightness);
        return Number.isFinite(brightness) ? Math.max(1, Math.round((brightness / 255) * 100)) : 100;
    }

    async function loadFanStates() {
        await Promise.all(Object.entries(FAN_STATE).map(async ([id, fan]) => {
            const [fanState, ...lightStates] = await getStates([id, ...fan.lights.map((l) => l.key)]);
            // While a fan's modal is open the sliders are the truth; a poll landing mid-drag
            // would yank them back to Home Assistant's slightly older value.
            if (openFanId === id) {
                return;
            }
            fan.speed = fanPercent(fanState);
            const step = Number(fanState && fanState.attributes && fanState.attributes.percentage_step);
            fan.step = Number.isFinite(step) && step > 0 ? step : 10;
            fan.lights.forEach((light, i) => { light.value = lightPercent(lightStates[i]); });
            syncFanCard(id);
        }));
    }

    function sendFanSpeed(id, value) {
        const fanId = entityId(id);
        if (!fanId) {
            return;
        }
        const fan = FAN_STATE[id];
        const call = value <= 0
            ? haPost("/api/services/fan/turn_off", { entity_id: fanId })
            : haPost("/api/services/fan/turn_on", {
                entity_id: fanId,
                percentage: Math.min(100, Math.max(fan.step, Math.round(value / fan.step) * fan.step)),
            });
        call.catch(() => {});
    }

    function sendLightLevel(key, value) {
        const lightId = entityId(key);
        if (!lightId) {
            return;
        }
        const call = value <= 0
            ? haPost("/api/services/light/turn_off", { entity_id: lightId })
            : haPost("/api/services/light/turn_on", { entity_id: lightId, brightness_pct: value });
        call.catch(() => {});
    }

    // Fires on the leading edge (instant if idle), then at most once per `wait` while calls keep
    // coming in, and always finishes with one trailing call so the final value is never dropped.
    function throttleTrailing(fn, wait) {
        let lastCall = 0;
        let timer = null;
        let pendingArgs = null;
        return (...args) => {
            pendingArgs = args;
            const now = Date.now();
            const remaining = wait - (now - lastCall);
            if (remaining <= 0) {
                lastCall = now;
                clearTimeout(timer);
                timer = null;
                fn(...pendingArgs);
            } else if (!timer) {
                timer = setTimeout(() => {
                    lastCall = Date.now();
                    timer = null;
                    fn(...pendingArgs);
                }, remaining);
            }
        };
    }

    const throttledSends = {};
    const SLIDER_THROTTLE_MS = 400;

    function throttledSend(key, fn, value) {
        if (!throttledSends[key]) {
            throttledSends[key] = throttleTrailing(fn, SLIDER_THROTTLE_MS);
        }
        throttledSends[key](value);
    }

    function syncFanCard(id) {
        const card = document.querySelector(`[data-fan-card="${id}"]`);
        const fan = FAN_STATE[id];
        if (!card || !fan) {
            return;
        }
        const speedChip = card.querySelector('[data-chip="speed"]');
        if (speedChip) {
            speedChip.querySelector("span").textContent = fan.speed === 0 ? "Off" : `Fan ${fan.speed}%`;
            speedChip.classList.toggle("is-on", fan.speed > 0);
        }
        fan.lights.forEach((light, i) => {
            const chip = card.querySelector(`[data-chip="light${i}"]`);
            if (!chip) {
                return;
            }
            chip.querySelector("span").textContent = light.value === 0 ? `${light.name} Off` : `${light.name} ${light.value}%`;
            chip.classList.toggle("is-on", light.value > 0);
        });
    }

    const FAN_SLIDER_COLORS = { speed: "var(--accent)", warm: "#f2a65a", cool: "#75d4f2" };

    function paintFanSliderTrack(slider, colorKey) {
        const min = Number(slider.min);
        const max = Number(slider.max);
        const pct = ((Number(slider.value) - min) / (max - min)) * 100;
        const color = FAN_SLIDER_COLORS[colorKey];
        slider.style.background = `linear-gradient(to right, ${color} ${pct}%, var(--line) ${pct}%)`;
    }

    function wireFanSlider(kind, colorKey, onChange) {
        const slider = document.querySelector(`[data-fan-slider="${kind}"]`);
        const valueEl = document.querySelector(`[data-fan-slider-value="${kind}"]`);
        const min = Number(slider.min);
        const max = Number(slider.max);
        function paint() {
            const v = Number(slider.value);
            if (valueEl) {
                valueEl.textContent = v === 0 ? "Off" : `${v}%`;
            }
            paintFanSliderTrack(slider, colorKey);
        }
        function commit(v) {
            slider.value = String(v);
            paint();
            onChange(Number(slider.value));
        }
        slider.addEventListener("input", () => commit(Number(slider.value)));
        paint();
        return {
            setValue(v) {
                commit(Math.max(min, Math.min(max, v)));
            },
            step(delta) {
                commit(Math.max(min, Math.min(max, Number(slider.value) + delta)));
            },
        };
    }

    function fanSliderRow(kind, colorKey, label, step, value) {
        return `
            <div class="fan-modal-slider-row">
                <div class="fan-modal-slider-head">
                    <span class="fan-modal-label">${escapeHtml(label)}</span>
                    <span class="fan-modal-value" data-fan-slider-value="${kind}">${value === 0 ? "Off" : value + "%"}</span>
                </div>
                <div class="fan-slider-track-row">
                    <button type="button" class="fan-slider-step" data-fan-slider-step="${kind}" data-step="${step}" data-dir="down" aria-label="Decrease ${escapeHtml(label)}">&minus;</button>
                    <input type="range" class="fan-slider fan-slider-${colorKey}" min="0" max="100" step="${kind === "speed" ? step : 1}" value="${value}" data-fan-slider="${kind}">
                    <button type="button" class="fan-slider-step" data-fan-slider-step="${kind}" data-step="${step}" data-dir="up" aria-label="Increase ${escapeHtml(label)}">+</button>
                </div>
            </div>`;
    }

    function openFanModal(id) {
        const fan = FAN_STATE[id];
        if (!fan) {
            return;
        }
        const lightColors = ["warm", "cool"];
        const body = `
            <div class="fan-modal-group">
                ${fanSliderRow("speed", "speed", "Fan Speed", fan.step, fan.speed)}
                ${fan.lights.map((light, i) => fanSliderRow(`light${i}`, lightColors[i % 2], `${light.name} Light`, 10, light.value)).join("")}
                <button type="button" class="fan-modal-all-off" data-fan-all-off>All Off</button>
            </div>`;
        openModal(fan.name, body);
        openFanId = id;

        const sliders = {
            speed: wireFanSlider("speed", "speed", (v) => {
                fan.speed = v;
                syncFanCard(id);
                throttledSend(`${id}:speed`, (value) => sendFanSpeed(id, value), v);
            }),
        };
        fan.lights.forEach((light, i) => {
            sliders[`light${i}`] = wireFanSlider(`light${i}`, lightColors[i % 2], (v) => {
                light.value = v;
                syncFanCard(id);
                throttledSend(`${light.key}:level`, (value) => sendLightLevel(light.key, value), v);
            });
        });

        document.querySelectorAll("[data-fan-slider-step]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const delta = Number(btn.dataset.step) || 10;
                sliders[btn.dataset.fanSliderStep].step(btn.dataset.dir === "up" ? delta : -delta);
            });
        });
        const allOffBtn = document.querySelector("[data-fan-all-off]");
        if (allOffBtn) {
            allOffBtn.addEventListener("click", () => {
                Object.values(sliders).forEach((slider) => slider.setValue(0));
            });
        }
    }

    /* ---- Light toggles: outdoor sockets and the tree, one on/off card each ---- */
    function syncToggleCard(key, on, available) {
        const btn = document.querySelector(`[data-light-toggle="${key}"]`);
        if (!btn) {
            return;
        }
        btn.setAttribute("aria-pressed", String(on));
        // Outdoor plugs drop off Home Assistant entirely when unplugged; don't pretend they're just off.
        btn.disabled = !available;
        const chip = btn.querySelector("[data-toggle-chip]");
        if (chip) {
            chip.classList.toggle("is-on", on);
            const label = chip.dataset.toggleLabel;
            chip.querySelector("span").textContent = `${label ? `${label} ` : ""}${on ? "On" : "Off"}`;
        }
        const note = btn.querySelector("[data-toggle-note]");
        if (note) {
            note.textContent = available ? "" : "Unavailable";
            note.hidden = available;
        }
    }

    // Soil moisture next to the clock on Home; hidden while the sensor is unavailable.
    async function loadPlant() {
        const el = document.querySelector("[data-plant]");
        if (!el) {
            return;
        }
        const [moisture, battery] = await getStates(["plantMoisture", "plantBattery"]);
        const ok = isAvailable(moisture) && !Number.isNaN(Number(moisture.state));
        el.hidden = !ok;
        if (!ok) {
            return;
        }
        el.querySelector("[data-plant-value]").textContent = `${Math.round(Number(moisture.state))}%`;
        el.querySelector("[data-plant-battery]").textContent =
            isAvailable(battery) && !Number.isNaN(Number(battery.state)) ? `Battery ${Math.round(Number(battery.state))}%` : "";
    }
    loadPlant();
    setInterval(loadPlant, 60 * 1000);

    async function loadToggleStates() {
        const keys = (dash.lightToggles || []).flatMap((t) => (t.buttons || [t]).map((b) => b.key));
        const states = await getStates(keys);
        keys.forEach((key, i) => syncToggleCard(key, states[i] && states[i].state === "on", isAvailable(states[i])));
    }

    document.querySelectorAll("[data-light-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = entityId(btn.dataset.lightToggle);
            if (!id) {
                return;
            }
            const on = btn.getAttribute("aria-pressed") !== "true";
            // Flip straight away; the next poll corrects it if the device didn't follow.
            syncToggleCard(btn.dataset.lightToggle, on, true);
            haPost(`/api/services/${id.split(".")[0]}/turn_${on ? "on" : "off"}`, { entity_id: id }).catch(() => {});
        });
    });

    function pollLights() {
        loadFanStates();
        loadToggleStates();
    }

    function startLightsPolling() {
        pollLights();
        clearInterval(lightsPollTimer);
        lightsPollTimer = setInterval(pollLights, LIGHTS_POLL_MS);
    }

    function stopLightsPolling() {
        clearInterval(lightsPollTimer);
        lightsPollTimer = null;
    }

    /* ---- Weather: Open-Meteo, via Spring ---- */
    function describeCode(code) {
        switch (code) {
            case 0: return { icon: "clear", label: "Clear" };
            case 1: return { icon: "clear", label: "Mainly Clear" };
            case 2: return { icon: "cloud-sun", label: "Partly Cloudy" };
            case 3: return { icon: "cloud", label: "Overcast" };
            case 45: case 48: return { icon: "cloud", label: "Fog" };
            case 51: case 53: case 55: return { icon: "rain", label: "Drizzle" };
            case 56: case 57: return { icon: "rain", label: "Freezing Drizzle" };
            case 61: case 63: case 65: return { icon: "rain", label: "Rain" };
            case 66: case 67: return { icon: "rain", label: "Freezing Rain" };
            case 71: case 73: case 75: case 77: return { icon: "snow", label: "Snow" };
            case 80: case 81: case 82: return { icon: "rain", label: "Showers" };
            case 85: case 86: return { icon: "snow", label: "Snow Showers" };
            case 95: return { icon: "storm", label: "Thunderstorms" };
            case 96: case 99: return { icon: "storm", label: "Severe Storms" };
            default: return { icon: "clear", label: "Clear" };
        }
    }

    function round(value) {
        return Number.isFinite(value) ? Math.round(value) : 0;
    }

    function hourPoint(h, i) {
        return {
            time: h.time[i],
            tempF: round(h.temperature_2m && h.temperature_2m[i]),
            icon: describeCode(h.weather_code && h.weather_code[i]).icon,
            precipChance: round(h.precipitation_probability && h.precipitation_probability[i]),
        };
    }

    // Reshapes the raw Open-Meteo payload into the snapshot the Beach page code renders.
    function toSnapshot(raw) {
        const c = raw.current;
        const h = raw.hourly || {};
        const d = raw.daily || {};
        const current = c && Number.isFinite(c.temperature_2m) ? {
            tempF: round(c.temperature_2m),
            feelsLikeF: round(Number.isFinite(c.apparent_temperature) ? c.apparent_temperature : c.temperature_2m),
            icon: describeCode(c.weather_code).icon,
            label: describeCode(c.weather_code).label,
            uv: round(Number.isFinite(c.uv_index) ? c.uv_index : d.uv_index_max && d.uv_index_max[0]),
            windMph: round(c.wind_speed_10m),
        } : null;

        const hourly = [];
        if (Array.isArray(h.time)) {
            const now = new Date();
            now.setMinutes(0, 0, 0);
            let start = h.time.findIndex((t) => new Date(t) >= now);
            if (start < 0) {
                start = Math.max(0, h.time.length - 1);
            }
            for (let i = start; i < h.time.length && hourly.length < 12; i++) {
                hourly.push(hourPoint(h, i));
            }
        }

        const daily = Array.isArray(d.time) ? d.time.map((date, i) => {
            const described = describeCode(d.weather_code && d.weather_code[i]);
            const dayHours = [];
            (h.time || []).forEach((t, j) => {
                if (t.startsWith(date)) {
                    dayHours.push(hourPoint(h, j));
                }
            });
            return {
                date,
                icon: described.icon,
                label: described.label,
                hiF: round(d.temperature_2m_max && d.temperature_2m_max[i]),
                loF: round(d.temperature_2m_min && d.temperature_2m_min[i]),
                uvMax: round(d.uv_index_max && d.uv_index_max[i]),
                sunrise: d.sunrise ? d.sunrise[i] : null,
                sunset: d.sunset ? d.sunset[i] : null,
                precipChance: round(d.precipitation_probability_max && d.precipitation_probability_max[i]),
                hourly: dayHours,
            };
        }) : [];

        return { current, hourly, daily, latitude: raw.latitude, longitude: raw.longitude };
    }

    const WX_ICON_PATHS = {
        clear: '<circle cx="12" cy="12" r="4.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
        "cloud-sun": '<circle cx="12" cy="9" r="3.4"/><path d="M12 2.8v1.8M12 13.6v1.8M5.5 9h1.8M16.7 9h1.8M7.4 4.4l1.3 1.3M15.6 4.4l-1.3 1.3M7.4 13.6l1.3-1.3M15.6 13.6l-1.3-1.3"/><path d="M6.5 21a3.6 3.6 0 0 1 .4-7.2 4.6 4.6 0 0 1 8.7 1.4A3.1 3.1 0 0 1 15.2 21Z"/>',
        cloud: '<path d="M7 18a4 4 0 0 1 .4-8 5 5 0 0 1 9.4 1.6A3.4 3.4 0 0 1 16.6 18H7Z"/>',
        rain: '<path d="M7 15a4 4 0 0 1 .4-8 5 5 0 0 1 9.4 1.6A3.4 3.4 0 0 1 16.4 15H7Z"/><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2"/>',
        snow: '<path d="M12 3v18M6 6l12 12M18 6 6 18M3 12h18"/>',
        storm: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
    };

    function wxIcon(name, cls) {
        const inner = WX_ICON_PATHS[name] || WX_ICON_PATHS.clear;
        const clsAttr = cls ? ` class="${cls}"` : "";
        return `<svg${clsAttr} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
    }

    function uvBucket(uv) {
        if (uv >= 11) return { label: "Extreme", cls: "pill-bad", tip: "Avoid sun" };
        if (uv >= 8) return { label: "Very High", cls: "pill-bad", tip: "Heavy sunblock" };
        if (uv >= 6) return { label: "High", cls: "pill-warn", tip: "Sunblock needed" };
        if (uv >= 3) return { label: "Moderate", cls: "pill-warn", tip: "Light sunblock" };
        return { label: "Low", cls: "pill-good", tip: "No sunblock needed" };
    }

    function fmtTime(iso) {
        const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T"));
        return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    }

    function fmtDay(dateStr) {
        const d = new Date(dateStr + "T00:00");
        const today = new Date();
        const diffDays = Math.round((d - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
        if (diffDays === 0) return "Today";
        if (diffDays === 1) return "Tomorrow";
        return d.toLocaleDateString([], { weekday: "short" });
    }

    function buildSmoothPath(points) {
        if (points.length === 0) return "";
        if (points.length === 1) return `M${points[0].x},${points[0].y}`;
        let d = `M${points[0].x},${points[0].y}`;
        for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[i - 1] || points[i];
            const p1 = points[i];
            const p2 = points[i + 1];
            const p3 = points[i + 2] || p2;
            const cp1x = p1.x + (p2.x - p0.x) / 6;
            const cp1y = p1.y + (p2.y - p0.y) / 6;
            const cp2x = p2.x - (p3.x - p1.x) / 6;
            const cp2y = p2.y - (p3.y - p1.y) / 6;
            d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x},${p2.y}`;
        }
        return d;
    }

    // Shared by the home/weather rolling chart and the per-day detail modal chart.
    function buildHourlyChartSvg(hourly, width, height, opts) {
        opts = opts || {};
        const gradientId = opts.gradientId || "chartGradient";
        if (!hourly || hourly.length === 0) {
            return { viewBox: `0 0 ${width} ${height}`, markup: "" };
        }

        const labelStep = hourly.length > 12 ? 3 : (width < 420 ? 2 : 1);
        // Hours with a real chance of rain get a raindrop in their own row between the curve and
        // the hour labels. The row only takes space when there is something to put in it.
        const showDrop = (i) => i % labelStep === 0 && hourly[i].precipChance >= 20;
        const hasRainRow = hourly.some((h, i) => showDrop(i));

        const top = 24;
        const bottom = height - (hasRainRow ? 58 : 34);
        const temps = hourly.map((h) => h.tempF);
        const tempMin = Math.min(...temps) - 3;
        const tempMax = Math.max(...temps) + 3;
        const span = Math.max(1, tempMax - tempMin);
        const stepX = hourly.length > 1 ? width / (hourly.length - 1) : 0;

        const points = hourly.map((h, i) => ({
            x: Math.round(i * stepX),
            y: Math.round(top + ((tempMax - h.tempF) / span) * (bottom - top)),
        }));

        const linePath = buildSmoothPath(points);
        const last = points[points.length - 1];
        const areaPath = `${linePath} L${last.x},${bottom} L${points[0].x},${bottom} Z`;

        function edgeAnchor(i) {
            if (i === 0) return "start";
            if (i === points.length - 1) return "end";
            return "middle";
        }

        // Keeps the drop and its percentage inside the chart at the two edge points.
        function dropCenterX(i) {
            if (i === 0) return points[i].x + 8;
            if (i === points.length - 1) return points[i].x - 30;
            return points[i].x - 11;
        }

        const dropY = height - 38;
        const rainDrops = hourly.map((h, i) => {
            if (!showDrop(i)) {
                return "";
            }
            const cx = dropCenterX(i);
            const likely = h.precipChance >= 50;
            // The drop fills in with the chance: a faint outline at 20%, solid by 80%.
            const fill = Math.min(1, 0.15 + h.precipChance / 90).toFixed(2);
            return `<g class="chart-rain-drop${likely ? " is-likely" : ""}">` +
                `<path d="M${cx},${dropY - 8} C${cx + 5.5},${dropY - 1.5} ${cx + 5.5},${dropY + 5} ${cx},${dropY + 5} C${cx - 5.5},${dropY + 5} ${cx - 5.5},${dropY - 1.5} ${cx},${dropY - 8} Z" fill-opacity="${fill}"/>` +
                `<text x="${cx + 8}" y="${dropY + 4}" text-anchor="start">${h.precipChance}%</text></g>`;
        }).join("");

        const dots = points.map((p, i) => `<circle class="chart-dot${hourly[i].precipChance >= 50 ? " is-rainy" : ""}" cx="${p.x}" cy="${p.y}" r="3.5"/>`).join("");
        const tempLabels = points.map((p, i) => {
            if (i % labelStep !== 0) {
                return "";
            }
            return `<text class="chart-temp-label" x="${p.x}" y="${p.y - 12}" text-anchor="${edgeAnchor(i)}">${hourly[i].tempF}&deg;</text>`;
        }).join("");
        const hourLabels = points.map((p, i) => {
            if (i % labelStep !== 0) {
                return "";
            }
            const label = opts.firstIsNow && i === 0 ? "Now" : new Date(hourly[i].time).toLocaleTimeString([], { hour: "numeric" });
            return `<text x="${p.x}" y="${height - 14}" text-anchor="${edgeAnchor(i)}">${label}</text>`;
        }).join("");

        const markup = `
            <defs>
                <linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" style="stop-color:var(--accent);stop-opacity:0.35"/>
                    <stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/>
                </linearGradient>
            </defs>
            <path class="chart-fill" d="${areaPath}" fill="url(#${gradientId})"/>
            <path class="chart-line" d="${linePath}"/>
            ${dots}
            ${tempLabels}
            ${rainDrops}
            ${hourLabels}`;

        return { viewBox: `0 0 ${width} ${height}`, markup };
    }

    function renderChart(hourly) {
        setAll("[data-wx-chart]", (el) => {
            if (!hourly || hourly.length === 0) {
                // A stale curve beats a hole; the "Weather unavailable" label says the data is old.
                return;
            }
            const rect = el.getBoundingClientRect();
            const width = Math.max(200, Math.round(rect.width));
            const height = Math.max(90, Math.round(rect.height));
            const chart = buildHourlyChartSvg(hourly, width, height, { firstIsNow: true, gradientId: "chartGradient" });
            el.setAttribute("viewBox", chart.viewBox);
            el.innerHTML = chart.markup;
        });
    }

    // One plain sentence above the chart when rain is likely in the next 12 hours.
    function renderRainCallout(hourly) {
        setAll("[data-rain-callout]", (el) => {
            const firstWet = (hourly || []).findIndex((h) => h.precipChance >= 50);
            if (firstWet < 0) {
                el.hidden = true;
                return;
            }
            const peak = Math.max(...hourly.map((h) => h.precipChance));
            const when = firstWet === 0
                ? "now"
                : `around ${new Date(hourly[firstWet].time).toLocaleTimeString([], { hour: "numeric" })}`;
            el.textContent = `💧 Rain likely ${when} · up to ${peak}%`;
            el.hidden = false;
        });
    }

    function renderDaylightArc(sunriseIso, sunsetIso) {
        if (!sunriseIso || !sunsetIso) {
            return;
        }
        const sunrise = new Date(sunriseIso);
        const sunset = new Date(sunsetIso);
        const now = new Date();
        const total = sunset - sunrise;
        const fraction = total > 0 ? (now - sunrise) / total : 0;
        const clamped = Math.max(0, Math.min(1, fraction));
        const isDaytime = now >= sunrise && now <= sunset;

        const cx = 100;
        const cy = 92;
        const r = 82;
        const angle = Math.PI * (1 - clamped);
        const mx = (cx + r * Math.cos(angle)).toFixed(1);
        const my = (cy - r * Math.sin(angle)).toFixed(1);

        setAll("[data-daylight-marker]", (el) => {
            el.setAttribute("transform", `translate(${mx}, ${my})`);
            el.classList.toggle("is-set", !isDaytime);
        });

        setAll("[data-daylight-fill]", (el) => {
            el.setAttribute("d", clamped <= 0 ? "" : `M18,92 A82,82 0 0 1 ${mx},${my}`);
        });
    }

    function renderWeather(data) {
        const current = data.current;

        if (current) {
            setAll("[data-wx-icon]", (el) => { el.innerHTML = wxIcon(current.icon, "wx-icon"); });
            setAll("[data-wx-temp]", (el) => { el.textContent = current.tempF; });
            setAll("[data-wx-label]", (el) => { el.textContent = `${current.label} · Feels like ${current.feelsLikeF}°`; });
            setAll("[data-wx-uv]", (el) => { el.textContent = current.uv; });
            setAll("[data-wx-uv-tip]", (el) => { el.textContent = uvBucket(current.uv).tip; });
            setAll("[data-wx-uv-marker]", (el) => {
                el.style.left = Math.max(2, Math.min(98, (current.uv / 11) * 100)) + "%";
            });
            setAll("[data-wx-wind]", (el) => { el.textContent = `${current.windMph} mph`; });
            setAll("[data-wx-feels]", (el) => { el.textContent = `${current.feelsLikeF}°`; });
        } else {
            setAll("[data-wx-label]", (el) => { el.textContent = "Weather unavailable"; });
        }

        lastHourly = data.hourly || [];
        renderChart(lastHourly);
        renderRainCallout(lastHourly);

        lastDaily = data.daily || [];

        setAll("[data-wx-daily]", (el) => {
            if (lastDaily.length === 0) {
                return;
            }
            const scaleMin = Math.min(...lastDaily.map((d) => d.loF)) - 2;
            const scaleMax = Math.max(...lastDaily.map((d) => d.hiF)) + 2;
            const span = Math.max(1, scaleMax - scaleMin);
            el.innerHTML = lastDaily.map((d, i) => {
                const left = ((d.loF - scaleMin) / span) * 100;
                const width = ((d.hiF - d.loF) / span) * 100;
                return `
                    <div class="day-row" data-day-index="${i}">
                        <span>${fmtDay(d.date)}</span>
                        <span class="day-precip">${d.precipChance >= 20 ? d.precipChance + "%" : ""}</span>
                        ${wxIcon(d.icon, "day-icon")}
                        <div class="range-bar"><span style="left:${left}%;width:${width}%"></span></div>
                        <div class="day-range"><span class="lo">${d.loF}&deg;</span><strong>${d.hiF}&deg;</strong></div>
                    </div>`;
            }).join("");
            el.querySelectorAll("[data-day-index]").forEach((row) => {
                row.addEventListener("click", () => openDayDetail(Number(row.dataset.dayIndex)));
            });
        });

        if (lastDaily.length > 0) {
            const today = lastDaily[0];
            setAll("[data-wx-hi]", (el) => { el.textContent = today.hiF; });
            setAll("[data-wx-lo]", (el) => { el.textContent = today.loF; });
            setAll("[data-wx-rain]", (el) => { el.textContent = `${today.precipChance}%`; });
            setAll("[data-wx-sunrise]", (el) => { el.textContent = today.sunrise ? fmtTime(today.sunrise) : "—"; });
            setAll("[data-wx-sunset]", (el) => { el.textContent = today.sunset ? fmtTime(today.sunset) : "—"; });
            renderDaylightArc(today.sunrise, today.sunset);
        }

        if (Number.isFinite(data.latitude) && Number.isFinite(data.longitude)) {
            radarCenter = [data.latitude, data.longitude];
            if (radarMap && !radarMarker) {
                placeRadarCenter();
            }
        }
    }

    function openDayDetail(index) {
        const d = lastDaily[index];
        if (!d) {
            return;
        }
        const uv = uvBucket(d.uvMax);
        const title = new Date(d.date + "T00:00").toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
        const hourly = d.hourly || [];
        const chart = buildHourlyChartSvg(hourly, 360, 130, { gradientId: "dayChartGradient" });
        const chartHtml = hourly.length > 0
            ? `<svg class="wx-chart day-detail-chart" viewBox="${chart.viewBox}" preserveAspectRatio="none">${chart.markup}</svg>`
            : "";
        const body = `
            ${chartHtml}
            <div class="info-rows">
                <div class="info-row"><span>Condition</span><span>${d.label}</span></div>
                <div class="info-row"><span>High / Low</span><span>${d.hiF}&deg; / ${d.loF}&deg;</span></div>
                <div class="info-row"><span>Precip Chance</span><span>${d.precipChance}%</span></div>
                <div class="info-row"><span>UV Index</span><span>${d.uvMax} &middot; ${uv.label}</span></div>
                <div class="info-row"><span>Sunrise</span><span>${d.sunrise ? fmtTime(d.sunrise) : "—"}</span></div>
                <div class="info-row"><span>Sunset</span><span>${d.sunset ? fmtTime(d.sunset) : "—"}</span></div>
            </div>`;
        openModal(title, body);
    }

    function loadWeather() {
        if (!config.weatherApiUrl) {
            setAll("[data-wx-label]", (el) => { el.textContent = "Weather unavailable"; });
            return;
        }
        fetch(config.weatherApiUrl)
            .then((res) => {
                if (!res.ok) throw new Error("weather request failed");
                return res.json();
            })
            .then((raw) => renderWeather(toSnapshot(raw)))
            .catch(() => {
                setAll("[data-wx-label]", (el) => { el.textContent = "Weather unavailable"; });
            });
    }

    setAll("[data-wx-place]", (el) => { el.textContent = dash.locationName || "Home"; });
    loadWeather();
    setInterval(loadWeather, 10 * 60 * 1000);

    /* ---- Calendar (month/year/decade drill navigation), from the Home Assistant calendar ---- */
    function calIso(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    const CAL_EVENTS = {};
    const CAL_COLOR = dash.calendarColor || "#75d4f2";

    // "2026-09-03" as a *local* date. new Date(iso) reads a bare date as UTC, which lands on the
    // previous day west of Greenwich.
    function parseIsoDate(iso) {
        const [y, m, d] = String(iso).split("-").map(Number);
        return new Date(y, (m || 1) - 1, d || 1);
    }

    function addCalEvent(dateIso, event) {
        (CAL_EVENTS[dateIso] = CAL_EVENTS[dateIso] || []).push(event);
    }

    // Events from iCloud (CalDAV), already expanded per day by Spring, recurrences included.
    // Resolves to null when the server has no CalDAV account set up, so the caller can fall back.
    async function fetchCalDavEvents() {
        if (!config.calendarApiUrl) {
            return null;
        }
        const res = await fetch(config.calendarApiUrl);
        if (res.status === 503) {
            return null;
        }
        if (!res.ok) {
            throw new Error(`Calendar request failed: ${res.status}`);
        }
        const events = await res.json();
        return events.map((e) => ({
            date: e.date,
            time: e.time === "All Day" ? "All day" : e.time,
            sortKey: Number(e.time24) || 0,
            title: e.title,
            color: e.color || CAL_COLOR,
        }));
    }

    // Fallback: the Home Assistant calendar entity from config.js.
    async function fetchHomeAssistantEvents() {
        const calendarId = entityId("calendar");
        if (!calendarId) {
            return [];
        }
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 5, 1);
        const query = new URLSearchParams({ start: start.toISOString(), end: end.toISOString() });
        const events = await haGet(`/api/calendars/${encodeURIComponent(calendarId)}?${query}`);
        const result = [];
        (Array.isArray(events) ? events : []).forEach((e) => {
            const title = e.summary || "Untitled event";
            if (e.start && e.start.dateTime) {
                const startDate = new Date(e.start.dateTime);
                result.push({
                    date: calIso(startDate),
                    time: startDate.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
                    sortKey: startDate.getHours() * 100 + startDate.getMinutes(),
                    title,
                    color: CAL_COLOR,
                });
                return;
            }
            const startIso = e.start && (e.start.date || e.start);
            if (!startIso) {
                return;
            }
            // All-day events: the end date is exclusive. Spread across each day, capped so a
            // months-long entry doesn't paint the whole grid.
            const day = parseIsoDate(startIso);
            const endDay = e.end && e.end.date ? parseIsoDate(e.end.date) : new Date(day.getTime() + 86400000);
            for (let i = 0; i < 14 && day < endDay; i++) {
                result.push({ date: calIso(day), time: "All day", sortKey: 0, title, color: CAL_COLOR });
                day.setDate(day.getDate() + 1);
            }
        });
        return result;
    }

    async function loadCalendarEvents() {
        try {
            const events = (await fetchCalDavEvents()) ?? (await fetchHomeAssistantEvents());
            Object.keys(CAL_EVENTS).forEach((key) => delete CAL_EVENTS[key]);
            events.forEach((e) => {
                addCalEvent(e.date, {
                    time: e.time,
                    sortKey: e.sortKey,
                    title: escapeHtml(e.title),
                    initial: escapeHtml(String(e.title).trim().charAt(0).toUpperCase() || "?"),
                    color: e.color,
                });
            });
            Object.values(CAL_EVENTS).forEach((list) => list.sort((a, b) => a.sortKey - b.sortKey));
            calendarLoaded = true;
            calRender();
            renderHomeAgenda();
        } catch (err) {
            // Keep showing whatever was last successfully loaded.
            if (!calendarLoaded) {
                setAll("[data-home-agenda]", (el) => {
                    el.innerHTML = `<p class="home-agenda-empty">Calendar unavailable</p>`;
                });
            }
        }
    }

    /* ---- Home agenda: the next two weeks of family events, grouped by day ---- */
    const AGENDA_DAYS = 14;
    let calendarLoaded = false;

    function agendaDayLabel(date, offset) {
        if (offset === 0) {
            return "Today";
        }
        if (offset === 1) {
            return "Tomorrow";
        }
        return date.toLocaleDateString([], offset < 7
            ? { weekday: "long" }
            : { weekday: "short", month: "short", day: "numeric" });
    }

    function renderHomeAgenda() {
        const list = document.querySelector("[data-home-agenda]");
        if (!list) {
            return;
        }
        const groups = [];
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        for (let offset = 0; offset < AGENDA_DAYS; offset++) {
            const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset);
            const events = CAL_EVENTS[calIso(date)] || [];
            if (events.length) {
                groups.push({ label: agendaDayLabel(date, offset), isToday: offset === 0, events });
            }
        }
        if (!groups.length) {
            list.innerHTML = `<p class="home-agenda-empty">${calendarLoaded ? "Nothing planned for the next two weeks" : "Loading the family calendar…"}</p>`;
            return;
        }
        // Rows past the bottom of the card are clipped by CSS; the Calendar page has the rest.
        list.innerHTML = groups.map((group) => `
            <div class="home-agenda-day${group.isToday ? " is-today" : ""}">
                <span class="home-agenda-day-label">${group.label}</span>
                ${group.events.map((e) => `
                    <div class="home-agenda-item">
                        <span class="home-agenda-dot" style="background:${e.color}"></span>
                        <span class="home-agenda-title">${e.title}</span>
                        <span class="home-agenda-time">${e.time}</span>
                    </div>`).join("")}
            </div>`).join("");
    }

    const calToday = new Date();
    const calState = {
        level: "month",
        year: calToday.getFullYear(),
        month: calToday.getMonth(),
        selected: calIso(calToday),
        decadeStart: calToday.getFullYear() - (calToday.getFullYear() % 12),
    };

    function calTitle() {
        if (calState.level === "month") {
            return new Date(calState.year, calState.month, 1).toLocaleDateString([], { month: "long", year: "numeric" });
        }
        if (calState.level === "year") {
            return String(calState.year);
        }
        return `${calState.decadeStart}–${calState.decadeStart + 11}`;
    }

    const MAX_CELL_EVENTS = 2;

    function buildMonthCells(year, month) {
        const todayIso = calIso(new Date());
        const firstWeekday = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();
        const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

        let html = "";
        for (let i = 0; i < totalCells; i++) {
            const dayNum = i - firstWeekday + 1;
            let cellYear = year;
            let cellMonth = month;
            let cellDate;
            let isOutside = false;
            if (dayNum < 1) {
                cellMonth = month - 1 < 0 ? 11 : month - 1;
                cellYear = month - 1 < 0 ? year - 1 : year;
                cellDate = daysInPrevMonth + dayNum;
                isOutside = true;
            } else if (dayNum > daysInMonth) {
                cellMonth = month + 1 > 11 ? 0 : month + 1;
                cellYear = month + 1 > 11 ? year + 1 : year;
                cellDate = dayNum - daysInMonth;
                isOutside = true;
            } else {
                cellDate = dayNum;
            }
            const cellIso = calIso(new Date(cellYear, cellMonth, cellDate));
            const isToday = cellIso === todayIso;
            const isSelected = cellIso === calState.selected;
            const events = CAL_EVENTS[cellIso] || [];
            const pills = events.slice(0, MAX_CELL_EVENTS)
                .map((e) => `<span class="cal-event-pill" style="background:${e.color}22;color:${e.color}">${e.title}</span>`)
                .join("");
            const more = events.length > MAX_CELL_EVENTS
                ? `<span class="cal-event-more">+${events.length - MAX_CELL_EVENTS} more</span>`
                : "";
            html += `<div class="cal-day${isOutside ? " is-outside" : ""}${isToday ? " is-today" : ""}${isSelected ? " is-selected" : ""}"` +
                ` data-cal-day="${cellDate}" data-cal-month="${cellMonth}" data-cal-year="${cellYear}">` +
                `<span class="cal-day-num">${cellDate}</span>` +
                `<span class="cal-day-events">${pills}${more}</span></div>`;
        }
        return html;
    }

    function buildYearCells(year) {
        const today = new Date();
        let html = "";
        for (let m = 0; m < 12; m++) {
            const label = new Date(year, m, 1).toLocaleDateString([], { month: "short" });
            const firstWeekday = new Date(year, m, 1).getDay();
            const daysInMonth = new Date(year, m + 1, 0).getDate();
            const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
            let miniHtml = "";
            for (let i = 0; i < totalCells; i++) {
                const dayNum = i - firstWeekday + 1;
                if (dayNum < 1 || dayNum > daysInMonth) {
                    miniHtml += `<span class="cal-mini-day is-outside"></span>`;
                    continue;
                }
                const isToday = year === today.getFullYear() && m === today.getMonth() && dayNum === today.getDate();
                miniHtml += `<span class="cal-mini-day${isToday ? " is-today" : ""}">${dayNum}</span>`;
            }
            html += `<div class="cal-mini-month" data-cal-month-select="${m}">` +
                `<div class="cal-mini-month-label">${label}</div>` +
                `<div class="cal-mini-grid">${miniHtml}</div></div>`;
        }
        return html;
    }

    function buildDecadeCells(startYear) {
        const currentYear = new Date().getFullYear();
        let html = "";
        for (let i = 0; i < 12; i++) {
            const y = startYear + i;
            html += `<div class="cal-year-cell${y === currentYear ? " is-current" : ""}" data-cal-year-select="${y}">${y}</div>`;
        }
        return html;
    }

    function openCalModal(dateIso) {
        const date = parseIsoDate(dateIso);
        const todayIso = calIso(new Date());
        const title = dateIso === todayIso
            ? "Today"
            : date.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
        const events = CAL_EVENTS[dateIso] || [];
        const body = events.length
            ? events.map((e) => `<div class="agenda-item"><span class="agenda-time">${e.time}</span>` +
                `<span class="agenda-title">${e.title}</span>` +
                `<span class="member-dot" style="background:${e.color}">${e.initial}</span></div>`).join("")
            : `<p class="modal-empty">No events scheduled</p>`;
        openModal(title, body);
    }

    function attachCalGridHandlers() {
        document.querySelectorAll("[data-cal-day]").forEach((el) => {
            el.addEventListener("click", () => {
                const y = Number(el.dataset.calYear);
                const m = Number(el.dataset.calMonth);
                const d = Number(el.dataset.calDay);
                calState.selected = calIso(new Date(y, m, d));
                calState.year = y;
                calState.month = m;
                calRender();
                openCalModal(calState.selected);
            });
        });
        document.querySelectorAll("[data-cal-month-select]").forEach((el) => {
            el.addEventListener("click", () => {
                calState.month = Number(el.dataset.calMonthSelect);
                calState.level = "month";
                calRender();
            });
        });
        document.querySelectorAll("[data-cal-year-select]").forEach((el) => {
            el.addEventListener("click", () => {
                calState.year = Number(el.dataset.calYearSelect);
                calState.level = "year";
                calRender();
            });
        });
    }

    function calRender() {
        const grid = document.querySelector("[data-calendar-grid]");
        const weekdays = document.querySelector("[data-cal-weekdays]");
        const titleBtn = document.querySelector("[data-cal-title]");
        if (!grid || !weekdays || !titleBtn) {
            return;
        }

        titleBtn.textContent = calTitle();
        grid.className = "cal-grid" + (calState.level !== "month" ? ` is-${calState.level}` : "");

        if (calState.level === "month") {
            weekdays.hidden = false;
            weekdays.innerHTML = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<span>${d}</span>`).join("");
            grid.innerHTML = buildMonthCells(calState.year, calState.month);
        } else if (calState.level === "year") {
            weekdays.hidden = true;
            weekdays.innerHTML = "";
            grid.innerHTML = buildYearCells(calState.year);
        } else {
            weekdays.hidden = true;
            weekdays.innerHTML = "";
            grid.innerHTML = buildDecadeCells(calState.decadeStart);
        }

        attachCalGridHandlers();
    }

    function calPrev() {
        if (calState.level === "month") {
            calState.month--;
            if (calState.month < 0) {
                calState.month = 11;
                calState.year--;
            }
        } else if (calState.level === "year") {
            calState.year--;
        } else {
            calState.decadeStart -= 12;
        }
        calRender();
    }

    function calNext() {
        if (calState.level === "month") {
            calState.month++;
            if (calState.month > 11) {
                calState.month = 0;
                calState.year++;
            }
        } else if (calState.level === "year") {
            calState.year++;
        } else {
            calState.decadeStart += 12;
        }
        calRender();
    }

    function calDrillUp() {
        if (calState.level === "month") {
            calState.level = "year";
        } else if (calState.level === "year") {
            calState.decadeStart = calState.year - (calState.year % 12);
            calState.level = "decade";
        }
        calRender();
    }

    const calPrevBtn = document.querySelector("[data-cal-prev]");
    const calNextBtn = document.querySelector("[data-cal-next]");
    const calTodayBtn = document.querySelector("[data-cal-today]");
    const calTitleBtn = document.querySelector("[data-cal-title]");

    if (calPrevBtn) {
        calPrevBtn.addEventListener("click", calPrev);
    }
    if (calNextBtn) {
        calNextBtn.addEventListener("click", calNext);
    }
    if (calTitleBtn) {
        calTitleBtn.addEventListener("click", calDrillUp);
    }
    if (calTodayBtn) {
        calTodayBtn.addEventListener("click", () => {
            const t = new Date();
            calState.level = "month";
            calState.year = t.getFullYear();
            calState.month = t.getMonth();
            calState.selected = calIso(t);
            calRender();
        });
    }

    calRender();
    // Re-rendering the agenda too means "Today" and "Tomorrow" roll over shortly after midnight.
    setInterval(() => {
        calRender();
        renderHomeAgenda();
    }, 5 * 60 * 1000);
    loadCalendarEvents();
    setInterval(loadCalendarEvents, 5 * 60 * 1000);

    /* ---- Kitchen: timers (Apple Timer-style wheel picker + ring countdowns) ---- */
    const TIMER_ROW_HEIGHT = 32;
    const timersList = document.querySelector("[data-timers-list]");
    const TIMERS = [];
    let timerSeq = 0;

    function initTimerWheel(el, defaultValue) {
        const items = [...el.querySelectorAll(".timer-wheel-item")];
        let settleTimer = null;
        let synced = false;

        function highlightNearest() {
            const idx = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / TIMER_ROW_HEIGHT)));
            items.forEach((item, i) => item.classList.toggle("is-selected", i === idx));
            return idx;
        }

        el.addEventListener("scroll", () => {
            highlightNearest();
            clearTimeout(settleTimer);
            settleTimer = setTimeout(highlightNearest, 100);
        });

        // The wheel starts inside a hidden page, so it has no scrollable height yet. Wait until
        // it's actually laid out before scrolling it to its default value.
        if (typeof ResizeObserver !== "undefined") {
            const ro = new ResizeObserver((entries) => {
                if (!synced && entries[0].contentRect.height > 0) {
                    synced = true;
                    el.scrollTop = defaultValue * TIMER_ROW_HEIGHT;
                    highlightNearest();
                    ro.disconnect();
                }
            });
            ro.observe(el);
        }

        el.getValue = highlightNearest;
    }

    const timerHourWheel = document.querySelector('[data-timer-wheel="hours"]');
    const timerMinuteWheel = document.querySelector('[data-timer-wheel="minutes"]');
    const timerSecondWheel = document.querySelector('[data-timer-wheel="seconds"]');
    if (timerHourWheel) {
        initTimerWheel(timerHourWheel, 0);
    }
    if (timerMinuteWheel) {
        initTimerWheel(timerMinuteWheel, 5);
    }
    if (timerSecondWheel) {
        initTimerWheel(timerSecondWheel, 0);
    }

    const TIMER_COLORS = ["#75d4f2", "#f2a65a", "#9be29b", "#f28fa5", "#b79df2"];

    function formatClock(totalSeconds) {
        const s = Math.max(0, Math.round(totalSeconds));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        return h > 0
            ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
            : `${m}:${String(sec).padStart(2, "0")}`;
    }

    function renderHomeTimers() {
        const widget = document.querySelector("[data-home-timers]");
        if (!widget) {
            return;
        }
        if (TIMERS.length === 0) {
            widget.hidden = true;
            return;
        }
        widget.hidden = false;
        const list = widget.querySelector(".home-timers-list");
        list.innerHTML = TIMERS.map((t) => {
            const done = t.remaining <= 0;
            return `
                <div class="home-timer-row">
                    <span class="home-timer-dot" style="background:${t.color || "var(--accent)"}"></span>
                    <span class="home-timer-label">${t.label}</span>
                    <span class="home-timer-clock">${done ? "Done" : formatClock(t.remaining)}</span>
                </div>`;
        }).join("");
    }

    function beep() {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            [0, 260, 520].forEach((delayMs) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.value = 880;
                const startAt = ctx.currentTime + delayMs / 1000;
                gain.gain.setValueAtTime(0.0001, startAt);
                gain.gain.exponentialRampToValueAtTime(0.3, startAt + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.2);
                osc.connect(gain).connect(ctx.destination);
                osc.start(startAt);
                osc.stop(startAt + 0.22);
            });
        } catch (err) {
            // Audio unavailable; the timer ring still shows visually.
        }
    }

    function renderTimers() {
        renderHomeTimers();
        if (!timersList) {
            return;
        }
        if (TIMERS.length === 0) {
            timersList.innerHTML = `<p class="modal-empty">No timers running. Set one above.</p>`;
            timersList.classList.remove("is-scrollable");
            return;
        }
        timersList.innerHTML = TIMERS.map((t) => {
            const done = t.remaining <= 0;
            const pct = done ? 0 : Math.max(0, Math.min(100, Math.round((t.remaining / t.duration) * 100)));
            const stateClass = done ? " is-done" : (t.running ? "" : " is-paused");
            const ringStyle = `--pct:${pct}${t.color ? `;--ring-color:${t.color}` : ""}`;
            const colorBtn = done ? "" : `<button type="button" class="timer-color-btn" style="background:${t.color || "var(--accent)"}" data-timer-color-open="${t.id}" aria-label="Choose timer color"></button>`;
            return `
                <div class="timer-card${stateClass}">${colorBtn}
                    <span class="timer-card-label">${t.label}</span>
                    <div class="timer-ring" style="${ringStyle}">
                        <div class="timer-ring-readout">${done ? "Done" : formatClock(t.remaining)}</div>
                    </div>
                    <div class="timer-card-actions">
                        <button type="button" class="timer-action-btn timer-cancel" data-timer-cancel="${t.id}">${done ? "Dismiss" : "Cancel"}</button>
                        ${done ? "" : `<button type="button" class="timer-action-btn timer-pause" data-timer-pause="${t.id}">${t.running ? "Pause" : "Resume"}</button>`}
                    </div>
                </div>`;
        }).join("");
        timersList.classList.toggle("is-scrollable", timersList.scrollHeight > timersList.clientHeight + 1);
        timersList.querySelectorAll("[data-timer-cancel]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = Number(btn.dataset.timerCancel);
                const idx = TIMERS.findIndex((t) => t.id === id);
                if (idx !== -1) {
                    TIMERS.splice(idx, 1);
                }
                renderTimers();
            });
        });
        timersList.querySelectorAll("[data-timer-pause]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = Number(btn.dataset.timerPause);
                const timer = TIMERS.find((t) => t.id === id);
                if (timer) {
                    timer.running = !timer.running;
                }
                renderTimers();
            });
        });
        timersList.querySelectorAll("[data-timer-color-open]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = Number(btn.dataset.timerColorOpen);
                const timer = TIMERS.find((t) => t.id === id);
                const body = TIMER_COLORS.map((c) =>
                    `<button type="button" class="timer-color-swatch-lg${timer && timer.color === c ? " is-selected" : ""}" style="background:${c}" data-timer-color-pick="${id}" data-color="${c}" aria-label="Set timer color"></button>`
                ).join("");
                openModal("Timer Color", `<div class="timer-color-modal">${body}</div>`);
                document.querySelectorAll("[data-timer-color-pick]").forEach((swatch) => {
                    swatch.addEventListener("click", () => {
                        const t2 = TIMERS.find((t) => t.id === Number(swatch.dataset.timerColorPick));
                        if (t2) {
                            t2.color = swatch.dataset.color;
                        }
                        closeModal();
                        renderTimers();
                    });
                });
            });
        });
    }

    function startTimer(totalSeconds) {
        if (!totalSeconds || totalSeconds <= 0) {
            return;
        }
        timerSeq += 1;
        TIMERS.push({
            id: timerSeq,
            label: `${formatClock(totalSeconds)} timer`,
            duration: totalSeconds,
            remaining: totalSeconds,
            running: true,
            alerted: false,
            color: null,
        });
        renderTimers();
    }

    const timerCustomStart = document.querySelector("[data-timer-custom-start]");
    if (timerCustomStart) {
        timerCustomStart.addEventListener("click", () => {
            const h = timerHourWheel ? timerHourWheel.getValue() : 0;
            const m = timerMinuteWheel ? timerMinuteWheel.getValue() : 0;
            const s = timerSecondWheel ? timerSecondWheel.getValue() : 0;
            startTimer(h * 3600 + m * 60 + s);
        });
    }

    renderTimers();
    setInterval(() => {
        TIMERS.forEach((t) => {
            if (t.running && t.remaining > 0) {
                t.remaining -= 1;
                if (t.remaining <= 0) {
                    t.remaining = 0;
                    t.running = false;
                    if (!t.alerted) {
                        t.alerted = true;
                        beep();
                    }
                }
            }
        });
        renderTimers();
    }, 1000);

    /* ---- Kitchen: meal plan, grocery list and recipes (ported from the Beach dashboard) ----
       Everything goes through Spring's /api/dashboard/kitchen. The Meal Planner's API key is an
       operator credential that can read every household there, so it never reaches the browser. */
    const MEAL_LABELS = { BREAKFAST: "Breakfast", LUNCH: "Lunch", DINNER: "Dinner", SNACK: "Snack" };
    const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const kitchenApi = config.kitchenApiUrl || "/api/dashboard/kitchen";
    const JSON_HEADERS = { "Content-Type": "application/json" };
    let recipeSearchTimer = null;
    let groceryClearArmed = false;

    // 503 = the planner isn't configured here; anything else = configured but not answering.
    async function kitchenGet(path) {
        try {
            const res = await fetch(`${kitchenApi}${path}`);
            if (res.ok) {
                return { ok: true, data: await res.json() };
            }
            return {
                ok: false,
                message: res.status === 503 ? "Meal planner not connected." : "Can't reach the meal planner.",
            };
        } catch (err) {
            return { ok: false, message: "Can't reach the meal planner." };
        }
    }

    function kitchenMessage(target, text) {
        if (target) {
            target.innerHTML = `<p class="modal-empty">${escapeHtml(text)}</p>`;
        }
    }

    /* ---- Meal plan (7-day list) ---- */
    async function loadMealPlan() {
        const target = document.querySelector("[data-meal-week]");
        if (!target) {
            return;
        }
        const res = await kitchenGet("/plan");
        if (!res.ok) {
            kitchenMessage(target, res.message);
            return;
        }
        renderMealWeek(target, res.data);
    }

    function renderMealWeek(target, days) {
        if (!days.length) {
            kitchenMessage(target, "Nothing planned this week.");
            return;
        }
        const todayIso = calIso(new Date());
        target.innerHTML = days.map((day) => {
            const date = parseIsoDate(day.date);
            // The planner returns empty days too, so the list always has seven rows.
            const meals = (day.meals || []).filter((meal) => (meal.items || []).length);
            const body = meals.length ? meals.map(mealSlotHtml).join("") : `<p class="meal-day-empty">&mdash;</p>`;
            return `<div class="meal-day${day.date === todayIso ? " is-today" : ""}">
                    <div class="meal-day-head">
                        <span class="meal-day-name">${WEEKDAYS[date.getDay()]}</span>
                        <span class="meal-day-date">${date.getDate()}</span>
                    </div>
                    <div class="meal-day-body">${body}</div>
                </div>`;
        }).join("");
    }

    function mealSlotHtml(meal) {
        return `<div class="meal-slot">
                <span class="meal-slot-label">${escapeHtml(MEAL_LABELS[meal.mealType] || meal.mealType)}</span>
                <div class="meal-slot-items">${(meal.items || []).map(mealItemHtml).join("")}</div>
            </div>`;
    }

    // A meal can hold several items (a main plus its sides), so each one is its own entry.
    function mealItemHtml(item) {
        const inner = `<span class="meal-item-name">${escapeHtml(item.name)}</span>`
            + (item.totalTimeMinutes ? `<span class="meal-item-meta">${item.totalTimeMinutes} min</span>` : "");
        // Eating out has nothing further to open; a recipe opens its page.
        if (item.kind === "PLACE" || !item.recipeId) {
            return `<span class="meal-item is-place">${inner}</span>`;
        }
        return `<button type="button" class="meal-item" data-recipe-open="${escapeHtml(item.recipeId)}">${inner}</button>`;
    }

    /* ---- Grocery list (the only writable thing on the planner) ---- */
    async function loadGrocery() {
        const target = document.querySelector("[data-grocery-list]");
        if (!target) {
            return;
        }
        const res = await kitchenGet("/grocery");
        if (!res.ok) {
            kitchenMessage(target, res.message);
            return;
        }
        renderGrocery(target, res.data);
    }

    function renderGrocery(target, items) {
        if (!items.length) {
            kitchenMessage(target, "Nothing on the list.");
        } else {
            target.innerHTML = items.map((item) => {
                const qty = [item.quantity, item.unit].filter(Boolean).join(" ");
                return `<button type="button" class="grocery-item${item.checked ? " is-checked" : ""}"
                            data-grocery-id="${escapeHtml(item.id)}">
                        <span class="grocery-tick"></span>
                        <span class="grocery-name">${escapeHtml(item.name)}</span>
                        ${qty ? `<span class="grocery-qty">${escapeHtml(qty)}</span>` : ""}
                    </button>`;
            }).join("");
        }
        const clearBtn = document.querySelector("[data-grocery-clear]");
        if (clearBtn && !groceryClearArmed) {
            const ticked = items.filter((item) => item.checked).length;
            clearBtn.hidden = ticked === 0;
            clearBtn.textContent = ticked ? `Clear ${ticked} ticked` : "Clear ticked";
        }
    }

    const groceryListEl = document.querySelector("[data-grocery-list]");
    if (groceryListEl) {
        groceryListEl.addEventListener("click", (event) => {
            const btn = event.target.closest("[data-grocery-id]");
            if (!btn) {
                return;
            }
            // Tick straight away, then confirm with the server; a failure re-reads the truth.
            const checked = !btn.classList.contains("is-checked");
            btn.classList.toggle("is-checked", checked);
            fetch(`${kitchenApi}/grocery/${encodeURIComponent(btn.dataset.groceryId)}`, {
                method: "PATCH",
                headers: JSON_HEADERS,
                body: JSON.stringify({ checked }),
            }).then((res) => {
                if (!res.ok) {
                    loadGrocery();
                }
            }).catch(() => loadGrocery());
        });
    }

    const groceryForm = document.querySelector("[data-grocery-add]");
    if (groceryForm) {
        groceryForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const input = groceryForm.querySelector("[data-grocery-input]");
            const name = input ? input.value.trim() : "";
            if (!name) {
                return;
            }
            input.value = "";
            // Free text: it doesn't have to match anything the planner already knows about.
            fetch(`${kitchenApi}/grocery`, {
                method: "POST",
                headers: JSON_HEADERS,
                body: JSON.stringify({ name }),
            }).then(() => loadGrocery()).catch(() => loadGrocery());
        });
    }

    const groceryClearBtn = document.querySelector("[data-grocery-clear]");
    if (groceryClearBtn) {
        groceryClearBtn.addEventListener("click", () => {
            // Two taps: a stray elbow on a wall display shouldn't wipe the family's ticked items.
            if (!groceryClearArmed) {
                groceryClearArmed = true;
                groceryClearBtn.textContent = "Tap again to clear";
                groceryClearBtn.classList.add("is-armed");
                setTimeout(() => {
                    if (groceryClearArmed) {
                        groceryClearArmed = false;
                        groceryClearBtn.classList.remove("is-armed");
                        loadGrocery();
                    }
                }, 4000);
                return;
            }
            groceryClearArmed = false;
            groceryClearBtn.classList.remove("is-armed");
            const ids = Array.from(document.querySelectorAll(".grocery-item.is-checked")).map((el) => el.dataset.groceryId);
            Promise.all(ids.map((id) => fetch(`${kitchenApi}/grocery/${encodeURIComponent(id)}`, {
                method: "DELETE",
            }).catch(() => {}))).then(() => loadGrocery());
        });
    }

    /* ---- Recipes: a launcher on the Kitchen page, the browser itself in a modal ----
       The pin jumps straight back to the recipe you're cooking from. It's per-screen
       (localStorage), so the wall tablet and a phone can each be parked on a different recipe. */
    const PINNED_RECIPE_KEY = "kitchen.pinned-recipe";

    function readPinnedRecipe() {
        try {
            const raw = localStorage.getItem(PINNED_RECIPE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (err) {
            return null;
        }
    }

    function writePinnedRecipe(pin) {
        try {
            if (pin) {
                localStorage.setItem(PINNED_RECIPE_KEY, JSON.stringify(pin));
            } else {
                localStorage.removeItem(PINNED_RECIPE_KEY);
            }
        } catch (err) {
            // Storage unavailable; the pin just won't survive a reload.
        }
        renderPinnedRecipe();
    }

    function renderPinnedRecipe() {
        const btn = document.querySelector("[data-recipe-pinned]");
        const nameEl = document.querySelector("[data-recipe-pinned-name]");
        if (!btn || !nameEl) {
            return;
        }
        const pin = readPinnedRecipe();
        btn.hidden = !pin;
        if (pin) {
            nameEl.textContent = pin.name;
            btn.dataset.recipeId = pin.id;
        }
    }

    function recipeMeta(recipe) {
        const meta = [];
        if (recipe.section) {
            meta.push(recipe.section.charAt(0) + recipe.section.slice(1).toLowerCase());
        }
        if (recipe.totalTimeMinutes) {
            meta.push(`${recipe.totalTimeMinutes} min`);
        }
        if (recipe.servings) {
            meta.push(`serves ${recipe.servings}`);
        }
        return meta;
    }

    function openRecipeModal() {
        openModal("Recipes", `
            <div class="recipe-modal">
                <div data-recipe-browse-view>
                    <input type="search" class="recipe-search" placeholder="Search recipes"
                           aria-label="Search recipes" autocomplete="off" data-recipe-search>
                    <div class="recipe-list" data-recipe-list></div>
                </div>
                <div class="recipe-detail-view" data-recipe-detail-view hidden>
                    <div class="recipe-detail-bar">
                        <button type="button" class="ghost-button" data-recipe-back>All recipes</button>
                        <button type="button" class="ghost-button" data-recipe-pin></button>
                    </div>
                    <article class="recipe-detail" data-recipe-detail></article>
                </div>
            </div>`, "is-wide");
        const search = document.querySelector("[data-recipe-search]");
        if (search) {
            search.addEventListener("input", () => {
                clearTimeout(recipeSearchTimer);
                recipeSearchTimer = setTimeout(loadRecipes, 300);
            });
        }
        showRecipeBrowse();
        loadRecipes();
    }

    function showRecipeBrowse() {
        const browse = document.querySelector("[data-recipe-browse-view]");
        const detail = document.querySelector("[data-recipe-detail-view]");
        const title = document.querySelector("[data-modal-title]");
        if (browse) {
            browse.hidden = false;
        }
        if (detail) {
            detail.hidden = true;
        }
        if (title) {
            title.textContent = "Recipes";
        }
    }

    async function loadRecipes() {
        const target = document.querySelector("[data-recipe-list]");
        if (!target) {
            return;
        }
        const search = document.querySelector("[data-recipe-search]");
        const query = search ? search.value.trim() : "";
        const res = await kitchenGet(`/recipes${query ? `?q=${encodeURIComponent(query)}` : ""}`);
        if (!res.ok) {
            kitchenMessage(target, res.message);
            return;
        }
        if (!res.data.length) {
            kitchenMessage(target, query ? "No recipes match." : "No recipes yet.");
            return;
        }
        target.innerHTML = res.data.map((recipe) => {
            const meta = recipeMeta(recipe).join(" · ");
            return `<button type="button" class="recipe-row" data-recipe-open="${escapeHtml(recipe.id)}">
                    <span class="recipe-row-name">${escapeHtml(recipe.name)}</span>
                    ${meta ? `<span class="recipe-row-meta">${escapeHtml(meta)}</span>` : ""}
                </button>`;
        }).join("");
    }

    async function openRecipe(recipeId) {
        if (!recipeId) {
            return;
        }
        // Reachable from a planned meal as well as from inside the modal, so open it if needed.
        if (!document.querySelector("[data-recipe-detail-view]")) {
            openRecipeModal();
        }
        const browse = document.querySelector("[data-recipe-browse-view]");
        const detailView = document.querySelector("[data-recipe-detail-view]");
        const detail = document.querySelector("[data-recipe-detail]");
        if (!detail || !detailView) {
            return;
        }
        if (browse) {
            browse.hidden = true;
        }
        detailView.hidden = false;
        kitchenMessage(detail, "Loading…");
        const res = await kitchenGet(`/recipes/${encodeURIComponent(recipeId)}`);
        if (!res.ok) {
            kitchenMessage(detail, res.message);
            return;
        }
        const recipe = res.data;
        detail.innerHTML = recipeDetailHtml(recipe);
        detail.scrollTop = 0;
        const title = document.querySelector("[data-modal-title]");
        if (title) {
            title.textContent = recipe.name;
        }
        const pinBtn = document.querySelector("[data-recipe-pin]");
        if (pinBtn) {
            const pinned = readPinnedRecipe();
            const isPinned = pinned && pinned.id === recipe.id;
            pinBtn.textContent = isPinned ? "Unpin" : "Pin to Kitchen";
            pinBtn.classList.toggle("is-pinned", Boolean(isPinned));
            pinBtn.dataset.recipeId = recipe.id;
            pinBtn.dataset.recipeName = recipe.name;
        }
    }

    function recipeDetailHtml(recipe) {
        const meta = recipeMeta(recipe);
        if (recipe.prepTimeMinutes) {
            meta.push(`${recipe.prepTimeMinutes} min prep`);
        }
        // `text` is the whole ingredient line pre-rendered by the planner, fraction glyphs and all.
        const ingredients = (recipe.ingredients || [])
            .map((ing) => `<li>${escapeHtml(ing.text || [ing.quantity, ing.unit, ing.name].filter(Boolean).join(" "))}</li>`)
            .join("");
        const steps = (recipe.steps || []).map((step) => `<li>${escapeHtml(step)}</li>`).join("");
        return `${recipe.imageUrl ? `<img class="recipe-photo" src="${escapeHtml(recipe.imageUrl)}" alt="">` : ""}
            ${recipe.description ? `<p class="recipe-desc">${escapeHtml(recipe.description)}</p>` : ""}
            ${meta.length ? `<div class="recipe-chips">${meta.map((m) => `<span class="recipe-chip">${escapeHtml(m)}</span>`).join("")}</div>` : ""}
            <div class="recipe-columns">
                ${ingredients ? `<div><h4>Ingredients</h4><ul class="recipe-ingredients">${ingredients}</ul></div>` : ""}
                ${steps ? `<div><h4>Steps</h4><ol class="recipe-steps">${steps}</ol></div>` : ""}
            </div>`;
    }

    // The launcher, the pin, every recipe row and every planned meal are re-rendered often, so
    // these are delegated from the document rather than bound per element.
    document.addEventListener("click", (event) => {
        if (event.target.closest("[data-recipe-browse]")) {
            openRecipeModal();
            return;
        }
        const pinnedBtn = event.target.closest("[data-recipe-pinned]");
        if (pinnedBtn) {
            openRecipeModal();
            openRecipe(pinnedBtn.dataset.recipeId);
            return;
        }
        if (event.target.closest("[data-recipe-back]")) {
            showRecipeBrowse();
            return;
        }
        const pinBtn = event.target.closest("[data-recipe-pin]");
        if (pinBtn) {
            const pinned = readPinnedRecipe();
            const isPinned = pinned && pinned.id === pinBtn.dataset.recipeId;
            writePinnedRecipe(isPinned ? null : { id: pinBtn.dataset.recipeId, name: pinBtn.dataset.recipeName });
            pinBtn.textContent = isPinned ? "Pin to Kitchen" : "Unpin";
            pinBtn.classList.toggle("is-pinned", !isPinned);
            return;
        }
        const opener = event.target.closest("[data-recipe-open]");
        if (opener) {
            openRecipe(opener.dataset.recipeOpen);
        }
    });

    renderPinnedRecipe();

    function startKitchenPolling() {
        loadMealPlan();
        clearInterval(kitchenPollTimer);
        kitchenPollTimer = setInterval(loadMealPlan, KITCHEN_POLL_MS);
    }

    function stopKitchenPolling() {
        clearInterval(kitchenPollTimer);
        kitchenPollTimer = null;
    }

    function startGroceryPolling() {
        loadGrocery();
        clearInterval(groceryPollTimer);
        groceryPollTimer = setInterval(loadGrocery, KITCHEN_POLL_MS);
    }

    function stopGroceryPolling() {
        clearInterval(groceryPollTimer);
        groceryPollTimer = null;
    }

    /* ---- Kitchen: unit converter ---- */
    function factorConvert(factors) {
        return (value, from, to) => (value * factors[from]) / factors[to];
    }

    function tempConvert(value, from, to) {
        if (from === to) {
            return value;
        }
        const celsius = from === "f" ? ((value - 32) * 5) / 9 : value;
        return to === "f" ? (celsius * 9) / 5 + 32 : celsius;
    }

    const CONVERT_FNS = {
        volume: factorConvert({ tsp: 4.92892, tbsp: 14.7868, cup: 236.588, flOz: 29.5735, pint: 473.176, quart: 946.353, gallon: 3785.41, ml: 1, l: 1000 }),
        weight: factorConvert({ oz: 28.3495, lb: 453.592, g: 1, kg: 1000 }),
        temp: tempConvert,
    };

    function formatConvertResult(n) {
        if (!isFinite(n)) {
            return "0";
        }
        return (Math.round(n * 1000) / 1000).toString();
    }

    document.querySelectorAll("[data-convert-panel]").forEach((panel) => {
        const convert = CONVERT_FNS[panel.dataset.convertPanel];
        const input = panel.querySelector("[data-convert-input]");
        const fromSel = panel.querySelector("[data-convert-from]");
        const toSel = panel.querySelector("[data-convert-to]");
        const result = panel.querySelector("[data-convert-result]");
        if (!convert || !input || !fromSel || !toSel || !result) {
            return;
        }

        function recompute() {
            const value = parseFloat(input.value);
            if (isNaN(value)) {
                result.textContent = "0";
                return;
            }
            result.textContent = formatConvertResult(convert(value, fromSel.value, toSel.value));
        }

        [input, fromSel, toSel].forEach((el) => el.addEventListener("input", recompute));
        recompute();
    });

    const convertTabs = document.querySelector("[data-convert-tabs]");
    if (convertTabs) {
        convertTabs.querySelectorAll("[data-convert-tab]").forEach((btn) => {
            btn.addEventListener("click", () => {
                convertTabs.querySelectorAll("[data-convert-tab]").forEach((b) => b.classList.remove("is-selected"));
                btn.classList.add("is-selected");
                document.querySelectorAll("[data-convert-panel]").forEach((panel) => {
                    panel.hidden = panel.dataset.convertPanel !== btn.dataset.convertTab;
                });
            });
        });
    }

    /* ---- Cameras: RTSP stills from Spring, or Home Assistant camera entities as a fallback ---- */
    const CAMERA_POLL_MS = 2000;
    const CAMERA_VIEWER_POLL_MS = 800;
    let cameraList = [];

    function cameraSnapshotUrl(key) {
        const cam = cameraList.find((c) => c.key === key);
        return cam ? `${cam.snapshotBase}?t=${Date.now()}` : "";
    }

    // The RTSP cameras in DASHBOARD_CAMERAS come first, then the Home Assistant cameras in config.js.
    async function loadCameraList() {
        let rtsp = [];
        try {
            if (config.camerasApiUrl) {
                const res = await fetch(config.camerasApiUrl);
                if (res.ok) {
                    rtsp = await res.json();
                }
            }
        } catch (err) {
            // Server unreachable; fall through to the Home Assistant cameras.
        }
        cameraList = [
            ...rtsp.map((cam) => ({
                key: `rtsp-${cam.id}`,
                name: cam.name,
                snapshotBase: `${config.camerasApiUrl}/${encodeURIComponent(cam.id)}/snapshot`,
            })),
            ...(dash.cameras || []).filter((cam) => entityId(cam.key)).map((cam) => ({
                key: cam.key,
                name: cam.name,
                snapshotBase: `${config.apiBaseUrl}/camera/${encodeURIComponent(entityId(cam.key))}`,
            })),
        ];
        renderCameraTiles();
        refreshCameraSnapshots();
    }

    function renderCameraTiles() {
        const grid = document.querySelector("[data-camera-grid]");
        if (!grid) {
            return;
        }
        if (cameraList.length === 0) {
            grid.innerHTML = `<p class="modal-empty">No cameras configured.</p>`;
            return;
        }
        // Beach's grid is 3 x 2; four cameras fill a 2 x 2 grid instead of leaving a gap.
        grid.classList.toggle("is-quad", cameraList.length <= 4);
        grid.innerHTML = cameraList.map((cam) => `
            <div class="camera-tile" data-camera-key="${escapeHtml(cam.key)}" data-camera-name="${escapeHtml(cam.name)}" tabindex="0" role="button" aria-label="View ${escapeHtml(cam.name)} camera">
                <span class="cam-icon">${icon("camera")}</span>
                <img class="cam-feed" data-camera-img alt="${escapeHtml(cam.name)}">
                <span class="cam-live" data-camera-status>Live</span>
                <span class="cam-label">${escapeHtml(cam.name)}</span>
            </div>`).join("");
        grid.querySelectorAll("[data-camera-key]").forEach((tile) => {
            tile.addEventListener("click", () => openCameraViewer(tile.dataset.cameraKey, tile.dataset.cameraName));
            tile.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openCameraViewer(tile.dataset.cameraKey, tile.dataset.cameraName);
                }
            });
        });
    }

    function openCameraViewer(key, name) {
        const viewer = document.querySelector("[data-camera-viewer]");
        const title = document.querySelector("[data-camera-viewer-title]");
        if (!viewer) {
            return;
        }
        cameraViewerKey = key;
        if (title) {
            title.textContent = name || "";
        }
        viewer.hidden = false;
        refreshCameraViewer();
        clearInterval(cameraViewerTimer);
        cameraViewerTimer = setInterval(refreshCameraViewer, CAMERA_VIEWER_POLL_MS);
    }

    function closeCameraViewer() {
        cameraViewerKey = null;
        clearInterval(cameraViewerTimer);
        cameraViewerTimer = null;
        const viewer = document.querySelector("[data-camera-viewer]");
        if (viewer) {
            viewer.hidden = true;
        }
    }

    function refreshCameraViewer() {
        if (!cameraViewerKey) {
            return;
        }
        const img = document.querySelector("[data-camera-viewer-img]");
        const status = document.querySelector("[data-camera-viewer-status]");
        if (!img) {
            return;
        }
        const probe = new Image();
        probe.onload = () => {
            img.src = probe.src;
            if (status) {
                status.textContent = "Live";
                status.classList.remove("is-offline");
            }
        };
        probe.onerror = () => {
            if (status) {
                status.textContent = "Offline";
                status.classList.add("is-offline");
            }
        };
        probe.src = cameraSnapshotUrl(cameraViewerKey);
    }

    const cameraViewerCloseBtn = document.querySelector("[data-camera-viewer-close]");
    if (cameraViewerCloseBtn) {
        cameraViewerCloseBtn.addEventListener("click", closeCameraViewer);
    }

    function refreshCameraSnapshots() {
        const securityPage = document.querySelector('[data-page="security"]');
        if (!securityPage || !securityPage.classList.contains("is-active")) {
            return;
        }
        document.querySelectorAll("[data-camera-key]").forEach((tile) => {
            const img = tile.querySelector("[data-camera-img]");
            const status = tile.querySelector("[data-camera-status]");
            if (!img) {
                return;
            }
            const probe = new Image();
            probe.onload = () => {
                img.src = probe.src;
                img.classList.add("is-loaded");
                tile.classList.remove("is-offline");
                if (status) {
                    status.textContent = "Live";
                }
            };
            probe.onerror = () => {
                tile.classList.add("is-offline");
                if (status) {
                    status.textContent = "Offline";
                }
            };
            probe.src = cameraSnapshotUrl(tile.dataset.cameraKey);
        });
    }

    loadCameraList();
    setInterval(refreshCameraSnapshots, CAMERA_POLL_MS);

    /* ---- Night dim: midnight to 6am, lifted by a tap, back after a minute of quiet ---- */
    const NIGHT_FROM_HOUR = 0;
    const NIGHT_TO_HOUR = 6;
    const DIM_AFTER_MS = 60 * 1000;
    const DIM_CHECK_MS = 5000;
    let lastActivityAt = Date.now();

    function isNightTime() {
        const hour = new Date().getHours();
        return NIGHT_FROM_HOUR <= NIGHT_TO_HOUR
            ? hour >= NIGHT_FROM_HOUR && hour < NIGHT_TO_HOUR
            : hour >= NIGHT_FROM_HOUR || hour < NIGHT_TO_HOUR;
    }

    function setDim(on) {
        const el = document.querySelector("[data-night-dim]");
        if (el) {
            el.classList.toggle("is-on", on);
        }
    }

    function updateDim() {
        setDim(isNightTime() && Date.now() - lastActivityAt >= DIM_AFTER_MS);
    }

    const nightDimEl = document.querySelector("[data-night-dim]");
    if (nightDimEl) {
        nightDimEl.addEventListener("pointerdown", (event) => {
            // The waking tap is swallowed on purpose: at 3am you want the screen back, not the
            // light switch you happened to land on.
            event.preventDefault();
            event.stopPropagation();
            resetIdleTimer();
            setDim(false);
        });
    }

    setInterval(updateDim, DIM_CHECK_MS);

    // At night everything that moves stops: CSS animations run out, the particles are cleared.
    function updateNight() {
        const night = isNightTime();
        document.documentElement.classList.toggle("is-night", night);
        if (window.ThemeFx) {
            window.ThemeFx.setNight(night);
        }
    }

    updateNight();
    setInterval(updateNight, 30 * 1000);

    /* ---- Idle timeout: return to Home after 5 minutes with no interaction ---- */
    const IDLE_TIMEOUT_MS = 5 * 60 * 1000;
    // The Kitchen page stays put: a running timer disappearing mid-cook is worse than the screen
    // sitting on the wrong page.
    const IDLE_STAY_PAGES = new Set(["kitchen"]);
    let idleTimer = null;

    function resetIdleTimer() {
        lastActivityAt = Date.now();
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
            const current = location.hash.slice(1) || "home";
            if (current !== "home" && !IDLE_STAY_PAGES.has(current)) {
                showPage("home");
            }
        }, IDLE_TIMEOUT_MS);
    }

    ["click", "touchstart", "mousemove", "keydown", "scroll", "wheel"].forEach((eventName) => {
        window.addEventListener(eventName, resetIdleTimer, { passive: true });
    });
    resetIdleTimer();

    /* ---- Start on the page in the URL ---- */
    window.addEventListener("hashchange", () => showPage(location.hash.slice(1)));
    window.addEventListener("resize", () => moveIndicator(location.hash.slice(1) || "home"));

    // The chart is drawn at its measured pixel size, so redraw it whenever that size changes,
    // including the first real layout after a load that measured it too early.
    if (typeof ResizeObserver !== "undefined") {
        const chartObserver = new ResizeObserver(() => renderChart(lastHourly));
        setAll("[data-wx-chart]", (el) => chartObserver.observe(el));
    }
    showPage(location.hash.slice(1) || "home");
})();
