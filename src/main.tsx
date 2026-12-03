import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

declare global {
  interface Window {
    __frontlineBoot?: {
      takeOver: () => void;
      setProgress: (pct: number, label?: string, customEta?: string) => void;
      finish: (immediate?: boolean) => void;
    };
  }
}

interface ErrorBoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    window.__frontlineBoot?.finish(true);
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            backgroundColor: '#141614',
            color: '#ECEAE3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div style={{ maxWidth: 520 }}>
            <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>
              Frontline 1916 failed to load
            </h1>
            <p style={{ fontSize: 14, color: '#B5B2A8', marginBottom: 16 }}>
              {this.state.error.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                backgroundColor: '#D99B26',
                color: '#141410',
                border: 'none',
                borderRadius: 6,
                padding: '8px 16px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

window.__frontlineBoot?.setProgress(64, 'Loading battlefield terrain...');

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
