// Christmas theme effects: twinkling light string with ornaments, falling snow, standing candy
// canes, a night sky with a sleigh. Everything is drawn into one container that only exists while
// the Christmas theme is selected (app.js calls ChristmasFx.start / stop from applyTheme).
(function () {
    "use strict";

    const SVG_NS = "http://www.w3.org/2000/svg";
    const BULB_COLORS = ["red", "gold", "green", "blue", "pink"];
    const BULB_HEX = { red: "#ff4757", gold: "#ffcf4a", green: "#3ddc84", blue: "#4aa8ff", pink: "#ff8ad8" };

    let root = null;
    let snowFrame = 0;
    let resizeTimer = 0;
    let resizeHandler = null;

    function svgEl(name, attrs, parent) {
        const el = document.createElementNS(SVG_NS, name);
        Object.keys(attrs || {}).forEach((k) => el.setAttribute(k, attrs[k]));
        if (parent) {
            parent.appendChild(el);
        }
        return el;
    }

    function div(cls, parent) {
        const el = document.createElement("div");
        el.className = cls;
        if (parent) {
            parent.appendChild(el);
        }
        return el;
    }

    function reducedMotion() {
        return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    /* ---- Light string: swags of wire with twinkling bulbs ---- */
    function buildLights(layer, width) {
        const height = 78;
        const svg = svgEl("svg", { class: "xmas-lights", width, height, viewBox: `0 0 ${width} ${height}` }, layer);
        const defs = svgEl("defs", {}, svg);
        BULB_COLORS.forEach((name) => {
            const g = svgEl("radialGradient", { id: `xmas-glow-${name}` }, defs);
            svgEl("stop", { offset: "0%", "stop-color": BULB_HEX[name], "stop-opacity": "0.85" }, g);
            svgEl("stop", { offset: "45%", "stop-color": BULB_HEX[name], "stop-opacity": "0.28" }, g);
            svgEl("stop", { offset: "100%", "stop-color": BULB_HEX[name], "stop-opacity": "0" }, g);
        });

        const swagWidth = width < 700 ? 120 : 168;
        const swags = Math.ceil(width / swagWidth);
        const step = width / swags;
        const sag = width < 700 ? 13 : 17;
        const wireY = 3;
        let bulbIndex = 0;

        for (let s = 0; s < swags; s++) {
            const x0 = s * step;
            const x1 = x0 + step;
            const cx = (x0 + x1) / 2;
            const cy = wireY + sag * 2;
            svgEl("path", { class: "xmas-wire", d: `M${x0},${wireY} Q${cx},${cy} ${x1},${wireY}` }, svg);
            const bulbs = Math.max(3, Math.round(step / 36));
            for (let b = 1; b <= bulbs; b++) {
                const t = b / (bulbs + 1);
                const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
                const y = (1 - t) * (1 - t) * wireY + 2 * (1 - t) * t * cy + t * t * wireY;
                // Tangent angle so each bulb hangs straight down off the wire, tilted a touch.
                const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
                const dy = 2 * (1 - t) * (cy - wireY) + 2 * t * (wireY - cy);
                const tilt = Math.atan2(dy, dx) * 180 / Math.PI;
                const color = BULB_COLORS[bulbIndex % BULB_COLORS.length];
                const phase = ["a", "b", "c"][bulbIndex % 3];
                const g = svgEl("g", { transform: `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(tilt * 0.5).toFixed(1)})` }, svg);
                const inner = g;
                svgEl("circle", { class: `xmas-glow xmas-phase-${phase}`, cx: 0, cy: 12, r: 18, fill: `url(#xmas-glow-${color})` }, inner);
                svgEl("rect", { class: "xmas-socket", x: -3, y: -1, width: 6, height: 5.5, rx: 1 }, inner);
                svgEl("ellipse", { class: `xmas-bulb xmas-phase-${phase}`, cx: 0, cy: 11, rx: 5.4, ry: 7.8, fill: BULB_HEX[color] }, inner);
                svgEl("ellipse", { class: "xmas-shine", cx: -1.8, cy: 9, rx: 1.3, ry: 2.6 }, inner);
                bulbIndex++;
            }
        }
    }

    /* ---- Standing candy cane (one SVG, stripes are a dashed red stroke over a white one) ---- */
    function caneSvg() {
        const d = "M16,150 L16,46 C16,14 52,14 52,46";
        return `<svg viewBox="0 0 68 156" class="xmas-cane-svg" aria-hidden="true">
            <ellipse cx="22" cy="152" rx="26" ry="5" fill="rgba(255,255,255,0.85)"/>
            <path d="${d}" fill="none" stroke="#f4f4f4" stroke-width="15" stroke-linecap="round"/>
            <path d="${d}" fill="none" stroke="#d81e32" stroke-width="15" stroke-dasharray="9 10" stroke-dashoffset="2"/>
            <path d="M11,148 L11,46 C11,9 57,9 57,46" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.2" stroke-linecap="round"/>
        </svg>`;
    }

    /* ---- Night sky: twinkling stars behind, and now and then a sleigh crossing in front ---- */
    function buildSky(layer, frontLayer) {
        const count = Math.round((window.innerWidth * window.innerHeight) / 14000);
        for (let i = 0; i < Math.min(count, 90); i++) {
            const star = div("xmas-star", layer);
            const size = 1 + Math.random() * 2;
            star.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 70).toFixed(1)}%;` +
                `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;` +
                `animation-delay:${(Math.random() * 6).toFixed(2)}s;animation-duration:${(2.5 + Math.random() * 4).toFixed(2)}s`;
        }
        const sleigh = div("xmas-sleigh", frontLayer);
        sleigh.innerHTML = `<svg viewBox="0 0 330 90" aria-hidden="true">
            <g fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">
                <!-- reindeer -->
                <g transform="translate(6,14)">
                    <ellipse cx="34" cy="30" rx="19" ry="9"/>
                    <path d="M48,26 L62,10 L70,12 L68,20 L55,34 Z"/>
                    <path d="M66,11 L72,3 M68,8 L63,2 M70,8 L77,5" fill="none" stroke-width="1.8"/>
                    <path d="M20,36 L12,56 M26,38 L22,58 M42,38 L48,56 M48,36 L58,50" fill="none" stroke-width="3"/>
                    <circle cx="72" cy="14" r="2.6" class="xmas-nose"/>
                </g>
                <g transform="translate(86,22)">
                    <ellipse cx="34" cy="30" rx="19" ry="9"/>
                    <path d="M48,26 L62,10 L70,12 L68,20 L55,34 Z"/>
                    <path d="M66,11 L72,3 M68,8 L63,2 M70,8 L77,5" fill="none" stroke-width="1.8"/>
                    <path d="M20,36 L12,56 M26,38 L22,58 M42,38 L48,56 M48,36 L58,50" fill="none" stroke-width="3"/>
                </g>
                <!-- reins -->
                <path d="M158,50 Q196,50 214,56" fill="none" stroke-width="1.4"/>
                <!-- sleigh -->
                <path d="M200,52 Q204,72 220,74 L300,74 Q322,74 326,50 L322,48 Q318,64 300,64 L226,64 Q214,62 210,50 Z"/>
                <path d="M214,54 L214,34 Q214,28 222,28 L296,28 Q306,28 304,40 L300,64 L222,64 Z"/>
                <circle cx="248" cy="18" r="9"/>
                <path d="M240,14 Q248,-4 262,8 L258,16 Z"/>
                <ellipse cx="288" cy="22" rx="13" ry="12"/>
            </g>
        </svg>`;
    }

    /* ---- Snow: one canvas, three depth layers (small slow flakes behind, big fast ones in front) ---- */
    function startSnow(canvas) {
        const ctx = canvas.getContext("2d");
        let w = 0;
        let h = 0;
        let flakes = [];
        const still = reducedMotion();

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.max(40, Math.min(110, Math.round((w * h) / 9500)));
            flakes = Array.from({ length: count }, () => {
                const depth = Math.random();
                return {
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: 1 + depth * 2.8,
                    vy: 14 + depth * 46,
                    sway: 8 + Math.random() * 22,
                    phase: Math.random() * Math.PI * 2,
                    speed: 0.4 + Math.random() * 0.9,
                    alpha: 0.35 + depth * 0.55,
                };
            });
            if (still) {
                draw(0);
            }
        }

        function draw(t) {
            ctx.clearRect(0, 0, w, h);
            for (const f of flakes) {
                const x = f.x + Math.sin(t * f.speed * 0.001 + f.phase) * f.sway;
                ctx.globalAlpha = f.alpha;
                ctx.beginPath();
                ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
                ctx.fillStyle = "#fff";
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        let last = 0;
        function frame(now) {
            const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
            last = now;
            for (const f of flakes) {
                f.y += f.vy * dt;
                if (f.y - f.r > h) {
                    f.y = -f.r;
                    f.x = Math.random() * w;
                }
            }
            draw(now);
            snowFrame = requestAnimationFrame(frame);
        }

        resize();
        if (!still) {
            snowFrame = requestAnimationFrame(frame);
        }
        return resize;
    }

    function build() {
        root = div("xmas-fx");
        const bg = div("xmas-bg", root);
        const fg = div("xmas-fg", root);
        buildSky(bg, fg);
        buildLights(fg, window.innerWidth);
        ["left", "right"].forEach((side) => {
            const cane = div(`xmas-cane xmas-cane-${side}`, fg);
            cane.innerHTML = caneSvg();
        });
        const canvas = document.createElement("canvas");
        canvas.className = "xmas-snow";
        fg.appendChild(canvas);
        const resizeSnow = startSnow(canvas);
        document.body.appendChild(root);

        resizeHandler = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const old = fg.querySelector(".xmas-lights");
                if (old) {
                    old.remove();
                }
                const holder = document.createElement("div");
                buildLights(holder, window.innerWidth);
                fg.insertBefore(holder.firstChild, fg.firstChild);
                resizeSnow();
            }, 200);
        };
        window.addEventListener("resize", resizeHandler);
    }

    function start() {
        if (!root) {
            build();
        }
    }

    function stop() {
        cancelAnimationFrame(snowFrame);
        clearTimeout(resizeTimer);
        if (resizeHandler) {
            window.removeEventListener("resize", resizeHandler);
            resizeHandler = null;
        }
        if (root) {
            root.remove();
            root = null;
        }
    }

    window.ChristmasFx = { start, stop };
})();
