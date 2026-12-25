# maskit

[![npm](https://img.shields.io/npm/v/maskit)](https://www.npmjs.com/package/maskit)
[![license](https://img.shields.io/npm/l/maskit)](https://www.npmjs.com/package/maskit)

Input mask for vanilla JavaScript: phone numbers, dates, credit cards and custom patterns. Formats and
validates strings without an input too. Zero dependencies, about 1.4 kB gzipped, TypeScript types included.

**[Live demo](https://eburlak.github.io/maskit/)** - try your own mask, copy the code.

[![maskit demo](https://raw.githubusercontent.com/eburlak/maskit/master/assets/preview.png)](https://eburlak.github.io/maskit/)

- [Install](#install)
- [Quick start](#quick-start)
- [Mask syntax](#mask-syntax)
- [Options](#options)
- [Methods](#methods)
- [Format and validate without an input](#format-and-validate-without-an-input)
- [Recipes](#recipes)
- [Known limitations](#known-limitations)
- [Development](#development)

## Install

```sh
npm install maskit
```

## Quick start

```html
<input id="phone" type="tel" />
```

```js
import Maskit from 'maskit';

const maskit = new Maskit(document.querySelector('#phone'), {
  mask: '+{7} (000) 000-00-00',
  onFilled: ({ instance }) => console.log(instance.getValue()),
});
```

Typing `9123456789` gives `+7 (912) 345-67-89`.

## Mask syntax

| In the mask | Meaning |
| --- | --- |
| `0` | any digit |
| `A` | any Latin or Cyrillic letter |
| `Ы` | any Cyrillic letter |
| space and `` ? + - ( ) [ ] { } . , \ / = _ ~ ` \| ' " `` | inserted automatically |
| `{x}` | any other single character, inserted automatically |
| anything else | waits until exactly this character is typed |

Common masks:

| Value | Mask | Result |
| --- | --- | --- |
| Phone number | `+{7} (000) 000-00-00` | `+7 (912) 345-67-89` |
| Credit card | `0000 0000 0000 0000` | `4111 1111 1111 1111` |
| Card expiry | `00/00` | `12/29` |
| Date | `00.00.0000` | `31.12.2026` |
| Time | `00{:}00` | `23:59` |
| Russian car plate | `Ы 000 ЫЫ 000` | `А 123 ВС 777` |

A mask checks the kind of each character, not the meaning: `99.99.9999` fits the date mask.

## Options

```js
new Maskit(input, options);
```

| Option | Purpose |
| --- | --- |
| `mask` | the mask; without it the input accepts anything |
| `resetOnBlurIfInvalid` | `true` to clear an incomplete value on blur, the input then fires `change` |
| `onInit({ instance })` | the mask is attached |
| `beforeChange({ instance, value })` | before the mask is applied to the typed `value`; return a non-empty string to replace it |
| `onChange({ instance })` | the value has changed |
| `onFilled({ instance })` | the value has changed and is complete |
| `offFilled({ instance })` | the value has changed and is not complete, called on every such change |
| `onBlur({ instance })` | the input has lost focus |

A value that is already in the input is kept up to the first character that does not follow the mask.
Pass a raw value through [`format`](#format-and-validate-without-an-input) first.

## Methods

| Method | Purpose |
| --- | --- |
| `getValue()` | the current value, formatted |
| `isFilled()` | `true` when the value is complete and follows the mask |
| `setValue(value)` | set the value as is, the mask is not applied |
| `setMask(mask)` | change the mask, the value is kept up to the first character that does not follow it |

## Format and validate without an input

Two functions that work without DOM, so they also run in Node.js.

```js
import { format, isValid } from 'maskit';

const mask = '+{7} (000) 000-00-00';

format('9123456789', mask); // '+7 (912) 345-67-89'
format('912 345 67 89', mask); // '+7 (912) 345-67-89'

isValid('+7 (912) 345-67-89', mask); // true
isValid('+7 (912) 345', mask); // false, incomplete
isValid('9123456789', mask); // false, not formatted
```

- An empty string is not valid, check optional fields separately.
- `format` does not recognise a country code without a plus: `89123456789` becomes
  `+7 (891) 234-56-78`, a different number. Remove the leading `7` or `8` first.

With CommonJS:

```js
const { default: Maskit, format, isValid } = require('maskit');
```

## Recipes

### Masks in HTML

```html
<input data-maskit="00.00.0000" />
<input data-maskit="00{:}00" />
```

```js
import Maskit from 'maskit';

document.querySelectorAll('input[data-maskit]').forEach((input) => {
  new Maskit(input, { mask: input.dataset.maskit });
});
```

### Mask that depends on the value

American Express cards start with 34 or 37 and are grouped differently.

```js
const masks = {
  regular: '0000 0000 0000 0000',
  amex: '0000 000000 00000',
};

new Maskit(input, {
  mask: masks.regular,
  beforeChange: ({ instance, value }) => {
    instance.setMask(/^3[47]/.test(value) ? masks.amex : masks.regular);
  },
});
```

### Set a raw value

```js
maskit.setValue(format('9123456789', '+{7} (000) 000-00-00'));
```

### TypeScript

Types are included, nothing else to install.

```ts
import Maskit, { type TOptions } from 'maskit';

const options: TOptions = {
  mask: '00.00.0000',
  onChange: ({ instance }) => console.log(instance.getValue()),
};
const input = document.querySelector<HTMLInputElement>('#date');

if (input) {
  new Maskit(input, options);
}
```

## Known limitations

- Automatic characters at the end of a mask are not added until something is typed: with `(000)` the
  closing bracket has to be typed.
- `Ё` and `ё` do not match `A` and `Ы`.
- There is no `destroy`: the listeners stay as long as the input does.

## Development

```sh
npm install
npm run dev
```

| Script | Result |
| --- | --- |
| `npm run dev` | the demo on `localhost:8080` with hot reload |
| `npm run build_app` | the demo in `docs/`, served by GitHub Pages |
| `npm run build_package` | the package in `package/`, UMD in `dist/` |
| `npm run build` | everything |

`docs/` and `package/` are built, do not edit them. The demo shows the version, so build after changing it.

The demo charts and helpers come from [burlak](https://github.com/eburlak/burlak).

## License

MIT
