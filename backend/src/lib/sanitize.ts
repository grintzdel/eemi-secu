// Retire les champs sensibles avant de renvoyer un user au client.
// Centralise le filtre pour éviter qu'une route oublie un sanitize.
export const sanitizeUser = <T extends { passwordHash?: string; internalNote?: string | null }>(
  user: T
) => {
  const { passwordHash, internalNote, ...safe } = user;
  return safe;
};
