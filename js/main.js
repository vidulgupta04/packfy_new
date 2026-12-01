
/* ========================================
   PACKFY - MAIN JAVASCRIPT
======================================== */

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    initializeNavigation();
    initializeScrollEffects();
    initializeAnimations();
    initializeEnquiryButtons();
    initializeContactForm();
    initializeImageFallbacks();
    initializeFooter();

});


/* ========================================
   MOBILE NAVIGATION
======================================== */

function initializeNavigation() {

    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");
    const navLinks = document.querySelectorAll(".nav-menu a");

    if (!menuToggle || !navMenu) {
        return;
    }

    function closeMenu() {

        navMenu.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.innerHTML =
            '<i class="fa-solid fa-bars"></i>';

    }

    menuToggle.addEventListener("click", function () {

        const isOpen = navMenu.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';

    });

    navLinks.forEach(function (link) {

        link.addEventListener("click", closeMenu);

    });

    document.addEventListener("click", function (event) {

        if (
            !navMenu.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            closeMenu();
        }

    });

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" &&
            navMenu.classList.contains("open")) {

            closeMenu();
            menuToggle.focus();

        }

    });

    window.addEventListener("resize", function () {

        if (window.innerWidth > 900) {
            closeMenu();
        }

    });

}


/* ========================================
   SCROLL EFFECTS
======================================== */

function initializeScrollEffects() {

    const header = document.getElementById("header");
    const backToTop = document.getElementById("backToTop");

    const navLinks = Array.from(
        document.querySelectorAll(".nav-link")
    );

    const sections = navLinks.map(function (link) {

        const sectionId = link.getAttribute("href");

        return document.querySelector(sectionId);

    }).filter(Boolean);

    let ticking = false;

    function updateScroll() {

        const currentScroll = window.scrollY;

        if (header) {

            header.classList.toggle(
                "scrolled",
                currentScroll > 40
            );

        }

        if (backToTop) {

            backToTop.classList.toggle(
                "visible",
                currentScroll > 500
            );

        }

        let currentSection = "home";

        sections.forEach(function (section) {

            const sectionTop =
                section.getBoundingClientRect().top +
                currentScroll - 150;

            if (currentScroll >= sectionTop) {

                currentSection = section.id;

            }

        });

        navLinks.forEach(function (link) {

            const isActive =
                link.getAttribute("href") ===
                "#" + currentSection;

            link.classList.toggle("active", isActive);

            if (isActive) {

                link.setAttribute("aria-current", "location");

            } else {

                link.removeAttribute("aria-current");

            }

        });

        ticking = false;

    }

    window.addEventListener("scroll", function () {

        if (!ticking) {

            window.requestAnimationFrame(updateScroll);
            ticking = true;

        }

    }, { passive: true });

    if (backToTop) {

        backToTop.addEventListener("click", function () {

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? "auto" : "smooth"
            });

        });

    }

    updateScroll();

}


/* ========================================
   SCROLL REVEAL ANIMATIONS
======================================== */

function initializeAnimations() {

    const revealElements = document.querySelectorAll(".reveal");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        reducedMotion ||
        !("IntersectionObserver" in window)
    ) {
        return;
    }

    document.documentElement.classList.add("js-enabled");

    const observer = new IntersectionObserver(
        function (entries, observerInstance) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observerInstance.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.12
        }
    );

    revealElements.forEach(function (element) {

        observer.observe(element);

    });

}


/* ========================================
   PRODUCT ENQUIRY BUTTONS
======================================== */

function initializeEnquiryButtons() {

    const enquiryButtons =
        document.querySelectorAll(".enquiry-btn");

    const productSelect =
        document.getElementById("product");

    const contactSection =
        document.getElementById("contact");

    if (!productSelect || !contactSection) {
        return;
    }

    enquiryButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const product = button.dataset.product;

            if (product) {

                productSelect.value = product;

            }

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            contactSection.scrollIntoView({
                behavior: reducedMotion ? "auto" : "smooth",
                block: "start"
            });

            productSelect.focus({
                preventScroll: true
            });

        });

    });

}


/* ========================================
   AJAX ENQUIRY FORM - NETLIFY
======================================== */

function initializeContactForm() {

    const form = document.getElementById("enquiryForm");

    const submitButton =
        document.getElementById("submitButton");

    const formStatus =
        document.getElementById("formStatus");

    if (!form || !submitButton || !formStatus) {
        return;
    }

    const originalButtonText = submitButton.innerHTML;

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (!form.checkValidity()) {

            form.reportValidity();
            return;

        }

        formStatus.className = "form-status";
        formStatus.textContent = "";

        /*
         * Local preview mode:
         * Netlify Forms cannot process a local file submission.
         */

        if (
            window.location.protocol === "file:" ||
            window.location.hostname === "localhost" ||
            window.location.hostname === "127.0.0.1"
        ) {

            showFormStatus(
                "The form is ready. Enquiry submission will be available after deploying to Netlify.",
                "error"
            );

            return;

        }

        submitButton.disabled = true;

        submitButton.innerHTML =
            'Sending... <i class="fa-solid fa-spinner fa-spin"></i>';

        const formData = new FormData(form);

        try {

            const response = await fetch("/", {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/x-www-form-urlencoded"
                },

                body: new URLSearchParams(formData).toString()

            });

            if (!response.ok) {

                throw new Error(
                    "Submission failed: " + response.status
                );

            }

            showFormStatus(
                "Thank you! Your enquiry has been submitted.",
                "success"
            );

            form.reset();

        } catch (error) {

            console.error("Packfy enquiry error:", error);

            showFormStatus(
                "Unable to submit your enquiry. Please email info@packfy.in or try again later.",
                "error"
            );

        } finally {

            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonText;

        }

    });

    function showFormStatus(message, type) {

        formStatus.textContent = message;
        formStatus.className = "form-status " + type;

    }

}


