import { validateStrongPassword } from '@/lib/password';

describe('validateStrongPassword', () => {
  it('refuse un mot de passe trop court', () => {
    expect(validateStrongPassword('Ab1!')).toBe(
      'le mot de passe doit contenir au moins 8 caractères',
    );
  });

  it('exige majuscule, minuscule, chiffre et symbole', () => {
    expect(validateStrongPassword('abcdefgh')).toBe(
      'le mot de passe doit contenir une majuscule, une minuscule, un chiffre et un symbole',
    );
  });

  it('accepte un mot de passe aligné API', () => {
    expect(validateStrongPassword('Abcdefg1!')).toBeNull();
  });
});
