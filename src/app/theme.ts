import * as Burlak from 'burlak';

import { getReducedMotion } from './helpers';

export type TTheme = 'light' | 'dark';

const cookie = { name: 'theme', days: 365 };
const canvasRepaintDelay = 40;
const root = document.documentElement;
const emitter = new Burlak.Emitter();

export const getTheme = () => root.dataset.theme as TTheme;

export const onThemeChange = (callback: () => void) =>
  emitter.on('change', callback);

const setTheme = (theme: TTheme) => {
  root.dataset.theme = theme;
  Burlak.Cookie.set(cookie.name, theme, cookie.days);
  emitter.publish('change');
};

export const switchTheme = (theme: TTheme, control: HTMLElement) => {
  if (theme === getTheme()) {
    return;
  }

  if (getReducedMotion() || !document.startViewTransition) {
    setTheme(theme);

    return;
  }

  const bounds = control.getBoundingClientRect();
  const x = ((bounds.left + bounds.width / 2) / window.innerWidth) * 100;
  const y = ((bounds.top + bounds.height / 2) / window.innerHeight) * 100;

  root.style.setProperty('--theme-switch-origin', `${x}% ${y}%`);

  const transition = document.startViewTransition(async () => {
    setTheme(theme);
    await new Promise((resolve) => setTimeout(resolve, canvasRepaintDelay));
  });

  transition.ready.catch(() => null);
};

export const getColor = (name: string) =>
  getComputedStyle(root).getPropertyValue(name).trim();

export const getChartTheme = () => ({
  view: { styles: { background: getColor('--background') } },
  texts: { center: { styles: { color: getColor('--foreground') } } },
});
