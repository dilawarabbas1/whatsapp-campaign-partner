import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || '/';

let socket: Socket | null = null;
let connectListenerAdded = false;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      auth: {
        token: localStorage.getItem('token'),
      },
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });
    connectListenerAdded = false;
  }
  return socket;
}

export function connectSocket(): Socket {
  const s = getSocket();

  if (!connectListenerAdded) {
    connectListenerAdded = true;

    s.on('connect', () => {
      console.log('Socket connected');
      const activeCustomerId = localStorage.getItem('activeCustomerId');
      if (activeCustomerId) {
        s.emit('join_customer', activeCustomerId);
      }
    });

    s.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });
  }

  if (!s.connected) {
    s.auth = { token: localStorage.getItem('token') };
    s.connect();
  } else {
    // Already connected — ensure we're in the right customer room
    const activeCustomerId = localStorage.getItem('activeCustomerId');
    if (activeCustomerId) {
      s.emit('join_customer', activeCustomerId);
    }
  }

  return s;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    connectListenerAdded = false;
  }
}
