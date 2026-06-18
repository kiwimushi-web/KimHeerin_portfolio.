const cards = document.querySelectorAll(".work-card");
const modal = document.querySelector("#workModal");
const modalImageWrap = document.querySelector("#modalImageWrap");
const modalImage = document.querySelector("#modalImage");
const modalTitle = document.querySelector("#modalTitle");
const modalDesc = document.querySelector("#modalDesc");
const modalDetail = document.querySelector("#modalDetail");
const closeButtons = document.querySelectorAll("[data-close-modal]");

let lastFocusedElement = null;

cards.forEach((card) => {
  card.addEventListener("click", () => openModal(card));
});

closeButtons.forEach((button) => {
  button.addEventListener("click", closeModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("is-open")) {
    closeModal();
  }
});

function openModal(card) {
  const thumbnailImage = card.querySelector("img");

  /*
    ★ 핵심: getAttribute로 읽어야 경로가 깨지지 않습니다.
       card.dataset.detailImage 는 브라우저가 절대경로로 변환하는 경우가 있어
       로컬 파일(file://)에서 링크가 깨질 수 있습니다.
       getAttribute("data-detail-image") 는 HTML에 적힌 값 그대로 가져옵니다.
  */
  const detailSrc = card.getAttribute("data-detail-image");

  // data-detail-image가 비어있거나 없으면 썸네일의 src 속성값(원본 경로)을 사용합니다.
  const finalSrc = (detailSrc && detailSrc.trim() !== "")
    ? detailSrc
    : (thumbnailImage ? thumbnailImage.getAttribute("src") : "");

  lastFocusedElement = document.activeElement;

  modalTitle.textContent = card.dataset.title;
  modalDesc.textContent = card.dataset.desc;
  modalDetail.textContent = card.dataset.detail;

  // 이미지 src 세팅 — 경로가 있을 때만 setAttribute, 없으면 숨김
  if (finalSrc) {
    modalImage.setAttribute("src", finalSrc);
    modalImage.alt = `${card.dataset.title} 상세 이미지`;
    modalImage.style.display = "block";
    modalImageWrap.classList.remove("no-image");
  } else {
    modalImage.removeAttribute("src");
    modalImage.style.display = "none";
    modalImageWrap.classList.add("no-image");
  }

  modal.scrollTop = 0;
  modalImageWrap.scrollTop = 0;

  // 썸네일 이미지로 배경 그라데이션 색상 추출
  if (thumbnailImage) {
    if (thumbnailImage.complete && thumbnailImage.naturalWidth > 0) {
      updateModalGradient(thumbnailImage);
    } else {
      thumbnailImage.addEventListener("load", () => updateModalGradient(thumbnailImage), { once: true });
    }
  }

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  modal.querySelector(".modal__close").focus();
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (lastFocusedElement) lastFocusedElement.focus();
}

function updateModalGradient(image) {
  try {
    const colorThief = new ColorThief();
    const [r, g, b] = colorThief.getColor(image);
    applyGradient(r, g, b);
  } catch (e) {
    applyGradient(15, 118, 110);
  }
}

function applyGradient(r, g, b) {
  const dr = Math.max(r - 55, 0);
  const dg = Math.max(g - 55, 0);
  const db = Math.max(b - 55, 0);
  modal.style.background = `
    radial-gradient(circle at 18% 12%, rgba(${r},${g},${b},0.64), transparent 42%),
    radial-gradient(circle at 86% 82%, rgba(${dr},${dg},${db},0.58), transparent 46%),
    linear-gradient(135deg, rgba(17,24,39,0.84), rgba(23,21,20,0.78))
  `;
}
