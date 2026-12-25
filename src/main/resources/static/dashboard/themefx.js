// Animated decorations for the holiday and seasonal themes (the colours live in themes.css).
//
// Each theme in THEME_FX below picks from a small kit: a string of lights/bunting/leaves across the
// top, two ornaments standing in the page margins, a canvas of moving particles (snow, fireworks,
// fireflies...), and optional stars or fog. app.js calls ThemeFx.apply(themeName) whenever the theme
// changes; themes without an entry (Dusk, Night, Live) get nothing drawn.
(function () {
    "use strict";

    const SVG_NS = "http://www.w3.org/2000/svg";
    const TAU = Math.PI * 2;

    let root = null;
    let sim = null;
    let resizeTimer = 0;
    let resizeHandler = null;

    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = (list) => list[Math.floor(Math.random() * list.length)];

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

    /* ==================================================================================
       Garland: swags of wire across the top with one kind of ornament hanging along them
       ================================================================================== */
    function glowGradient(defs, color) {
        const id = `fxg-${color.replace(/[^0-9a-z]/gi, "")}`;
        if (!defs.querySelector(`#${id}`)) {
            const g = svgEl("radialGradient", { id }, defs);
            svgEl("stop", { offset: "0%", "stop-color": color, "stop-opacity": "0.85" }, g);
            svgEl("stop", { offset: "45%", "stop-color": color, "stop-opacity": "0.28" }, g);
            svgEl("stop", { offset: "100%", "stop-color": color, "stop-opacity": "0" }, g);
        }
        return `url(#${id})`;
    }

    // Each ornament draws itself hanging down from (0,0) in the group it is given.
    const ORNAMENTS = {
        bulb(g, color, phase, defs) {
            svgEl("circle", { class: `fx-twinkle fx-t-${phase}`, cx: 0, cy: 12, r: 18, fill: glowGradient(defs, color) }, g);
            svgEl("rect", { class: "fx-socket", x: -3, y: -1, width: 6, height: 5.5, rx: 1 }, g);
            svgEl("ellipse", { class: `fx-twinkle fx-t-${phase}`, cx: 0, cy: 11, rx: 5.4, ry: 7.8, fill: color }, g);
            svgEl("ellipse", { class: "fx-shine", cx: -1.8, cy: 9, rx: 1.3, ry: 2.6 }, g);
        },
        globe(g, color, phase, defs) {
            svgEl("circle", { class: `fx-twinkle fx-t-${phase}`, cx: 0, cy: 13, r: 22, fill: glowGradient(defs, color) }, g);
            svgEl("rect", { class: "fx-socket", x: -3, y: -1, width: 6, height: 5, rx: 1 }, g);
            svgEl("circle", { class: `fx-twinkle fx-t-${phase}`, cx: 0, cy: 13, r: 8, fill: color }, g);
            svgEl("circle", { class: "fx-shine", cx: -2.6, cy: 10.5, r: 2 }, g);
        },
        star(g, color, phase, defs) {
            svgEl("circle", { class: `fx-twinkle fx-t-${phase}`, cx: 0, cy: 12, r: 17, fill: glowGradient(defs, color) }, g);
            svgEl("path", {
                class: `fx-twinkle fx-t-${phase}`, fill: color,
                d: "M0,2 L2.9,9 L10.5,9.4 L4.6,14.2 L6.5,21.5 L0,17.4 L-6.5,21.5 L-4.6,14.2 L-10.5,9.4 L-2.9,9 Z",
            }, g);
        },
        flag(g, color, phase) {
            const flag = svgEl("g", { class: `fx-sway fx-t-${phase}` }, g);
            svgEl("path", { d: "M-10,1 L10,1 L0,27 Z", fill: color, stroke: "rgba(0,0,0,0.25)", "stroke-width": 0.8 }, flag);
        },
        heart(g, color, phase) {
            const h = svgEl("g", { class: `fx-pulse fx-t-${phase}` }, g);
            svgEl("path", { d: "M0,23 C-15,11 -10,-1 0,7 C10,-1 15,11 0,23 Z", fill: color, stroke: "rgba(255,255,255,0.35)", "stroke-width": 0.8 }, h);
        },
        leaf(g, color, phase) {
            const leaf = svgEl("g", { class: `fx-sway fx-t-${phase}` }, g);
            svgEl("path", { d: "M0,0 C11,6 11,19 0,28 C-11,19 -11,6 0,0 Z", fill: color, stroke: "rgba(0,0,0,0.25)", "stroke-width": 0.8 }, leaf);
            svgEl("path", { d: "M0,2 L0,25", stroke: "rgba(0,0,0,0.3)", "stroke-width": 1, fill: "none" }, leaf);
        },
        flower(g, color, phase) {
            const f = svgEl("g", { class: `fx-sway fx-t-${phase}`, transform: "translate(0,12)" }, g);
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * TAU;
                svgEl("circle", { cx: (Math.cos(a) * 6.2).toFixed(2), cy: (Math.sin(a) * 6.2).toFixed(2), r: 5, fill: color, stroke: "rgba(0,0,0,0.15)", "stroke-width": 0.6 }, f);
            }
            svgEl("circle", { cx: 0, cy: 0, r: 3.2, fill: color === "#ffe28a" ? "#ff9ccf" : "#ffd23f" }, f);
        },
    };

    function buildGarland(layer, width, spec) {
        const height = 78;
        const svg = svgEl("svg", { class: "fx-garland", width, height, viewBox: `0 0 ${width} ${height}` }, layer);
        const defs = svgEl("defs", {}, svg);
        const swagWidth = width < 700 ? 120 : 168;
        const swags = Math.ceil(width / swagWidth);
        const step = width / swags;
        const sag = width < 700 ? 13 : 17;
        const wireY = 3;
        const draw = ORNAMENTS[spec.type];
        let index = 0;

        for (let s = 0; s < swags; s++) {
            const x0 = s * step;
            const x1 = x0 + step;
            const cx = (x0 + x1) / 2;
            const cy = wireY + sag * 2;
            svgEl("path", { class: "fx-wire", d: `M${x0},${wireY} Q${cx},${cy} ${x1},${wireY}`, stroke: spec.wire }, svg);
            const count = Math.max(3, Math.round(step / (spec.spacing || 36)));
            for (let b = 1; b <= count; b++) {
                const t = b / (count + 1);
                const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
                const y = (1 - t) * (1 - t) * wireY + 2 * (1 - t) * t * cy + t * t * wireY;
                const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
                const dy = 2 * (1 - t) * (cy - wireY) + 2 * t * (wireY - cy);
                const tilt = Math.atan2(dy, dx) * 180 / Math.PI * 0.5;
                const g = svgEl("g", { transform: `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${tilt.toFixed(1)})` }, svg);
                draw(g, spec.colors[index % spec.colors.length], ["a", "b", "c"][index % 3], defs);
                index++;
            }
        }
    }

    /* ==================================================================================
       Ornaments standing in the left and right page margins (all drawn in a 68 x 156 box)
       ================================================================================== */
    const STAND = {
        cane() {
            const d = "M16,150 L16,46 C16,14 52,14 52,46";
            return `<ellipse cx="22" cy="152" rx="26" ry="5" fill="rgba(255,255,255,0.85)"/>
                <path d="${d}" fill="none" stroke="#f4f4f4" stroke-width="15" stroke-linecap="round"/>
                <path d="${d}" fill="none" stroke="#d81e32" stroke-width="15" stroke-dasharray="9 10" stroke-dashoffset="2"/>
                <path d="M11,148 L11,46 C11,9 57,9 57,46" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.2" stroke-linecap="round"/>`;
        },
        jackolantern() {
            return `<ellipse cx="34" cy="152" rx="30" ry="4" fill="rgba(0,0,0,0.35)"/>
                <ellipse cx="18" cy="126" rx="15" ry="24" fill="#e8650d"/><ellipse cx="50" cy="126" rx="15" ry="24" fill="#e8650d"/>
                <ellipse cx="26" cy="126" rx="15" ry="26" fill="#ff8a1f"/><ellipse cx="42" cy="126" rx="15" ry="26" fill="#ff8a1f"/>
                <ellipse cx="34" cy="126" rx="12" ry="27" fill="#ff9a33"/>
                <rect x="30" y="94" width="8" height="14" rx="3" fill="#3f6b1f"/>
                <g class="fx-flicker" fill="#ffe36b">
                    <path d="M20,116 L30,116 L25,126 Z"/><path d="M38,116 L48,116 L43,126 Z"/>
                    <path d="M20,136 L26,141 L30,136 L34,142 L38,136 L42,141 L48,136 L46,145 L22,145 Z"/>
                </g>`;
        },
        pumpkins() {
            return `<ellipse cx="34" cy="152" rx="32" ry="4" fill="rgba(0,0,0,0.35)"/>
                <ellipse cx="20" cy="132" rx="14" ry="19" fill="#d9540f"/><ellipse cx="44" cy="132" rx="14" ry="19" fill="#d9540f"/>
                <ellipse cx="32" cy="132" rx="14" ry="21" fill="#f07a1c"/><ellipse cx="32" cy="132" rx="8" ry="21" fill="#ff9435"/>
                <path d="M32,111 C32,105 36,102 40,101" stroke="#4d7a24" stroke-width="4" fill="none" stroke-linecap="round"/>
                <ellipse cx="54" cy="143" rx="9" ry="10" fill="#e8650d"/><ellipse cx="54" cy="143" rx="5" ry="10.5" fill="#ff9435"/>
                <path d="M30,111 C14,112 10,100 16,96 C20,102 28,104 30,111 Z" fill="#c4521a"/>`;
        },
        flag() {
            const stripes = Array.from({ length: 7 }, (_, i) => `<rect x="12" y="${22 + i * 4.6}" width="52" height="4.6" fill="${i % 2 ? "#fff" : "#e5283c"}"/>`).join("");
            const dots = [0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<circle cx="${17 + c * 5.4}" cy="${27 + r * 5.6}" r="1" fill="#fff"/>`).join("")).join("");
            return `<ellipse cx="12" cy="152" rx="14" ry="3.5" fill="rgba(0,0,0,0.35)"/>
                <rect x="10" y="16" width="4" height="136" rx="2" fill="#d8d8e0"/><circle cx="12" cy="14" r="4" fill="#ffd24a"/>
                <g class="fx-wave">${stripes}<rect x="12" y="22" width="24" height="18.4" fill="#2c4fb8"/>${dots}</g>`;
        },
        heartBalloon() {
            return `<path d="M34,150 C30,136 38,128 34,112 C32,104 34,98 34,92" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="1.4"/>
                <path d="M34,92 L29,100 L39,100 Z" fill="#e0245e"/>
                <path d="M34,90 C6,66 8,28 34,40 C60,28 62,66 34,90 Z" fill="#ff4d7d"/>
                <path d="M34,90 C6,66 8,28 34,40 C60,28 62,66 34,90 Z" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="1.4"/>
                <ellipse cx="21" cy="50" rx="5" ry="9" fill="rgba(255,255,255,0.4)" transform="rotate(25 21 50)"/>`;
        },
        balloons() {
            return `<path d="M24,148 C20,136 26,128 24,112 C23,104 24,96 24,90" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1.3"/>
                <path d="M46,150 C50,138 44,128 46,116 C47,108 46,100 46,98" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1.3"/>
                <ellipse cx="24" cy="62" rx="20" ry="27" fill="#ffd24a"/><path d="M24,89 L20,95 L28,95 Z" fill="#e6b52e"/>
                <ellipse cx="17" cy="52" rx="4.5" ry="9" fill="rgba(255,255,255,0.45)" transform="rotate(15 17 52)"/>
                <ellipse cx="46" cy="72" rx="19" ry="26" fill="#d9dce6"/><path d="M46,98 L42,104 L50,104 Z" fill="#b8bccb"/>
                <ellipse cx="39" cy="62" rx="4.2" ry="8.5" fill="rgba(255,255,255,0.6)" transform="rotate(15 39 62)"/>`;
        },
        tulips() {
            return `<ellipse cx="34" cy="153" rx="28" ry="3.5" fill="rgba(0,0,0,0.3)"/>
                <path d="M24,152 C24,128 22,104 24,84" fill="none" stroke="#3f9a52" stroke-width="4" stroke-linecap="round"/>
                <path d="M46,152 C46,134 48,118 46,102" fill="none" stroke="#3f9a52" stroke-width="4" stroke-linecap="round"/>
                <path d="M24,150 C8,140 6,124 12,116 C18,126 24,134 24,150 Z" fill="#4fb363"/>
                <path d="M46,150 C60,142 62,130 58,124 C52,132 46,138 46,150 Z" fill="#4fb363"/>
                <path d="M12,82 C10,66 16,58 24,56 C32,58 38,66 36,82 C32,88 16,88 12,82 Z" fill="#ff7fb5"/>
                <path d="M24,56 C21,64 20,74 24,86 C28,74 27,64 24,56 Z" fill="#ff9fc9"/>
                <path d="M34,100 C32,86 38,78 46,76 C54,78 60,86 58,100 C54,106 38,106 34,100 Z" fill="#ffd23f"/>
                <path d="M46,76 C43,84 42,94 46,104 C50,94 49,84 46,76 Z" fill="#ffe27a"/>`;
        },
        sunflower() {
            const petals = Array.from({ length: 16 }, (_, i) => `<ellipse cx="34" cy="26" rx="5.4" ry="14" fill="${i % 2 ? "#ffc61a" : "#ffd84a"}" transform="rotate(${i * 22.5} 34 50)"/>`).join("");
            return `<ellipse cx="34" cy="153" rx="22" ry="3.5" fill="rgba(0,0,0,0.3)"/>
                <path d="M34,152 L34,70" stroke="#3f8f3a" stroke-width="5" stroke-linecap="round"/>
                <path d="M34,124 C14,122 8,106 12,98 C22,104 32,110 34,124 Z" fill="#4fb050"/>
                <path d="M34,108 C54,106 60,90 56,82 C46,88 36,94 34,108 Z" fill="#4fb050"/>
                ${petals}<circle cx="34" cy="50" r="12" fill="#6b3d17"/><circle cx="34" cy="50" r="8" fill="#4a280e"/>
                <circle cx="31" cy="47" r="1.3" fill="#8a5a2b"/><circle cx="37" cy="52" r="1.3" fill="#8a5a2b"/><circle cx="32" cy="54" r="1.3" fill="#8a5a2b"/>`;
        },
    };

    /* ==================================================================================
       Night sky (twinkling stars) and fog, both plain divs
       ================================================================================== */
    function buildStars(layer, max) {
        const count = Math.min(max, Math.round((window.innerWidth * window.innerHeight) / 14000));
        for (let i = 0; i < count; i++) {
            const star = div("fx-star", layer);
            const size = 1 + Math.random() * 2;
            star.style.cssText = `left:${rand(0, 100).toFixed(1)}%;top:${rand(0, 70).toFixed(1)}%;` +
                `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;` +
                `animation-delay:${rand(0, 6).toFixed(2)}s;animation-duration:${rand(2.5, 6.5).toFixed(2)}s`;
        }
    }

    function buildFog(layer) {
        div("fx-fog fx-fog-a", layer);
        div("fx-fog fx-fog-b", layer);
    }

    /* ==================================================================================
       Canvas particle systems. Each factory returns { init(w,h), step(dt,t,w,h), draw(ctx,t,w,h) }.
       ================================================================================== */
    function heartPath(ctx, s) {
        ctx.beginPath();
        ctx.moveTo(0, s * 0.9);
        ctx.bezierCurveTo(-s * 1.3, -s * 0.1, -s * 0.7, -s * 1.1, 0, -s * 0.35);
        ctx.bezierCurveTo(s * 0.7, -s * 1.1, s * 1.3, -s * 0.1, 0, s * 0.9);
        ctx.closePath();
    }

    function leafPath(ctx, s) {
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.95, -s * 0.4, s * 0.75, s * 0.7, 0, s);
        ctx.bezierCurveTo(-s * 0.75, s * 0.7, -s * 0.95, -s * 0.4, 0, -s);
        ctx.closePath();
    }

    function snowSim() {
        let flakes = [];
        return {
            init(w, h) {
                const count = Math.max(40, Math.min(110, Math.round((w * h) / 9500)));
                flakes = Array.from({ length: count }, () => {
                    const depth = Math.random();
                    return { x: rand(0, w), y: rand(0, h), r: 1 + depth * 2.8, vy: 14 + depth * 46, sway: rand(8, 30), phase: rand(0, TAU), speed: rand(0.4, 1.3), alpha: 0.35 + depth * 0.55 };
                });
            },
            step(dt, t, w, h) {
                for (const f of flakes) {
                    f.y += f.vy * dt;
                    if (f.y - f.r > h) {
                        f.y = -f.r;
                        f.x = rand(0, w);
                    }
                }
            },
            draw(ctx, t) {
                ctx.fillStyle = "#fff";
                for (const f of flakes) {
                    ctx.globalAlpha = f.alpha;
                    ctx.beginPath();
                    ctx.arc(f.x + Math.sin(t * f.speed * 0.001 + f.phase) * f.sway, f.y, f.r, 0, TAU);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            },
        };
    }

    // Falling things that sway and spin: leaves, petals, confetti, rising hearts (negative speed).
    function driftSim(opts) {
        let items = [];
        return {
            init(w, h) {
                const count = Math.max(opts.min, Math.min(opts.max, Math.round((w * h) / opts.perPixel)));
                items = Array.from({ length: count }, () => {
                    const depth = Math.random();
                    return {
                        x: rand(0, w), y: rand(0, h), size: opts.size[0] + depth * (opts.size[1] - opts.size[0]),
                        vy: (opts.speed[0] + depth * (opts.speed[1] - opts.speed[0])) * (opts.rise ? -1 : 1),
                        sway: rand(10, 36), phase: rand(0, TAU), swaySpeed: rand(0.5, 1.2),
                        rot: rand(0, TAU), vr: rand(-1.6, 1.6), flip: rand(0, TAU), color: pick(opts.colors), alpha: opts.alpha[0] + depth * (opts.alpha[1] - opts.alpha[0]),
                    };
                });
            },
            step(dt, t, w, h) {
                for (const p of items) {
                    p.y += p.vy * dt;
                    p.rot += p.vr * dt;
                    p.flip += dt * 3;
                    const off = p.size * 2;
                    if (opts.rise ? p.y < -off : p.y > h + off) {
                        p.y = opts.rise ? h + off : -off;
                        p.x = rand(0, w);
                    }
                }
            },
            draw(ctx, t) {
                for (const p of items) {
                    ctx.save();
                    ctx.globalAlpha = p.alpha;
                    ctx.translate(p.x + Math.sin(t * 0.001 * p.swaySpeed + p.phase) * p.sway, p.y);
                    ctx.rotate(opts.upright ? Math.sin(t * 0.001 * p.swaySpeed + p.phase) * 0.35 : p.rot);
                    ctx.fillStyle = p.color;
                    opts.draw(ctx, p);
                    ctx.restore();
                }
            },
        };
    }

    const leavesSim = () => driftSim({
        min: 24, max: 60, perPixel: 16000, size: [7, 15], speed: [28, 70], alpha: [0.6, 0.95],
        colors: ["#ff8c2a", "#d9481c", "#f2b632", "#a8481a", "#c9611f"],
        draw(ctx, p) {
            leafPath(ctx, p.size);
            ctx.fill();
            ctx.strokeStyle = "rgba(60,20,0,0.45)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.lineTo(0, p.size);
            ctx.stroke();
        },
    });

    const heartsSim = () => driftSim({
        min: 18, max: 44, perPixel: 22000, size: [6, 16], speed: [24, 62], alpha: [0.45, 0.9], rise: true, upright: true,
        colors: ["#ff5c8a", "#ff9ebd", "#ff2e63", "#ffc2d6", "#ff7aa8"],
        draw(ctx, p) {
            heartPath(ctx, p.size);
            ctx.fill();
        },
    });

    const confettiSim = () => driftSim({
        min: 50, max: 120, perPixel: 9000, size: [3, 6.5], speed: [40, 110], alpha: [0.7, 1],
        colors: ["#ffd24a", "#fff2b8", "#e6e8f2", "#ff7fa8", "#7fb4ff", "#ffffff"],
        draw(ctx, p) {
            ctx.scale(1, Math.cos(p.flip));
            ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
        },
    });

    // Cherry-blossom petals plus a few butterflies wandering across the page.
    function springSim() {
        const petals = driftSim({
            min: 24, max: 60, perPixel: 16000, size: [4, 8.5], speed: [18, 46], alpha: [0.6, 0.95],
            colors: ["#ffc2dc", "#ffa6cc", "#ffd9ea", "#ffb3d3", "#fff0f6"],
            draw(ctx, p) {
                ctx.beginPath();
                ctx.ellipse(0, 0, p.size * 0.62, p.size, 0, 0, TAU);
                ctx.fill();
            },
        });
        let flies = [];
        return {
            init(w, h) {
                petals.init(w, h);
                flies = ["#ffb3e6", "#a9ceff", "#ffe28a"].map((color, i) => ({
                    color, cx: w * (0.25 + i * 0.25), cy: h * rand(0.3, 0.6), ax: rand(120, 260), ay: rand(60, 130),
                    fx: rand(0.00018, 0.00032), fy: rand(0.00022, 0.00042), phase: rand(0, TAU), size: rand(8, 11),
                }));
            },
            step: petals.step,
            draw(ctx, t, w, h) {
                petals.draw(ctx, t, w, h);
                for (const f of flies) {
                    const x = f.cx + Math.sin(t * f.fx + f.phase) * f.ax;
                    const y = f.cy + Math.sin(t * f.fy * 1.7 + f.phase) * f.ay;
                    const flap = Math.abs(Math.sin(t * 0.011 + f.phase));
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.rotate(Math.sin(t * f.fx + f.phase + 1) * 0.5);
                    ctx.fillStyle = f.color;
                    ctx.globalAlpha = 0.92;
                    for (const dir of [-1, 1]) {
                        ctx.save();
                        ctx.scale(dir * (0.25 + flap * 0.75), 1);
                        ctx.beginPath();
                        ctx.ellipse(f.size * 0.55, -f.size * 0.3, f.size * 0.6, f.size * 0.8, -0.4, 0, TAU);
                        ctx.ellipse(f.size * 0.4, f.size * 0.55, f.size * 0.4, f.size * 0.5, 0.4, 0, TAU);
                        ctx.fill();
                        ctx.restore();
                    }
                    ctx.fillStyle = "#3a2a3f";
                    ctx.beginPath();
                    ctx.ellipse(0, 0, 1.4, f.size * 0.7, 0, 0, TAU);
                    ctx.fill();
                    ctx.restore();
                }
            },
        };
    }

    function firefliesSim() {
        let flies = [];
        return {
            init(w, h) {
                const count = Math.max(16, Math.min(40, Math.round((w * h) / 26000)));
                flies = Array.from({ length: count }, () => ({
                    x: rand(0, w), y: rand(h * 0.15, h), vx: rand(-14, 14), vy: rand(-14, 14), r: rand(1.6, 3), phase: rand(0, TAU), rate: rand(0.0008, 0.002),
                }));
            },
            step(dt, t, w, h) {
                for (const f of flies) {
                    f.vx = Math.max(-26, Math.min(26, f.vx + rand(-60, 60) * dt));
                    f.vy = Math.max(-22, Math.min(22, f.vy + rand(-60, 60) * dt));
                    f.x += f.vx * dt;
                    f.y += f.vy * dt;
                    if (f.x < -10) f.x = w + 10;
                    if (f.x > w + 10) f.x = -10;
                    if (f.y < h * 0.1) f.vy = Math.abs(f.vy);
                    if (f.y > h + 10) f.y = h * 0.2;
                }
            },
            draw(ctx, t) {
                for (const f of flies) {
                    const glow = Math.pow(Math.max(0, Math.sin(t * f.rate + f.phase)), 2);
                    if (glow < 0.03) {
                        continue;
                    }
                    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 7);
                    g.addColorStop(0, `rgba(226,255,110,${(0.95 * glow).toFixed(3)})`);
                    g.addColorStop(0.3, `rgba(196,255,70,${(0.38 * glow).toFixed(3)})`);
                    g.addColorStop(1, "rgba(196,255,70,0)");
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(f.x, f.y, f.r * 7, 0, TAU);
                    ctx.fill();
                    ctx.fillStyle = `rgba(255,255,220,${(0.95 * glow).toFixed(3)})`;
                    ctx.beginPath();
                    ctx.arc(f.x, f.y, f.r * 0.7, 0, TAU);
                    ctx.fill();
                }
            },
        };
    }

    function fireworksSim() {
        const PALETTES = [["#ff4b5c", "#ffffff"], ["#4a7dff", "#ffffff"], ["#ffd24a", "#ff8a3d"], ["#ff4b5c", "#4a7dff"], ["#ffffff", "#9fd0ff"]];
        let rockets = [];
        let sparks = [];
        let nextAt = 0.4;

        function explode(x, y) {
            const palette = pick(PALETTES);
            const ring = Math.random() < 0.35;
            const count = Math.round(rand(55, 90));
            for (let i = 0; i < count; i++) {
                const a = (i / count) * TAU + rand(-0.05, 0.05);
                const speed = ring ? 150 : rand(60, 190);
                sparks.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, age: 0, life: rand(1.1, 1.9), color: palette[i % 2], trail: [] });
            }
        }

        return {
            init() {
                rockets = [];
                sparks = [];
                nextAt = 0.4;
            },
            step(dt, t, w, h) {
                nextAt -= dt;
                if (nextAt <= 0) {
                    nextAt = rand(0.9, 2.3);
                    const x = rand(0.12, 0.88) * w;
                    const dur = rand(0.7, 1.1);
                    const tx = x + rand(-50, 50);
                    const ty = rand(0.12, 0.5) * h;
                    rockets.push({ x, y: h, vx: (tx - x) / dur, vy: (ty - h) / dur, age: 0, dur, trail: [] });
                }
                rockets = rockets.filter((r) => {
                    r.age += dt;
                    r.x += r.vx * dt;
                    r.y += r.vy * dt;
                    r.trail.push([r.x, r.y]);
                    if (r.trail.length > 8) r.trail.shift();
                    if (r.age >= r.dur) {
                        explode(r.x, r.y);
                        return false;
                    }
                    return true;
                });
                sparks = sparks.filter((s) => {
                    s.age += dt;
                    s.vy += 80 * dt;
                    s.vx *= 0.985;
                    s.vy *= 0.985;
                    s.x += s.vx * dt;
                    s.y += s.vy * dt;
                    s.trail.push([s.x, s.y]);
                    if (s.trail.length > 6) s.trail.shift();
                    return s.age < s.life;
                });
            },
            draw(ctx) {
                ctx.globalCompositeOperation = "lighter";
                ctx.lineCap = "round";
                for (const r of rockets) {
                    ctx.strokeStyle = "rgba(255,230,170,0.8)";
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    r.trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                    ctx.stroke();
                }
                for (const s of sparks) {
                    const k = 1 - s.age / s.life;
                    ctx.strokeStyle = s.color;
                    ctx.globalAlpha = Math.max(0, k) * 0.85;
                    ctx.lineWidth = 1.2 + k * 1.4;
                    ctx.beginPath();
                    s.trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = "source-over";
            },
        };
    }

    // Halloween: bats flapping across the page and a few ghosts drifting about.
    function halloweenSim() {
        let bats = [];
        let ghosts = [];

        function drawBat(ctx, b, t) {
            const s = b.size;
            const flap = Math.sin(t * 0.016 + b.phase);
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.fillStyle = "#241236";
            ctx.strokeStyle = "rgba(190,130,255,0.85)";
            ctx.lineWidth = 1;
            for (const dir of [-1, 1]) {
                ctx.beginPath();
                ctx.moveTo(dir * s * 0.15, -s * 0.05);
                ctx.bezierCurveTo(dir * s * 0.6, -s * (0.55 + flap * 0.45), dir * s * 1.1, -s * (0.3 + flap * 0.5), dir * s * 1.45, -s * (0.05 - flap * 0.3));
                ctx.quadraticCurveTo(dir * s * 1.1, s * 0.05, dir * s * 0.98, s * 0.38);
                ctx.quadraticCurveTo(dir * s * 0.72, s * 0.14, dir * s * 0.52, s * 0.42);
                ctx.quadraticCurveTo(dir * s * 0.32, s * 0.16, dir * s * 0.15, s * 0.32);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
            ctx.beginPath();
            ctx.ellipse(0, 0, s * 0.2, s * 0.34, 0, 0, TAU);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-s * 0.16, -s * 0.24);
            ctx.lineTo(-s * 0.1, -s * 0.5);
            ctx.lineTo(-s * 0.02, -s * 0.28);
            ctx.moveTo(s * 0.16, -s * 0.24);
            ctx.lineTo(s * 0.1, -s * 0.5);
            ctx.lineTo(s * 0.02, -s * 0.28);
            ctx.fill();
            ctx.fillStyle = "#ffb347";
            ctx.fillRect(-s * 0.11, -s * 0.12, s * 0.07, s * 0.07);
            ctx.fillRect(s * 0.04, -s * 0.12, s * 0.07, s * 0.07);
            ctx.restore();
        }

        function drawGhost(ctx, g, t) {
            const r = g.r;
            const bob = Math.sin(t * 0.0012 + g.phase) * 8;
            ctx.save();
            ctx.translate(g.x, g.y + bob);
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = "#f3eaff";
            ctx.beginPath();
            ctx.arc(0, 0, r, Math.PI, 0);
            ctx.lineTo(r, r * 1.5);
            const waves = 4;
            for (let i = 0; i < waves; i++) {
                const x0 = r - (i * 2 * r) / waves;
                const x1 = r - ((i + 1) * 2 * r) / waves;
                ctx.quadraticCurveTo((x0 + x1) / 2, r * (i % 2 ? 1.2 : 1.9) + Math.sin(t * 0.004 + i) * 2, x1, r * 1.5);
            }
            ctx.closePath();
            ctx.fill();
            ctx.globalAlpha = 0.55;
            ctx.fillStyle = "#1a0b26";
            ctx.beginPath();
            ctx.ellipse(-r * 0.36, -r * 0.1, r * 0.13, r * 0.2, 0, 0, TAU);
            ctx.ellipse(r * 0.36, -r * 0.1, r * 0.13, r * 0.2, 0, 0, TAU);
            ctx.ellipse(0, r * 0.38, r * 0.1, r * 0.16, 0, 0, TAU);
            ctx.fill();
            ctx.restore();
        }

        return {
            init(w, h) {
                bats = Array.from({ length: 5 }, () => ({
                    x: rand(0, w), baseY: rand(h * 0.08, h * 0.7), y: 0, vx: rand(34, 80) * (Math.random() < 0.5 ? -1 : 1),
                    size: rand(9, 15), phase: rand(0, TAU), bob: rand(14, 34), bobRate: rand(0.0007, 0.0015),
                }));
                ghosts = Array.from({ length: 3 }, (_, i) => ({ x: w * (0.2 + i * 0.3) + rand(-60, 60), y: h * rand(0.3, 0.75), r: rand(16, 22), vx: rand(6, 14) * (Math.random() < 0.5 ? -1 : 1), phase: rand(0, TAU) }));
            },
            step(dt, t, w) {
                for (const b of bats) {
                    b.x += b.vx * dt;
                    b.y = b.baseY + Math.sin(t * b.bobRate + b.phase) * b.bob;
                    if (b.x > w + 40) b.x = -40;
                    if (b.x < -40) b.x = w + 40;
                }
                for (const g of ghosts) {
                    g.x += g.vx * dt;
                    if (g.x > w + 40) g.x = -40;
                    if (g.x < -40) g.x = w + 40;
                }
            },
            draw(ctx, t) {
                ghosts.forEach((g) => drawGhost(ctx, g, t));
                bats.forEach((b) => drawBat(ctx, b, t));
            },
        };
    }

    function runSim(canvas, simulation) {
        const ctx = canvas.getContext("2d");
        const still = reducedMotion();
        let w = 0;
        let h = 0;
        let frameId = 0;
        let last = 0;
        let paused = false;

        function render(now) {
            ctx.clearRect(0, 0, w, h);
            simulation.draw(ctx, now, w, h);
        }

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            simulation.init(w, h);
            if (still && !paused) {
                render(0);
            }
        }

        function frame(now) {
            const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
            last = now;
            simulation.step(dt, now, w, h);
            render(now);
            frameId = requestAnimationFrame(frame);
        }

        function start() {
            last = 0;
            if (still) {
                render(0);
            } else {
                frameId = requestAnimationFrame(frame);
            }
        }

        // Night: stop the loop and wipe the canvas so nothing is left hanging mid-air.
        function pause() {
            if (!paused) {
                paused = true;
                cancelAnimationFrame(frameId);
                ctx.clearRect(0, 0, w, h);
            }
        }

        function resume() {
            if (paused) {
                paused = false;
                start();
            }
        }

        resize();
        start();
        return { resize, pause, resume, stop: () => cancelAnimationFrame(frameId) };
    }

    /* ==================================================================================
       What each theme gets
       ================================================================================== */
    const THEME_FX = {
        christmas: {
            garland: { type: "bulb", colors: ["#ff4757", "#ffcf4a", "#3ddc84", "#4aa8ff", "#ff8ad8"], wire: "#0d1f17" },
            stand: { art: "cane", flip: true },
            sim: snowSim,
            stars: 70,
        },
        halloween: {
            garland: { type: "bulb", colors: ["#ff8a1f", "#a569ff", "#8bff3a", "#ff8a1f"], wire: "#120818" },
            stand: { art: "jackolantern" },
            sim: halloweenSim,
            fog: true,
        },
        fireworks: {
            garland: { type: "flag", colors: ["#ff4b5c", "#ffffff", "#4a7dff"], wire: "#c9cbe0", spacing: 30 },
            stand: { art: "flag" },
            sim: fireworksSim,
            stars: 50,
        },
        valentine: {
            garland: { type: "heart", colors: ["#ff5c8a", "#ff9ebd", "#ff2e63", "#ffc2d6"], wire: "#5a1a3a", spacing: 34 },
            stand: { art: "heartBalloon", float: true },
            sim: heartsSim,
        },
        autumn: {
            garland: { type: "leaf", colors: ["#ff8c2a", "#d9481c", "#f2b632", "#a8481a"], wire: "#2a1308", spacing: 32 },
            stand: { art: "pumpkins" },
            sim: leavesSim,
        },
        spring: {
            garland: { type: "flower", colors: ["#ff9ccf", "#ffe28a", "#b9a2ff", "#ffffff"], wire: "#1d4a2f", spacing: 34 },
            stand: { art: "tulips" },
            sim: springSim,
        },
        summer: {
            garland: { type: "globe", colors: ["#ffe2a0", "#ffd27a", "#fff1c9"], wire: "#10202a", spacing: 44 },
            stand: { art: "sunflower" },
            sim: firefliesSim,
        },
        newyear: {
            garland: { type: "star", colors: ["#ffd24a", "#fff2b8", "#e6e8f2"], wire: "#3a3320", spacing: 34 },
            stand: { art: "balloons", float: true },
            sim: confettiSim,
            stars: 60,
        },
    };

    function build(name, spec) {
        root = div("fx-root");
        const bg = div("fx-bg", root);
        const fg = div("fx-fg", root);
        if (spec.stars) {
            buildStars(bg, spec.stars);
        }
        if (spec.fog) {
            buildFog(fg);
        }
        buildGarland(fg, window.innerWidth, spec.garland);
        ["left", "right"].forEach((side) => {
            const holder = div(`fx-stand fx-stand-${side}${spec.stand.float ? " fx-float" : ""}${spec.stand.flip && side === "right" ? " fx-flip" : ""}`, fg);
            holder.innerHTML = `<svg viewBox="0 0 68 156" aria-hidden="true">${STAND[spec.stand.art]()}</svg>`;
        });
        const canvas = document.createElement("canvas");
        canvas.className = "fx-canvas";
        fg.appendChild(canvas);
        sim = runSim(canvas, spec.sim());
        syncSim();
        document.body.appendChild(root);

        resizeHandler = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const old = fg.querySelector(".fx-garland");
                if (old) {
                    old.remove();
                }
                const holder = document.createElement("div");
                buildGarland(holder, window.innerWidth, spec.garland);
                fg.insertBefore(holder.firstChild, fg.firstChild);
                sim.resize();
            }, 200);
        };
        window.addEventListener("resize", resizeHandler);
    }

    function stop() {
        clearTimeout(resizeTimer);
        if (resizeHandler) {
            window.removeEventListener("resize", resizeHandler);
            resizeHandler = null;
        }
        if (sim) {
            sim.stop();
            sim = null;
        }
        if (root) {
            root.remove();
            root = null;
        }
        document.documentElement.removeAttribute("data-fx");
    }

    function apply(name) {
        stop();
        const spec = THEME_FX[name];
        if (spec) {
            document.documentElement.setAttribute("data-fx", name);
            build(name, spec);
        }
    }

    // The particles run only by day and only while the Effects toggle is on; otherwise they stop and
    // clear (the CSS hides the fog and stars and freezes everything else, see themes.css).
    let night = false;
    let particlesOn = true;

    function syncSim() {
        if (sim) {
            if (night || !particlesOn) {
                sim.pause();
            } else {
                sim.resume();
            }
        }
    }

    function setNight(on) {
        night = on;
        syncSim();
    }

    function setParticles(on) {
        particlesOn = on;
        syncSim();
    }

    window.ThemeFx = { apply, setNight, setParticles };
})();
