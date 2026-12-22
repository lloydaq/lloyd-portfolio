import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Two things jsdom does not do.
Element.prototype.scrollIntoView ??= () => undefined;
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};

afterEach(() => cleanup());
