const format = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Colombo' });
/** A date and time in Sri Lanka */
export const when = (d: Date) => format.format(d);
