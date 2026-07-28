// Vitest global setup.
// Extends `expect` with jest-dom matchers (e.g. toBeInTheDocument)
// and clears mocks between tests.
import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';

// jsdom has no canvas implementation, so BreathingBackground and
// FloatingParticles throw on mount and take any page that renders them down
// with them. Stub the 2D context rather than pulling in the native `canvas`
// package — these tests assert on content, never on pixels.
//
// Drawing calls are answered by a proxy that no-ops any method and returns
// another proxy, so gradients (`createLinearGradient().addColorStop()`) work
// too. Enumerating the handful of methods used today just means a new failure
// the next time the animation code reaches for one more.
const stubCanvasContext = () =>
  new Proxy(
    {},
    {
      get(target, prop) {
        if (typeof prop === 'symbol') return undefined;
        if (!(prop in target)) target[prop] = vi.fn(() => stubCanvasContext());
        return target[prop];
      }
    }
  );

HTMLCanvasElement.prototype.getContext = vi.fn(stubCanvasContext);

afterEach(() => {
  vi.clearAllMocks();
});
