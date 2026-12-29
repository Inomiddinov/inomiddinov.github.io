// A deliberately inert subset of HTML/CSS. Template parsing does not load
// resources. A fixed first meta CSP and an empty iframe sandbox are essential:
// no external resources, scripts, frames, forms, or navigation.
const blockedElements = new Set([
  "script",
  "iframe",
  "frame",
  "frameset",
  "object",
  "embed",
  "applet",
  "link",
  "meta",
  "base",
  "noscript",
  "template",
  "portal",
  "fencedframe",
]);
const urlAttributes = new Set([
  "href",
  "xlink:href",
  "src",
  "srcset",
  "srcdoc",
  "poster",
  "action",
  "formaction",
  "ping",
  "target",
  "background",
  "cite",
  "data",
  "manifest",
  "dynsrc",
  "lowsrc",
]);

export function buildHtmlPreview(code: string): string {
  const template = document.createElement("template");
  template.innerHTML = code;
  for (const element of Array.from(template.content.querySelectorAll("*"))) {
    if (
      element.namespaceURI !== "http://www.w3.org/1999/xhtml" ||
      blockedElements.has(element.localName)
    ) {
      element.remove();
      continue;
    }
    for (const attribute of Array.from(element.attributes)) {
      if (
        attribute.name.startsWith("on") ||
        urlAttributes.has(attribute.name)
      ) {
        element.removeAttribute(attribute.name);
      }
    }
  }
  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\">" +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    "</head><body>" +
    template.innerHTML +
    "</body></html>"
  );
}
