export const FEEDBACK_MIN_LENGTH = 10;
export const FEEDBACK_MAX_LENGTH = 2000;

export function validateFeedbackMessage(message) {
  const value = (message || "").trim();

  if (value.length < FEEDBACK_MIN_LENGTH) {
    return `Cuéntanos un poco más (mínimo ${FEEDBACK_MIN_LENGTH} caracteres).`;
  }

  if (value.length > FEEDBACK_MAX_LENGTH) {
    return `El mensaje no puede exceder ${FEEDBACK_MAX_LENGTH} caracteres.`;
  }

  return null;
}