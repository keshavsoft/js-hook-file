// Responsive navbar layout switcher (native popover when narrow, inline when it fits)
(() => {
  const header = document.querySelector(".site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = header?.querySelector("#site-menu");

  if (header && inner && menu) {
    let lastHeaderWidth = 0;

    const syncNavLayout = () => {
      const wasOpen = menu.matches?.(":popover-open") ?? false;
      header.classList.add("is-measuring");
      header.classList.add("is-wide");
      menu.removeAttribute("popover");

      const fits = inner.scrollWidth <= inner.clientWidth + 1;
      if (fits) {
        header.classList.add("is-wide");
        menu.removeAttribute("popover");
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (wasOpen && typeof menu.showPopover === "function") {
          menu.showPopover();
        }
      }

      lastHeaderWidth = header.getBoundingClientRect().width;
      requestAnimationFrame(() => header.classList.remove("is-measuring"));
    };

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const isWide = header.classList.contains("is-wide");
        if (isWide || w > lastHeaderWidth) {
          syncNavLayout();
        }
      }
    });

    observer.observe(header);
    observer.observe(menu);
    syncNavLayout();
  }

  // Copy buttons for code figures with polite live announcement
  const announcer = document.createElement("div");
  announcer.className = "visually-hidden";
  announcer.setAttribute("aria-live", "polite");
  announcer.setAttribute("aria-atomic", "true");
  document.body.appendChild(announcer);

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const figure = btn.closest(".code-figure");
      const code = figure?.querySelector("pre code")?.textContent ?? "";
      if (!code) return;

      const label = btn.textContent;
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = "Copied";
        announcer.textContent = "Code copied to clipboard.";
      } catch {
        btn.textContent = "Select manually";
        announcer.textContent = "Unable to copy automatically. Please select and copy manually.";
      }

      setTimeout(() => {
        btn.textContent = label;
      }, 1600);
    });
  });
})();
