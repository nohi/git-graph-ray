import { describe, expect, it } from 'vitest';
import { rewordDialogHtml } from './rewordDialog';

describe('rewordDialogHtml', () => {
  it('shows four lines and strips a trailing newline from a one-line message', () => {
    expect(rewordDialogHtml('one line\n')).toBe('<textarea id="msg" rows="4">one line</textarea>');
    expect(rewordDialogHtml('one line\r\n')).toContain('>one line</textarea>');
  });

  it('escapes the message and keeps inner line breaks', () => {
    const html = rewordDialogHtml('A <b> & "c"\n\nbody');
    expect(html).toContain('rows="4"');
    expect(html).toContain('A &lt;b&gt; &amp; "c"\n\nbody');
    expect(html).not.toContain('<b>');
  });
});
