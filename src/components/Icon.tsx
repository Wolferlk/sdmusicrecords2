const paths = {
  play: 'M7 4.5v15l12.5-7.5z',
  pause: 'M6 4.5h4.5v15H6zM13.5 4.5H18v15h-4.5z',
  next: 'M5 5v14l10-7zM16 5h3v14h-3z',
  previous: 'M19 5v14L9 12zM5 5h3v14H5z',
  stop: 'M5.5 5.5h13v13h-13z',
  record: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
  close: 'M5.6 4 12 10.4 18.4 4 20 5.6 13.6 12l6.4 6.4-1.6 1.6L12 13.6 5.6 20 4 18.4 10.4 12 4 5.6z',
  sound: 'M4 9v6h4l5 4V5L8 9zM15.5 8.2v7.6a4.3 4.3 0 0 0 0-7.6z',
  muted: 'M4 9v6h4l5 4V5L8 9zM15 9.4 16.4 8l2.1 2.1L20.6 8 22 9.4l-2.1 2.1 2.1 2.1-1.4 1.4-2.1-2.1-2.1 2.1-1.4-1.4 2.1-2.1z',
};

export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
