import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="band red page-top tall">
      <div className="wrap">
        <h1 className="display big">This track doesn’t exist</h1>
        <p className="lead">The page may have moved, or the link is wrong.</p>
        <div className="actions">
          <Link href="/" className="btn btn-light">
            Go home
          </Link>
          <Link href="/releases" className="btn btn-line">
            Browse releases
          </Link>
        </div>
      </div>
    </section>
  );
}
