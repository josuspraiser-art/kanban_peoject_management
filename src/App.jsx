import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import Navbar from './components/Navbar';
import KanbanBoard from './components/KanbanBoard';

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();
  const [authView, setAuthView] = useState('login'); // 'login' or 'signup'

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#090a0f',
        color: '#fff'
      }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Navbar />
        <div className="auth-container">
          {authView === 'login' ? (
            <Login onToggleView={() => setAuthView('signup')} />
          ) : (
            <Signup onToggleView={() => setAuthView('login')} />
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="dashboard">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Kanban Board</h1>
        </div>

        <KanbanBoard />
      </main>
    </>
  );
};


function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
