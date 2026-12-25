import './styles/index.scss';

import * as Burlak from 'burlak';

import {
  createCopyLabel,
  createDisplay,
  createElement,
  createIcon,
  createLink,
  createScramble,
} from './components';
import * as icons from './icons';
import { createFunctions } from './sections/functions';
import { createMasks } from './sections/masks';
import { createPlayground } from './sections/playground';
import { createSyntax } from './sections/syntax';
import { createUsage } from './sections/usage';
import { createTape } from './tape';
import { getTheme, onThemeChange, switchTheme, TTheme } from './theme';

const installCommand = 'npm install maskit';
const activeTargetTop = 120;
const revealOffset = 60;
const scrolledFrom = 16;

const links = {
  site: 'https://eburlak.vercel.app',
  github: 'https://github.com/eburlak/maskit',
  npm: 'https://www.npmjs.com/package/maskit',
  burlak: 'https://eburlak.github.io/burlak/',
};

const navigation = {
  playground: 'Playground',
  masks: 'Masks',
  functions: 'Functions',
  syntax: 'Syntax',
  usage: 'Usage',
};

const createThemeToggle = () => {
  const themes: Array<{ value: TTheme; icon: string }> = [
    { value: 'light', icon: icons.sun },
    { value: 'dark', icon: icons.moon },
  ];

  const buttons = themes.map(({ value, icon }) => {
    const button = createElement<HTMLButtonElement>(
      'button',
      '',
      [createIcon(icon)],
      { type: 'button', 'aria-label': `Switch to the ${value} theme` }
    );
    const renderPressed = () =>
      button.setAttribute('aria-pressed', String(getTheme() === value));

    button.addEventListener('click', () => switchTheme(value, button));
    onThemeChange(renderPressed);
    renderPressed();

    return button;
  });

  return createElement('div', 'theme-toggle', buttons);
};

const createHeader = () =>
  createElement('header', 'header', [
    createElement('div', 'header-inner', [
      createElement('a', 'brand', ['maskit'], { href: '#top' }),
      createElement('div', 'header-actions', [
        createElement(
          'nav',
          'nav',
          Object.entries(navigation).map(([id, label]) =>
            createElement('a', '', [label], { href: `#${id}` })
          )
        ),
        createThemeToggle(),
      ]),
    ]),
    createElement('span', 'scroll-progress', [], { 'aria-hidden': 'true' }),
  ]);

const createHero = () => {
  const label = createCopyLabel({
    initial: installCommand,
    copied: 'Copied, enjoy',
    failed: 'Select and copy manually',
  });
  const install = createElement<HTMLButtonElement>(
    'button',
    'install',
    [label.element],
    { type: 'button', title: 'Copy the command' }
  );

  install.addEventListener('click', () => label.copyText(installCommand));

  return createElement('div', 'hero', [
    createElement('div', 'hero-details', [
      createElement('h1', '', [
        createScramble('Input masks'),
        createScramble('for plain inputs.'),
      ]),
      createElement('p', '', [
        'Phones, cards, dates and your own patterns. Zero dependencies. Click the strip and type.',
      ]),
      createElement('div', 'hero-links', [
        install,
        createLink('GitHub', links.github, icons.github),
        createLink('npm', links.npm, icons.npm),
        createElement('span', 'version', [`v${VERSION}`]),
      ]),
    ]),
    createTape(),
  ]);
};

const createFinale = () => {
  const hint = createCopyLabel({
    initial: 'Click to copy',
    copied: 'Copied, enjoy',
    failed: installCommand,
  });
  const command = createElement<HTMLButtonElement>(
    'button',
    'finale',
    [
      createDisplay('npm i maskit'),
      createElement('span', 'finale-hint', [hint.element]),
    ],
    { type: 'button' }
  );

  command.addEventListener('click', () => hint.copyText(installCommand));

  return command;
};

const createFooter = () =>
  createElement('footer', 'footer', [
    createElement('p', '', [
      `© ${new Date().getFullYear()} `,
      createElement('a', '', ['Evgeniy Burlak'], { href: links.site }),
      ', built with ',
      createElement('a', '', ['burlak'], { href: links.burlak }),
    ]),
  ]);

const watchActiveTarget = () => {
  const anchors = [...document.querySelectorAll('.nav a')];
  const targets = [
    ...document.querySelectorAll(
      Object.keys(navigation)
        .map((id) => `#${id}`)
        .join(', ')
    ),
  ];

  const render = () => {
    const active = targets
      .filter((target) => target.getBoundingClientRect().top <= activeTargetTop)
      .pop();

    anchors.forEach((anchor) => {
      if (active && anchor.getAttribute('href') === `#${active.id}`) {
        anchor.setAttribute('aria-current', 'true');
      } else {
        anchor.removeAttribute('aria-current');
      }
    });
  };

  window.addEventListener('scroll', render, { passive: true });
  render();
};

const watchPageWidth = () => {
  const root = document.documentElement;

  new ResizeObserver(() =>
    root.style.setProperty('--page-width', `${root.clientWidth}px`)
  ).observe(root);
};

const watchReveal = () =>
  new Burlak.InView('.demo, .syntax tr, .finale', {
    in: (element) => element.classList.add('is-visible'),
    offset: { bottom: revealOffset },
  });

const watchScrolled = () => {
  const header = document.querySelector('.header');
  const render = () =>
    header?.classList.toggle('is-scrolled', window.scrollY > scrolledFrom);

  window.addEventListener('scroll', render, { passive: true });
  render();
};

const playground = createPlayground();

document.body.id = 'top';
document.body.prepend(
  createHeader(),
  createElement('main', 'page', [
    createHero(),
    playground.element,
    createMasks(playground.openMask),
    createFunctions(),
    createSyntax(),
    createUsage(`${links.github}#readme`),
    createFinale(),
  ]),
  createFooter()
);

watchPageWidth();
watchActiveTarget();
watchScrolled();
watchReveal();

if (location.hash) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
