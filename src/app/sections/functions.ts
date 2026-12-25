import { format, isValid } from '../../package';

import {
  createCode,
  createDemo,
  createElement,
  createField,
  createSection,
} from '../components';
import { functionsCode } from '../examples';
import { phoneMask } from '../masks';

const initialLines = [
  '+7 (912) 345-67-89',
  '9123456789',
  '912 345 67 89',
  '+7 (912) 345',
];

const createVerdict = () => {
  const verdict = createElement('span', 'verdict');
  const formatted = createElement('span');

  return {
    element: createElement('li', '', [verdict, formatted]),
    setLine: (line: string, mask: string) => {
      const isLineValid = isValid(line, mask);

      verdict.textContent = line && String(isLineValid);
      verdict.classList.toggle('is-valid', isLineValid);
      formatted.textContent = format(line, mask);
    },
  };
};

export const createFunctions = () => {
  const maskInput = createElement<HTMLInputElement>('input', 'control', [], {
    type: 'text',
    autocomplete: 'off',
    spellcheck: 'false',
  });
  const linesInput = createElement<HTMLTextAreaElement>(
    'textarea',
    'control',
    [],
    { rows: '6', wrap: 'off', spellcheck: 'false' }
  );
  const verdicts = createElement('ol', 'verdicts');
  const rows: ReturnType<typeof createVerdict>[] = [];

  const render = () => {
    const lines = linesInput.value.split('\n');

    while (rows.length < lines.length) {
      const row = createVerdict();

      rows.push(row);
      verdicts.append(row.element);
    }

    rows.splice(lines.length).forEach(({ element }) => element.remove());
    rows.forEach((row, index) => row.setLine(lines[index], maskInput.value));
  };

  maskInput.value = phoneMask;
  linesInput.value = initialLines.join('\n');
  maskInput.addEventListener('input', render);
  linesInput.addEventListener('input', render);
  linesInput.addEventListener('scroll', () => {
    verdicts.scrollTop = linesInput.scrollTop;
  });
  render();

  return createSection({
    id: 'functions',
    title: 'Functions',
    lead: 'The same masks without an input: on a server, in a form schema, in a table.',
    demos: [
      createDemo({
        id: 'functions-check',
        title: 'Check any strings',
        description:
          'One value per line. isValid accepts only a complete value that follows the mask, format brings a raw one to it.',
        children: [
          createField('Mask', maskInput),
          createElement('div', 'fields', [
            createField('Values', linesInput),
            createElement('div', 'field', ['isValid and format', verdicts]),
          ]),
          createCode(functionsCode).element,
        ],
      }),
    ],
  });
};
