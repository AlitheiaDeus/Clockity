/**
 * Clockity Texture Pack: Elemental (Time of Day, Ember Fire, Deep Water)
 */
(function () {
    if (!window.ClockityPacks) return;

    window.ClockityPacks.registerBackground({
        id: 'tod',
        label: 'Time of Day',
        title: 'Procedural scrolling 2D city with time-of-day sky, windows & traffic',
        init(ctx, w, h, state, store) {
            const density = state.animDensity || 1;
            const makeLayer = (minW, maxW, minH, maxH, speed, hasWindows, hasBeacons) => {
                const buildings = [];
                let cursorX = 0;
                const spanW = Math.max(w * 1.6, 1600);
                while (cursorX < spanW) {
                    const bw = minW + Math.random() * (maxW - minW);
                    const bh = minH + Math.random() * (maxH - minH);
                    const cols = hasWindows ? Math.max(2, Math.floor((bw - 8) / 10)) : 0;
                    const rows = hasWindows ? Math.max(2, Math.floor((bh - 14) / 12)) : 0;
                    const winSeeds = [];
                    for (let i = 0; i < cols * rows; i++) {
                        winSeeds.push(Math.random());
                    }
                    buildings.push({
                        x: cursorX,
                        w: bw,
                        h: bh,
                        cols,
                        rows,
                        winSeeds,
                        spire: hasBeacons && bh > maxH * 0.72 && Math.random() < 0.45,
                        beaconPhase: Math.random() * Math.PI * 2
                    });
                    cursorX += bw + (2 + Math.random() * 6);
                }
                return { buildings, spanW: cursorX, speed, offset: 0 };
            };

            const stars = Array.from({ length: Math.round(55 * density) }, () => ({
                x: Math.random() * w,
                y: Math.random() * h * 0.55,
                r: 0.6 + Math.random() * 1.1,
                twinkle: Math.random() * Math.PI * 2
            }));

            const cars = Array.from({ length: Math.round(28 * density) }, () => {
                const dir = Math.random() < 0.5 ? 1 : -1;
                return {
                    x: Math.random() * w,
                    lane: Math.random() < 0.5 ? 0 : 1,
                    dir,
                    speed: (1.2 + Math.random() * 2.4) * dir,
                    len: 6 + Math.random() * 10
                };
            });

            store.city = {
                stars,
                cars,
                layers: [
                    makeLayer(42, 90, h * 0.22, h * 0.52, 0.14, false, true),
                    makeLayer(34, 74, h * 0.15, h * 0.40, 0.30, true, true),
                    makeLayer(28, 62, h * 0.10, h * 0.28, 0.55, true, false)
                ]
            };
        },
        render(ctx, w, h, state, u) {
            if (!u.store.city) u.reinit();
            const city = u.store.city;
            if (!city) return;

            const now = new Date();
            const hr = now.getHours() + now.getMinutes() / 60;

            let topCol, botCol, layerCols, starAlpha = 0, winActivity = 0.08, trafficRatio = 0.45;
            if (hr >= 5 && hr < 8) {
                // Dawn
                topCol = '#161130'; botCol = '#5c2c46';
                layerCols = ['#241633', '#1a1026', '#110a1a'];
                starAlpha = 0.25; winActivity = 0.32; trafficRatio = 0.65;
            } else if (hr >= 8 && hr < 17) {
                // Day (morning rush 8-10)
                topCol = '#0b2545'; botCol = '#1d4e78';
                layerCols = ['#12304d', '#0d2238', '#081626'];
                starAlpha = 0.0; winActivity = 0.06;
                trafficRatio = (hr < 10) ? 0.95 : 0.65;
            } else if (hr >= 17 && hr < 20) {
                // Golden Dusk / Evening Rush
                topCol = '#1a0b2e'; botCol = '#592338';
                layerCols = ['#21112e', '#170b21', '#0e0714'];
                starAlpha = 0.30; winActivity = 0.72; trafficRatio = 1.0;
            } else if (hr >= 20 && hr < 23.5) {
                // Bustling Night
                topCol = '#040814'; botCol = '#0d1930';
                layerCols = ['#0b1324', '#070d1a', '#04070f'];
                starAlpha = 0.85; winActivity = 0.62; trafficRatio = 0.55;
            } else {
                // Late Night (Quiet)
                topCol = '#02040a'; botCol = '#070e1c';
                layerCols = ['#070c17', '#050810', '#020408'];
                starAlpha = 0.95; winActivity = 0.16; trafficRatio = 0.18;
            }

            // 1. Sky Gradient
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, topCol);
            grad.addColorStop(1, botCol);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            // 2. Twinkling Stars (Dusk / Night / Dawn)
            if (starAlpha > 0.02) {
                for (const s of city.stars) {
                    const tw = 0.55 + 0.45 * Math.sin(u.phase * 1.4 + s.twinkle);
                    ctx.fillStyle = `rgba(255, 255, 255, ${(starAlpha * tw * 0.75).toFixed(2)})`;
                    ctx.fillRect(s.x, s.y, s.r, s.r);
                }
            }

            // 3. Parallax Scrolling City Layers
            const roadH = Math.max(18, Math.floor(h * 0.04));
            const groundY = h - roadH;

            city.layers.forEach((layer, li) => {
                layer.offset = (layer.offset + layer.speed * u.spd) % layer.spanW;

                for (let pass = 0; pass < 2; pass++) {
                    const shift = -layer.offset + pass * layer.spanW;
                    for (const b of layer.buildings) {
                        const bx = b.x + shift;
                        if (bx + b.w < -10 || bx > w + 10) continue;
                        const by = groundY - b.h;

                        ctx.fillStyle = layerCols[li];
                        ctx.fillRect(bx, by, b.w, b.h);

                        if (b.spire) {
                            const sx = bx + b.w * 0.5;
                            ctx.fillRect(sx - 1, by - 14, 2, 14);
                            if (starAlpha > 0.2) {
                                const blink = Math.sin(u.phase * 2.2 + b.beaconPhase) > 0.35;
                                if (blink) {
                                    ctx.fillStyle = 'rgba(255, 70, 70, 0.85)';
                                    ctx.fillRect(sx - 1.5, by - 16, 3, 3);
                                }
                            }
                        }

                        if (b.cols > 0 && winActivity > 0.04) {
                            const padX = (b.w - b.cols * 10) * 0.5 + 2;
                            for (let r = 0; r < b.rows; r++) {
                                for (let c = 0; c < b.cols; c++) {
                                    const seed = b.winSeeds[r * b.cols + c];
                                    if (seed < winActivity) {
                                        const wx = bx + padX + c * 10;
                                        const wy = by + 8 + r * 12;
                                        const warm = seed < winActivity * 0.72;
                                        ctx.fillStyle = warm
                                            ? `rgba(255, 224, 150, ${(li === 2 ? 0.65 : 0.42)})`
                                            : `rgba(${u.bgAccentRgb.r}, ${u.bgAccentRgb.g}, ${u.bgAccentRgb.b}, ${(li === 2 ? 0.55 : 0.35)})`;
                                        ctx.fillRect(wx, wy, 4, 6);
                                    }
                                }
                            }
                        }
                    }
                }
            });

            // 4. Street Horizon & Bustling Traffic
            ctx.fillStyle = '#05070c';
            ctx.fillRect(0, groundY, w, roadH);
            ctx.fillStyle = `rgba(${u.bgAccentRgb.r}, ${u.bgAccentRgb.g}, ${u.bgAccentRgb.b}, 0.16)`;
            ctx.fillRect(0, groundY, w, 1);

            const activeCars = Math.max(2, Math.floor(city.cars.length * trafficRatio));
            for (let i = 0; i < activeCars; i++) {
                const car = city.cars[i];
                car.x += car.speed * u.spd;
                if (car.dir > 0 && car.x > w + 20) car.x = -20;
                else if (car.dir < 0 && car.x < -20) car.x = w + 20;

                const cy = groundY + (car.lane === 0 ? roadH * 0.35 : roadH * 0.7);
                ctx.fillStyle = car.dir > 0 ? 'rgba(255, 244, 214, 0.78)' : 'rgba(255, 72, 92, 0.78)';
                ctx.fillRect(car.x, cy, car.len, 2);
            }
        }
    });

    window.ClockityPacks.registerBackground({
        id: 'fire',
        label: 'Ember Fire',
        title: '3D parallax campfire embers and hearth glow',
        init(ctx, w, h, state, store) {
            const count = Math.max(20, Math.round(55 * (state.animDensity || 1)));
            store.embers = Array.from({ length: count }, () => {
                const depthRoll = Math.random();
                const tier = depthRoll < 0.50 ? 0 : (depthRoll < 0.82 ? 1 : 2);
                const r = tier === 0 ? (0.8 + Math.random() * 1.2) :
                          tier === 1 ? (1.8 + Math.random() * 1.6) :
                                       (3.2 + Math.random() * 2.8);
                const vy = tier === 0 ? (0.4 + Math.random() * 0.6) :
                           tier === 1 ? (0.8 + Math.random() * 1.0) :
                                        (1.5 + Math.random() * 1.6);
                const alpha = tier === 0 ? 0.35 : (tier === 1 ? 0.65 : 1.0);
                return {
                    tier,
                    x: Math.random() * w,
                    y: h + Math.random() * 50,
                    r,
                    vy,
                    vx: (Math.random() - 0.5) * (tier === 2 ? 1.2 : 0.6),
                    alpha
                };
            });
        },
        render(ctx, w, h, state, u) {
            ctx.clearRect(0, 0, w, h);
            const t = u.phase;
            const hearthX = w * (0.5 + 0.08 * Math.sin(t * 1.3) + 0.04 * Math.cos(t * 2.9));
            const hearthY = h * 1.05;
            const hearthR = Math.max(w * 0.55, h * (0.52 + 0.07 * Math.sin(t * 1.9) + 0.03 * Math.sin(t * 4.1)));
            const hearthAlpha = 0.42 + 0.12 * Math.sin(t * 2.3) + 0.06 * Math.cos(t * 5.7);
            const hearthGrad = ctx.createRadialGradient(hearthX, hearthY, 10, hearthX, hearthY, hearthR);
            hearthGrad.addColorStop(0, `rgba(${u.bgAccentRgb.r}, ${Math.floor(u.bgAccentRgb.g * 0.55)}, 12, ${hearthAlpha.toFixed(3)})`);
            hearthGrad.addColorStop(0.55, `rgba(${u.bgAccentRgb.r}, ${Math.floor(u.bgAccentRgb.g * 0.35)}, 8, ${(hearthAlpha * 0.35).toFixed(3)})`);
            hearthGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = hearthGrad;
            ctx.fillRect(0, 0, w, h);

            const embers = u.store.embers || [];
            for (const p of embers) {
                p.y -= p.vy * u.spd;
                p.x += (p.vx + Math.sin(u.phase + p.y * 0.02) * (p.tier === 2 ? 0.9 : 0.4)) * u.spd;
                const life = Math.max(0, p.y / h);
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r * life + 0.5, 0, Math.PI * 2);
                const finalAlpha = Math.min(1, p.alpha * life * 1.35);
                ctx.fillStyle = `rgba(${u.bgAccentRgb.r}, ${u.bgAccentRgb.g}, ${u.bgAccentRgb.b}, ${finalAlpha.toFixed(2)})`;
                ctx.fill();
                if (p.y < -15) {
                    p.y = h + 20;
                    p.x = Math.random() * w;
                    const depthRoll = Math.random();
                    p.tier = depthRoll < 0.50 ? 0 : (depthRoll < 0.82 ? 1 : 2);
                    p.r = p.tier === 0 ? (0.8 + Math.random() * 1.2) :
                          p.tier === 1 ? (1.8 + Math.random() * 1.6) :
                                         (3.2 + Math.random() * 2.8);
                    p.vy = p.tier === 0 ? (0.4 + Math.random() * 0.6) :
                           p.tier === 1 ? (0.8 + Math.random() * 1.0) :
                                          (1.5 + Math.random() * 1.6);
                    p.alpha = p.tier === 0 ? 0.35 : (p.tier === 1 ? 0.65 : 1.0);
                }
            }
        }
    });

    window.ClockityPacks.registerBackground({
        id: 'water',
        label: 'Deep Water',
        title: '2D shallow-water ripple wave physics',
        init(ctx, w, h, state, store) {
            const ww = 240, wh = 135;
            const wc = document.createElement('canvas');
            wc.width = ww;
            wc.height = wh;
            const wCtx = wc.getContext('2d');
            const imgData = wCtx.createImageData(ww, wh);
            const buf32 = new Uint32Array(imgData.data.buffer);
            const curr = new Float32Array(ww * wh);
            const prev = new Float32Array(ww * wh);
            const sx = 40 + Math.floor(Math.random() * (ww - 80));
            const sy = 25 + Math.floor(Math.random() * (wh - 50));
            prev[sy * ww + sx] = 1.8;
            store.water = { ww, wh, wc, wCtx, imgData, buf32, curr, prev, dropTimer: 0 };
        },
        render(ctx, w, h, state, u) {
            if (!u.store.water) u.reinit();
            const wat = u.store.water;
            if (!wat) return;

            const { ww, wh, buf32, wCtx, imgData, wc } = wat;
            let curr = wat.curr;
            let prev = wat.prev;

            wat.dropTimer -= u.spd * (state.animDensity || 1);
            if (wat.dropTimer <= 0) {
                const dx = 10 + Math.floor(Math.random() * (ww - 20));
                const dy = 10 + Math.floor(Math.random() * (wh - 20));
                const amp = 1.4 + Math.random() * 0.9;
                const cIdx = dy * ww + dx;
                prev[cIdx] += amp;
                prev[cIdx - 1] += amp * 0.5;
                prev[cIdx + 1] += amp * 0.5;
                prev[cIdx - ww] += amp * 0.5;
                prev[cIdx + ww] += amp * 0.5;
                wat.dropTimer = 18 + Math.random() * 34;
            }

            const ar = u.bgAccentRgb.r, ag = u.bgAccentRgb.g, ab = u.bgAccentRgb.b;
            const br = u.bgRgb.r, bgVal = u.bgRgb.g, bb = u.bgRgb.b;
            const basePx = (255 << 24) | (bb << 16) | (bgVal << 8) | br;
            buf32.fill(basePx);

            for (let y = 1; y < wh - 1; y++) {
                const row = y * ww;
                for (let x = 1; x < ww - 1; x++) {
                    const idx = row + x;
                    const ortho = prev[idx - 1] + prev[idx + 1] + prev[idx - ww] + prev[idx + ww];
                    const diag = prev[idx - ww - 1] + prev[idx - ww + 1] + prev[idx + ww - 1] + prev[idx + ww + 1];
                    const val = (ortho * 0.35 + diag * 0.15 - curr[idx]) * 0.984;
                    curr[idx] = val;

                    const slope = (curr[idx + 1] - curr[idx - 1]) + (curr[idx + ww] - curr[idx - ww]);
                    const light = Math.min(1.0, Math.max(0.0, slope * 0.55 + Math.abs(val) * 0.35));
                    if (light > 0.01) {
                        const r = Math.min(255, br + (ar - br) * light) | 0;
                        const g = Math.min(255, bgVal + (ag - bgVal) * light) | 0;
                        const b = Math.min(255, bb + (ab - bb) * light) | 0;
                        buf32[idx] = (255 << 24) | (b << 16) | (g << 8) | r;
                    }
                }
            }

            wat.curr = prev;
            wat.prev = curr;

            wCtx.putImageData(imgData, 0, 0);
            ctx.clearRect(0, 0, w, h);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(wc, 0, 0, w, h);
        }
    });
})();
