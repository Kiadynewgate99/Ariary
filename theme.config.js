/** @type {const} Single source of truth for colors (light/dark). Dark = pure black (OLED friendly). */
const themeColors = {
  primary: { light: '#0F5B43', dark: '#79C6A2' },
  primarySoft: { light: '#E5F2EC', dark: '#14261E' },
  background: { light: '#F7F8F6', dark: '#000000' },
  surface: { light: '#FFFFFF', dark: '#0A0A0A' },
  foreground: { light: '#17211C', dark: '#F5F5F5' },
  muted: { light: '#75817A', dark: '#A3A3A3' },
  border: { light: '#E2E8E3', dark: '#262626' },
  track: { light: '#EAF0EC', dark: '#1A1A1A' },
  success: { light: '#3A9B78', dark: '#75D0A9' },
  warning: { light: '#D59F36', dark: '#F1C568' },
  error: { light: '#C96557', dark: '#EF8E7D' },
};

module.exports = { themeColors };
