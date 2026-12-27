/* =========================================================
   Rava Institute — Interactive Application Logic
   ========================================================= */

(function () {
  const STORAGE_KEY = "rava_lang";
  const DEFAULT_LANG = "ckb";
  const WHATSAPP_NUMBER = "9647709746664";

  let currentLang = DEFAULT_LANG;
  let activeTeacherFilter = "all";

  function getNestedValue(obj, path) {
    return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3200);
  }

  function renderTeachers() {
    const grid = document.getElementById("teachersGrid");
    if (!grid || !window.RAVA_TEACHERS) return;

    const dict = window.RAVA_I18N[currentLang] || window.RAVA_I18N[DEFAULT_LANG];
    grid.innerHTML = "";

    window.RAVA_TEACHERS.forEach((teacher) => {
      const isVisible =
        activeTeacherFilter === "all" || teacher.subject === activeTeacherFilter;

      const card = document.createElement("article");
      card.className = "teacher-card" + (isVisible ? "" : " hidden");
      card.dataset.subject = teacher.subject;

      const subjectLabel = dict.subjects[teacher.subject] || teacher.subject;
      const teacherName = teacher.name[currentLang] || teacher.name.ckb;
      const teacherNote = teacher.note[currentLang] || teacher.note.ckb;

      card.innerHTML = `
        <div class="teacher-head">
          <div class="teacher-avatar" aria-hidden="true">${teacher.initials}</div>
          <div>
            <h3 class="teacher-name">${teacherName}</h3>
            <span class="teacher-subject-pill">${subjectLabel}</span>
          </div>
        </div>
        <p class="teacher-note">${teacherNote}</p>
      `;
      grid.appendChild(card);
    });
  }

  function applyLanguage(lang) {
    if (!window.RAVA_I18N || !window.RAVA_I18N[lang]) {
      lang = DEFAULT_LANG;
    }
    currentLang = lang;
    const dict = window.RAVA_I18N[lang];

    document.documentElement.lang = dict.lang;
    document.documentElement.dir = dict.dir;
    document.title = dict.pageTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", dict.pageDescription);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = getNestedValue(dict, key);
      if (val !== undefined) {
        if (val.includes("<span")) {
          el.innerHTML = val;
        } else {
          el.textContent = val;
        }
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      const val = getNestedValue(dict, key);
      if (val !== undefined) {
        el.setAttribute("placeholder", val);
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      // ignore storage restrictions
    }

    renderTeachers();
  }

  function initLanguageSwitcher() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyLanguage(btn.dataset.lang);
      });
    });

    let saved = DEFAULT_LANG;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && window.RAVA_I18N[stored]) {
        saved = stored;
      }
    } catch (_) {
      // default to Kurdish
    }
    applyLanguage(saved);
  }

  function initHeaderAndMenu() {
    const header = document.getElementById("siteHeader");
    const menuToggle = document.getElementById("menuToggle");
    const mobileDrawer = document.getElementById("mobileDrawer");

    window.addEventListener(
      "scroll",
      () => {
        if (header) {
          header.classList.toggle("scrolled", window.scrollY > 12);
        }
      },
      { passive: true }
    );

    if (menuToggle && mobileDrawer) {
      const closeDrawer = () => {
        mobileDrawer.classList.remove("open");
        mobileDrawer.setAttribute("aria-hidden", "true");
        menuToggle.setAttribute("aria-expanded", "false");
      };

      menuToggle.addEventListener("click", () => {
        const willOpen = !mobileDrawer.classList.contains("open");
        mobileDrawer.classList.toggle("open", willOpen);
        mobileDrawer.setAttribute("aria-hidden", String(!willOpen));
        menuToggle.setAttribute("aria-expanded", String(willOpen));
      });

      mobileDrawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeDrawer);
      });
    }
  }

  function initCourseFilters() {
    const filterButtons = document.querySelectorAll("[data-course-filter]");
    const courseCards = document.querySelectorAll("#coursesGrid .course-card");

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.courseFilter;
        filterButtons.forEach((b) => b.classList.toggle("active", b === btn));

        courseCards.forEach((card) => {
          const cats = (card.dataset.category || "").split(" ");
          const match = filter === "all" || cats.includes(filter);
          card.classList.toggle("hidden", !match);
        });
      });
    });

    // Clicking enroll on any course pre-selects that course in the contact form
    document.querySelectorAll("[data-course-select]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const gradeSelect = document.getElementById("studentGrade");
        if (gradeSelect) {
          gradeSelect.value = btn.dataset.courseSelect;
        }
      });
    });
  }

  function initSubjectAndTeacherFilters() {
    const teacherFilterBtns = document.querySelectorAll("[data-teacher-filter]");

    function setTeacherFilter(subject) {
      activeTeacherFilter = subject;
      teacherFilterBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.teacherFilter === subject);
      });
      renderTeachers();
    }

    teacherFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setTeacherFilter(btn.dataset.teacherFilter);
      });
    });

    document.querySelectorAll("[data-jump-subject]").forEach((card) => {
      card.addEventListener("click", () => {
        const subject = card.dataset.jumpSubject;
        setTeacherFilter(subject);
        const teachersSection = document.getElementById("teachers");
        if (teachersSection) {
          teachersSection.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function initContactAndSocials() {
    const tiktokBtn = document.getElementById("tiktokBtn");
    if (tiktokBtn) {
      tiktokBtn.addEventListener("click", () => {
        const dict = window.RAVA_I18N[currentLang] || window.RAVA_I18N[DEFAULT_LANG];
        showToast(dict.contact.tiktokToast);
      });
    }

    const form = document.getElementById("registrationForm");
    const statusEl = document.getElementById("formStatus");

    if (form && statusEl) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const dict = window.RAVA_I18N[currentLang] || window.RAVA_I18N[DEFAULT_LANG];

        const name = (document.getElementById("studentName").value || "").trim();
        const phone = (document.getElementById("studentPhone").value || "").trim();
        const gradeEl = document.getElementById("studentGrade");
        const gradeText = gradeEl.options[gradeEl.selectedIndex]?.textContent || "";
        const message = (document.getElementById("studentMessage").value || "").trim();

        if (!name || !phone) {
          statusEl.textContent = dict.form.errorRequired;
          statusEl.className = "form-status error";
          return;
        }

        const lines = [
          "Rava Institute — Registration Inquiry",
          `Name: ${name}`,
          `Phone: ${phone}`,
          `Course: ${gradeText}`,
        ];
        if (message) {
          lines.push(`Notes: ${message}`);
        }

        const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          lines.join("\n")
        )}`;

        window.open(waUrl, "_blank", "noopener,noreferrer");
        statusEl.textContent = dict.form.successSent;
        statusEl.className = "form-status success";
        form.reset();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLanguageSwitcher();
    initHeaderAndMenu();
    initCourseFilters();
    initSubjectAndTeacherFilters();
    initContactAndSocials();
  });
})();
