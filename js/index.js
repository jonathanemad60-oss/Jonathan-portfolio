// ===== DOM Elements =====
const navigationLinks = document.querySelectorAll(".nav-links a");
const pageSections = document.querySelectorAll("section[id]");
const documentElement = document.documentElement;
const darkModeButton = document.querySelector("#theme-toggle-button");
const categoryButtons = document.querySelectorAll(".portfolio-filter");
const projectCards = document.querySelectorAll(".portfolio-item");

const selectedButtonClasses = ["bg-linear-to-r", "from-primary", "to-secondary", "text-white"];
const defaultButtonClasses = ["bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300"];

const testimonialTrack = document.querySelector("#testimonials-carousel");
const testimonialItems = document.querySelectorAll(".testimonial-card");
const nextSlideButton = document.querySelector("#next-testimonial");
const previousSlideButton = document.querySelector("#prev-testimonial");
const slideIndicators = document.querySelectorAll(".carousel-indicator");

let activeSlideIndex = 0;

const openSettingsButton = document.getElementById("settings-toggle");
const settingsPanel = document.getElementById("settings-sidebar");
const closeSettingsButton = document.getElementById("close-settings");
const availableFonts = document.querySelectorAll(".font-option");
const colorOptionsContainer = document.getElementById("theme-colors-grid");
const restoreSettingsButton = document.getElementById("reset-settings");

const backToTopButton = document.getElementById("scroll-to-top");
const mobileNavigationButton = document.getElementById("mobile-menu-btn");
const mobileNavigationMenu = document.querySelector(".nav-links");

const dropdownContainers = document.querySelectorAll(".custom-select-wrapper");

// ===== Event Listeners =====
window.addEventListener("scroll", updateNavigationLink);

darkModeButton.addEventListener("click", switchDarkMode);

for (let index = 0; index < categoryButtons.length; index++) {
  categoryButtons[index].addEventListener("click", function () {
    displayFilteredProjects(categoryButtons[index]);
  });
}

nextSlideButton.addEventListener("click", moveToNextSlide);
previousSlideButton.addEventListener("click", moveToPreviousSlide);

for (let index = 0; index < slideIndicators.length; index++) {
  slideIndicators[index].addEventListener("click", function () {
    activeSlideIndex = index;
    refreshTestimonialCarousel();
  });
}

window.addEventListener("resize", function () {
  activeSlideIndex = 0;
  refreshTestimonialCarousel();
});

openSettingsButton.addEventListener("click", showSettingsPanel);
closeSettingsButton.addEventListener("click", hideSettingsPanel);
restoreSettingsButton.addEventListener("click", restoreDefaultSettings);

backToTopButton.addEventListener("click", returnToPageTop);
window.addEventListener("scroll", updateBackToTopVisibility);

mobileNavigationButton.addEventListener("click", switchMobileNavigation);

for (let index = 0; index < navigationLinks.length; index++) {
  navigationLinks[index].addEventListener("click", hideMobileNavigation);
}

document.addEventListener("keydown", function (keyboardEvent) {
  if (keyboardEvent.key === "Escape") {
    hideSettingsPanel();
  }
});

for (var index = 0; index < availableFonts.length; index++) {
  availableFonts[index].addEventListener("click", function () {
    changePageFont(this.dataset.font);
  });
}

colorOptionsContainer.addEventListener("click", function (mouseEvent) {
  var selectedColor = mouseEvent.target.closest(".color-swatch");

  if (!selectedColor) return;

  changeThemeColors(selectedColor.dataset.primary, selectedColor.dataset.secondary, selectedColor.dataset.accent);
});

