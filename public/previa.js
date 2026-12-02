const dialog = document.querySelector("#choice-result");
document.querySelector('[data-choice="decline"]').addEventListener("click", () => dialog.showModal());

const viewer = document.querySelector("#sample-viewer");
const viewerScroll = viewer.querySelector(".viewer-scroll");
const zoomButton = viewer.querySelector("#sample-zoom");
function setZoom(zoomed) {
  viewerScroll.classList.toggle("is-zoomed", zoomed);
  zoomButton.setAttribute("aria-pressed", String(zoomed));
  zoomButton.textContent = zoomed ? "Ver inteira" : "Zoom";
}
zoomButton.addEventListener("click", () => {
  setZoom(!viewerScroll.classList.contains("is-zoomed"));
});
for (const trigger of document.querySelectorAll("[data-sample]")) {
  trigger.addEventListener("click", () => {
    const selected = document.getElementById(trigger.dataset.sample);
    setZoom(selected.id === "lancamentos" && window.matchMedia("(max-width: 51.99rem)").matches);
    for (const sample of viewerScroll.children) sample.hidden = sample !== selected;
    for (const source of selected.querySelectorAll("[data-srcset]")) source.srcset = source.dataset.srcset;
    for (const image of selected.querySelectorAll("[data-src]")) image.src = image.dataset.src;
    viewer.querySelector("#sample-title").textContent = trigger.textContent.trim();
    viewer.showModal();
    viewerScroll.scrollTo(0, 0);
  });
}
