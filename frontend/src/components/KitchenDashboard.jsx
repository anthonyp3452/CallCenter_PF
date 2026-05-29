import React from 'react';

export default function KitchenDashboard({ orders, onUpdateStatus }) {
  const cooking = orders.filter((o) => o.status === 'preparando');
  const ready = orders.filter((o) => o.status === 'listo');

  return (
    <div>
      <div className="card">
        <h2>En Preparación ({cooking.length})</h2>
        {cooking.length === 0 ? (
          <div className="empty-state">No hay órdenes en preparación.</div>
        ) : (
          cooking.map((order) => (
            <div className="order-card" key={order.order_id}>
              <div className="order-header">
                <span className="order-id">{order.order_id}</span>
                <span className="status-badge status-escuchando">preparando</span>
              </div>
              <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                {order.items?.map((item, i) => (
                  <div key={i} style={{ padding: '0.2rem 0' }}>
                    {item.quantity}x {item.product}
                    {item.modifications?.length > 0 && (
                      <span style={{ color: '#e63946', fontSize: '0.8rem' }}>
                        {' '}({item.modifications.join(', ')})
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <button
                className="btn btn-success"
                style={{ width: '100%' }}
                onClick={() => onUpdateStatus(order.order_id, 'listo')}
              >
                Marcar como Listo
              </button>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <h2>Listos para Entregar ({ready.length})</h2>
        {ready.length === 0 ? (
          <div className="empty-state">No hay órdenes listas.</div>
        ) : (
          ready.map((order) => (
            <div className="order-card" key={order.order_id} style={{ borderColor: '#2d6a4f' }}>
              <div className="order-header">
                <span className="order-id">{order.order_id}</span>
                <span className="status-badge status-confirmando">listo</span>
              </div>
              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => onUpdateStatus(order.order_id, 'entregado')}
              >
                Marcar como Entregado
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
