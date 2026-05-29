import React, { useState, useEffect, useCallback } from 'react';
import CallSimulator from './components/CallSimulator';
import TranscriptionPanel from './components/TranscriptionPanel';
import OrderSummary from './components/OrderSummary';
import ActiveOrders from './components/ActiveOrders';
import KitchenDashboard from './components/KitchenDashboard';
import CashierDashboard from './components/CashierDashboard';
import LoginPanel from './components/LoginPanel';
import { useWebSocket } from './hooks/useWebSocket';
import './index.css';

const API_BASE = 'http://localhost:8000';

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('agente');
  const [orders, setOrders] = useState([]);
  const [lastAudioB64, setLastAudioB64] = useState('');

  const callId = call-;
  const ws = useWebSocket(callId);

  useEffect(() => {
    ws.messages.forEach((msg) => {
      if (msg.type === 'assistant_message' && msg.audio_b64) {
        setLastAudioB64(msg.audio_b64);
      }
    });
  }, [ws.messages]);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch(${API_BASE}/api/orders);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      // Server might not be running
    }
  }, []);

  useEffect(() => {
    if (ws.order && !orders.find((o) => o.order_id === ws.order.order_id)) {
      setOrders((prev) => [ws.order, ...prev]);
    }
  }, [ws.order]);

  useEffect(() => {
    ws.messages.forEach((msg) => {
      if (msg.type === 'order_update') {
        setOrders((prev) =>
          prev.map((o) =>
            o.order_id === msg.order.order_id ? { ...o, ...msg.order } : o
          )
        );
      }
    });
  }, [ws.messages]);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(${API_BASE}/api/orders//status, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.order_id === orderId ? { ...o, ...data } : o))
        );
        fetchOrders();
      }
    } catch (e) {
      console.error('Error updating status:', e);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    setView(userData.role);
  };

  if (!user) {
    return (
      <div className="app">
        <LoginPanel onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h1>?? Call Center Inteligente</h1>
        <div className="nav-links">
          <span style={{ color: '#aaa', fontSize: '0.85rem' }}>
            {user.name}
          </span>
          <button
            onClick={() => setView('agente')}
            style={{
              color: view === 'agente' ? '#fff' : '#ccc',
              background: view === 'agente' ? 'rgba(255,255,255,0.1)' : 'transparent',
              border: 'none',
              padding: '0.4rem 0.8rem',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}
          >
            Agente
          </button>
          <button
            onClick={() => setView('cocina')}
            style={{
              color: view === 'cocina' ? '#fff' : '#ccc',
              background: view === 'cocina' ? 'rgba(255,255,255,0.1)' : 'transparent',
              border: 'none',
              padding: '0.4rem 0.8rem',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}
          >
            Cocina
          </button>
          <button
            onClick={() => setView('caja')}
            style={{
              color: view === 'caja' ? '#fff' : '#ccc',
              background: view === 'caja' ? 'rgba(255,255,255,0.1)' : 'transparent',
              border: 'none',
              padding: '0.4rem 0.8rem',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}
          >
            Caja
          </button>
        </div>
      </nav>

      <div className="main-content">
        {view === 'agente' && (
          <div className="grid-2">
            <div>
              <CallSimulator
                connected={ws.connected}
                status={ws.status}
                onConnect={ws.connect}
                onDisconnect={ws.disconnect}
                onSendTranscript={ws.sendTranscript}
                onProcess={ws.processMessage}
                assistantAudioB64={lastAudioB64}
              />
              <TranscriptionPanel messages={ws.messages} />
            </div>
            <div>
              <OrderSummary order={ws.order} />
              <ActiveOrders
                orders={orders}
                onUpdateStatus={handleUpdateStatus}
              />
            </div>
          </div>
        )}

        {view === 'cocina' && (
          <KitchenDashboard
            orders={orders}
            onUpdateStatus={handleUpdateStatus}
          />
        )}

        {view === 'caja' && (
          <CashierDashboard
            orders={orders}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </div>
    </div>
  );
}
