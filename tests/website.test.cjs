const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const source = name => fs.readFileSync(path.join(__dirname, "../assets/js", name), "utf8");

function element(props = {}) {
    const listeners = {};
    return Object.assign({
        addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
        emit(name, event = {}) { for (const fn of listeners[name] || []) fn(event); },
        setAttribute(name, value) { this[name] = value; },
        focus() { this.focused = true; }
    }, props);
}

function videoFixture(reduced = false) {
    const video = element({
        paused: true, plays: 0,
        play() { this.paused = false; this.plays++; this.emit("play"); return Promise.resolve(); },
        pause() { this.paused = true; this.emit("pause"); }
    });
    const motion = element({ matches: reduced });
    const document = element({ hidden: false, getElementById: () => video });
    let notify;
    class Observer {
        constructor(callback) { notify = callback; }
        observe() {}
    }
    vm.runInNewContext(source("video-preview.js"), {
        document, window: { IntersectionObserver: Observer, matchMedia: () => motion },
        IntersectionObserver: Observer
    });
    return { video, motion, document, scroll(ratio) {
        notify([{ isIntersecting: ratio > 0, intersectionRatio: ratio }]);
    }};
}

test("video starts at 60%, stays playing above 35%, and pauses below it", () => {
    const f = videoFixture();
    f.scroll(.59); assert.equal(f.video.paused, true);
    f.scroll(.6); assert.equal(f.video.paused, false);
    f.scroll(.4); assert.equal(f.video.paused, false);
    f.scroll(.34); assert.equal(f.video.paused, true);
    f.scroll(.6); assert.equal(f.video.plays, 2);
});

test("manual pause survives scrolling", () => {
    const f = videoFixture();
    f.scroll(.8); f.video.pause(); f.scroll(0); f.scroll(.8);
    assert.equal(f.video.paused, true);
});

test("hidden tab pauses and visible tab resumes", () => {
    const f = videoFixture();
    f.scroll(.8); f.document.hidden = true; f.document.emit("visibilitychange");
    assert.equal(f.video.paused, true);
    f.document.hidden = false; f.document.emit("visibilitychange");
    assert.equal(f.video.paused, false);
});

test("reduced motion prevents autoplay", () => {
    const f = videoFixture(true);
    f.scroll(1); assert.equal(f.video.plays, 0);
});

function viewerFixture(count = 2) {
    const nodes = Object.fromEntries(["image", "close", "prev", "next", "caption", "count"].map(n => [".viewer-" + n, element()]));
    class Dialog {}
    Dialog.prototype.showModal = function () {};
    const dialog = element({
        querySelector: key => nodes[key],
        showModal() { this.open = true; },
        close() { this.open = false; this.emit("close"); },
        getBoundingClientRect: () => ({ left: 10, right: 100, top: 10, bottom: 100 })
    });
    const links = Array.from({length: count}, (_, i) => element({
        href: "image-" + i + ".png", querySelector: () => ({ alt: "Screenshot " + i })
    }));
    const document = { querySelectorAll: () => links, createElement: () => dialog, body: { append() {} } };
    vm.runInNewContext(source("image-viewer.js"), { document, window: { HTMLDialogElement: Dialog }, HTMLDialogElement: Dialog });
    return { dialog, links, nodes, open(i) { links[i].emit("click", { button: 0, preventDefault() {} }); }};
}

test("viewer opens selected image, wraps navigation, and restores focus", () => {
    const f = viewerFixture();
    f.open(1);
    assert.equal(f.dialog.open, true);
    assert.equal(f.nodes[".viewer-image"].src, "image-1.png");
    assert.equal(f.nodes[".viewer-count"].textContent, "2 / 2");
    f.dialog.emit("keydown", { key: "ArrowRight", preventDefault() {} });
    assert.equal(f.nodes[".viewer-image"].src, "image-0.png");
    f.nodes[".viewer-close"].emit("click");
    assert.equal(f.dialog.open, false);
    assert.equal(f.links[1].focused, true);
});

test("single image hides navigation; modified clicks preserve link behavior", () => {
    const f = viewerFixture(1);
    assert.equal(f.nodes[".viewer-prev"].hidden, true);
    f.links[0].emit("click", { button: 0, metaKey: true, preventDefault() { assert.fail("modified click intercepted"); } });
    assert.equal(f.dialog.open, undefined);
});

test("viewer closes on backdrop click", () => {
    const f = viewerFixture();
    f.open(0);
    f.dialog.emit("click", { target: f.dialog, clientX: 0, clientY: 0 });
    assert.equal(f.dialog.open, false);
});
