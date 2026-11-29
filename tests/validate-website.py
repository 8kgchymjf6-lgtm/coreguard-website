from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://8kgchymjf6-lgtm.github.io/coreguard-website/"

PAGES = (
    "index.html",
    "getting-started.html",
    "support.html",
    "privacy.html",
    "404.html",
)


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = []
        self.ids = set()
        self.headings = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)

        if tag == "h1":
            self.headings += 1

        if "id" in attrs:
            assert attrs["id"] not in self.ids
            self.ids.add(attrs["id"])

        if tag == "img":
            assert "alt" in attrs, "Missing image alt attribute"

        for key in ("href", "src"):
            if key in attrs:
                self.references.append(attrs[key])


parsed = {}

for name in PAGES:
    parser = PageParser()
    parser.feed((ROOT / name).read_text(encoding="utf-8"))
    parser.close()

    assert parser.headings == 1, name
    assert "main" in parser.ids, name

    parsed[name] = parser

for name, parser in parsed.items():
    for reference in parser.references:
        if reference.startswith(BASE):
            reference = reference[len(BASE):]

        url = urlsplit(reference)

        if url.scheme or url.netloc:
            continue

        target = unquote(url.path) or name

        assert (ROOT / target).is_file(), (
            name, reference
        )

        if url.fragment and target in parsed:
            assert unquote(url.fragment) in parsed[target].ids, (
                name, reference
            )

    print(f"PASS: {name}")

tree = ET.parse(ROOT / "sitemap.xml")
namespace = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}

urls = {
    item.text
    for item in tree.findall("s:url/s:loc", namespace)
}

expected = {
    BASE,
    BASE + "getting-started.html",
    BASE + "support.html",
    BASE + "privacy.html",
}

assert urls == expected

print("PASS: sitemap.xml")
print("ALL WEBSITE CHECKS PASSED")
