// ua: перевірка внутрішнього URL для перенаправлення після авторизації
export const getSafeAuthRedirect = (redirectTo: string | null): string => {
  if (
    !redirectTo ||
    !redirectTo.startsWith('/') ||
    redirectTo.startsWith('//') ||
    redirectTo.includes('\\')
  ) {
    return '/workspaces';
  }

  return redirectTo;
};
