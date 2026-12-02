from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=root)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch()
                page = browser.new_page()
                page.goto(f"http://127.0.0.1:{server.server_port}/#demo")
                demo = page.get_by_role("region", name="Try the CoreGuard dashboard")
                synced = demo.get_by_role("radio", name="Synced", exact=True)
                syncing = demo.get_by_role("radio", name="Syncing", exact=True)
                synced_panel = demo.get_by_role("region", name="Synced node example")
                syncing_panel = demo.get_by_role("region", name="Syncing node example")

                expect(synced).to_be_checked()
                expect(synced_panel).to_be_visible()
                expect(syncing_panel).to_be_hidden()
                synced.press("ArrowRight")
                expect(syncing).to_be_checked()
                expect(syncing_panel).to_be_visible()
                expect(synced_panel).to_be_hidden()

                details = demo.get_by_text("Details", exact=True)
                details.press("Enter")
                expect(demo.get_by_text("Tor bootstrap", exact=True)).to_be_visible()
                details.press("Enter")
                expect(demo.get_by_text("Tor bootstrap", exact=True)).to_be_hidden()
                expect(demo.get_by_text("Sample data", exact=True)).to_be_visible()
                browser.close()
        finally:
            server.shutdown()
            worker.join()
