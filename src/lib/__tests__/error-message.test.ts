import { ApiError } from '@/api/errors';
import { errorCode, errorMessage } from '@/lib/error-message';

describe('errorMessage', () => {
  it('lit message et code ApiError', () => {
    const err = new ApiError(403, 'banned', 'Ce compte est banni.');
    expect(errorMessage(err)).toBe('Ce compte est banni.');
    expect(errorCode(err)).toBe('banned');
  });

  it('fallback si erreur inconnue', () => {
    expect(errorMessage('x')).toBe('Une erreur interne est survenue');
    expect(errorCode('x')).toBeUndefined();
  });
});
