const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");

function onScroll() {
  if (!header) return;
  header.classList.toggle("is-stuck", window.scrollY > 8);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.classList.toggle("is-open", open);
    toggle.querySelector(".nav-toggle__label").textContent = open ? "Close" : "Menu";
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.classList.remove("is-open");
      toggle.querySelector(".nav-toggle__label").textContent = "Menu";
    }
  });
}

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
      shot.hidden = !(filter === "all" || shot.dataset.group === filter);
    });
  });
});

const dialog = document.querySelector("#lightbox");
const lightboxImg = document.querySelector("#lightbox-img");
const lightboxCap = document.querySelector("#lightbox-cap");
const masonry = document.querySelector("#masonry");

if (dialog && lightboxImg && lightboxCap && masonry) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  masonry.addEventListener("click", (event) => {
    const shot = event.target.closest(".shot");
    if (!shot || shot.hidden) return;
    lightboxImg.src = shot.dataset.full;
    lightboxImg.alt = shot.querySelector("img")?.alt || "";
    lightboxCap.textContent = shot.dataset.caption || "";
    dialog.showModal();
  });
}

const form = document.querySelector("#enquiry");
const error = document.querySelector("#form-error");
const status = document.querySelector("#form-status");

function syncEnquiryFields() {
  if (!form) return;
  const intent = form.querySelector('input[name="intent"]:checked')?.value || "stay";
  const stayFields = form.querySelector("[data-stay-fields]");
  if (stayFields) stayFields.hidden = intent !== "stay";
}

if (form && error) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  form.querySelectorAll('input[type="date"]').forEach((input) => {
    input.min = today;
  });
  form.querySelectorAll('input[name="intent"]').forEach((input) => {
    input.addEventListener("change", syncEnquiryFields);
  });
  syncEnquiryFields();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const intent = String(data.get("intent") || "stay");
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const arrive = String(data.get("arrive") || "");
    const depart = String(data.get("depart") || "");
    const guests = String(data.get("guests") || "").trim();
    const room = String(data.get("room") || "").trim();
    const note = String(data.get("note") || "").trim();

    if (!name) {
      error.hidden = false;
      error.textContent = "Add your name so we know who to reply to.";
      form.querySelector("#guest-name")?.focus();
      return;
    }
    if (phone && phone.replace(/\D/g, "").length < 8) {
      error.hidden = false;
      error.textContent = "That phone number looks too short. Add the number we should call back.";
      form.querySelector("#guest-phone")?.focus();
      return;
    }
    if (intent === "stay" && arrive && depart && depart < arrive) {
      error.hidden = false;
      error.textContent = "Check-out is before check-in. Please swap the dates.";
      form.querySelector("#depart")?.focus();
      return;
    }

    error.hidden = true;
    const lines = [
      intent === "table"
        ? "Hello Guru Surbhi, I would like to enquire about a table."
        : "Hello Guru Surbhi, I would like to enquire about a room.",
      `Name: ${name}`,
      phone ? `Phone: ${phone}` : "",
      intent === "stay" && arrive ? `Check in: ${arrive}` : "",
      intent === "stay" && depart ? `Check out: ${depart}` : "",
      guests ? `Guests: ${guests}` : "",
      intent === "stay" && room ? `Room preference: ${room}` : "",
      note ? `Note: ${note}` : ""
    ].filter(Boolean);

    const url = `https://wa.me/918580922251?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
    if (status) {
      status.hidden = false;
      status.textContent = "WhatsApp should open with your enquiry. A room or table is confirmed only after we reply. If WhatsApp does not open, call +91 85809 22251.";
    }
  });
}
