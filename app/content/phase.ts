/**
 * The private alpha and beta switches. Both ship off. Turning one on is an edit
 * to this file, made together with its words: the tag's are in PhaseTag.tsx and
 * the checkbox label is in components/RegisterForm.tsx.
 */

/** Which tag shows above the register form. */
export type PhaseTag = 'off' | 'alpha' | 'beta';

export const PHASE_TAG: PhaseTag = 'off';

/** Whether the register form offers the interest checkbox. */
export const INTEREST_CHECKBOX_ENABLED: boolean = false;
