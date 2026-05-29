import React from 'react';

export default function OrderSummary({ order }) {
  if (!order || !order.items || order.items.length === 0) {
    return (
      <div className="card">
        <h2>Resumen del Pedido</h2>
        <div className="empty-state">
          No hay pedido generado aún. Realiza una llamada para crear un pedido.
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Resumen del Pedido</h2>

      <div style={{ marginBottom: '1rem' }}>
        <div><strong>Orden:</strong> {order.order_id}</div>
        <div><strong>Cliente:</strong> {order.customer_name || 'No especificado'}</div>
        <div>
          <strong>Estado:</strong>{' '}
          <span className={status-badge status-}>
            {order.status}
          </span>
        </div>
        <div><strong>Fecha:</strong> {order.created_at ? new Date(order.created_at).toLocaleString() : '-'}</div>
      </div>

      <table className="order-table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Modificaciones</th>
            <th>Precio Unit.</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, i) => (
            <tr key={i}>
              <td>{item.product}</td>
              <td>{item.quantity}</td>
              <td>{item.modifications?.length > 0 ? item.modifications.join(', ') : '-'}</td>
              <td>Q{item.unit_price?.toFixed(2)}</td>
              <td>Q{item.subtotal?.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ textAlign: 'right', marginTop: '1rem', fontSize: '1.2rem', fontWeight: 600 }}>
        Total: Q{order.total?.toFixed(2) || '0.00'}
      </div>

      {order.notes && (
        <div style={{ marginTop: '0.5rem', color: '#666', fontStyle: 'italic' }}>
          Notas: {order.notes}
        </div>
      )}
    </div>
  );
}
