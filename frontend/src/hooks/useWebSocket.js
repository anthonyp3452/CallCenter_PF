import { useState, useRef, useCallback, useEffect } from 'react';

export function useWebSocket(callId) {
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(null);
  const wsRef = useRef(null);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.hostname || 'localhost';
    const port = '8000';
    const url = ${protocol}//System.Management.Automation.Internal.Host.InternalHost:/ws/;

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setMessages((prev) => [...prev, data]);

        switch (data.type) {
          case 'order_created':
          case 'order_update':
            setOrder(data.order);
            break;
          case 'status_update':
            setStatus(data.status);
            break;
          case 'error':
            setError(data.content);
            break;
        }
      } catch (e) {
        console.error('WS parse error:', e);
      }
    };

    ws.onerror = () => setError('Error de conexión WebSocket');

    ws.onclose = () => {
      setConnected(false);
    };
  }, [callId]);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
    setConnected(false);
  }, []);

  const sendMessage = useCallback((data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  const sendAudio = useCallback((audioB64) => {
    sendMessage({ type: 'audio', data: audioB64 });
  }, [sendMessage]);

  const sendTranscript = useCallback((text) => {
    sendMessage({ type: 'transcript', data: text });
  }, [sendMessage]);

  const processMessage = useCallback((text) => {
    sendMessage({ type: 'process', data: text });
  }, [sendMessage]);

  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  return {
    connected,
    messages,
    order,
    status,
    error,
    connect,
    disconnect,
    sendAudio,
    sendTranscript,
    processMessage,
  };
}
