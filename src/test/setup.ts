// Runs before every Vitest file: adds DOM matchers such as toBeInTheDocument.
import '@testing-library/jest-dom/vitest'

// jsdom may lack the modal half of <dialog>; opening it is enough for unit
// tests. Focus and Escape are checked in a real browser (tests/e2e).
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
}
