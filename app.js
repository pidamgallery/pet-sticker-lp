"use strict";

const { samples, contactUrl, contactLabel, contactQr } = window.petStickerSite;
const styles = [
  { id: "2d", name: "2Dイラスト風" },
  { id: "3d", name: "3Dキャラクター風" },
];
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const dialog = document.querySelector("#compare-dialog");
const comparison = document.querySelector("#compare-pair");

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function stickerImage(sample, style, index, moving, lazy = false) {
  const image = new Image(320, 270);
  image.alt = "";
  image.decoding = "async";
  image.loading = lazy ? "lazy" : "eager";
  const number = String(index + 1).padStart(2, "0");
  const file = `${sample.directory}/${style.id}/${number}`;
  image.dataset.motion = `${file}.webp`;
  image.dataset.still = `${file}-still.webp`;
  image.src = moving ? image.dataset.motion : image.dataset.still;
  return image;
}

function openPair(sample, index, moving) {
  document.querySelector("#compare-title").textContent = sample.phrases[index];
  comparison.replaceChildren(...styles.map(style => {
    const figure = element("figure");
    figure.append(stickerImage(sample, style, index, moving), element("figcaption", "", style.name));
    return figure;
  }));
  dialog.showModal();
}

dialog.addEventListener("close", () => comparison.replaceChildren());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
    dialog.close();
  }
});

const heroSample = samples[0];
const heroImages = heroSample ? styles.map(style => {
  const figure = element("figure", `hero-preview__card hero-preview__card--${style.id}`);
  const art = stickerImage(heroSample, style, 0, !motionPreference.matches);
  art.alt = `前足を振ってジャンプする${heroSample.name}のスタンプ`;
  figure.append(art, element("figcaption", "", style.name));
  document.querySelector("#hero-preview").append(figure);
  return art;
}) : [];

function createGallery(sample) {
  const block = element("article", "sample");
  const photo = element("figure", "sample-photo");
  const portrait = new Image(...sample.photoSize);
  portrait.src = sample.photo;
  portrait.alt = sample.photoAlt;
  portrait.decoding = "async";
  photo.append(portrait, element("figcaption", "", "元の写真"));

  const actions = element("div", "sample-actions");
  const name = element("h3", "", sample.name);
  name.id = `sample-${sample.id}`;
  block.setAttribute("aria-labelledby", name.id);
  const toggle = element("button", "button button--outline motion-toggle");
  toggle.type = "button";
  const grid = element("div", "comparison");
  grid.id = `comparison-${sample.id}`;
  toggle.setAttribute("aria-controls", grid.id);
  actions.append(name, toggle);
  let moving = !motionPreference.matches;
  let manuallySet = false;
  for (const style of styles) {
    const panel = element("section", `style-panel style-panel--${style.id}`);
    const heading = element("h4", "", style.name);
    heading.id = `${grid.id}-${style.id}`;
    panel.setAttribute("aria-labelledby", heading.id);
    const stickers = element("div", "sticker-grid");
    sample.phrases.forEach((phrase, index) => {
      const button = element("button", "sticker");
      button.type = "button";
      button.setAttribute("aria-label", `${phrase}の2Dと3Dを拡大して比較`);
      button.setAttribute("aria-haspopup", "dialog");
      button.append(stickerImage(sample, style, index, moving, index >= 2));
      button.addEventListener("click", () => openPair(sample, index, moving));
      stickers.append(button);
    });
    panel.append(heading, stickers);
    grid.append(panel);
  }
  function updatePlayback() {
    toggle.textContent = moving ? "動きを止める" : "動きを再生";
    const images = [...grid.querySelectorAll("img"), ...(sample === heroSample ? heroImages : [])];
    images.forEach(image => {
      const next = moving ? image.dataset.motion : image.dataset.still;
      if (image.getAttribute("src") !== next) image.src = next;
    });
  }
  toggle.addEventListener("click", () => {
    manuallySet = true;
    moving = !moving;
    updatePlayback();
  });
  motionPreference.addEventListener("change", event => {
    if (manuallySet) return;
    moving = !event.matches;
    updatePlayback();
  });
  updatePlayback();
  block.append(photo, actions, grid);
  return block;
}

document.querySelector("#sample-list").append(...samples.map(createGallery));

if (contactUrl) {
  const contact = element("a", "button button--line", contactLabel || "お問い合わせ先を開く");
  contact.href = contactUrl;
  const contactOptions = document.querySelector("#contact-link");
  contactOptions.append(contact);
  if (contactQr) {
    const figure = element("figure", "contact-qr");
    const qr = new Image(132, 132);
    qr.alt = "公式LINEの友だち追加用QRコード";
    qr.src = contactQr;
    const caption = element("figcaption");
    caption.append(
      element("strong", "", "QRコードで友だち追加"),
      element("p", "", "スマートフォンのLINEで読み取ってください。"),
    );
    figure.append(qr, caption);
    contactOptions.append(figure);
  }
}
