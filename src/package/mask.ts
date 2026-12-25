export enum EChartType {
  PLAIN = 'plain',
  DYNAMIC = 'dynamic',
}

export type TChar = {
  type: EChartType;
  value: string;
};

const SPECIAL_CHARS = '?+-()[]{}.,\\/-=_~`|\'" ';

const MASK_PATTERNS: Record<string, RegExp> = {
  '0': /^[0-9]+$/,
  A: /^[A-Za-zА-Яа-я]+$/,
  Ы: /^[А-Яа-я]+$/,
};

export const parseMask = (mask: string): TChar[] => {
  const result: TChar[] = [];

  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === '{' && mask[i + 2] === '}') {
      result.push({ type: EChartType.PLAIN, value: mask[i + 1] });
      i += 2;
    } else {
      result.push({
        type: SPECIAL_CHARS.includes(mask[i])
          ? EChartType.PLAIN
          : EChartType.DYNAMIC,
        value: mask[i],
      });
    }
  }

  return result;
};

const getIsMatching = (char: string, { type, value }: TChar): boolean => {
  const pattern = type === EChartType.DYNAMIC && MASK_PATTERNS[value];

  return pattern ? pattern.test(char) : char === value;
};

export const getFormatted = (value: string, mask: TChar[]): string => {
  if (!mask.length) {
    return value;
  }

  let result = '';

  for (let i = 0; i < value.length && mask[result.length]; i++) {
    if (!getIsMatching(value[i], mask[result.length])) {
      while (mask[result.length]?.type === EChartType.PLAIN) {
        result += mask[result.length].value;
      }
    }

    const maskChar = mask[result.length];

    if (maskChar && getIsMatching(value[i], maskChar)) {
      result += value[i];
    }
  }

  return result;
};

export const getMatchingStart = (value: string, mask: TChar[]): string => {
  let length = 0;

  while (
    length < value.length &&
    mask[length] &&
    getIsMatching(value[length], mask[length])
  ) {
    length++;
  }

  return value.slice(0, length);
};

export const getIsFilled = (value: string, mask: TChar[]): boolean =>
  mask.length > 0 &&
  value.length === mask.length &&
  getMatchingStart(value, mask) === value;

export const format = (value: string, mask: string): string =>
  getFormatted(value, parseMask(mask));

export const isValid = (value: string, mask: string): boolean =>
  getIsFilled(value, parseMask(mask));
