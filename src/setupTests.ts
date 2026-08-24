import '@testing-library/jest-dom/vitest';

if (typeof HTMLCanvasElement !== 'undefined') {
  const fakeCtx: Partial<CanvasRenderingContext2D> = {
    fillRect: () => {},
    clearRect: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    stroke: () => {},
    fill: () => {},
    save: () => {},
    restore: () => {},
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1
  };
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    value: () => fakeCtx,
    writable: true
  });
  Object.defineProperty(HTMLCanvasElement.prototype, 'width', {
    value: 800, writable: true, configurable: true
  });
  Object.defineProperty(HTMLCanvasElement.prototype, 'height', {
    value: 200, writable: true, configurable: true
  });
}
