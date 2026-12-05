import { escapeHtml } from './issueLinks';

/** Four lines are visible by default. A trailing line break is the log record terminator, not part of the message. */
export function rewordDialogHtml(subject: string): string {
  return `<textarea id="msg" rows="4">${escapeHtml(subject.replace(/(?:\r\n|\r|\n)+$/, ''))}</textarea>`;
}
