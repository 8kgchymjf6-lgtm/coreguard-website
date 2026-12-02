# CoreGuard Website

Official product website and support documentation for CoreGuard,
a native Bitcoin Core monitoring application for macOS.

## Architecture

- Static HTML and CSS.
- Dependency-free JavaScript for the video preview and image viewer.
- No external fonts or analytics scripts.
- Responsive layout and native HTML interactions.
- GitHub Pages deployment.

## Pages

- Home
- Getting Started
- Support
- Privacy Policy
- Custom 404 page

## Local preview

Run:

    python3 -m http.server 8080 --bind 127.0.0.1

Open http://127.0.0.1:8080 in a browser.

## Validation

Run the same checks as GitHub Actions:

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

## Contributing and security

See the [contribution guide](CONTRIBUTING.md) for local checks and the
[security policy](SECURITY.md) for private vulnerability reporting. For help
using the app, start with the [support page](support.html).

## Publication

The website is published through GitHub Pages, and CoreGuard 1.0.1 is available as a free, stable GitHub release.
The final privacy review is pending.
GitHub Issues are intended for non-sensitive community support. They are public;
do not submit personal data or security vulnerabilities there.
A suitable private route for privacy-rights requests remains unresolved.

The CoreGuard application source code is maintained separately.

## Release baseline

CoreGuard 1.0.1, build 17.
Official release: https://github.com/8kgchymjf6-lgtm/coreguard/releases/tag/v1.0.1
The downloadable app is ad hoc signed and not Apple-notarized.
Apple Silicon, macOS 14 or later.


## Open source

CoreGuard is free and open source.

Built for privacy, transparency and self-sovereignty,
in the spirit of Bitcoin.

Your node. Your network. Your control.

## License

MIT License. See [LICENSE](LICENSE).

Existing third-party rights and notices remain applicable.

Project repository:
https://github.com/8kgchymjf6-lgtm/coreguard
