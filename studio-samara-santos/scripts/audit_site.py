"""Audita metadados e todos os links/arquivos locais do site estático."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse
import json
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
SITE = "https://studiosamarasantos.vercel.app"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self.h1 = 0
        self.description = ""
        self.canonical = ""
        self.og_url = ""
        self.og_image = ""
        self.lang = ""
        self.robots = ""
        self.ids = set()
        self.links = []
        self.assets = []
        self.schema = []
        self._title = False
        self._schema = False
        self._schema_text = ""

    def handle_starttag(self, tag, pairs):
        attrs = dict(pairs)
        if tag == "html":
            self.lang = attrs.get("lang", "")
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "title":
            self._title = True
        if tag == "h1":
            self.h1 += 1
        if tag == "meta":
            if attrs.get("name") == "description":
                self.description = attrs.get("content", "")
            if attrs.get("name") == "robots":
                self.robots = attrs.get("content", "")
            if attrs.get("property") == "og:url":
                self.og_url = attrs.get("content", "")
            if attrs.get("property") == "og:image":
                self.og_image = attrs.get("content", "")
        if tag == "link":
            if attrs.get("rel") == "canonical":
                self.canonical = attrs.get("href", "")
            if attrs.get("href") and attrs.get("rel") in ("stylesheet", "icon"):
                self.assets.append(attrs["href"])
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag in ("img", "script", "iframe") and attrs.get("src"):
            self.assets.append(attrs["src"])
        if tag == "img" and (not attrs.get("alt") or not attrs.get("width") or not attrs.get("height")):
            self.assets.append("MISSING_IMAGE_METADATA:" + attrs.get("src", ""))
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self._schema = True
            self._schema_text = ""

    def handle_data(self, data):
        if self._title:
            self.title += data
        if self._schema:
            self._schema_text += data

    def handle_endtag(self, tag):
        if tag == "title":
            self._title = False
        if tag == "script" and self._schema:
            self.schema.append(self._schema_text)
            self._schema = False


def public_url(path):
    relative = path.relative_to(ROOT).as_posix()
    return SITE + ("/" if relative == "index.html" else "/" + relative.removesuffix("index.html"))


def local_file(url):
    parsed = urlparse(url)
    path = unquote(parsed.path).lstrip("/")
    return ROOT / path / "index.html" if not path or path.endswith("/") else ROOT / path


def main():
    pages = {}
    errors = []
    internal_links = 0
    external_links = set()
    for path in [ROOT / "index.html", *sorted((ROOT / "blog").rglob("index.html"))]:
        page = Page()
        page.feed(path.read_text(encoding="utf-8"))
        pages[public_url(path)] = (path, page)
    titles = {}
    for url, (path, page) in pages.items():
        if not page.title.strip() or not page.description.strip() or page.h1 != 1:
            errors.append(f"{path}: title, description ou H1 ausente/duplicado")
        if page.canonical != url or page.og_url != url:
            errors.append(f"{path}: canonical/og:url não coincide com {url}")
        if page.lang != "pt-BR" or "noindex" in page.robots or not page.og_image:
            errors.append(f"{path}: idioma, robots ou imagem social incorreta")
        elif urlparse(page.og_image).netloc == urlparse(SITE).netloc and not local_file(page.og_image).is_file():
            errors.append(f"{path}: og:image inexistente {page.og_image}")
        if page.title in titles:
            errors.append(f"Título duplicado: {path} e {titles[page.title]}")
        titles[page.title] = path
        for value in page.schema:
            try:
                schema = json.loads(value)
            except json.JSONDecodeError as exc:
                errors.append(f"{path}: JSON-LD inválido: {exc}")
                continue
            if "aggregateRating" in value or '"review"' in value:
                errors.append(f"{path}: marcação de avaliação própria indevida")
        for href in page.links:
            target = urljoin(url, href)
            parsed = urlparse(target)
            if parsed.netloc != urlparse(SITE).netloc:
                if parsed.scheme in ("http", "https"):
                    external_links.add(target.split("?")[0])
                continue
            internal_links += 1
            file = local_file(target)
            if not file.is_file():
                errors.append(f"{path}: link quebrado {href}")
                continue
            if parsed.fragment:
                destination = pages.get(target.split("#")[0])
                if destination and parsed.fragment not in destination[1].ids:
                    errors.append(f"{path}: âncora inexistente {href}")
        for src in page.assets:
            if src.startswith("MISSING_IMAGE_METADATA:"):
                errors.append(f"{path}: {src}")
                continue
            target = urljoin(url, src)
            if urlparse(target).netloc == urlparse(SITE).netloc and not local_file(target).is_file():
                errors.append(f"{path}: arquivo local ausente {src}")
    sitemap = ET.parse(ROOT / "sitemap.xml")
    listed = {item.text for item in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
    if listed != set(pages):
        errors.append(f"Sitemap difere das páginas: faltam {set(pages)-listed}, sobram {listed-set(pages)}")
    for item in sitemap.findall(".//{http://www.google.com/schemas/sitemap-image/1.1}loc"):
        if not local_file(item.text).is_file():
            errors.append(f"Imagem do sitemap ausente: {item.text}")
    for url, (path, page) in pages.items():
        if "/blog/" in url and url != SITE + "/blog/":
            targets = {urljoin(url, href).split("#")[0] for href in page.links}
            if SITE + "/" not in targets or SITE + "/blog/" not in targets:
                errors.append(f"{path}: artigo sem retorno para o site ou índice do blog")
    print(f"{len(pages)} páginas, {internal_links} links internos e {len(external_links)} URLs externas auditados")
    for error in errors:
        print("ERRO:", error)
    if errors:
        raise SystemExit(1)
    print("Canonical, OG, títulos, H1, sitemap, arquivos e links internos: OK")


if __name__ == "__main__":
    main()
