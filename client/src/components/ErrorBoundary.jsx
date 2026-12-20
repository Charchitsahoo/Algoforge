import { Component } from 'react';

// Catches render errors so a bug in one component shows a message and a reload button, not a blank page.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('UI error:', error, info?.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" style={{ maxWidth: 480, margin: '15vh auto', padding: 24, textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
        <h1 style={{ fontSize: '1.4rem', marginBottom: 8 }}>Something went wrong</h1>
        <p style={{ color: '#888', marginBottom: 20 }}>The page hit an unexpected error. Reloading usually fixes it.</p>
        <button type="button" onClick={() => window.location.reload()} style={{ padding: '10px 18px', borderRadius: 8, border: '1px solid #666', background: 'transparent', color: 'inherit', cursor: 'pointer' }}>
          Reload page
        </button>
      </div>
    );
  }
}
