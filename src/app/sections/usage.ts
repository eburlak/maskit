import {
  createDemo,
  createExamples,
  createLink,
  createSection,
} from '../components';
import { usageExamples } from '../examples';
import * as icons from '../icons';

export const createUsage = (documentation: string) =>
  createSection({
    id: 'usage',
    title: 'Usage',
    lead: 'One class, one input. No styles and no markup of its own.',
    demos: [
      createDemo({
        id: 'usage-examples',
        title: 'In code',
        description: 'Pick a topic to see how it is written.',
        children: [
          createExamples(usageExamples).element,
          createLink('Readme', documentation, icons.arrowUpRight),
        ],
      }),
    ],
  });
