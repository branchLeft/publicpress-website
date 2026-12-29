import { describe, expect, it } from 'vitest';
import {
  BEING_CONFIRMED,
  formatRegisterUpdated,
  missingFields,
  stated,
  SUBPROCESSORS,
  type SubProcessor,
} from './subprocessors';

describe('SUBPROCESSORS', () => {
  it('gives every listed entry all of its required fields', () => {
    for (const entry of SUBPROCESSORS) {
      expect(missingFields(entry), `missing fields on ${entry.id}`).toEqual([]);
    }
  });

  it('has unique ids', () => {
    const ids = SUBPROCESSORS.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('omits Stripe', () => {
    const names = SUBPROCESSORS.map((entry) => entry.name.toLowerCase());
    expect(names.some((name) => name.includes('stripe'))).toBe(false);
  });

  it('states OVHcloud as London and says where each backup copy is held', () => {
    const ovh = SUBPROCESSORS.find((entry) => entry.id === 'ovhcloud');
    expect(ovh?.location).toEqual(stated('London, United Kingdom'));
    expect(ovh?.notes.join(' ')).toContain('United Kingdom');
    expect(ovh?.notes.join(' ')).toContain('European Union');
  });

  it('states Sweego as France, as the register records on 22 December 2026', () => {
    const sweego = SUBPROCESSORS.find((entry) => entry.id === 'sweego');
    expect(sweego?.location).toEqual(stated('France (data centres in France)'));
  });

  it('says OVHcloud holds only encrypted backups, not document storage', () => {
    const ovh = SUBPROCESSORS.find((entry) => entry.id === 'ovhcloud');
    expect(ovh?.purpose.toLowerCase()).not.toContain('document');
    expect(ovh?.data.toLowerCase()).not.toContain('document');
  });
});

describe('missingFields', () => {
  const complete: SubProcessor = {
    id: 'example',
    name: 'Example',
    purpose: 'Does a thing.',
    data: 'Some data.',
    location: stated('Somewhere'),
    notes: [],
  };

  it('reports nothing for a complete entry', () => {
    expect(missingFields(complete)).toEqual([]);
  });

  it('reports an empty name, purpose, data or stated location', () => {
    expect(missingFields({ ...complete, name: ' ' })).toEqual(['name']);
    expect(missingFields({ ...complete, purpose: '' })).toEqual(['purpose']);
    expect(missingFields({ ...complete, data: '' })).toEqual(['data']);
    expect(missingFields({ ...complete, location: stated('') })).toEqual(['location']);
  });

  it('accepts a being-confirmed location', () => {
    expect(missingFields({ ...complete, location: BEING_CONFIRMED })).toEqual([]);
  });
});

describe('formatRegisterUpdated', () => {
  it('shows the update date in words', () => {
    expect(formatRegisterUpdated()).toBe('22 December 2026');
  });
});
