/**
 * Clockity Texture Pack: Custom Media Background (MP4 / WebM / GIF) & Ambience Audio
 * Keeps repo bloat-free by loading user-picked local files via Object URLs.
 */
(function () {
    if (!window.ClockityPacks) return;

    const mediaState = {
        kind: null, // 'video' | 'image' | null
        url: null,
        videoEl: null,
        imgEl: null,
        audioUrl: null,
        audioEl: null,
        audioPlaying: false
    };

    function ensureVideoEl() {
        if (!mediaState.videoEl) {
            const v = document.createElement('video');
            v.muted = true;
            v.loop = true;
            v.playsInline = true;
            v.preload = 'auto';
            mediaState.videoEl = v;
        }
        return mediaState.videoEl;
    }

    function ensureImgEl() {
        if (!mediaState.imgEl) {
            const img = document.createElement('img');
            img.id = 'clockity-media-img';
            img.alt = '';
            img.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:cover;z-index:0;pointer-events:none;display:none;transition:opacity 0.6s ease;';
            const bgCanvas = document.getElementById('bg-canvas');
            if (bgCanvas && bgCanvas.parentNode) {
                bgCanvas.parentNode.insertBefore(img, bgCanvas);
            } else {
                document.body.prepend(img);
            }
            mediaState.imgEl = img;
        }
        return mediaState.imgEl;
    }

    function ensureAudioEl() {
        if (!mediaState.audioEl) {
            const a = document.createElement('audio');
            a.loop = true;
            a.volume = 0.45;
            mediaState.audioEl = a;
        }
        return mediaState.audioEl;
    }

    function syncMediaVisibility() {
        const bgCanvas = document.getElementById('bg-canvas');
        const canvasActive = !!(bgCanvas && bgCanvas.classList.contains('active'));
        const selectedBtn = document.querySelector('#bg-anim-group .opt-pill.selected');
        const isMediaSelected = !!(selectedBtn && selectedBtn.dataset.bg === 'media-bg');
        const isSuspended = document.body.classList.contains('eco-governor') ||
                            document.body.classList.contains('blanker-active') ||
                            document.visibilityState === 'hidden';

        const shouldPlay = canvasActive && isMediaSelected && !isSuspended;

        if (mediaState.imgEl) {
            mediaState.imgEl.style.display = (shouldPlay && mediaState.kind === 'image') ? 'block' : 'none';
        }
        if (mediaState.videoEl) {
            if (shouldPlay && mediaState.kind === 'video') {
                if (mediaState.videoEl.paused) {
                    mediaState.videoEl.play().catch(() => {});
                }
            } else if (!mediaState.videoEl.paused) {
                mediaState.videoEl.pause();
            }
        }
    }

    window.ClockityPacks.registerBackground({
        id: 'media-bg',
        label: 'Custom Media',
        title: 'Local MP4/WebM/GIF background (pick file in Studio)',
        init() {
            syncMediaVisibility();
        },
        render(ctx, w, h) {
            syncMediaVisibility();
            ctx.clearRect(0, 0, w, h);

            if (mediaState.kind === 'video' && mediaState.videoEl && mediaState.videoEl.readyState >= 2) {
                const v = mediaState.videoEl;
                const vw = v.videoWidth || w;
                const vh = v.videoHeight || h;
                const scale = Math.max(w / vw, h / vh);
                const dw = vw * scale;
                const dh = vh * scale;
                const dx = (w - dw) * 0.5;
                const dy = (h - dh) * 0.5;
                ctx.drawImage(v, dx, dy, dw, dh);
            } else if (mediaState.kind !== 'image') {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
                ctx.fillRect(0, 0, w, h);
            }
        }
    });

    function mountStudioControls() {
        const studioPane = document.querySelector('.drawer-pane[data-tab-panel="studio"]');
        if (!studioPane || document.getElementById('media-ambience-panel')) return;

        const panel = document.createElement('div');
        panel.id = 'media-ambience-panel';
        panel.style.cssText = 'margin-top:0.85rem;padding-top:0.75rem;border-top:1px solid rgba(255,255,255,0.08);';
        panel.innerHTML = `
            <label class="section-label">Media & Ambience Pack</label>
            <div style="display:flex;gap:0.4rem;align-items:center;margin-bottom:0.45rem;">
                <button type="button" id="pack-pick-video-btn" class="opt-pill" style="flex:1;">Pick Video / GIF</button>
                <span id="pack-video-name" style="font-size:10px;color:#71717a;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">None loaded</span>
                <input type="file" id="pack-video-input" accept="video/*,image/gif,image/*" style="display:none;">
            </div>
            <div style="display:flex;gap:0.4rem;align-items:center;margin-bottom:0.45rem;">
                <button type="button" id="pack-pick-audio-btn" class="opt-pill" style="flex:1;">Pick Ambience Audio</button>
                <button type="button" id="pack-audio-toggle" class="opt-pill" disabled>Play</button>
                <input type="file" id="pack-audio-input" accept="audio/*" style="display:none;">
            </div>
            <div class="studio-slider-row">
                <span style="font-size:11px;color:#a1a1aa;min-width:52px;">Volume</span>
                <input type="range" id="pack-audio-vol" min="0" max="1" step="0.05" value="0.45">
                <span id="pack-audio-vol-val" style="font-size:11px;color:#fff;min-width:34px;text-align:right;">45%</span>
            </div>
            <div id="pack-audio-name" style="font-size:10px;color:#71717a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">No audio loaded</div>
        `;
        studioPane.appendChild(panel);

        const videoBtn = document.getElementById('pack-pick-video-btn');
        const videoInput = document.getElementById('pack-video-input');
        const videoName = document.getElementById('pack-video-name');

        videoBtn.addEventListener('click', () => videoInput.click());
        videoInput.addEventListener('change', () => {
            const file = videoInput.files && videoInput.files[0];
            if (!file) return;
            if (mediaState.url) URL.revokeObjectURL(mediaState.url);
            mediaState.url = URL.createObjectURL(file);

            if (file.type.startsWith('video/')) {
                mediaState.kind = 'video';
                const v = ensureVideoEl();
                v.src = mediaState.url;
                v.play().catch(() => {});
                if (mediaState.imgEl) mediaState.imgEl.style.display = 'none';
            } else {
                mediaState.kind = 'image';
                const img = ensureImgEl();
                img.src = mediaState.url;
                if (mediaState.videoEl) mediaState.videoEl.pause();
            }

            videoName.textContent = file.name;
            const bgBtn = document.querySelector('#bg-anim-group .opt-pill[data-bg="media-bg"]');
            if (bgBtn) bgBtn.click();
            syncMediaVisibility();
        });

        const audioBtn = document.getElementById('pack-pick-audio-btn');
        const audioInput = document.getElementById('pack-audio-input');
        const audioToggle = document.getElementById('pack-audio-toggle');
        const audioVol = document.getElementById('pack-audio-vol');
        const audioVolVal = document.getElementById('pack-audio-vol-val');
        const audioName = document.getElementById('pack-audio-name');

        audioBtn.addEventListener('click', () => audioInput.click());
        audioInput.addEventListener('change', () => {
            const file = audioInput.files && audioInput.files[0];
            if (!file) return;
            if (mediaState.audioUrl) URL.revokeObjectURL(mediaState.audioUrl);
            mediaState.audioUrl = URL.createObjectURL(file);
            const a = ensureAudioEl();
            a.src = mediaState.audioUrl;
            a.volume = parseFloat(audioVol.value);
            a.play().then(() => {
                mediaState.audioPlaying = true;
                audioToggle.textContent = 'Pause';
                audioToggle.classList.add('selected');
            }).catch(() => {
                mediaState.audioPlaying = false;
                audioToggle.textContent = 'Play';
                audioToggle.classList.remove('selected');
            });
            audioToggle.disabled = false;
            audioName.textContent = file.name;
        });

        audioToggle.addEventListener('click', () => {
            const a = ensureAudioEl();
            if (!a.src) return;
            if (a.paused) {
                a.play().then(() => {
                    mediaState.audioPlaying = true;
                    audioToggle.textContent = 'Pause';
                    audioToggle.classList.add('selected');
                }).catch(() => {});
            } else {
                a.pause();
                mediaState.audioPlaying = false;
                audioToggle.textContent = 'Play';
                audioToggle.classList.remove('selected');
            }
        });

        audioVol.addEventListener('input', () => {
            const v = parseFloat(audioVol.value);
            audioVolVal.textContent = `${Math.round(v * 100)}%`;
            if (mediaState.audioEl) mediaState.audioEl.volume = v;
        });
    }

    const bgCanvas = document.getElementById('bg-canvas');
    if (bgCanvas) {
        new MutationObserver(syncMediaVisibility).observe(bgCanvas, { attributes: true, attributeFilter: ['class'] });
    }
    new MutationObserver(syncMediaVisibility).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', syncMediaVisibility);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountStudioControls);
    } else {
        mountStudioControls();
    }
})();