for (let index = 0; index < dropdownContainers.length; index++) {
  const dropdown = dropdownContainers[index];
  const dropdownButton = dropdown.querySelector(".custom-select");
  const dropdownOptions = dropdown.querySelectorAll(".custom-option");

  dropdownButton.addEventListener("click", function () {
    switchDropdownState(dropdown);
  });

  dropdownButton.addEventListener("keydown", function (keyboardEvent) {
    if (keyboardEvent.key === "Enter" || keyboardEvent.key === " ") {
      keyboardEvent.preventDefault();
      switchDropdownState(dropdown);
    } else if (keyboardEvent.key === "Escape") {
      hideDropdown(dropdown);
    }
  });

  for (let optionIndex = 0; optionIndex < dropdownOptions.length; optionIndex++) {
    dropdownOptions[optionIndex].addEventListener("click", function () {
      updateSelectedOption(dropdown, dropdownOptions[optionIndex]);
    });
  }
}

document.addEventListener("click", function (mouseEvent) {
  if (!mouseEvent.target.closest(".custom-select-wrapper")) {
    hideAllDropdowns();
  }
});

// ===== Functions =====
function updateNavigationLink() {
  let visibleSectionId = "";

  for (let index = 0; index < pageSections.length; index++) {
    if (window.scrollY >= pageSections[index].offsetTop - 120) {
      visibleSectionId = pageSections[index].id;
    }
  }

  for (let index = 0; index < navigationLinks.length; index++) {
    navigationLinks[index].classList.remove("active");

    if (navigationLinks[index].getAttribute("href") === "#" + visibleSectionId) {
      navigationLinks[index].classList.add("active");
    }
  }
}

function switchDarkMode() {
  documentElement.classList.toggle("dark");

  if (documentElement.classList.contains("dark")) {
    darkModeButton.setAttribute("aria-pressed", "true");
  } else {
    darkModeButton.setAttribute("aria-pressed", "false");
  }
}

function updateButtonAppearance(buttonElement, selected) {
  const classesToRemove = selected ? defaultButtonClasses : selectedButtonClasses;
  const classesToAdd = selected ? selectedButtonClasses : defaultButtonClasses;

  for (let index = 0; index < classesToRemove.length; index++) {
    buttonElement.classList.remove(classesToRemove[index]);
  }

  for (let index = 0; index < classesToAdd.length; index++) {
    buttonElement.classList.add(classesToAdd[index]);
  }

  buttonElement.setAttribute("aria-pressed", selected);
}

function displayFilteredProjects(activeButton) {
  const selectedCategory = activeButton.dataset.filter;

  for (let index = 0; index < categoryButtons.length; index++) {
    updateButtonAppearance(categoryButtons[index], false);
  }

  updateButtonAppearance(activeButton, true);

  for (let index = 0; index < projectCards.length; index++) {
    const projectCategory = projectCards[index].dataset.category;

    if (selectedCategory === "all" || selectedCategory === projectCategory) {
      projectCards[index].classList.remove("hidden");
    } else {
      projectCards[index].classList.add("hidden");
    }
  }
}

function getVisibleSlidesCount() {
  if (window.innerWidth >= 1024) {
    return 3;
  } else if (window.innerWidth >= 640) {
    return 2;
  } else {
    return 1;
  }
}

function getMaximumSlideIndex() {
  return testimonialItems.length - getVisibleSlidesCount();
}

function moveToNextSlide() {
  if (activeSlideIndex >= getMaximumSlideIndex()) {
    activeSlideIndex = 0;
  } else {
    activeSlideIndex++;
  }

  refreshTestimonialCarousel();
}

function moveToPreviousSlide() {
  if (activeSlideIndex <= 0) {
    activeSlideIndex = getMaximumSlideIndex();
  } else {
    activeSlideIndex--;
  }

  refreshTestimonialCarousel();
}

function refreshTestimonialCarousel() {
  const slideWidth = 100 / getVisibleSlidesCount();

  testimonialTrack.style.transform = "translateX(" + activeSlideIndex * slideWidth + "%)";

  for (let index = 0; index < slideIndicators.length; index++) {
    if (index === activeSlideIndex) {
      slideIndicators[index].classList.remove("bg-slate-400", "dark:bg-slate-600");
      slideIndicators[index].classList.add("bg-accent");
      slideIndicators[index].setAttribute("aria-selected", "true");
    } else {
      slideIndicators[index].classList.remove("bg-accent");
      slideIndicators[index].classList.add("bg-slate-400", "dark:bg-slate-600");
      slideIndicators[index].setAttribute("aria-selected", "false");
    }
  }
}

