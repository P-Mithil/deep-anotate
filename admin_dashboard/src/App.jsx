import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import CreateTask from './components/CreateTask';
import Submissions from './components/Submissions';
import { ListTodo, FileVideo } from 'lucide-react';

function Navigation() {
  const location = useLocation();
  const getLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `flex items-center space-x-2 py-2 px-6 rounded-full transition-all duration-300 ${
      isActive 
        ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30" 
        : "text-gray-400 hover:text-white hover:bg-white/5"
    }`;
  };

  return (
    <nav className="glass-nav mx-auto mt-6 max-w-2xl px-4 py-3 rounded-full border border-white/10 shadow-2xl">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center">
             <span className="text-white font-bold text-xs">AG</span>
          </div>
          <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Collector
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <Link to="/" className={getLinkClass('/')}>
            <ListTodo className="w-4 h-4" />
            <span className="text-sm">Tasks</span>
          </Link>
          <Link to="/submissions" className={getLinkClass('/submissions')}>
            <FileVideo className="w-4 h-4" />
            <span className="text-sm">Submissions</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen text-white pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Navigation />
          <main className="mt-12 animate-fade-in">
            <Routes>
              <Route path="/" element={<CreateTask />} />
              <Route path="/submissions" element={<Submissions />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
