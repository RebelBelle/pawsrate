declare module 'bootstrap/dist/js/bootstrap.bundle.min.js' {
  export class Toast {
    static getOrCreateInstance(
      element: Element,
      options?: { autohide?: boolean },
    ): Toast;
    hide(): void;
    show(): void;
  }

  export class Tooltip {
    constructor(element: Element, options?: { title?: string });
    dispose(): void;
    hide(): void;
  }
}
