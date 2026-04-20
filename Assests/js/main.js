if (window.AOS) {
  AOS.init();
}

document.addEventListener("DOMContentLoaded", function () {
  const navLinks = document.querySelectorAll(".nav-links > li > a[href]");

  const normalizePath = function (path) {
    const cleanPath = path.replace(/\/index\.html$/i, "").replace(/\/$/, "");
    return cleanPath || "/";
  };

  const currentPath = normalizePath(window.location.pathname);

  navLinks.forEach(function (link) {
    const linkPath = normalizePath(new URL(link.getAttribute("href"), window.location.href).pathname);
    const isActive = linkPath === currentPath;
    const mobileItem = link.closest("li")?.querySelector(".mobile-item");

    link.classList.toggle("nav-link-active", isActive);

    if (mobileItem) {
      mobileItem.classList.toggle("nav-link-active", isActive);
    }

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const phoneInputs = document.querySelectorAll("[data-phone-input]");

  phoneInputs.forEach(function (input) {
    input.addEventListener("input", function () {
      input.value = input.value.replace(/\D/g, "");
    });
  });

  const testimonialSliders = document.querySelectorAll("[data-testimonial-slider]");

  testimonialSliders.forEach(function (slider) {
    const viewport = slider.querySelector("[data-testimonial-viewport]");
    const track = slider.querySelector(".testimonials-track");
    const cards = Array.from(slider.querySelectorAll("[data-testimonial-card]"));
    const dots = Array.from(slider.querySelectorAll("[data-testimonial-dot]"));

    if (!viewport || !track || !cards.length || !dots.length) {
      return;
    }

    let activeIndex = 0;

    const getVisibleCount = function () {
      return window.matchMedia("(max-width: 767px)").matches ? 1 : 2;
    };

    const getSlideOffset = function (index) {
      const styles = window.getComputedStyle(track);
      const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
      const visibleCount = getVisibleCount();
      const maxStartIndex = Math.max(cards.length - visibleCount, 0);
      const startIndex = Math.min(index, maxStartIndex);

      return startIndex * (cards[0].offsetWidth + gap);
    };

    const setActiveTestimonial = function (index, shouldScroll) {
      activeIndex = Math.max(0, Math.min(index, cards.length - 1));

      cards.forEach(function (card, cardIndex) {
        card.classList.toggle("is-active", cardIndex === activeIndex);
      });

      dots.forEach(function (dot, dotIndex) {
        const isActive = dotIndex === activeIndex;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-current", isActive ? "true" : "false");
      });

      if (shouldScroll) {
        track.style.transform = `translateX(-${getSlideOffset(activeIndex)}px)`;
      }
    };

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener("click", function () {
        setActiveTestimonial(dotIndex, true);
      });
    });

    window.addEventListener("resize", function () {
      track.style.transform = `translateX(-${getSlideOffset(activeIndex)}px)`;
    });

    setActiveTestimonial(0, false);
  });

  const peopleSliders = document.querySelectorAll("[data-people-slider]");

  peopleSliders.forEach(function (slider) {
    const viewport = slider.querySelector("[data-people-viewport]");
    const track = slider.querySelector(".people-track");
    const cards = Array.from(slider.querySelectorAll("[data-people-card]"));
    const dotsContainer = slider.querySelector("[data-people-dots]");

    if (!viewport || !track || !cards.length || !dotsContainer) {
      return;
    }

    let activeIndex = 0;
    let dots = [];

    const getVisibleCount = function () {
      if (window.matchMedia("(max-width: 767px)").matches) {
        return 1;
      }

      if (window.matchMedia("(max-width: 991px)").matches) {
        return 2;
      }

      return 3;
    };

    const getMaxStartIndex = function () {
      return Math.max(cards.length - getVisibleCount(), 0);
    };

    const getSlideOffset = function (index) {
      const styles = window.getComputedStyle(track);
      const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
      const startIndex = Math.min(index, getMaxStartIndex());

      return startIndex * (cards[0].offsetWidth + gap);
    };

    const setActivePeopleSlide = function (index, shouldScroll) {
      activeIndex = Math.max(0, Math.min(index, getMaxStartIndex()));

      dots.forEach(function (dot, dotIndex) {
        const isActive = dotIndex === activeIndex;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-current", isActive ? "true" : "false");
      });

      cards.forEach(function (card, cardIndex) {
        const isVisible =
          cardIndex >= activeIndex &&
          cardIndex < activeIndex + getVisibleCount();

        card.setAttribute("aria-hidden", isVisible ? "false" : "true");
      });

      if (shouldScroll) {
        track.style.transform = `translateX(-${getSlideOffset(activeIndex)}px)`;
      }
    };

    const renderPeopleDots = function () {
      const dotsCount = getMaxStartIndex() + 1;
      dotsContainer.innerHTML = "";

      dots = Array.from({ length: dotsCount }, function (_, dotIndex) {
        const dot = document.createElement("button");
        dot.className = "people-dot";
        dot.type = "button";
        dot.setAttribute("aria-label", `Show employee slide ${dotIndex + 1}`);

        dot.addEventListener("click", function () {
          setActivePeopleSlide(dotIndex, true);
        });

        dotsContainer.appendChild(dot);
        return dot;
      });
    };

    renderPeopleDots();
    setActivePeopleSlide(0, false);

    window.addEventListener("resize", function () {
      renderPeopleDots();
      setActivePeopleSlide(activeIndex, true);
    });
  });

  const blogFilters = document.querySelector("[data-blog-filters]");
  const blogGrid = document.querySelector("[data-blog-grid]");

  if (blogFilters && blogGrid) {
    const filterButtons = Array.from(blogFilters.querySelectorAll("[data-filter]"));
    const blogCards = Array.from(blogGrid.querySelectorAll("[data-blog-card]"));

    const setBlogFilter = function (filterValue) {
      filterButtons.forEach(function (button) {
        const isActive = button.getAttribute("data-filter") === filterValue;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", isActive ? "true" : "false");
      });

      blogCards.forEach(function (card) {
        const category = card.getAttribute("data-category");
        const shouldShow = filterValue === "all" || category === filterValue;

        if (shouldShow) {
          card.hidden = false;

          window.requestAnimationFrame(function () {
            card.classList.remove("is-filtered");
          });

          return;
        }

        card.classList.add("is-filtered");

        window.setTimeout(function () {
          if (card.classList.contains("is-filtered")) {
            card.hidden = true;
          }
        }, 220);
      });
    };

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const filterValue = button.getAttribute("data-filter");

        if (!filterValue || button.classList.contains("is-active")) {
          return;
        }

        setBlogFilter(filterValue);
      });
    });

    setBlogFilter("all");
  }

  const careerFilters = document.querySelector("[data-career-filters]");
  const careerOpenList = document.querySelector("[data-career-open-list]");

  if (careerFilters && careerOpenList) {
    const filterButtons = Array.from(careerFilters.querySelectorAll("[data-role-filter]"));
    const jobCards = Array.from(careerOpenList.querySelectorAll("[data-job-card]"));

    const setCareerFilter = function (filterValue) {
      filterButtons.forEach(function (button) {
        const isActive = button.getAttribute("data-role-filter") === filterValue;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", isActive ? "true" : "false");
      });

      jobCards.forEach(function (card) {
        const category = card.getAttribute("data-role-category");
        const shouldShow = filterValue === "all" || category === filterValue;

        if (shouldShow) {
          card.hidden = false;

          window.requestAnimationFrame(function () {
            card.classList.remove("is-filtered");
          });

          return;
        }

        card.classList.add("is-filtered");

        window.setTimeout(function () {
          if (card.classList.contains("is-filtered")) {
            card.hidden = true;
          }
        }, 220);
      });
    };

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const filterValue = button.getAttribute("data-role-filter");

        if (!filterValue || button.classList.contains("is-active")) {
          return;
        }

        setCareerFilter(filterValue);
      });
    });

    setCareerFilter("all");
  }

  const accordions = document.querySelectorAll("[data-accordion]");

  accordions.forEach(function (accordion) {
    const items = Array.from(accordion.querySelectorAll("[data-accordion-item]"));

    if (!items.length) {
      return;
    }

    const getAccordionParts = function (item) {
      return {
        trigger: item.querySelector("[data-accordion-trigger]"),
        panel: item.querySelector("[data-accordion-panel]"),
      };
    };

    const openAccordionItem = function (item) {
      const { trigger, panel } = getAccordionParts(item);

      if (!trigger || !panel || item.classList.contains("is-open")) {
        return;
      }

      item.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      panel.style.height = "0px";

      window.requestAnimationFrame(function () {
        panel.style.height = `${panel.scrollHeight}px`;
      });
    };

    const closeAccordionItem = function (item) {
      const { trigger, panel } = getAccordionParts(item);

      if (!trigger || !panel || !item.classList.contains("is-open")) {
        return;
      }

      panel.style.height = `${panel.scrollHeight}px`;
      item.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");

      window.requestAnimationFrame(function () {
        panel.style.height = "0px";
      });
    };

    const initialOpenItem = items.find(function (item) {
      return item.classList.contains("is-open");
    }) || items[0];

    items.forEach(function (item) {
      const { trigger, panel } = getAccordionParts(item);

      if (!trigger || !panel) {
        return;
      }

      const isInitiallyOpen = item === initialOpenItem;

      item.classList.toggle("is-open", isInitiallyOpen);
      trigger.setAttribute("aria-expanded", isInitiallyOpen ? "true" : "false");
      panel.style.height = isInitiallyOpen ? "auto" : "0px";

      panel.addEventListener("transitionend", function (event) {
        if (event.propertyName !== "height") {
          return;
        }

        if (item.classList.contains("is-open")) {
          panel.style.height = "auto";
        }
      });

      trigger.addEventListener("click", function () {
        const isOpen = item.classList.contains("is-open");

        items.forEach(function (otherItem) {
          if (otherItem !== item) {
            closeAccordionItem(otherItem);
          }
        });

        if (isOpen) {
          closeAccordionItem(item);
        } else {
          openAccordionItem(item);
        }
      });
    });

    window.addEventListener("resize", function () {
      items.forEach(function (item) {
        const { panel } = getAccordionParts(item);

        if (!panel || !item.classList.contains("is-open")) {
          return;
        }

        panel.style.height = "auto";
      });
    });
  });
});

window.onscroll = function () {
  const scrollToTopButton = document.getElementById("scrollToTop");

  if (!scrollToTopButton) {
    return;
  }

  if (
    document.body.scrollTop > 100 ||
    document.documentElement.scrollTop > 100
  ) {
    scrollToTopButton.style.display = "block";
  } else {
    scrollToTopButton.style.display = "none";
  }
};

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}
