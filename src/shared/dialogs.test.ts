import { describe, expect, it } from 'vitest';
import { isCtrlEnterSubmitKey } from './dialogs';

describe('isCtrlEnterSubmitKey', () => {
  it('accepts Ctrl+Enter and Cmd+Enter', () => {
    expect(isCtrlEnterSubmitKey({ key: 'Enter', ctrlKey: true })).toBe(true);
    expect(isCtrlEnterSubmitKey({ key: 'Enter', metaKey: true })).toBe(true);
    expect(isCtrlEnterSubmitKey({ key: 'Enter', ctrlKey: true, metaKey: false })).toBe(true);
  });

  it('rejects plain Enter, other keys, composing input, and Alt-modified Enter', () => {
    expect(isCtrlEnterSubmitKey({ key: 'Enter' })).toBe(false);
    expect(isCtrlEnterSubmitKey({ key: 'Enter', ctrlKey: false, metaKey: false })).toBe(false);
    expect(isCtrlEnterSubmitKey({ key: 'a', ctrlKey: true })).toBe(false);
    expect(isCtrlEnterSubmitKey({ key: 'Enter', ctrlKey: true, isComposing: true })).toBe(false);
    expect(isCtrlEnterSubmitKey({ key: 'Enter', ctrlKey: true, altKey: true })).toBe(false);
  });
});
