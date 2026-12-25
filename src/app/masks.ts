import * as Burlak from 'burlak';

import Maskit from '../package';

export type TPreset = {
  label: string;
  mask: string;
};

type TMaskCharacter = Maskit['mask'][number];

export const phoneMask = '+{7} (000) 000-00-00';

export const presets: TPreset[] = [
  { label: 'Phone', mask: phoneMask },
  { label: 'Bank card', mask: '0000 0000 0000 0000' },
  { label: 'Card expiry', mask: '00/00' },
  { label: 'Date', mask: '00.00.0000' },
  { label: 'Time', mask: '00{:}00' },
  { label: 'Flight', mask: 'AA 0000' },
  { label: 'Car plate', mask: 'Ы 000 ЫЫ 000' },
  { label: 'Order number', mask: '{#}AA-0000' },
];

const alphabets: Record<string, string> = {
  '0': '0123456789',
  A: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  Ы: 'АВЕКМНОРСТУХ',
};

export const getIsSlot = ({ type }: TMaskCharacter) => type === 'dynamic';

export const getSample = (instance: Maskit) =>
  instance.mask
    .map((character) => {
      const alphabet = getIsSlot(character) && alphabets[character.value];

      return alphabet
        ? alphabet[Burlak.Random.range(0, alphabet.length - 1)]
        : character.value;
    })
    .join('');

export const getPlaceholder = (instance: Maskit) =>
  instance.mask
    .map((character) =>
      getIsSlot(character) && alphabets[character.value]
        ? '_'
        : character.value
    )
    .join('');

export const getSlotStats = (instance: Maskit) => {
  const { length } = instance.getValue();

  return {
    total: instance.mask.filter(getIsSlot).length,
    filled: instance.mask.slice(0, length).filter(getIsSlot).length,
  };
};

export const getInputMode = (instance: Maskit) =>
  instance.mask.filter(getIsSlot).every(({ value }) => value === '0')
    ? 'numeric'
    : 'text';

export const enterText = (input: HTMLInputElement, text: string) => {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};