var themeColorPresets = [
  { name: "الافتراضي", primary: "#6366f1", secondary: "#8b5cf6", accent: "#ec4899" },
  { name: "بنفسجي", primary: "#7c3aed", secondary: "#a855f7", accent: "#ec4899" },
  { name: "أزرق", primary: "#2563eb", secondary: "#38bdf8", accent: "#06b6d4" },
  { name: "أخضر", primary: "#059669", secondary: "#10b981", accent: "#14b8a6" },
  { name: "أحمر", primary: "#e11d48", secondary: "#f43f5e", accent: "#fb923c" },
  { name: "برتقالي", primary: "#d97706", secondary: "#f59e0b", accent: "#facc15" },
  { name: "تركواز", primary: "#0d9488", secondary: "#14b8a6", accent: "#22d3ee" },
  { name: "رمادي", primary: "#334155", secondary: "#475569", accent: "#64748b" },
];

function showSettingsPanel() {
  settingsPanel.classList.remove("translate-x-full");
  settingsPanel.setAttribute("aria-hidden", "false");
  openSettingsButton.setAttribute("aria-expanded", "true");
}

function hideSettingsPanel() {
  settingsPanel.classList.add("translate-x-full");
  settingsPanel.setAttribute("aria-hidden", "true");
  openSettingsButton.setAttribute("aria-expanded", "false");
}

function changePageFont(fontFamily) {
  document.body.classList.remove("font-alexandria", "font-tajawal", "font-cairo");
  document.body.classList.add("font-" + fontFamily);

  for (var index = 0; index < availableFonts.length; index++) {
    var fontButton = availableFonts[index];

    if (fontButton.dataset.font === fontFamily) {
      fontButton.classList.add("active", "border-primary", "bg-primary/10");
      fontButton.classList.remove("border-slate-200", "dark:border-slate-700");
      fontButton.setAttribute("aria-checked", "true");
    } else {
      fontButton.classList.remove("active", "border-primary", "bg-primary/10");
      fontButton.classList.add("border-slate-200", "dark:border-slate-700");
      fontButton.setAttribute("aria-checked", "false");
    }
  }
}

function changeThemeColors(primaryColor, secondaryColor, accentColor) {
  document.documentElement.style.setProperty("--color-primary", primaryColor);
  document.documentElement.style.setProperty("--color-secondary", secondaryColor);
  document.documentElement.style.setProperty("--color-accent", accentColor);

  highlightSelectedColor(primaryColor);
}

function highlightSelectedColor(primaryColor) {
  for (var index = 0; index < colorOptionsContainer.children.length; index++) {
    var colorButton = colorOptionsContainer.children[index];
    var checkMark = colorButton.querySelector("i");

    if (colorButton.dataset.primary === primaryColor) {
      colorButton.classList.add("border-white");
      colorButton.classList.remove("border-slate-200", "dark:border-slate-700");
      checkMark.classList.remove("hidden");
    } else {
      colorButton.classList.remove("border-white");
      colorButton.classList.add("border-slate-200", "dark:border-slate-700");
      checkMark.classList.add("hidden");
    }
  }
}

function renderThemeColorOptions() {
  for (var index = 0; index < themeColorPresets.length; index++) {
    var colorPreset = themeColorPresets[index];
    var colorButton = document.createElement("button");

    colorButton.type = "button";
    colorButton.className =
      "color-swatch h-12 w-12 rounded-full border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center transition-all";

    colorButton.style.background = "linear-gradient(135deg, " + colorPreset.primary + ", " + colorPreset.accent + ")";

    colorButton.dataset.primary = colorPreset.primary;
    colorButton.dataset.secondary = colorPreset.secondary;
    colorButton.dataset.accent = colorPreset.accent;

    colorButton.setAttribute("aria-label", colorPreset.name);
    colorButton.title = colorPreset.name;

    var checkIcon = document.createElement("i");
    checkIcon.className = "fa-solid fa-check text-white text-sm hidden";

    colorButton.appendChild(checkIcon);
    colorOptionsContainer.appendChild(colorButton);
  }
}

