import { describe, expect, it } from 'vitest';
import { insertSlotState, insertSlotTitle } from './InsertSlot.model';

describe('InsertSlot model', () => {
  it('draws empty, on, bypassed and failed', () => {
    expect(insertSlotState({})).toBe('empty');
    expect(insertSlotState({ name: 'Reverb' })).toBe('on');
    expect(insertSlotState({ name: 'Reverb', bypass: true })).toBe('bypassed');
    expect(insertSlotState({ name: 'Reverb', bypass: true, failed: 'gone' })).toBe('failed');
  });

  it('titles the slot with its letter, maker, bypass and failure', () => {
    expect(insertSlotTitle({ slot: 'a' })).toBe('Insert A: add an effect');
    expect(insertSlotTitle({ slot: 'b', name: 'AUDelay', vendor: 'Apple', bypass: true })).toBe('B: AUDelay · Apple (bypassed)');
    expect(insertSlotTitle({ slot: 'c', name: 'Room', failed: "couldn't load" })).toBe("C: Room — couldn't load");
  });
});
