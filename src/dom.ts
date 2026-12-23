export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className !== undefined) {
    node.className = className;
  }
  return node;
}

export function bindImage(image: HTMLImageElement, fallback: HTMLElement): void {
  image.addEventListener("error", () => {
    image.hidden = true;
    fallback.hidden = false;
  });
}

export function shot(
  src: string,
  alt: string,
  caption: string | null,
  errorText: string,
): HTMLElement {
  const figure = el("figure", "shot");
  const image = el("img");
  image.src = src;
  image.alt = alt;
  const fallback = el("p", "shot-error");
  fallback.hidden = true;
  fallback.textContent = errorText;
  bindImage(image, fallback);
  figure.append(image, fallback);
  if (caption !== null) {
    const figcaption = el("figcaption");
    figcaption.textContent = caption;
    figure.append(figcaption);
  }
  return figure;
}
