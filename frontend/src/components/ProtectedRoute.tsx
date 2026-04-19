import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap } from 'lucide-react';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-finai-gray">
        <div className="relative mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-finai-teal to-cyan-400 rounded-2xl flex items-center justify-center shadow-lg shadow-finai-teal/30 animate-pulse">
            <Zap size={32} className="text-white" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-finai-teal rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-2 h-2 bg-finai-teal rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-2 h-2 bg-finai-teal rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
        <p className="mt-4 text-gray-400 text-sm font-medium">Loading FinAI...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
