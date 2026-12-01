import { describe, expect, it } from 'vitest';
import {
  EMPTY_FIT_LAB_INPUT,
  evaluateFitLab,
  type FitLabInput,
} from '../src/lib/fitLab.ts';

describe('local opportunity fit lab', () => {
  it('keeps every unprovided criterion unknown instead of assuming a pass', () => {
    const result = evaluateFitLab(EMPTY_FIT_LAB_INPUT);

    expect(result.status).toBe('more_information_needed');
    expect(result.metCount).toBe(0);
    expect(result.unknownCount).toBe(4);
    expect(result.coveragePercent).toBe(0);
  });

  it('recognizes a complete profile that meets the illustrative rules', () => {
    const profile: FitLabInput = {
      educationLevel: 'high_school',
      gpa: 4.25,
      gpaScale: 5,
      englishTest: 'IELTS',
      englishScore: 6.5,
      age: 18,
    };
    const result = evaluateFitLab(profile);

    expect(result.status).toBe('meets_sample_rules');
    expect(result.metCount).toBe(4);
    expect(result.unmetCount).toBe(0);
    expect(result.unknownCount).toBe(0);
    expect(result.coveragePercent).toBe(100);
  });

  it('normalizes a five-point GPA scale before comparing it', () => {
    const profile: FitLabInput = {
      ...EMPTY_FIT_LAB_INPUT,
      educationLevel: 'undergraduate',
      gpa: 3.9,
      gpaScale: 5,
    };
    const result = evaluateFitLab(profile);
    const gpa = result.criteria.find((item) => item.id === 'gpa');

    expect(gpa?.status).toBe('unmet');
    expect(gpa?.detail).toContain('3.12/4.00');
  });

  it('does not silently convert non-IELTS scores into IELTS scores', () => {
    const profile: FitLabInput = {
      ...EMPTY_FIT_LAB_INPUT,
      englishTest: 'TOEFL',
      englishScore: 100,
    };
    const result = evaluateFitLab(profile);
    const english = result.criteria.find((item) => item.id === 'english');

    expect(english?.status).toBe('unknown');
    expect(english?.detail).toContain('not automatically converted');
  });

  it('marks an age outside the illustrative range as unmet', () => {
    const result = evaluateFitLab({
      ...EMPTY_FIT_LAB_INPUT,
      age: 30,
    });

    expect(result.criteria.find((item) => item.id === 'age')?.status).toBe('unmet');
    expect(result.status).toBe('does_not_meet_sample_rules');
  });

  it('rejects invalid GPA and non-integer age as unknown input', () => {
    const result = evaluateFitLab({
      ...EMPTY_FIT_LAB_INPUT,
      gpa: 8,
      gpaScale: 5,
      age: 18.5,
    });

    expect(result.criteria.find((item) => item.id === 'gpa')?.status).toBe('unknown');
    expect(result.criteria.find((item) => item.id === 'age')?.status).toBe('unknown');
  });
});
