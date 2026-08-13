/** Politique mot de passe — identique à donniya-api/pkg/password.ValidateStrong. */
export function validateStrongPassword(pwd: string): string | null {
  if (pwd.length < 8) {
    return 'le mot de passe doit contenir au moins 8 caractères';
  }

  let hasUpper = false;
  let hasLower = false;
  let hasDigit = false;
  let hasSymbol = false;

  for (const ch of pwd) {
    if (/\p{Lu}/u.test(ch)) {
      hasUpper = true;
    } else if (/\p{Ll}/u.test(ch)) {
      hasLower = true;
    } else if (/\p{Nd}/u.test(ch)) {
      hasDigit = true;
    } else if (/\p{P}/u.test(ch) || /\p{S}/u.test(ch)) {
      hasSymbol = true;
    }
  }

  if (!hasUpper || !hasLower || !hasDigit || !hasSymbol) {
    return 'le mot de passe doit contenir une majuscule, une minuscule, un chiffre et un symbole';
  }

  return null;
}
