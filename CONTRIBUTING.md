# Contributing

This repository contains the CoreGuard project website.

Keep contributions accessible, lightweight and
privacy-focused.

Do not introduce advertising, analytics, tracking,
unnecessary dependencies or external scripts.

Validate website changes with:

    python3 tests/validate-website.py
    node --check assets/js/video-preview.js
    node --check assets/js/image-viewer.js
    node --test tests/website.test.cjs

The browser test checks keyboard interaction with the demo in Chromium.
With a Python virtual environment active, install the same Playwright version
used in CI and run the test:

    python3 -m pip install playwright==1.65.3
    python3 -m playwright install chromium
    python3 tests/test-demo-browser.py

On Linux, use `python3 -m playwright install --with-deps chromium` if the
system needs Chromium dependencies.

The project license does not override existing
third-party rights or notices.
