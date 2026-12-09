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

  document.querySelectorAll(".inline-spoiler button").forEach((button) => {
    button.addEventListener("click", () => {
      const content = button.nextElementSibling;
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      button.textContent = expanded ? "Показать спойлер" : "Скрыть спойлер";
      if (content) content.hidden = expanded;
    });
  });

  const search = document.getElementById("guide-search");
  if (search) {
    const cards = Array.from(document.querySelectorAll(".guide-card"));
    const status = document.getElementById("search-status");
    const noResults = document.getElementById("no-results");

    const normalise = (value) => value
      .toLocaleLowerCase("ru")
      .replaceAll("ё", "е")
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
