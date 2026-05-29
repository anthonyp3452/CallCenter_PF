import React, { useState } from 'react';

const USERS = [
  { id: 'agente', name: 'Agente', role: 'agente' },
  { id: 'cocina', name: 'Cocina', role: 'cocina' },
  { id: 'caja', name: 'Caja', role: 'caja' },
];

export default function LoginPanel({ onLogin }) {
  const [selectedUser, setSelectedUser] = useState('');

  const handleLogin = () => {
    if (selectedUser) {
      const user = USERS.find((u) => u.id === selectedUser);
      onLogin(user);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '60vh',
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
        <h2 style={{ borderBottom: 'none', marginBottom: '1.5rem' }}>
          Call Center Inteligente
        </h2>
        <p style={{ color: '#666', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Selecciona tu rol para ingresar
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem' }}>
          {USERS.map((user) => (
            <button
              key={user.id}
              className={tn }
              style={{
                padding: '1rem',
                border: selectedUser === user.id ? '2px solid #4361ee' : '2px solid #e8e8e8',
                background: selectedUser === user.id ? '#eef2ff' : '#fff',
                cursor: 'pointer',
                borderRadius: '8px',
                textAlign: 'center',
              }}
              onClick={() => setSelectedUser(user.id)}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>
                {user.role === 'agente' ? '??' : user.role === 'cocina' ? '?????' : '??'}
              </div>
              <div style={{ fontWeight: 600 }}>{user.name}</div>
              <div style={{ fontSize: '0.8rem', color: '#666' }}>{user.role}</div>
            </button>
          ))}
        </div>
        <button
          className="btn btn-primary"
          style={{ width: '100%', padding: '0.8rem' }}
          onClick={handleLogin}
          disabled={!selectedUser}
        >
          Ingresar
        </button>
      </div>
    </div>
  );
}
