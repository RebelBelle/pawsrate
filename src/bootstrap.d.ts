declare module 'bootstrap/dist/js/bootstrap.bundle.min.js' {
  export class Tooltip {
    constructor(element: Element, options?: { title?: string });
    dispose(): void;
    hide(): void;
  }
}
