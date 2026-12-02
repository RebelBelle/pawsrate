// Browsers report a half-typed date as empty, so it has to be checked directly.
export const hasIncompleteInput = (container: Element) =>
  [...container.querySelectorAll('input')].some(
    (input) => input.validity.badInput,
  );
