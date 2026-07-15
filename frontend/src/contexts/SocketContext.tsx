import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { connectSocket, disconnectSocket, setupSocketListeners, getSocket } from '@/services/socket';
import { QueryClient } from '@tanstack/react-query';

interface SocketContextType {
  socket: ReturnType<typeof getSocket>;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider = ({ children, queryClient }: { children: ReactNode; queryClient: QueryClient }) => {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading || !user) {
      disconnectSocket();
      return;
    }

    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const socket = connectSocket(token);
    setupSocketListeners(queryClient, user.id, user.role);

    return () => {
      disconnectSocket();
    };
  }, [user, loading, queryClient]);

  const socket = getSocket();
  const isConnected = socket?.connected || false;

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};