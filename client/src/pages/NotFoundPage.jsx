import { Link } from "react-router-dom";

const NotFoundPage = () => {
  return (
    <div className="auth-shell">
      <div className="auth-card text-center">
        <h1 className="auth-title">Page Not Found</h1>
        <p className="auth-subtitle">The page you requested does not exist.</p>
        <Link to="/dashboard" className="primary-btn inline-flex">
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
