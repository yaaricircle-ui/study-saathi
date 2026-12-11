import React from 'react';
import ReactDOM from 'react-dom/client';
import AdminApp from './AdminApp';
import { AppProvider } from './context/AppContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppProvider storagePrefix="studysaathi_admin">
      <AdminApp />
    </AppProvider>
  </React.StrictMode>
);
