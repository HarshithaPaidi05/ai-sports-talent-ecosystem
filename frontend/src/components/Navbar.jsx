import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    switch (user?.role) {
      case 'athlete':
        return '/athlete/dashboard';
      case 'coach':
        return '/coach/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/login';
    }
  };

  if (!user) {
    return null;
  }

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link 
              to={getDashboardLink()} 
              className="flex-shrink-0 text-xl font-bold text-primary-600"
            >
              AI Sports Ecosystem
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <Link 
              to="/community"
              className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium"
            >
              Community
            </Link>
            <span className="text-gray-700">
              Welcome, {user.name}
            </span>
            <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium capitalize">
              {user.role}
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-150 ease-in-out"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
