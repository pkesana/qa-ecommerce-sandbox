import Link from "next/link";

export default function ProtectedAdminPage() {
  return (
    <main className="container" style={{ maxWidth: 680 }}>
      <div className="card" data-testid="protected-admin-card">
        <div className="alert alert-success">
          HTTP Basic Authentication succeeded!
        </div>
        <h1 className="page-title">Protected Admin Console</h1>
        <p className="page-subtitle mb-2">
          This route is protected by HTTP Basic Auth middleware returning{" "}
          <code>401 WWW-Authenticate: Basic</code> when unauthenticated.
        </p>
        <div className="row">
          <Link
            href="/orders"
            className="btn btn-primary"
            data-testid="admin-view-orders-link"
          >
            Manage Orders
          </Link>
          <Link
            href="/qa-playground"
            className="btn"
            data-testid="admin-back-playground-link"
          >
            Back to QA Playground
          </Link>
        </div>
      </div>
    </main>
  );
}
