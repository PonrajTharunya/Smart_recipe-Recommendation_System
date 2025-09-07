import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import ProductListing from './pages/ProductListing';
import AdminPanel from './pages/AdminPanel';
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}
      >
        <div className="App min-h-screen bg-secondary-50 dark:bg-secondary-900 transition-colors duration-300">
          <Routes>
            <Route path="/" element={<ProductListing />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;