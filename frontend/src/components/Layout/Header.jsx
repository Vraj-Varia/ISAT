
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Menu,
  Bell,
  Shield,
  Wifi,
  WifiOff,
  User,
  AlertTriangle,
  MessageCircle,
  Globe
} from 'lucide-react';

const Header = ({ user, connected, onMenuClick }) => {
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Dashboard';
      case '/disasters':
        return 'Disaster Management';
      case '/disasters/new':
        return 'Report New Disaster';
      case '/social-media':
        return 'Social Media Monitoring';
      case '/browse':
        return 'Official Updates';
      case '/map':
        return 'Resource Map';
      default:
        if (location.pathname.includes('/disasters/') && location.pathname.includes('/report')) {
          return 'Submit Report';
        }
        return 'Disaster Response';
    }
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50"
    >
      <div className="w-full px-2 sm:px-4 lg:px-6">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Left Section - Logo */}
          <div className="flex items-center space-x-2 min-w-0">
            {/* Mobile Menu Button */}
            <button
              onClick={onMenuClick}
              className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all duration-200 lg:hidden flex-shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Logo and Title */}
            <Link to="/" className="flex items-center space-x-2 group min-w-0">
              {/* <div className="relative flex-shrink-0">
               
                <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAfQAAAH0CAIAAABEtEjdAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAE3GlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLyc+CjxyZGY6UkRGIHhtbG5zOnJkZj0naHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyc+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpBdHRyaWI9J2h0dHA6Ly9ucy5hdHRyaWJ1dGlvbi5jb20vYWRzLzEuMC8nPgogIDxBdHRyaWI6QWRzPgogICA8cmRmOlNlcT4KICAgIDxyZGY6bGkgcmRmOnBhcnNlVHlwZT0nUmVzb3VyY2UnPgogICAgIDxBdHRyaWI6Q3JlYXRlZD4yMDI1LTA5LTAyPC9BdHRyaWI6Q3JlYXRlZD4KICAgICA8QXR0cmliOkV4dElkPjk2ZjJjY2JmLWY2NWEtNDE2Ny1iZWJkLTQyNTk1YzRhYmExMjwvQXR0cmliOkV4dElkPgogICAgIDxBdHRyaWI6RmJJZD41MjUyNjU5MTQxNzk1ODA8L0F0dHJpYjpGYklkPgogICAgIDxBdHRyaWI6VG91Y2hUeXBlPjI8L0F0dHJpYjpUb3VjaFR5cGU+CiAgICA8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvQXR0cmliOkFkcz4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6ZGM9J2h0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvJz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5DYW1wdXMgc2hpZWxkIC0gMTwvcmRmOmxpPgogICA8L3JkZjpBbHQ+CiAgPC9kYzp0aXRsZT4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24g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" alt="Campus shield.png" height={55} width={55}/>
                <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border border-white animate-pulse"></div>
              </div> */}

              <div className="hidden sm:block min-w-0">
                <h1 className="text-lg font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent whitespace-nowrap">
                  ISAT
                </h1>
                <p className="text-xs text-gray-500 -mt-0.5 whitespace-nowrap">{user?.role} platform</p>
              </div>
            </Link>
          </div>

          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center justify-center flex-1 max-w-2xl mx-4">
            <div className="flex items-center space-x-1 bg-gray-50 rounded-lg p-1">
              <NavLink to="/" active={location.pathname === '/'}>
                Dashboard
              </NavLink>
              <NavLink to="/disasters" active={location.pathname === '/disasters'}>
                Disasters
              </NavLink>
              <NavLink to="/social-media" active={location.pathname === '/social-media'}>
                <div className="flex items-center space-x-1.5">
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Social Media</span>
                </div>
              </NavLink>
              <NavLink to="/browse" active={location.pathname === '/browse'}>
                <div className="flex items-center space-x-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Browse</span>
                </div>
              </NavLink>
              <NavLink to="/map" active={location.pathname === '/map'}>
                Map
              </NavLink>
              <NavLink to="/ddm" active={location.pathname === '/ddm'}>
                DDM
              </NavLink>
            </div>
          </nav>

          {/* Right Section */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Connection Status */}
            <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium transition-all duration-200 ${connected
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
              }`}>
              {connected ? (
                <>
                  <Wifi className="w-3 h-3" />
                  <span className="hidden sm:inline">Live</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3" />
                  <span className="hidden sm:inline">Offline</span>
                </>
              )}
            </div>

            {/* Quick Action Button */}
            <Link
              to="/disasters/new"
              className="flex items-center space-x-1.5 bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg"
            >
              <AlertTriangle className="w-4 h-4" />
              <span className="hidden sm:inline">Report Emergency</span>
              <span className="sm:hidden">Report</span>
            </Link>

            {/* Notifications */}
            <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all duration-200">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* User Menu */}
            <div className="relative group">
              <button className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-gray-100 transition-all duration-200">
                <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="hidden xl:block text-left">
                  <p className="text-sm font-medium text-gray-900">{user?.name || 'Coordinator'}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role || 'admin'}</p>
                </div>
              </button>

              {/* User Dropdown */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-2">
                  <div className="px-3 py-2 border-b border-gray-100">
                    <p className="font-medium text-gray-900">{user?.role || 'Emergency Coordinator'}</p>
                    <p className="text-sm text-gray-500">{user?.username || 'username'}</p>
                  </div>

                  <Link to="/profilesettings"><button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                    Profile Settings
                  </button></Link>
                  <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                    Preferences
                  </button>
                  <button className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Page Title */}
      <div className="lg:hidden px-4 pb-3 border-t border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900">{getPageTitle()}</h2>
      </div>
    </motion.header>
  );
};

const NavLink = ({ to, children, active }) => (
  <Link
    to={to}
    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 whitespace-nowrap ${active
      ? 'bg-white text-red-700 shadow-sm'
      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
      }`}
  >
    {children}
  </Link>
);

export default Header;