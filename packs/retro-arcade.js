/**
 * Clockity Texture Pack: Retro Arcade (Pixel Rain, Lasers, Tetriminos)
 */
(function () {
    if (!window.ClockityPacks) return;

    window.ClockityPacks.registerBackground({
        id: 'pixelrain',
        label: 'Pixel Rain',
        title: 'Minimalist retro pixel droplets',
        init(ctx, w, h, state, store) {
            const count = Math.max(15, Math.round(55 * (state.animDensity || 1)));
            store.pixelDrops = Array.from({ length: count }, () => {
                const tier = Math.random() < 0.5 ? 0 : (Math.random() < 0.8 ? 1 : 2);
                return {
                    tier,
                    x: Math.random() * w,
                    y: Math.random() * h,
                    w: tier === 0 ? 2 : (tier === 1 ? 3 : 4),
                    h: tier === 0 ? 8 : (tier === 1 ? 14 : 20),
                    vy: tier === 0 ? (1.2 + Math.random()) : (tier === 1 ? (2.2 + Math.random() * 1.4) : (3.6 + Math.random() * 1.8)),
                    alpha: tier === 0 ? 0.32 : (tier === 1 ? 0.62 : 0.92)
                };
            });
        },
        render(ctx, w, h, state, u) {
            ctx.clearRect(0, 0, w, h);
            const drops = u.store.pixelDrops || [];
            for (const d of drops) {
                d.y += d.vy * u.spd;
                ctx.fillStyle = `rgba(${u.bgAccentRgb.r}, ${u.bgAccentRgb.g}, ${u.bgAccentRgb.b}, ${d.alpha})`;
                ctx.fillRect(d.x, d.y, d.w, d.h);
                if (d.y > h + 24) {
                    d.y = -24;
                    d.x = Math.random() * w;
                }
            }
        }
    });

    window.ClockityPacks.registerBackground({
        id: 'lasers',
        label: 'Lasers',
        title: 'Geometric horizontal & vertical laser scans',
        init(ctx, w, h, state, store) {
            const count = Math.max(3, Math.round(7 * (state.animDensity || 1)));
            store.lasers = Array.from({ length: count }, () => {
                const isHoriz = Math.random() < 0.5;
                return {
                    isHoriz,
                    pos: isHoriz ? Math.random() * h : Math.random() * w,
                    vel: (Math.random() < 0.5 ? 1 : -1) * (1.8 + Math.random() * 3.4),
                    thickness: 1 + Math.random() * 1.8,
                    alpha: 0.35 + Math.random() * 0.55
                };
            });
        },
        render(ctx, w, h, state, u) {
            ctx.fillStyle = u.hexToRgba(state.bgColor, 0.22);
            ctx.fillRect(0, 0, w, h);
            const lasers = u.store.lasers || [];
            for (const l of lasers) {
                l.pos += l.vel * u.spd;
                ctx.fillStyle = `rgba(${u.bgAccentRgb.r}, ${u.bgAccentRgb.g}, ${u.bgAccentRgb.b}, ${l.alpha.toFixed(2)})`;
                if (l.isHoriz) {
                    if (l.pos < 0 || l.pos > h) l.vel *= -1;
                    ctx.fillRect(0, l.pos, w, l.thickness);
                } else {
                    if (l.pos < 0 || l.pos > w) l.vel *= -1;
                    ctx.fillRect(l.pos, 0, l.thickness, h);
                }
            }
        }
    });

    window.ClockityPacks.registerBackground({
        id: 'tetriminos',
        label: 'Tetriminos',
        title: 'Gently drifting rotating polyominos',
        init(ctx, w, h, state, store) {
            const shapes = [
                [[0, 0], [1, 0], [2, 0], [3, 0]],
                [[0, 0], [1, 0], [0, 1], [1, 1]],
                [[1, 0], [0, 1], [1, 1], [2, 1]],
                [[1, 0], [2, 0], [0, 1], [1, 1]],
                [[0, 0], [1, 0], [1, 1], [2, 1]],
                [[0, 0], [0, 1], [1, 1], [2, 1]],
                [[2, 0], [0, 1], [1, 1], [2, 1]]
            ];
            const count = Math.max(6, Math.round(14 * (state.animDensity || 1)));
            store.tetriminos = Array.from({ length: count }, () => ({
                shape: shapes[Math.floor(Math.random() * shapes.length)],
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.45,
                vy: 0.15 + Math.random() * 0.35,
                angle: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.015,
                cell: 10 + Math.random() * 10,
                alpha: 0.18 + Math.random() * 0.32
            }));
        },
        render(ctx, w, h, state, u) {
            ctx.clearRect(0, 0, w, h);
            const pieces = u.store.tetriminos || [];
            for (const p of pieces) {
                p.x += p.vx * u.spd;
                p.y += p.vy * u.spd;
                p.angle += p.rotSpeed * u.spd;

                if (p.y > h + 60) { p.y = -60; p.x = Math.random() * w; }
                if (p.x < -60) p.x = w + 60;
                else if (p.x > w + 60) p.x = -60;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                ctx.fillStyle = `rgba(${u.bgAccentRgb.r}, ${u.bgAccentRgb.g}, ${u.bgAccentRgb.b}, ${p.alpha.toFixed(2)})`;
                ctx.strokeStyle = `rgba(${u.bgAccentRgb.r}, ${u.bgAccentRgb.g}, ${u.bgAccentRgb.b}, ${Math.min(0.85, p.alpha * 1.8).toFixed(2)})`;
                ctx.lineWidth = 1.2;
                for (const [bx, by] of p.shape) {
                    const rx = (bx - 1.5) * p.cell;
                    const ry = (by - 0.5) * p.cell;
                    ctx.fillRect(rx, ry, p.cell - 2, p.cell - 2);
                    ctx.strokeRect(rx, ry, p.cell - 2, p.cell - 2);
                }
                ctx.restore();
            }
        }
    });
})();
