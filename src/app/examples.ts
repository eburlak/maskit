export type TExample = {
  label: string;
  code: string;
};

const getQuoted = (text: string) =>
  `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

export const getPlaygroundCode = (mask: string, resetOnBlur: boolean) =>
  `import Maskit from 'maskit';

const maskit = new Maskit(document.querySelector('input'), {
  mask: ${getQuoted(mask)},${
    resetOnBlur ? '\n  resetOnBlurIfInvalid: true,' : ''
  }
});`;

export const dynamicMaskCode = `const masks = {
  regular: '0000 0000 0000 0000',
  amex: '0000 000000 00000',
};

new Maskit(input, {
  mask: masks.regular,
  beforeChange: ({ instance, value }) => {
    instance.setMask(/^3[47]/.test(value) ? masks.amex : masks.regular);
  },
});`;

export const functionsCode = `import { format, isValid } from 'maskit';

const mask = '+{7} (000) 000-00-00';

format('9123456789', mask); // '+7 (912) 345-67-89'

isValid('+7 (912) 345-67-89', mask); // true
isValid('+7 (912) 345', mask); // false
isValid('9123456789', mask); // false, it is not formatted yet`;

export const usageExamples: TExample[] = [
  {
    label: 'Basic',
    code: `import Maskit from 'maskit';

const maskit = new Maskit(document.querySelector('#phone'), {
  mask: '+{7} (000) 000-00-00',
});`,
  },
  {
    label: 'Data attributes',
    code: `// <input data-maskit="00.00.0000">
// <input data-maskit="00{:}00">

document.querySelectorAll('input[data-maskit]').forEach((input) => {
  new Maskit(input, { mask: input.dataset.maskit });
});`,
  },
  {
    label: 'Callbacks',
    code: `new Maskit(input, {
  mask: '0000',
  // clear an incomplete value when the field loses focus
  resetOnBlurIfInvalid: true,
  // the mask is attached
  onInit: ({ instance }) => {},
  // before the mask is applied, return a string to replace the value
  beforeChange: ({ instance, value }) => value.trim(),
  // the value has changed
  onChange: ({ instance }) => {},
  // the value has changed and every place is taken
  onFilled: ({ instance }) => {},
  // the value has changed and is not complete
  offFilled: ({ instance }) => {},
  onBlur: ({ instance }) => {},
});`,
  },
  {
    label: 'Methods',
    code: `maskit.getValue(); // '+7 (912) 345-67-89'
maskit.isFilled(); // true

maskit.setValue('');
maskit.setMask('00.00.0000');`,
  },
];
