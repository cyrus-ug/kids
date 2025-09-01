import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Users, 
  GraduationCap, 
  ClipboardList, 
  BarChart3, 
  MapPin,
  Settings,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar: React.FC = () => {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  const adminNavItems = [
    { to: '/dashboard', icon: BarChart3, label: 'Dashboard' },
    { to: '/pupils', icon: Users, label: 'Pupils' },
    { to: '/teachers', icon: GraduationCap, label: 'Teachers' },
    { to: '/requirements', icon: ClipboardList, label: 'Requirements' },
    { to: '/reports', icon: BookOpen, label: 'Reports' },
    { to: '/location', icon: MapPin, label: 'School Location' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  const teacherNavItems = [
    { to: '/dashboard', icon: BarChart3, label: 'Dashboard' },
    { to: '/my-class', icon: Users, label: 'My Class' },
    { to: '/marks', icon: BookOpen, label: 'Enter Marks' },
    { to: '/reports', icon: ClipboardList, label: 'Reports' },
  ];

  const navItems = isAdmin ? adminNavItems : teacherNavItems;

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-gray-200 h-full">
      <nav className="mt-8 px-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;