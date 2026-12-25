import Maskit from '../package';

import { playDrop, playReveal, playWave, watchRejected } from './animations';
import { createElement } from './components';
import { getReducedMotion } from './helpers';
import {
  enterText,
  getInputMode,
  getIsSlot,
  getSample,
  getSlotStats,
  presets,
} from './masks';

const typingDelay = 130;
const completeDelay = 2200;
const shownLabels = ['Phone', 'Bank card', 'Date', 'Car plate'];

const shownPresets = presets.filter(({ label }) => shownLabels.includes(label));

export const createTape = () => {
  const state = { index: 0, sample: '', timeoutId: 0 };

  const maskText = createElement('span');
  const progress = createElement('span');
  const cells = createElement('div', 'tape-cells', [], {
    'aria-hidden': 'true',
  });
  const input = createElement<HTMLInputElement>('input', '', [], {
    type: 'text',
    autocomplete: 'off',
    'aria-label': 'Try the mask',
  });

  const getLetters = () => [...cells.children].map((cell) => cell.children[0]);

  const renderCells = () => {
    cells.style.setProperty('--count', String(maskit.mask.length));
    cells.replaceChildren(
      ...maskit.mask.map((character) =>
        createElement('span', getIsSlot(character) ? '' : 'is-plain', [
          createElement('span', '', [character.value]),
        ])
      )
    );
    playReveal(getLetters());
  };

  const render = (instance: Maskit) => {
    const value = instance.getValue();
    const isComplete = instance.isFilled();
    const { filled, total } = getSlotStats(instance);
    const letters = getLetters();

    progress.textContent = `${filled} / ${total}`;
    element.classList.toggle('is-complete', isComplete);

    [...cells.children].forEach((cell, index) => {
      const isFilled = index < value.length;
      const isAdded = isFilled && !cell.classList.contains('is-filled');

      letters[index].textContent = value[index] || instance.mask[index].value;
      cell.classList.toggle('is-filled', isFilled);
      cell.classList.toggle('is-next', index === value.length);

      if (isAdded) {
        playDrop(letters[index]);
      }
    });

    if (isComplete) {
      playWave(letters);
    }
  };

  const buttons = shownPresets.map(({ label }, index) => {
    const button = createElement<HTMLButtonElement>('button', '', [label], {
      type: 'button',
    });

    button.addEventListener('click', () => play(index));

    return button;
  });

  const element = createElement('div', 'tape', [
    createElement('div', 'tape-caption', [maskText, progress]),
    createElement('div', 'tape-field', [cells, input]),
    createElement('div', 'tape-presets', buttons, {
      role: 'group',
      'aria-label': 'Mask',
    }),
  ]);

  const maskit = new Maskit(input, {
    mask: shownPresets[0].mask,
    onChange: ({ instance }) => render(instance),
  });

  const typeNext = () => {
    const { length } = maskit.getValue();

    if (length >= state.sample.length) {
      state.timeoutId = window.setTimeout(
        () => play((state.index + 1) % shownPresets.length),
        completeDelay
      );

      return;
    }

    const slotIndex = maskit.mask.findIndex(
      (character, index) => index >= length && getIsSlot(character)
    );
    const nextLength = slotIndex < 0 ? state.sample.length : slotIndex + 1;

    enterText(input, state.sample.slice(0, nextLength));
    state.timeoutId = window.setTimeout(typeNext, typingDelay);
  };

  const play = (index: number) => {
    const { mask } = shownPresets[index];

    clearTimeout(state.timeoutId);
    maskit.setValue('');
    maskit.setMask(mask);
    state.index = index;
    state.sample = getSample(maskit);
    input.inputMode = getInputMode(maskit);
    maskText.textContent = mask;
    buttons.forEach((button, buttonIndex) =>
      button.setAttribute('aria-pressed', String(buttonIndex === index))
    );
    renderCells();
    render(maskit);

    if (getReducedMotion()) {
      enterText(input, state.sample);
    } else {
      state.timeoutId = window.setTimeout(typeNext, typingDelay);
    }
  };

  const keepCaretAtEnd = () => {
    if (input.selectionStart === input.selectionEnd) {
      input.setSelectionRange(input.value.length, input.value.length);
    }
  };

  watchRejected(input, cells);
  input.addEventListener('focus', () => {
    clearTimeout(state.timeoutId);
    maskit.setValue('');
  });
  input.addEventListener('click', keepCaretAtEnd);
  input.addEventListener('keyup', keepCaretAtEnd);

  play(0);

  return element;
};
