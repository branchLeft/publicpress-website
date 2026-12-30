import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { PhaseTag } from '~/content/phase';

const flags = vi.hoisted(() => ({ tag: 'off' as PhaseTag, checkbox: false }));
const realFlags = vi.importActual<typeof import('~/content/phase')>('~/content/phase');

vi.mock('~/content/phase', () => ({
  get PHASE_TAG() {
    return flags.tag;
  },
  get INTEREST_CHECKBOX_ENABLED() {
    return flags.checkbox;
  },
}));
vi.mock('~/lib/sendRegisterEmail.server', () => ({ sendRegisterEmail: vi.fn() }));

import { links } from '~/root';
import { resetRateLimit, submitRegister, MIN_SUBMIT_DELAY_MS } from '~/lib/register.server';
import { sendRegisterEmail } from '~/lib/sendRegisterEmail.server';
import { renderRoute } from '~/testing/renderRoute';
import { RegisterForm } from './RegisterForm';

const NOW = 1_800_000_000_000;
const mailer = vi.mocked(sendRegisterEmail);
const sheets = (): number =>
  links().filter((link) => 'rel' in link && link.rel === 'stylesheet').length;

async function submit(extra: Record<string, string>): Promise<unknown> {
  const body = new FormData();
  const fields = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    renderedAt: String(NOW - MIN_SUBMIT_DELAY_MS - 1),
    ...extra,
  };
  for (const [key, value] of Object.entries(fields)) body.set(key, value);
  await submitRegister(new Request('http://publicpress.test/', { method: 'POST', body }), NOW);
  return mailer.mock.lastCall?.[0];
}

beforeEach(() => {
  flags.tag = 'off';
  flags.checkbox = false;
  mailer.mockReset();
  resetRateLimit();
});

describe('with both switches off', () => {
  it('shows no tag and no checkbox, and links no extra stylesheet', async () => {
    const html = await renderRoute(<RegisterForm />);
    expect(html).not.toContain('phase-tag');
    expect(html).not.toContain('type="checkbox"');
    expect(sheets()).toBe(0);
  });

  it('ignores a posted interest field', async () => {
    expect(await submit({ interest: 'on' })).not.toHaveProperty('interest');
  });
});

describe('with a switch on', () => {
  it.each([
    ['alpha', 'ALPHA_TAG_TEXT'],
    ['beta', 'BETA_TAG_TEXT'],
  ] as const)('shows the %s tag', async (tag, words) => {
    flags.tag = tag;
    const html = await renderRoute(<RegisterForm />);
    expect(html).toContain(`<p class="phase-tag">${words}</p>`);
    expect(html).not.toContain('type="checkbox"');
  });

  it('links the stylesheet', async () => {
    flags.checkbox = true;
    expect(sheets()).toBe(1);
  });

  it('offers one unticked, optional checkbox', async () => {
    flags.checkbox = true;
    const html = await renderRoute(<RegisterForm />);
    expect(html.match(/type="checkbox"/g)).toHaveLength(1);
    expect(html).toContain('<input type="checkbox" name="interest"/>INTEREST_CHECKBOX_LABEL');
  });

  it('keeps the tick when a submission is refused', async () => {
    flags.checkbox = true;
    const values = { name: '', email: '', organisation: '', publishing: '', interest: true };
    const html = await renderRoute(<RegisterForm />, { actionData: { ok: false, values } });
    expect(html).toContain('<input type="checkbox" name="interest" checked=""/>');
  });

  it.each([
    [{ interest: 'on' }, true],
    [{}, false],
  ] as const)('sends the answer with the one email (%o)', async (extra, interest) => {
    flags.checkbox = true;
    expect(await submit(extra)).toMatchObject({ interest });
    expect(mailer).toHaveBeenCalledTimes(1);
  });
});

describe('the switches as committed', () => {
  it('are on only once their words replace the placeholders', async () => {
    const real = await realFlags;
    flags.tag = real.PHASE_TAG;
    flags.checkbox = real.INTEREST_CHECKBOX_ENABLED;
    const html = await renderRoute(<RegisterForm />);
    expect(html).not.toMatch(/ALPHA_TAG_TEXT|BETA_TAG_TEXT|INTEREST_CHECKBOX_LABEL/);
  });
});
