/** @type {const} Single source of truth for colors (light/dark). Dark = pure black (OLED friendly). */
const themeColors = {
  primary: { light: '#0F5B43', dark: '#79C6A2' },
  primarySoft: { light: '#E5F2EC', dark: '#1D3A2E' },
  background: { light: '#F7F8F6', dark: '#102019' },
  surface: { light: '#FFFFFF', dark: '#183027' },
  foreground: { light: '#17211C', dark: '#F2F6F3' },
  muted: { light: '#75817A', dark: '#A9B9B0' },
  border: { light: '#E2E8E3', dark: '#2E483B' },
  track: { light: '#EAF0EC', dark: '#24382E' },
  success: { light: '#3A9B78', dark: '#75D0A9' },
  warning: { light: '#D59F36', dark: '#F1C568' },
  error: { light: '#C96557', dark: '#EF8E7D' },
};

module.exports = { themeColors };
