import * as Burlak from 'burlak';

import Maskit from '../../package';

import { createTween, watchRejected } from '../animations';
import {
  createButton,
  createCode,
  createCopyLabel,
  createDemo,
  createElement,
  createField,
  createRow,
  createSection,
  createToggle,
} from '../components';
import { getPlaygroundCode } from '../examples';
import {
  enterText,
  getInputMode,
  getPlaceholder,
  getSample,
  getSlotStats,
  phoneMask,
} from '../masks';
import { getChartTheme, getColor, onThemeChange } from '../theme';

const maskParameter = 'mask';
const logSize = 8;

const getInitialMask = () =>
  decodeURIComponent(Burlak.Url.get(maskParameter) || '') || phoneMask;

const getSharedUrl = (mask: string): string =>
  Burlak.Url.set({ params: { [maskParameter]: mask } });

const createProgress = () => {
  const element = createElement<HTMLCanvasElement>('canvas', '', [], {
    role: 'img',
  });
  const state = { filled: 0, total: 0 };

  const getSettings = () => {
    const theme = getChartTheme();

    return {
      ...theme,
      offset: { top: 4, right: 4, bottom: 4, left: 4 },
      data: { volumed: false, hover: { value: 0 }, styles: { width: 12 } },
      tooltip: { enabled: false },
      texts: {
        center: {
          enabled: true,
          value: `${state.filled} / ${state.total}`,
          styles: { ...theme.texts.center.styles, fontSize: 22 },
        },
      },
    };
  };

  const getData = (share: number) => {
    const isComplete = state.total > 0 && state.filled === state.total;

    return [
      {
        label: 'Filled',
        value: share,
        color: getColor(isComplete ? '--online' : '--theme'),
      },
      {
        label: 'Empty',
        value: 1 - share,
        color: getColor('--edge'),
      },
    ];
  };

  const chart = new Burlak.Chart.Donut({
    element,
    data: getData(0),
    settings: getSettings(),
  });

  const setShare = createTween((share) => chart.setData(getData(share)));

  const render = () => {
    element.setAttribute(
      'aria-label',
      `${state.filled} of ${state.total} places filled`
    );
    chart.setSettings(getSettings());
    setShare(state.total ? state.filled / state.total : 0);
  };

  onThemeChange(render);

  return {
    element: createElement('div', 'progress', [element]),
    setStats: (stats: typeof state) => {
      Object.assign(state, stats);
      render();
    },
  };
};

const createLog = () => {
  const element = createElement('ol', 'log', [], {
    'aria-label': 'Called callbacks, latest first',
  });

  return {
    element,
    add: (name: string, instance: Maskit) => {
      element.prepend(
        createElement('li', '', [
          createElement('span', '', [
            Burlak.Date.format(new Date(), '{{hh}}:{{ii}}:{{ss}}'),
          ]),
          createElement('span', '', [name]),
          createElement('span', '', [instance.getValue()]),
        ])
      );

      [...element.children].slice(logSize).forEach(Burlak.DOM.remove);
    },
  };
};

export const createPlayground = () => {
  const state = { mask: getInitialMask(), resetOnBlur: false };

  const createControl = () =>
    createElement<HTMLInputElement>('input', 'control', [], {
      type: 'text',
      autocomplete: 'off',
      spellcheck: 'false',
    });
  const maskInput = createControl();
  const resultInput = createControl();
  const progress = createProgress();
  const log = createLog();
  const code = createCode('');

  const renderValue = (instance: Maskit) => {
    progress.setStats(getSlotStats(instance));
    resultInput.classList.toggle('is-complete', instance.isFilled());
  };

  const renderCode = () =>
    code.setCode(getPlaygroundCode(state.mask, state.resetOnBlur));

  const maskit = new Maskit(resultInput, {
    mask: state.mask,
    onInit: ({ instance }) => log.add('onInit', instance),
    onChange: ({ instance }) => {
      log.add('onChange', instance);
      renderValue(instance);
    },
    onFilled: ({ instance }) => log.add('onFilled', instance),
    offFilled: ({ instance }) => log.add('offFilled', instance),
    onBlur: ({ instance }) => log.add('onBlur', instance),
  });

  watchRejected(resultInput);

  const renderMask = () => {
    resultInput.placeholder = getPlaceholder(maskit);
    resultInput.inputMode = getInputMode(maskit);
    renderValue(maskit);
    renderCode();
  };

  const applyMask = (mask: string) => {
    state.mask = mask;
    maskit.setValue('');
    maskit.setMask(mask);
    window.history.replaceState({}, '', getSharedUrl(mask));
    renderMask();
  };

  maskInput.value = state.mask;
  maskInput.addEventListener('input', () => applyMask(maskInput.value));
  renderMask();

  const copyLabel = createCopyLabel({
    initial: 'Copy link',
    copied: 'Copied',
    failed: 'Copy the address',
  });
  const copyButton = createElement<HTMLButtonElement>(
    'button',
    'button',
    [copyLabel.element],
    { type: 'button', title: 'Link to this page with the current mask' }
  );

  copyButton.addEventListener('click', () =>
    copyLabel.copyText(getSharedUrl(state.mask))
  );

  const element = createSection({
    id: 'playground',
    title: 'Playground',
    lead: 'Change the mask, type into the result. The mask is kept in the page address, so it can be shared.',
    demos: [
      createDemo({
        id: 'playground-mask',
        title: 'Your mask',
        description:
          'The ring counts the places left to fill, the log shows which callbacks were called.',
        children: [
          createElement('div', 'fields', [
            createField('Mask', maskInput),
            createField('Result', resultInput),
          ]),
          createRow(
            createButton('Fill', () =>
              enterText(resultInput, getSample(maskit))
            ),
            createButton('Clear', () => enterText(resultInput, '')),
            createToggle('Clear incomplete on blur', false, (checked) => {
              state.resetOnBlur = checked;
              maskit.options.resetOnBlurIfInvalid = checked;
              renderCode();
            }),
            copyButton
          ),
          createElement('div', 'monitor', [progress.element, log.element]),
          code.element,
        ],
      }),
    ],
  });

  return {
    element,
    openMask: (mask: string) => {
      maskInput.value = mask;
      applyMask(mask);
      element.scrollIntoView();
      resultInput.focus({ preventScroll: true });
    },
  };
};
