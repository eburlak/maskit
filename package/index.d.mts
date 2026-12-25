import { TChar } from './mask.mjs';
export { format, isValid } from './mask.mjs';
export type { TChar } from './mask.mjs';
export type TOptions = {
    mask?: string;
    onInit?: (params: {
        instance: Maskit;
    }) => void;
    onFilled?: (params: {
        instance: Maskit;
    }) => void;
    offFilled?: (params: {
        instance: Maskit;
    }) => void;
    onChange?: (params: {
        instance: Maskit;
    }) => void;
    beforeChange?: (params: {
        instance: Maskit;
        value: string;
    }) => string | void;
    onBlur?: (params: {
        instance: Maskit;
    }) => void;
    resetOnBlurIfInvalid?: boolean;
};
export default class Maskit {
    input: HTMLInputElement;
    value: string;
    mask: TChar[];
    options: TOptions;
    constructor(input: HTMLInputElement, options?: TOptions);
    private prepareAndSetValue;
    setMask(mask: string): void;
    private onFilled;
    private offFilled;
    private onBlur;
    setValue(value: string): void;
    private inputListener;
    private blurListener;
    private runListeners;
    private init;
    getValue(): string;
    get filled(): boolean;
    isFilled(): boolean;
}
