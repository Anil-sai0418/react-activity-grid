import { describe, it, expect } from 'vitest';
import { VERSION } from '../src';

describe('Project Setup Verification', () => {
  it('should export the initial library version', () => {
    expect(VERSION).toBe('0.1.0');
  });
});
