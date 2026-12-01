// الواجهة العامة: الوضع الليلي، القائمة الجانبية، الظهور التدريجي، الفلاتر.
const root = document.documentElement;
const storageKey = "luahah-theme";

function applyTheme(theme) {
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  const label = document.querySelector("[data-theme-label]");
  if (label) label.textContent = theme === "dark" ? "نهاري" : "ليلي";
}

const saved = localStorage.getItem(storageKey);
const fallback = root.dataset.themeDefault || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(saved || fallback);

document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = root.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem(storageKey, next);
    applyTheme(next);
  });
});

// القائمة الجانبية
const drawer = document.getElementById("app-drawer");
const overlay = document.getElementById("app-overlay");
function setDrawer(open) {
  drawer?.classList.toggle("is-open", open);
  overlay?.classList.toggle("is-open", open);
  document.body.style.overflow = open ? "hidden" : "";
}
document.querySelectorAll("[data-drawer-open]").forEach((b) => b.addEventListener("click", () => setDrawer(true)));
document.querySelectorAll("[data-drawer-close]").forEach((b) => b.addEventListener("click", () => setDrawer(false)));
overlay?.addEventListener("click", () => setDrawer(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setDrawer(false);
});

// ظهور تدريجي
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealItems.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("is-visible"));
}

// الفلاتر: إرسال تلقائي عند تغيير الاختيار
document.querySelectorAll("[data-auto-submit]").forEach((el) => {
  el.addEventListener("change", () => el.closest("form")?.requestSubmit());
});

// نسخ رابط الإدارة
document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
      const old = btn.textContent;
      btn.textContent = "تم النسخ ✓";
      setTimeout(() => (btn.textContent = old), 1800);
    } catch {
      prompt("انسخ الرابط:", text);
    }
  });
});

// تأكيد الحذف
document.querySelectorAll("[data-confirm]").forEach((form) => {
  form.addEventListener("submit", (e) => {
    if (!confirm(form.dataset.confirm || "هل أنت متأكد؟")) e.preventDefault();
  });
});
