type Fields = Record<string, unknown>;
type Route = 'chat' | 'flashcards' | 'translate';

function object(value: unknown): value is Fields {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasText(value: unknown, keys: string[]): value is Fields {
  return object(value) && keys.every(key => typeof value[key] === 'string' && value[key].trim() !== '');
}

/** Validate the payload before it reaches the tutor interface. */
export function parseResponse(route: Route, raw: string, count?: number): unknown {
  const payload: unknown = JSON.parse(raw);
  let valid: boolean;
  switch (route) {
    case 'chat':
      valid = hasText(payload, ['spanish', 'english', 'pronunciation'])
        && (payload.correction === null || hasText(payload.correction, ['original', 'corrected', 'explanation']));
      break;
    case 'flashcards':
      valid = Array.isArray(payload) && payload.length === count
        && payload.every(card => hasText(card, ['word', 'meaning', 'pronunciation']));
      break;
    case 'translate':
      valid = hasText(payload, ['translation', 'pronunciation']) && Array.isArray(payload.breakdown)
        && payload.breakdown.every(part => hasText(part, ['word', 'meaning']) && typeof part.note === 'string');
      break;
  }
  if (!valid) throw new Error('Unexpected response format for ' + route);
  return payload;
}
