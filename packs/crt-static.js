/**
 * Clockity Texture Pack: CRT Static (240p Co-Rasterized)
 * Spherical fisheye barrel scanlines + super-elliptical glass bezel
 */
(function () {
    if (!window.ClockityPacks) return;

    window.ClockityPacks.registerBackground({
        id: 'static',
        label: 'CRT Static',
        title: '240p co-rasterized CRT noise with barrel scanlines',
        init(ctx, w, h, state, store) {
            const scW = 240, scH = 135;
            const sc = document.createElement('canvas');
            sc.width = scW;
            sc.height = scH;
            const sCtx = sc.getContext('2d');
            const imgData = sCtx.createImageData(scW, scH);
            const buf32 = new Uint32Array(imgData.data.buffer);

            const totalPx = scW * scH;
            const scanMask = new Float32Array(totalPx);
            const bezel = new Float32Array(totalPx);
            const halfW = scW / 2;
            const halfH = scH / 2;
            let idx = 0;
            for (let y = 0; y < scH; y++) {
                const ny = (y - halfH) / halfH;
                const ny2 = ny * ny;
                const ny4 = ny2 * ny2;
                for (let x = 0; x < scW; x++) {
                    const nx = (x - halfW) / halfW;
                    const nx2 = nx * nx;
                    const r2 = nx2 + ny2;
                    const srcY = halfH + ny * (1 + 0.12 * r2) * halfH;
                    scanMask[idx] = 0.5 + 0.5 * Math.sin(srcY * Math.PI);
                    const se = nx2 * nx2 + ny4;
                    if (se <= 0.78) {
                        bezel[idx] = 1.0;
                    } else {
                        const t = Math.min(1.0, (se - 0.78) / 0.52);
                        bezel[idx] = 1.0 - t * t * (3 - 2 * t);
                    }
                    idx++;
                }
            }
            store.crt = { sc, sCtx, imgData, buf32, scanMask, bezel };
        },
        render(ctx, w, h, state, u) {
            if (!u.store.crt) u.reinit();
            const crt = u.store.crt;
            if (!crt) return;

            const { buf32, scanMask, bezel, sCtx, imgData, sc } = crt;
            const totalPx = buf32.length;
            const ar = u.bgAccentRgb.r, ag = u.bgAccentRgb.g, ab = u.bgAccentRgb.b;
            const br = u.bgRgb.r, bgVal = u.bgRgb.g, bb = u.bgRgb.b;

            for (let idx = 0; idx < totalPx; idx++) {
                const bz = bezel[idx];
                if (bz <= 0.01) {
                    buf32[idx] = (255 << 24) | (bb << 16) | (bgVal << 8) | br;
                    continue;
                }
                const beam = 0.15 + 0.85 * scanMask[idx];
                const n = Math.random();
                const base = n > 0.40 ? (n * 0.42) : (n * 0.15);
                const spark = (n > 0.94 ? 18 : 0);
                const intensity = base * beam * bz;
                const r = Math.min(255, (br + (ar - br) * intensity + spark * beam * bz)) | 0;
                const g = Math.min(255, (bgVal + (ag - bgVal) * intensity + spark * beam * bz)) | 0;
                const b = Math.min(255, (bb + (ab - bb) * intensity + spark * beam * bz)) | 0;
                buf32[idx] = (255 << 24) | (b << 16) | (g << 8) | r;
            }
            sCtx.putImageData(imgData, 0, 0);

            ctx.clearRect(0, 0, w, h);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(sc, 0, 0, w, h);
        }
    });
})();
