import React from 'react';
import { useToast } from '../../context/ToastContext';

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed right-4 top-4 z-50 flex flex-col gap-2">
      {toasts.map(t => (
        <div
          key={t.id}
          className={
            t.type === 'reminder'
              ? 'bg-white text-black px-4 py-2 rounded shadow flex items-center gap-3 border'
              : 'bg-gray-900 text-white px-4 py-2 rounded shadow flex items-center gap-3'
          }
        >
          <div className="text-sm">{t.message}</div>
          <button onClick={() => removeToast(t.id)} className={t.type === 'reminder' ? 'ml-2 text-xs text-gray-600' : 'ml-2 text-xs text-gray-300'}>✕</button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
