import React, { useEffect, useState } from 'react';
import { Users, BookOpen, ClipboardList, TrendingUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface DashboardStats {
  totalPupils: number;
  totalTeachers: number;
  activeClasses: number;
  pendingRequirements: number;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalPupils: 0,
    totalTeachers: 0,
    activeClasses: 0,
    pendingRequirements: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [pupilsRes, teachersRes, requirementsRes] = await Promise.all([
          supabase.from('pupils').select('id', { count: 'exact', head: true }),
          supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'teacher'),
          supabase.from('requirements').select('id', { count: 'exact', head: true }).lt('quantity_available', 10)
        ]);

        const uniqueClasses = await supabase
          .from('pupils')
          .select('class_name')
          .then(({ data }) => {
            const classes = new Set(data?.map(p => p.class_name) || []);
            return classes.size;
          });

        setStats({
          totalPupils: pupilsRes.count || 0,
          totalTeachers: teachersRes.count || 0,
          activeClasses: uniqueClasses,
          pendingRequirements: requirementsRes.count || 0
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Pupils',
      value: stats.totalPupils,
      icon: Users,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Class Teachers',
      value: stats.totalTeachers,
      icon: BookOpen,
      color: 'bg-emerald-500',
      bgColor: 'bg-emerald-50'
    },
    {
      title: 'Active Classes',
      value: stats.activeClasses,
      icon: TrendingUp,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Low Stock Items',
      value: stats.pendingRequirements,
      icon: ClipboardList,
      color: 'bg-red-500',
      bgColor: 'bg-red-50'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome to Kids Campus School Management System</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className={`${card.bgColor} rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full text-left px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
              Register New Pupil
            </button>
            <button className="w-full text-left px-4 py-3 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors">
              Add Class Teacher
            </button>
            <button className="w-full text-left px-4 py-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors">
              Update Requirements
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">School Information</h3>
          <div className="space-y-3 text-sm text-gray-600">
            <p><strong>Location:</strong> Mukono District, Seeta Nantabulirwa</p>
            <p><strong>Sections:</strong> Nursery, Lower Primary, Upper Primary</p>
            <p><strong>Classes:</strong> Baby - P.7</p>
            <p><strong>Current Term:</strong> Term 1, 2025</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;