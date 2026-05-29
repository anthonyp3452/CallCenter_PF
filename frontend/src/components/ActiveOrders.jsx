import React from 'react';

const STATUS_COLORS = {
  recibido: 'status-iniciando',
  preparando: 'status-escuchando',
  listo: 'status-confirmando',
  entregado: 'status-finalizado',
  cancelado: 'status-terminado',
};

export default function ActiveOrders({ orders, onUpdateStatus }) {
  const activeStatuses = ['recibido', 'preparando'];
  const activeOrders = orders.filter((o) => activeStatuses.includes(o.status));

  return (
    <div className="card">
      <h2>Pedidos Activos ({activeOrders.length})</h2>
      {activeOrders.length === 0 ? (
        <div className="empty-state">No hay pedidos activos.</div>
      ) : (
        activeOrders.map((order) => (
          <div className="order-card" key={order.order_id}>
            <div className="order-header">
              <span className="order-id">{order.order_id}</span>
              <span className={status-badge }>
                {order.status}
              </span>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem' }}>
              {order.items?.map((item) => ${item.quantity}x ).join(', ')}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>Q{order.total?.toFixed(2)}</strong>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                {order.status === 'recibido' && (
                  <button
                    className="btn btn-warning"
                    style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                    onClick={() => onUpdateStatus(order.order_id, 'preparando')}
                  >
                    A Cocina
                  </button>
                )}
                {order.status === 'preparando' && (
                  <button
                    className="btn btn-success"
                    style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                    onClick={() => onUpdateStatus(order.order_id, 'listo')}
                  >
                    Marcar Listo
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
