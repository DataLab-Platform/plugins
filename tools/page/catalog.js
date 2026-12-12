"use strict";

(() => {
  // Announcement banner shared by the DataLab Platform websites, published from
  // https://github.com/DataLab-Platform/announcement: shown when not empty
  const announcement = document.getElementById("announcement");
  if (announcement) {
    fetch(announcement.dataset.url)
      .then((response) => (response.ok ? response.text() : ""))
      .then((text) => {
        if (text.trim()) {
          announcement.querySelector(".wrap").innerHTML = text;
          announcement.hidden = false;
        }
      })
      .catch(() => {});
  }

  // The tutorial is published with the DataLab documentation: its button is
  // shown once the page is online, the other links remain otherwise
  const tutorial = document.getElementById("tutorial-link");
  if (tutorial) {
    fetch(tutorial.href, { method: "HEAD" })
      .then((response) => {
        if (response.ok) {
          tutorial.hidden = false;
          document.getElementById("contributing-link")?.classList.remove("primary");
        }
      })
      .catch(() => {});
  }

  for (const image of document.querySelectorAll(".plugin-icon")) {
    const updateIcon = () => {
      image.hidden = image.naturalWidth === 0;
      if (image.hidden) {
        console.warn(`Cannot load plugin icon: ${image.src}`);
      }
    };
    if (image.complete) {
      updateIcon();
    } else {
      image.addEventListener("load", updateIcon, { once: true });
      image.addEventListener("error", updateIcon, { once: true });
    }
  }

  const toolbar = document.querySelector(".toolbar");
  const cards = Array.from(document.querySelectorAll(".card"));
  if (!toolbar || cards.length === 0) {
    return;
  }
  const search = document.getElementById("search");
  const count = document.getElementById("count");
  const noMatch = document.getElementById("no-match");
  const noCommunity = document.getElementById("no-community");
  const hasCommunity = cards.some((card) => card.dataset.tier === "community");
  const filters = { tier: "", target: "" };
  const plugins = (n) => `${n} plugin${n === 1 ? "" : "s"}`;

  function update() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const visible =
        words.every((word) => card.dataset.search.includes(word)) &&
        (!filters.tier || card.dataset.tier === filters.tier) &&
        (!filters.target || card.dataset.targets.split(" ").includes(filters.target));
      card.hidden = !visible;
      shown += visible ? 1 : 0;
    }
    count.textContent =
      shown === cards.length ? plugins(shown) : `${shown} of ${plugins(cards.length)}`;
    // Invite authors rather than reporting a failed search
    const inviteCommunity = filters.tier === "community" && !hasCommunity;
    noCommunity.hidden = !inviteCommunity;
    noMatch.hidden = shown > 0 || inviteCommunity;
  }

  const buttons = Array.from(toolbar.querySelectorAll("button[data-filter]"));
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const group = button.dataset.filter;
      filters[group] = button.dataset.value;
      for (const other of buttons) {
        if (other.dataset.filter === group) {
          other.setAttribute("aria-pressed", String(other === button));
        }
      }
      update();
    });
  }
  search.addEventListener("input", update);
  toolbar.hidden = false;
})();
