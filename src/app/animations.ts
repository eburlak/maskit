import { getReducedMotion } from './helpers';

const spring = 'cubic-bezier(0.34, 1.42, 0.64, 1)';
const waveStep = 28;
const tweenDuration = 420;

const animate = (
  element: Element,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions
) => {
  if (!getReducedMotion()) {
    element.animate(keyframes, options);
  }
};

export const playDrop = (element: Element) =>
  animate(
    element,
    [
      { opacity: 0, transform: 'translateY(-0.7em)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 320, easing: spring }
  );

export const playWave = (elements: Element[]) =>
  elements.forEach((element, index) =>
    animate(
      element,
      [
        { transform: 'none' },
        { transform: 'translateY(-0.28em)' },
        { transform: 'none' },
      ],
      { duration: 480, delay: 160 + index * waveStep, easing: 'ease-in-out' }
    )
  );

export const playReveal = (elements: Element[]) =>
  elements.forEach((element, index) =>
    animate(
      element,
      [
        { opacity: 0, transform: 'translateY(0.5em)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: 300,
        delay: index * waveStep,
        easing: 'ease-out',
        fill: 'backwards',
      }
    )
  );

const playShake = (element: Element) =>
  animate(
    element,
    [0, -5, 5, -3, 3, 0].map((offset) => ({
      transform: `translateX(${offset}px)`,
    })),
    { duration: 260 }
  );

export const watchRejected = (
  input: HTMLInputElement,
  element: Element = input
) => {
  const state = { value: '' };

  input.addEventListener('beforeinput', () => {
    state.value = input.value;
  });
  input.addEventListener('input', (event) => {
    const isInsertion =
      event instanceof InputEvent && event.inputType.startsWith('insert');

    if (isInsertion && input.value === state.value) {
      playShake(element);
    }
  });
};

export const createTween = (onFrame: (value: number) => void) => {
  const state = { value: 0, frameId: 0 };

  const setValue = (value: number) => {
    state.value = value;
    onFrame(value);
  };

  return (target: number) => {
    const from = state.value;
    const startedAt = performance.now();

    const step = (now: number) => {
      const passed = Math.min(Math.max(now - startedAt, 0) / tweenDuration, 1);

      setValue(from + (target - from) * (1 - (1 - passed) ** 3));

      if (passed < 1) {
        state.frameId = requestAnimationFrame(step);
      }
    };

    cancelAnimationFrame(state.frameId);

    if (getReducedMotion() || from === target) {
      setValue(target);
    } else {
      state.frameId = requestAnimationFrame(step);
    }
  };
};
