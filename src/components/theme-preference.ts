export const themeKey = "ovenbramble-theme";
export const themeEvent = "ovenbramble-theme-change";
export const darkQuery = "(prefers-color-scheme: dark)";

export const restoreTheme =
  "try{var t=localStorage.getItem(" +
  JSON.stringify(themeKey) +
  ");if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch{}";
