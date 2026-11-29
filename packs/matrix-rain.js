/**
 * Clockity Texture Pack: Matrix Rain & Terminal C-Matrix
 */
(function () {
    if (!window.ClockityPacks) return;

    window.ClockityPacks.registerBackground({
        id: 'matrix',
        label: 'Matrix Rain',
        title: '3D parallax cyberspace character rain',
        init(ctx, w, h, state, store) {
            const streamCount = Math.max(10, Math.floor((w / 44) * (state.animDensity || 1)));
            store.matrixStreams = Array.from({ length: streamCount }, () => {
                const depthRoll = Math.random();
                const tier = depthRoll < 0.45 ? 0 : (depthRoll < 0.80 ? 1 : 2);
                const cellH = tier === 0 ? 14 : (tier === 1 ? 18 : 24);
                const speed = tier === 0 ? (0.22 + Math.random() * 0.16) :
                              tier === 1 ? (0.42 + Math.random() * 0.22) :
                                           (0.70 + Math.random() * 0.35);
                return {
                    tier,
                    cellH,
                    x: Math.random() * (w - 24),
                    row: Math.floor(Math.random() * -30),
                    speed,
                    lastRow: -999,
                    currentChar: ''
                };
            });
        },
        render(ctx, w, h, state, u) {
            ctx.fillStyle = u.hexToRgba(state.bgColor, 0.11);
            ctx.fillRect(0, 0, w, h);
            const chars = '0123456789ABCDEFﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎ';
            const streams = u.store.matrixStreams || [];
            const tiers = [
                { font: '11px monospace', alpha: 0.45 },
                { font: '14px monospace', alpha: 0.75 },
                { font: 'bold 18px monospace', alpha: 1.00 }
            ];

            for (let t = 0; t < 3; t++) {
                ctx.font = tiers[t].font;
                ctx.fillStyle = `rgba(${u.bgAccentRgb.r}, ${u.bgAccentRgb.g}, ${u.bgAccentRgb.b}, ${tiers[t].alpha})`;
                for (let i = 0; i < streams.length; i++) {
                    const st = streams[i];
                    if (st.tier !== t) continue;
                    st.row += st.speed * u.spd;
                    const currentRow = Math.floor(st.row);
                    const charY = currentRow * st.cellH;
                    if (currentRow !== st.lastRow) {
                        st.lastRow = currentRow;
                        st.currentChar = chars[Math.floor(Math.random() * chars.length)];
                    }
                    if (charY >= 0 && charY <= h + 24) {
                        ctx.fillText(st.currentChar, st.x, charY);
                    }
                    if (charY > h + 50) {
                        st.x = Math.random() * (w - 24);
                        st.row = -Math.floor(Math.random() * 15);
                        st.lastRow = -999;
                        const tierRoll = Math.random();
                        st.tier = tierRoll < 0.45 ? 0 : (tierRoll < 0.80 ? 1 : 2);
                        st.cellH = st.tier === 0 ? 14 : (st.tier === 1 ? 18 : 24);
                        st.speed = st.tier === 0 ? (0.22 + Math.random() * 0.16) :
                                   st.tier === 1 ? (0.42 + Math.random() * 0.22) :
                                                   (0.70 + Math.random() * 0.35);
                    }
                }
            }
        }
    });

    window.ClockityPacks.registerBackground({
        id: 'cmatrix',
        label: 'C-Matrix',
        title: 'Authentic discrete terminal cmatrix',
        init(ctx, w, h, state, store) {
            const colW = 16;
            const rowH = 18;
            const numCols = Math.max(8, Math.floor(w / colW));
            const maxRows = Math.ceil(h / rowH) + 2;
            const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz@#$%&*+-=<>';
            const activeRatio = Math.min(0.95, 0.45 * (state.animDensity || 1));
            store.cmatrixCols = [];
            for (let c = 0; c < numCols; c++) {
                if (Math.random() > activeRatio) continue;
                const len = 6 + Math.floor(Math.random() * 14);
                store.cmatrixCols.push({
                    x: c * colW,
                    rowH,
                    maxRows,
                    headRow: Math.random() * -maxRows,
                    speed: 0.22 + Math.random() * 0.35,
                    length: len,
                    chars: Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)])
                });
            }
        },
        render(ctx, w, h, state, u) {
            ctx.clearRect(0, 0, w, h);
            ctx.font = 'bold 15px monospace';
            const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz@#$%&*+-=<>';
            const cols = u.store.cmatrixCols || [];
            for (const col of cols) {
                col.headRow += col.speed * u.spd;
                const headIdx = Math.floor(col.headRow);
                if (Math.random() < 0.18) {
                    const mIdx = Math.floor(Math.random() * col.length);
                    col.chars[mIdx] = chars[Math.floor(Math.random() * chars.length)];
                }
                for (let i = 0; i < col.length; i++) {
                    const r = headIdx - i;
                    const py = r * col.rowH;
                    if (py < -20 || py > h + 20) continue;
                    if (i === 0) {
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
                    } else {
                        const stepAlpha = Math.max(0.08, 1.0 - (i / col.length));
                        ctx.fillStyle = `rgba(${u.bgAccentRgb.r}, ${u.bgAccentRgb.g}, ${u.bgAccentRgb.b}, ${stepAlpha.toFixed(2)})`;
                    }
                    ctx.fillText(col.chars[i], col.x, py);
                }
                if ((headIdx - col.length) > col.maxRows) {
                    col.headRow = -Math.floor(Math.random() * 12);
                }
            }
        }
    });
})();
