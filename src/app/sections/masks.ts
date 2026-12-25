import Maskit from '../../package';

import { watchRejected } from '../animations';
import {
  createCode,
  createDemo,
  createElement,
  createSection,
} from '../components';
import { dynamicMaskCode } from '../examples';
import {
  getInputMode,
  getPlaceholder,
  presets,
  TPreset,
} from '../masks';

const cardMasks = {
  regular: '0000 0000 0000 0000',
  amex: '0000 000000 00000',
};

const createMaskedInput = (
  label: string,
  mask: string,
  beforeChange?: Maskit['options']['beforeChange']
) => {
  const input = createElement<HTMLInputElement>('input', 'control', [], {
    type: 'text',
    autocomplete: 'off',
    'aria-label': label,
  });

  new Maskit(input, {
    mask,
    beforeChange,
    onInit: ({ instance }) => {
      input.placeholder = getPlaceholder(instance);
      input.inputMode = getInputMode(instance);
    },
    onChange: ({ instance }) =>
      input.classList.toggle('is-complete', instance.isFilled()),
  });

  watchRejected(input);

  return input;
};

const createPreset = (
  { label, mask }: TPreset,
  onOpen: (mask: string) => void
) => {
  const button = createElement<HTMLButtonElement>('button', '', [mask], {
    type: 'button',
    title: 'Open in the playground',
  });

  button.addEventListener('click', () => onOpen(mask));

  return createElement('div', 'preset', [
    createElement('div', 'preset-header', [label, button]),
    createMaskedInput(label, mask),
  ]);
};

export const createMasks = (onOpen: (mask: string) => void) =>
  createSection({
    id: 'masks',
    title: 'Masks',
    lead: 'Common formats, each one is a single string.',
    demos: [
      createDemo({
        id: 'masks-presets',
        title: 'Ready to copy',
        description:
          'Type into any field. Click a mask to open it in the playground.',
        children: [
          createElement(
            'div',
            'presets',
            presets.map((preset) => createPreset(preset, onOpen))
          ),
        ],
      }),
      createDemo({
        id: 'masks-dynamic',
        title: 'Mask that follows the value',
        description:
          'Start with 34 or 37 and the card switches to the American Express grouping.',
        children: [
          createMaskedInput(
            'Card number',
            cardMasks.regular,
            ({ instance, value }) => {
              instance.setMask(
                /^3[47]/.test(value) ? cardMasks.amex : cardMasks.regular
              );
            }
          ),
          createCode(dynamicMaskCode).element,
        ],
      }),
    ],
  });
