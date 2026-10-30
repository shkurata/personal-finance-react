export const formatDate = (isoString: string): string => {
  const userLocale = navigator.language || 'nl-NL';
  const date = new Date(isoString);

  return new Intl.DateTimeFormat(userLocale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
};
