export type FitLabEducation = 'high_school' | 'undergraduate' | 'masters' | 'phd' | 'not_set';
export type FitLabEnglishTest = 'IELTS' | 'TOEFL' | 'Duolingo' | 'not_taken';
export type FitLabCriterionStatus = 'met' | 'unmet' | 'unknown';

export interface FitLabInput {
  educationLevel: FitLabEducation;
  gpa: number | null;
  gpaScale: 4 | 5;
  englishTest: FitLabEnglishTest;
  englishScore: number | null;
  age: number | null;
}

export interface FitLabCriterion {
  id: 'education' | 'gpa' | 'english' | 'age';
  label: string;
  status: FitLabCriterionStatus;
  detail: string;
}

export interface FitLabEvaluation {
  status: 'meets_sample_rules' | 'does_not_meet_sample_rules' | 'more_information_needed';
  metCount: number;
  unmetCount: number;
  unknownCount: number;
  coveragePercent: number;
  criteria: FitLabCriterion[];
  nextSteps: string[];
}

export const EMPTY_FIT_LAB_INPUT: FitLabInput = {
  educationLevel: 'not_set',
  gpa: null,
  gpaScale: 4,
  englishTest: 'not_taken',
  englishScore: null,
  age: null,
};

/**
 * A fictional case study used only to demonstrate explainable matching.
 * It is not an actual scholarship and must never be presented as live funding.
 */
export const FIT_LAB_CASE = {
  title: 'Global Future Scholars',
  organization: 'Fictional case study · not a real program',
  educationLevels: ['high_school', 'undergraduate'] as FitLabEducation[],
  minimumGpaOnFourPointScale: 3.2,
  englishTest: 'IELTS' as const,
  minimumIeltsOverall: 6.0,
  minimumAge: 17,
  maximumAge: 26,
  funding: 'Illustrative full-funding scenario',
};

function validNumber(value: number | null, min: number, max: number): value is number {
  return value !== null && Number.isFinite(value) && value >= min && value <= max;
}

export function evaluateFitLab(input: FitLabInput): FitLabEvaluation {
  const criteria: FitLabCriterion[] = [];

  if (input.educationLevel === 'not_set') {
    criteria.push({
      id: 'education',
      label: 'Education stage',
      status: 'unknown',
      detail: 'Choose your current or intended study level to assess this rule.',
    });
  } else if (FIT_LAB_CASE.educationLevels.includes(input.educationLevel)) {
    criteria.push({
      id: 'education',
      label: 'Education stage',
      status: 'met',
      detail: 'The selected education stage is accepted in this fictional case study.',
    });
  } else {
    criteria.push({
      id: 'education',
      label: 'Education stage',
      status: 'unmet',
      detail: 'This example is designed for high-school applicants and undergraduate entrants.',
    });
  }

  const gpaIsValid = validNumber(input.gpa, 0, input.gpaScale);
  if (!gpaIsValid) {
    criteria.push({
      id: 'gpa',
      label: 'Academic GPA',
      status: 'unknown',
      detail: 'Enter a valid GPA and its grading scale. Missing values are not treated as a pass.',
    });
  } else {
    const normalizedGpa = input.gpaScale === 4
      ? input.gpa
      : Number(((input.gpa / 5) * 4).toFixed(2));
    const minimum = FIT_LAB_CASE.minimumGpaOnFourPointScale;
    criteria.push({
      id: 'gpa',
      label: 'Academic GPA',
      status: normalizedGpa >= minimum ? 'met' : 'unmet',
      detail: 'Normalized GPA: ' + normalizedGpa.toFixed(2) + '/4.00 · illustrative minimum: ' + minimum.toFixed(2) + '/4.00.',
    });
  }

  if (input.englishTest !== 'IELTS' || !validNumber(input.englishScore, 0, 9)) {
    criteria.push({
      id: 'english',
      label: 'English proficiency',
      status: 'unknown',
      detail: input.englishTest === 'not_taken'
        ? 'No English test result supplied. This rule remains unknown.'
        : 'The sample specifies IELTS. Other test scores are not automatically converted without an official equivalency rule.',
    });
  } else {
    const minimum = FIT_LAB_CASE.minimumIeltsOverall;
    criteria.push({
      id: 'english',
      label: 'English proficiency',
      status: input.englishScore >= minimum ? 'met' : 'unmet',
      detail: 'IELTS overall: ' + input.englishScore.toFixed(1) + ' · illustrative minimum: ' + minimum.toFixed(1) + '.',
    });
  }

  if (!validNumber(input.age, 0, 120) || !Number.isInteger(input.age)) {
    criteria.push({
      id: 'age',
      label: 'Age range',
      status: 'unknown',
      detail: 'Enter a whole-number age to assess this example rule.',
    });
  } else {
    const withinRange = input.age >= FIT_LAB_CASE.minimumAge && input.age <= FIT_LAB_CASE.maximumAge;
    criteria.push({
      id: 'age',
      label: 'Age range',
      status: withinRange ? 'met' : 'unmet',
      detail: 'Age ' + input.age + ' · illustrative range: ' + FIT_LAB_CASE.minimumAge + '–' + FIT_LAB_CASE.maximumAge + '.',
    });
  }

  const metCount = criteria.filter((item) => item.status === 'met').length;
  const unmetCount = criteria.filter((item) => item.status === 'unmet').length;
  const unknownCount = criteria.filter((item) => item.status === 'unknown').length;

  const nextSteps: string[] = [];
  if (unknownCount > 0) {
    nextSteps.push('Complete the missing profile fields. Unknown criteria are not counted as a pass.');
  }
  if (unmetCount > 0) {
    nextSteps.push('Compare the unmet rules with the official requirements of real programs before deciding where to apply.');
  }
  if (metCount === criteria.length) {
    nextSteps.push('All four illustrative rules match. This is not an admission, award, or funding prediction.');
    nextSteps.push('For a real opportunity, confirm every requirement and deadline on the provider’s official website.');
  }
  if (nextSteps.length === 0) {
    nextSteps.push('Add at least one profile detail to start this local demonstration.');
  }

  return {
    status: unmetCount > 0
      ? 'does_not_meet_sample_rules'
      : unknownCount > 0
        ? 'more_information_needed'
        : 'meets_sample_rules',
    metCount,
    unmetCount,
    unknownCount,
    coveragePercent: Math.round((metCount / criteria.length) * 100),
    criteria,
    nextSteps,
  };
}
