import {
  getFormatted,
  getIsFilled,
  getMatchingStart,
  parseMask,
  TChar,
} from './mask';

export { format, isValid } from './mask';
export type { TChar } from './mask';

export type TOptions = {
  mask?: string;
  onInit?: (params: { instance: Maskit }) => void;
  onFilled?: (params: { instance: Maskit }) => void;
  offFilled?: (params: { instance: Maskit }) => void;
  onChange?: (params: { instance: Maskit }) => void;
  beforeChange?: (params: { instance: Maskit; value: string }) => string | void;
  onBlur?: (params: { instance: Maskit }) => void;
  resetOnBlurIfInvalid?: boolean;
};

export default class Maskit {
  input: HTMLInputElement;
  value: string = '';
  mask: TChar[] = [];
  options: TOptions;

  constructor(input: HTMLInputElement, options: TOptions = {}) {
    if (!(input instanceof HTMLInputElement)) {
      throw new Error('First argument must be DOM element');
    }

    this.options = options;

    this.input = input;
    this.value = this.input.value || '';
    this.input.value = '';

    if (options.mask) {
      this.mask = parseMask(options.mask);
    }

    this.init();
  }

  private prepareAndSetValue() {
    if (!this.value) {
      return;
    }

    this.setValue(getMatchingStart(this.value, this.mask));
  }

  public setMask(mask: string): void {
    this.mask = parseMask(mask);
    this.prepareAndSetValue();
  }

  private onFilled(): void {
    this.options.onFilled?.({ instance: this });
  }

  private offFilled(): void {
    this.options.offFilled?.({ instance: this });
  }

  private onBlur = (): void => {
    const { onBlur, resetOnBlurIfInvalid } = this.options;

    if (resetOnBlurIfInvalid && this.value.length !== this.mask.length) {
      this.setValue('');

      setTimeout(() => {
        if ('createEvent' in document) {
          const event = document.createEvent('HTMLEvents');
          event.initEvent('change', false, true);
          this.input.dispatchEvent(event);
        } else {
          (this.input as any).fireEvent('onchange');
        }
      }, 0);
    }

    onBlur?.({ instance: this });
  };

  setValue(value: string): void {
    if (this.value === value) {
      this.input.value = value;

      return;
    }

    this.input.value = value;
    this.value = value;

    this.options.onChange?.({ instance: this });

    if (this.isFilled()) {
      this.onFilled();
    } else {
      this.offFilled();
    }
  }

  private inputListener(): void {
    this.input.addEventListener('input', (event: Event) => {
      const target = event.target as HTMLInputElement;
      let value = target.value;

      const { beforeChange } = this.options;

      if (beforeChange) {
        const nextVlaue = beforeChange({
          instance: this,
          value,
        });

        if (nextVlaue) {
          value = nextVlaue;
        }
      }

      this.setValue(getFormatted(value, this.mask));
    });
  }

  private blurListener(): void {
    this.input.addEventListener('blur', this.onBlur);
  }

  private runListeners(): void {
    this.inputListener();
    this.blurListener();
  }

  private init(): void {
    this.prepareAndSetValue();
    this.runListeners();
    this.options.onInit?.({ instance: this });
  }

  public getValue(): string {
    return this.value;
  }

  public get filled(): boolean {
    return this.isFilled();
  }

  public isFilled(): boolean {
    return getIsFilled(this.value, this.mask);
  }
}
