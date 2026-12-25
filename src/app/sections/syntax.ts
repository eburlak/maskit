import { createElement, createSection } from '../components';

const rules = [
  { token: '0', meaning: 'Any digit', example: '000' },
  { token: 'A', meaning: 'Any Latin or Cyrillic letter', example: 'AA 0000' },
  { token: 'Ы', meaning: 'Any Cyrillic letter', example: 'Ы 000 ЫЫ' },
  {
    token: '?+-()[]{}.,\\/=_~`|\'"',
    meaning: 'Inserted automatically, a space too',
    example: '(000) 000-00',
  },
  {
    token: '{x}',
    meaning: 'Any other character, inserted automatically',
    example: '00{:}00',
  },
  {
    token: 'x',
    meaning: 'Waits until exactly this character is typed',
    example: 'x000',
  },
];

export const createSyntax = () =>
  createSection({
    id: 'syntax',
    title: 'Syntax',
    lead: 'What each character of a mask means.',
    demos: [
      createElement('table', 'syntax', [
        createElement(
          'tbody',
          '',
          rules.map(({ token, meaning, example }) =>
            createElement('tr', '', [
              createElement('th', '', [token], { scope: 'row' }),
              createElement('td', '', [meaning]),
              createElement('td', '', [example]),
            ])
          )
        ),
      ]),
    ],
  });
