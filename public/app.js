document.querySelector("#newChatButton")?.addEventListener("click", () => {
  window.open("https://gemini.google.com/app", "_blank", "noopener");
});
document.querySelector("#menuButton").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("collapsed");
});
document.querySelector("#mobileMenuButton").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("collapsed");
});
document.querySelector("#themeButton").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  document.querySelector("#themeButton").textContent =
    document.body.classList.contains("dark") ? "☾" : "☼";
});
document.querySelector("#suggestions").addEventListener("click", (event) => {
  const card = event.target.closest("[data-prompt]");
  if (!card) return;
  window.open("https://gemini.google.com/app", "_blank", "noopener");
});
document.querySelector("#helpButton").addEventListener("click", () => {
  document.querySelector("#toast").textContent =
    "Gemini Launcher is an independent shortcut. Sign in and chat on Google's official Gemini website.";
  document.querySelector("#toast").classList.add("show");
  window.setTimeout(() => document.querySelector("#toast").classList.remove("show"), 3000);
});
if (window.innerWidth <= 680) {
  document.querySelector("#sidebar").classList.add("collapsed");
}
