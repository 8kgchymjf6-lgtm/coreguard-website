(() => {
    const links = [...document.querySelectorAll("a.screenshot-link")];
    if (!links.length || !window.HTMLDialogElement ||
        typeof HTMLDialogElement.prototype.showModal !== "function") return;

    const dialog = document.createElement("dialog");
    dialog.className = "image-viewer";
    dialog.setAttribute("aria-label", "Screenshot viewer");
    dialog.innerHTML = '<div class="viewer-toolbar"><span class="viewer-count" aria-live="polite"></span><button type="button" class="viewer-close" aria-label="Close screenshot viewer">×</button></div><img class="viewer-image" alt=""><div class="viewer-navigation"><button type="button" class="viewer-prev" aria-label="Previous screenshot">‹</button><span class="viewer-caption"></span><button type="button" class="viewer-next" aria-label="Next screenshot">›</button></div>';
    document.body.append(dialog);
    const image = dialog.querySelector(".viewer-image");
    const close = dialog.querySelector(".viewer-close");
    const previous = dialog.querySelector(".viewer-prev");
    const next = dialog.querySelector(".viewer-next");
    let index = 0;
    let opener;
    function show(i) {
        index = (i + links.length) % links.length;
        const link = links[index];
        image.alt = link.querySelector("img")?.alt || "CoreGuard screenshot";
        image.src = link.href;
        dialog.querySelector(".viewer-caption").textContent = image.alt;
        dialog.querySelector(".viewer-count").textContent = (index + 1) + " / " + links.length;
    }
    previous.hidden = next.hidden = links.length < 2;
    links.forEach((link, i) => {
        link.setAttribute("aria-haspopup", "dialog");
        link.setAttribute("aria-label", "View screenshot: " + (link.querySelector("img")?.alt || "CoreGuard"));
        link.addEventListener("click", event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            opener = link;
            show(i);
            dialog.showModal();
            close.focus();
        });
    });
    close.addEventListener("click", () => dialog.close());
    previous.addEventListener("click", () => show(index - 1));
    next.addEventListener("click", () => show(index + 1));
    dialog.addEventListener("click", event => {
        if (event.target === dialog) {
            const rect = dialog.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right ||
                event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
        }
    });
    dialog.addEventListener("keydown", event => {
        if (links.length < 2) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            show(index + (event.key === "ArrowLeft" ? -1 : 1));
        }
    });
    dialog.addEventListener("close", () => opener?.focus());
})();
