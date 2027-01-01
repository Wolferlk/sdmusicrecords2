'use client';

export default function PanelError({ retry }: { retry: () => void }) {
  return (
    <main className="a-main">
      <h1>This page didn’t load</h1>
      <p>The database can’t be reached right now. Nothing was changed.</p>
      <button className="btn btn-red" onClick={retry}>
        Try again
      </button>
    </main>
  );
}
