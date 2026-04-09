import { useThemeStore } from "../stores/themeStore";

export default function themeInit() {
  const isDark = useThemeStore.getState().isDark;
  if(localStorage.getItem("theme") === null) {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    useThemeStore.getState().set(prefersDark);
  }
  document.documentElement.classList.toggle("dark", isDark);
}