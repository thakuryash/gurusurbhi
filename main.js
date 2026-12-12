const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");

function onScroll() {
  header.classList.toggle("is-stuck", window.scrollY > 8);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector(".nav-toggle__label").textContent = open ? "Close" : "Menu";
});

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.querySelector(".nav-toggle__label").textContent = "Menu";
  }
});

const filters = document.querySelectorAll(".filters button");
const shots = document.querySelectorAll(".shot");

filters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filters.forEach((item) => {
      const on = item === button;
      item.classList.toggle("is-on", on);
      item.setAttribute("aria-pressed", String(on));
    });
    shots.forEach((shot) => {
      const show = filter === "all" || shot.dataset.group === filter;
      shot.hidden = !show;
    });
  });
});

const dialog = document.querySelector("#lightbox");
const lightboxImg = document.querySelector("#lightbox-img");
const lightboxCap = document.querySelector("#lightbox-cap");

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

document.querySelector("#masonry").addEventListener("click", (event) => {
  const shot = event.target.closest(".shot");
  if (!shot || shot.hidden) return;
  lightboxImg.src = shot.dataset.full;
  lightboxImg.alt = shot.querySelector("img").alt;
  lightboxCap.textContent = shot.dataset.caption;
  dialog.showModal();
});

const form = document.querySelector("#enquiry");
const error = document.querySelector("#form-error");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  const arrive = String(data.get("arrive") || "");
  const depart = String(data.get("depart") || "");
  const guests = String(data.get("guests") || "").trim();
  const note = String(data.get("note") || "").trim();

  if (!name) {
    error.hidden = false;
    error.textContent = "Add your name so we know who to reply to.";
    document.querySelector("#guest-name").focus();
    return;
  }
  if (arrive && depart && depart < arrive) {
    error.hidden = false;
    error.textContent = "Check-out is before check-in. Please swap the dates.";
    document.querySelector("#depart").focus();
    return;
  }

  error.hidden = true;
  const lines = [
    "Hello Guru Surbhi, I would like to enquire.",
    `Name: ${name}`,
    phone ? `Phone: ${phone}` : "",
    arrive ? `Check in: ${arrive}` : "",
    depart ? `Check out: ${depart}` : "",
    guests ? `Guests: ${guests}` : "",
    note ? `Note: ${note}` : ""
  ].filter(Boolean);

  const url = `https://wa.me/918580922251?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(url, "_blank", "noopener");
});
