/* Lightweight interactions: active contents link and guide search. */
document.addEventListener("DOMContentLoaded", () => {
  const links = Array.from(document.querySelectorAll(".toc nav a"));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const setActive = (id) => {
    links.forEach((link) => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: "-12% 0px -70% 0px", threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }

  links.forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href").slice(1);
      setActive(id);
    });
  });

  const inlineButtons = Array.from(document.querySelectorAll(".inline-spoiler button"));
  inlineButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const content = button.nextElementSibling;
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      button.textContent = expanded ? "Показать спойлер" : "Скрыть спойлер";
      if (content) content.hidden = expanded;
    });
  });

  const spoilers = Array.from(document.querySelectorAll("details.spoiler"));
  if (spoilers.length) {
    const article = document.querySelector(".article");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "spoiler-toggle";

    const update = () => {
      const allOpen = spoilers.every((item) => item.open)
        && inlineButtons.every((button) => button.getAttribute("aria-expanded") === "true");
      toggle.textContent = allOpen
        ? "Скрыть спойлеры"
        : `Показать все спойлеры · ${spoilers.length + inlineButtons.length}`;
      toggle.setAttribute("aria-pressed", String(allOpen));
    };

    toggle.addEventListener("click", () => {
      const openAll = !spoilers.every((item) => item.open)
        || inlineButtons.some((button) => button.getAttribute("aria-expanded") !== "true");
      spoilers.forEach((item) => { item.open = openAll; });
      inlineButtons.forEach((button) => {
        button.setAttribute("aria-expanded", String(openAll));
        button.textContent = openAll ? "Скрыть спойлер" : "Показать спойлер";
        const content = button.nextElementSibling;
        if (content) content.hidden = !openAll;
      });
      update();
    });

    spoilers.forEach((item) => item.addEventListener("toggle", update));
    if (article) article.prepend(toggle);
    update();
  }

  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const slides = Array.from(track.children);
    const prev = carousel.querySelector(".carousel-prev");
    const next = carousel.querySelector(".carousel-next");
    let index = 0;
    const show = () => { track.style.transform = `translateX(-${index * 100}%)`; };
    prev.addEventListener("click", () => { index = (index - 1 + slides.length) % slides.length; show(); });
    next.addEventListener("click", () => { index = (index + 1) % slides.length; show(); });
  });

  const search = document.getElementById("guide-search");
  if (search) {
    const cards = Array.from(document.querySelectorAll(".guide-card"));
    const status = document.getElementById("search-status");
    const noResults = document.getElementById("no-results");

    const normalise = (value) => value
      .toLocaleLowerCase("ru")
      .replaceAll("е", "е")
      .trim();

    search.addEventListener("input", () => {
      const query = normalise(search.value);
      let visibleCount = 0;
      cards.forEach((card) => {
        const haystack = normalise(card.dataset.search || card.textContent);
        const match = !query || haystack.includes(query);
        card.hidden = !match;
        if (match) visibleCount += 1;
      });
      if (status) {
        status.textContent = query
          ? `Найдено руководств: ${visibleCount}`
          : `Все ${cards.length} руководств`;
      }
      if (noResults) noResults.hidden = visibleCount !== 0;
      document.querySelectorAll(".guide-group").forEach((group) => {
        group.hidden = !group.querySelector(".guide-card:not([hidden])");
      });
    });
  }
});