function restoreDefaultSettings() {
  changeThemeColors("#6366f1", "#8b5cf6", "#ec4899");
  changePageFont("tajawal");
}

function initializeThemeSettings() {
  renderThemeColorOptions();
  changePageFont("tajawal");
  highlightSelectedColor("#6366f1");
}

function switchMobileNavigation() {
  mobileNavigationMenu.classList.toggle("active");

  if (mobileNavigationMenu.classList.contains("active")) {
    mobileNavigationButton.setAttribute("aria-expanded", "true");
  } else {
    mobileNavigationButton.setAttribute("aria-expanded", "false");
  }
}

function hideMobileNavigation() {
  mobileNavigationMenu.classList.remove("active");
  mobileNavigationButton.setAttribute("aria-expanded", "false");
}

function updateBackToTopVisibility() {
  if (window.scrollY > 400) {
    backToTopButton.classList.remove("opacity-0", "invisible");
    backToTopButton.classList.add("opacity-100", "visible");
  } else {
    backToTopButton.classList.remove("opacity-100", "visible");
    backToTopButton.classList.add("opacity-0", "invisible");
  }
}

function returnToPageTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function switchDropdownState(dropdown) {
  const optionsContainer = dropdown.querySelector(".custom-options");

  if (optionsContainer.classList.contains("hidden")) {
    showDropdown(dropdown);
  } else {
    hideDropdown(dropdown);
  }
}

function showDropdown(dropdown) {
  hideAllDropdowns();

  const dropdownButton = dropdown.querySelector(".custom-select");
  const optionsContainer = dropdown.querySelector(".custom-options");
  const dropdownArrow = dropdownButton.querySelector("i");

  optionsContainer.classList.remove("hidden");
  dropdownButton.setAttribute("aria-expanded", "true");
  dropdownArrow.classList.add("rotate-180");
}

function hideDropdown(dropdown) {
  const dropdownButton = dropdown.querySelector(".custom-select");
  const optionsContainer = dropdown.querySelector(".custom-options");
  const dropdownArrow = dropdownButton.querySelector("i");

  optionsContainer.classList.add("hidden");
  dropdownButton.setAttribute("aria-expanded", "false");
  dropdownArrow.classList.remove("rotate-180");
}

function hideAllDropdowns() {
  for (let index = 0; index < dropdownContainers.length; index++) {
    hideDropdown(dropdownContainers[index]);
  }
}

function updateSelectedOption(dropdown, clickedOption) {
  const dropdownButton = dropdown.querySelector(".custom-select");
  const selectedValueText = dropdownButton.querySelector(".selected-text");
  const availableOptions = dropdown.querySelectorAll(".custom-option");

  selectedValueText.textContent = clickedOption.dataset.value;

  selectedValueText.classList.remove("text-slate-500", "dark:text-slate-400");
  selectedValueText.classList.add("text-slate-800", "dark:text-white");

  dropdownButton.dataset.value = clickedOption.dataset.value;

  for (let index = 0; index < availableOptions.length; index++) {
    availableOptions[index].classList.remove("bg-primary/20", "bg-secondary/20");
    availableOptions[index].setAttribute("aria-selected", "false");
  }

  if (clickedOption.className.indexOf("hover:bg-secondary/20") > -1) {
    clickedOption.classList.add("bg-secondary/20");
  } else {
    clickedOption.classList.add("bg-primary/20");
  }

  clickedOption.setAttribute("aria-selected", "true");

  hideDropdown(dropdown);
}

// ===== Initialize Page =====
updateNavigationLink();
initializeThemeSettings();
