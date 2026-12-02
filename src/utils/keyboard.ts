import type { KeyboardEvent } from 'react';

// Safari can report isComposing as false for the key that confirms text being
// composed, such as Japanese or Chinese; keyCode 229 catches that case.
export const isComposingText = (event: KeyboardEvent) =>
  event.nativeEvent.isComposing || event.keyCode === 229;
