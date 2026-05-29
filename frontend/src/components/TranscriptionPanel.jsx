import React, { useRef, useEffect } from 'react';

export default function TranscriptionPanel({ messages }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const transcriptMessages = messages.filter(
    (m) => m.type === 'assistant_message' || m.type === 'user_message'
  );

  return (
    <div className="card">
      <h2>Transcripción de la Llamada</h2>
      <div className="transcript-box" ref={scrollRef}>
        {transcriptMessages.length === 0 && (
          <div style={{ color: '#999' }}>
            No hay transcripción aún. Inicia una llamada y escribe un mensaje.
          </div>
        )}
        {transcriptMessages.map((msg, i) => (
          <div key={i} style={{ marginBottom: '0.5rem' }}>
            {msg.type === 'assistant_message' ? (
              <>
                <span className="assistant">Asistente:</span>{' '}
                {msg.content}
              </>
            ) : (
              <>
                <span className="user">Cliente:</span>{' '}
                {msg.content}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