/* ========================================
   IMAGE FALLBACKS
======================================== */

function initializeImageFallbacks() {

    const images =
        document.querySelectorAll("img[data-fallback]");

    images.forEach(function (image) {

        function applyFallback() {

            if (image.dataset.fallbackApplied === "true") {
                return;
            }

            image.dataset.fallbackApplied = "true";

            image.src = createMachineIllustration(
                image.dataset.fallback
            );

            image.alt = "Conceptual packaging machinery illustration";

        }

        image.addEventListener("error", applyFallback);

        if (
            image.complete &&
            image.naturalWidth === 0
        ) {

            applyFallback();

        }

    });

}


/* ========================================
   CONCEPTUAL MACHINE SVG

   Temporary visual if the old website
   images are unavailable.
======================================== */

function createMachineIllustration(type) {

    function machine(x, y, scale) {

        return `
        <g transform="translate(${x} ${y}) scale(${scale})">

            <path d="M70 10 H170 L150 72 H90 Z"
                  fill="url(#steel)"
                  stroke="#71879a"
                  stroke-width="3"/>

            <rect x="25" y="72"
                  width="205" height="240" rx="8"
                  fill="url(#steel)"
                  stroke="#71879a"
                  stroke-width="3"/>

            <rect x="43" y="90"
                  width="125" height="180" rx="4"
                  fill="#20384c"/>

            <rect x="52" y="99"
                  width="107" height="162" rx="3"
                  fill="#42617a" opacity=".65"/>

            <path d="M105 75 V145 H133 V202"
                  fill="none"
                  stroke="#c5d4df"
                  stroke-width="14"/>

            <rect x="81" y="180"
                  width="65" height="12" rx="3"
                  fill="#b6c7d5"/>

            <rect x="88" y="198"
                  width="51" height="49" rx="4"
                  fill="#ed781e"/>

            <path d="M88 205 H139 M88 240 H139"
                  stroke="#fcc49a"
                  stroke-width="2"/>

            <rect x="180" y="92"
                  width="42" height="63" rx="3"
                  fill="#20384c"/>

            <rect x="186" y="98"
                  width="30" height="35" rx="2"
                  fill="#80b9d6"/>

            <circle cx="192" cy="144"
                    r="4" fill="#55bd89"/>

            <circle cx="208" cy="144"
                    r="4" fill="#ed781e"/>

            <rect x="180" y="172"
                  width="40" height="98" rx="3"
                  fill="#9bafbf"/>

            <path d="M188 190 H212 M188 198 H212
                     M188 206 H212 M188 214 H212"
                  stroke="#71879a"
                  stroke-width="3"/>

            <rect x="25" y="282"
                  width="205" height="30"
                  fill="#a8b9c7"/>

            <path d="M49 312 V347 M205 312 V347"
                  stroke="#8194a5"
                  stroke-width="11"/>

            <path d="M35 348 H65 M190 348 H220"
                  stroke="#8194a5"
                  stroke-width="7"
                  stroke-linecap="round"/>

            <rect x="210" y="264"
                  width="128" height="16" rx="3"
                  fill="#7890a4"/>

            <path d="M260 280 V340 M325 280 V340"
                  stroke="#9eafbc"
                  stroke-width="7"/>

            <rect x="271" y="233"
                  width="32" height="31" rx="3"
                  fill="#ed781e"/>

        </g>`;
    }

    const machinery = type === "system"

        ? machine(15, 100, 0.72) +
          machine(220, 65, 0.95) +
          machine(485, 120, 0.65)

        : machine(175, 25, 1.1);

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 750 480">

            <defs>
                <linearGradient id="steel">
                    <stop offset="0%" stop-color="#9cafbe"/>
                    <stop offset="45%" stop-color="#eff4f8"/>
                    <stop offset="100%" stop-color="#a3b6c5"/>
                </linearGradient>
            </defs>

            <ellipse cx="375" cy="430"
                     rx="280" ry="17"
                     fill="#71879a" opacity=".16"/>

            ${machinery}

            <text x="375" y="465"
                  text-anchor="middle"
                  font-family="Arial, sans-serif"
                  font-size="11"
                  letter-spacing="2"
                  fill="#8b9cad">
                CONCEPTUAL EQUIPMENT ILLUSTRATION
            </text>

        </svg>`;

    return "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(svg);

}


/* ========================================
   FOOTER
======================================== */

function initializeFooter() {

    const yearElement =
        document.getElementById("currentYear");

    if (yearElement) {

        yearElement.textContent =
            new Date().getFullYear();

    }

}
