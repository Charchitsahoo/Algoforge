import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <section className="hero">
      <h1>Hi, {user.name.split(' ')[0]} 👋</h1>
      <p className="muted">Your learning dashboard. Progress tracking arrives in Phase 6.</p>
      <div className="card">
        <h2>Account</h2>
        <ul>
          <li>Email: {user.email}</li>
          <li>Sign-in methods: {user.providers.join(', ')}</li>
          <li>Member since: {new Date(user.createdAt).toLocaleDateString()}</li>
        </ul>
      </div>
    </section>
  );
}
