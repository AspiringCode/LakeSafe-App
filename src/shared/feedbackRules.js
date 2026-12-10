export const FEEDBACK_LIMITS = { minLength: 10, maxLength: 2000 };
export const FEEDBACK_TOPICS = ['App idea', 'Content request', 'Problem report', 'Other'];
export const FEEDBACK_AUDIENCES = ['Families', 'Youth & Students', 'Educators', 'Partners'];
export const FEEDBACK_PLATFORMS = ['ios', 'android', 'web'];

export function normalizeMessage(raw) {
  return String(raw ?? '')
    .replace(/\r\n?|[\u2028\u2029]/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]|\p{Cf}/gu, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function validateFeedbackInput({ message, topic } = {}) {
  const errors = {};
  const clean = typeof message === 'string' ? normalizeMessage(message) : '';
  if (message != null && typeof message !== 'string') errors.message = 'Feedback must be text.';
  else if (!clean) errors.message = 'Write your feedback before sending.';
  else if (clean.length < FEEDBACK_LIMITS.minLength) errors.message = `Please write at least ${FEEDBACK_LIMITS.minLength} characters.`;
  else if (clean.length > FEEDBACK_LIMITS.maxLength) errors.message = `Please keep feedback under ${FEEDBACK_LIMITS.maxLength} characters.`;
  const cleanTopic = topic == null || topic === '' ? null : topic;
  if (cleanTopic !== null && !FEEDBACK_TOPICS.includes(cleanTopic)) errors.topic = 'Choose one of the listed topics.';
  return { ok: Object.keys(errors).length === 0, errors, value: { message: clean, topic: cleanTopic } };
}

export const isValidSubmissionId = (id) => typeof id === 'string' && /^[A-Za-z0-9-]{16,64}$/.test(id);
