import React from 'react';

export default function CashierDashboard({ orders, onUpdateStatus }) {
  const delivered = orders.filter((o) => o.status === 'entregado');
  const totalToday = delivered.reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <div className="grid-2">
      <div className="card">
        <h2>Órdenes Completadas ({delivered.length})</h2>
        {delivered.length === 0 ? (
          <div className="empty-state">No hay órdenes completadas hoy.</div>
        ) : (
          delivered.map((order) => (
            <div className="order-card" key={order.order_id} style={{ borderColor: '#2d6a4f' }}>
              <div className="order-header">
                <span className="order-id">{order.order_id}</span>
                <span className="status-badge status-finalizado">entregado</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>
                {order.items?.map((item) => ${item.quantity}x ).join(', ')}
              </div>
              <div style={{ fontWeight: 600, color: '#2d6a4f' }}>
                Total: Q{order.total?.toFixed(2)}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <h2>Resumen del Día</h2>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>
            Total de órdenes completadas
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#2d6a4f' }}>
            {delivered.length}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '1.5rem', marginBottom: '0.5rem' }}>
            Ingresos del día
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: '#4361ee' }}>
            Q{totalToday.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}
