import '@testing-library/jest-dom'

if (!globalThis.requestAnimationFrame) {
  globalThis.requestAnimationFrame = (cb: FrameRequestCallback) => setTimeout(cb, 0);
}

Element.prototype.scrollIntoView = function () {};