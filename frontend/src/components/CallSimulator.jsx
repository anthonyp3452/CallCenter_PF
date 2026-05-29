import React, { useState, useRef } from 'react';

export default function CallSimulator({
  connected,
  status,
  onConnect,
  onDisconnect,
  onSendTranscript,
  onProcess,
  assistantAudioB64,
}) {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const audioRef = useRef(null);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendTranscript(inputText.trim());
    setInputText('');
    setTimeout(() => onProcess(inputText.trim()), 300);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  const playAudio = () => {
    if (assistantAudioB64 && audioRef.current) {
      audioRef.current.src = data:audio/mp3;base64,;
      audioRef.current.play();
    }
  };

  React.useEffect(() => {
    if (assistantAudioB64) playAudio();
  }, [assistantAudioB64]);

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      setIsRecording(true);
    }
  };

  return (
    <div className="card">
      <h2>Simulador de Llamada</h2>

      <div className="call-controls">
        <span>
          <span className={connection-indicator } />
          {connected ? 'Conectado' : 'Desconectado'}
        </span>

        {!connected ? (
          <button className="btn btn-success" onClick={onConnect}>
            Iniciar Llamada
          </button>
        ) : (
          <button className="btn btn-danger" onClick={onDisconnect}>
            Colgar
          </button>
        )}
      </div>

      {connected && (
        <>
          <div style={{ textAlign: 'center', marginBottom: '0.8rem' }}>
            <span className={status-badge status-}>
              {status === 'iniciando' && 'Iniciando...'}
              {status === 'escuchando' && 'Escuchando...'}
              {status === 'procesando' && 'Procesando...'}
              {status === 'confirmando' && 'Confirmando...'}
              {status === 'finalizado' && 'Pedido listo'}
              {status === 'terminado' && 'Llamada terminada'}
              {!status && 'Esperando...'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              className={tn }
              onClick={toggleRecording}
            >
              {isRecording ? 'Detener Grabación' : 'Grabar Audio'}
            </button>
            {isRecording && (
              <div className="audio-indicator">
                <span className="pulse" />
                Grabando...
              </div>
            )}
            {assistantAudioB64 && (
              <button className="btn btn-warning" onClick={playAudio}>
                Reproducir
              </button>
            )}
          </div>

          <div className="text-input-area">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe lo que dice el cliente..."
              disabled={!connected}
            />
            <button className="btn btn-primary" onClick={handleSend} disabled={!connected}>
              Enviar
            </button>
          </div>

          <audio ref={audioRef} style={{ display: 'none' }} />
        </>
      )}
    </div>
  );
}
