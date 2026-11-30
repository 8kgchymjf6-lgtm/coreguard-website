(() => {
    const video = document.getElementById("menu-bar-video");
    if (!video || !("IntersectionObserver" in window)) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let manuallyPaused = false;
    let automaticPause = false;

    function updatePlayback() {
        if (reducedMotion.matches) return;
        if (!visible || document.hidden) {
            if (!video.paused) {
                automaticPause = true;
                video.pause();
            }
            return;
        }
        if (!manuallyPaused && video.paused) {
            video.muted = true;
            video.play().catch(() => {
                // Browser autoplay restrictions: native controls remain available.
            });
        }
    }

    video.addEventListener("pause", () => {
        if (!automaticPause) manuallyPaused = true;
        automaticPause = false;
    });
    video.addEventListener("play", () => {
        manuallyPaused = false;
    });

    const observer = new IntersectionObserver(([entry]) => {
        // Separate start and stop thresholds prevent repeated toggling.
        visible = entry.isIntersecting && entry.intersectionRatio >= (visible ? 0.35 : 0.6);
        updatePlayback();
    }, { threshold: [0, 0.35, 0.6] });

    observer.observe(video);
    document.addEventListener("visibilitychange", updatePlayback);
    reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches && !video.paused) {
            automaticPause = true;
            video.pause();
        } else {
            updatePlayback();
        }
    });
})();
