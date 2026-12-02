import '@testing-library/jest-dom/vitest';

// jsdom doesn't implement scrollIntoView / matchMedia, which some of our
// components (focus trapping, responsive checks) touch indirectly.
if (!window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}
