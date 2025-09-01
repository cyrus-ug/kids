import React, { useEffect, useState } from 'react';
import { Users, BookOpen, ClipboardCheck, TrendingUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface ClassStats {
  totalPupils: number;
  averageMarks: number;
  attendanceRate: number;
  conductRating: number;
}

const TeacherDashboard: React.FC = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState<ClassStats>({
    totalPupils: 0,
    averageMarks: 0,
    attendanceRate: 0,
    conductRating: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClassStats = async () => {
      if (!profile?.assigned_class) return;

      try {
        // Get total pupils in teacher's class
        const { count: pupilCount } = await supabase
          .from('pupils')
          .select('id', { count: 'exact', head: true })
          .eq('class_name', profile.assigned_class);

        // Get average marks for the class (this term)
        const { data: marks } = await supabase
          .from('marks')
          .select('mark, max_mark')
          .eq('term', 'Term 1')
          .eq('year', 2025);

        const averageMarks = marks && marks.length > 0 
          ? marks.reduce((acc, mark) => acc + (mark.mark / mark.max_mark) * 100, 0) / marks.length
          : 0;

        setStats({
          totalPupils: pupilCount || 0,
          averageMarks: Math.round(averageMarks),
          attendanceRate: 92, // Placeholder
          conductRating: 4.2  // Placeholder
        });
      } catch (error) {
        console.error('Error fetching class stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchClassStats();
  }, [profile]);

  const statCards = [
    {
      title: 'Class Size',
      value: stats.totalPupils,
      icon: Users,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Average Performance',
      value: `${stats.averageMarks}%`,
      icon: TrendingUp,
      color: 'bg-emerald-500',
      bgColor: 'bg-emerald-50'
    },
    {
      title: 'Attendance Rate',
      value: `${stats.attendanceRate}%`,
      icon: ClipboardCheck,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Conduct Rating',
      value: `${stats.conductRating}/5`,
      icon: BookOpen,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50'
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
        <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
        <p className="text-gray-600">Class: {profile?.assigned_class}</p>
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
              Enter Marks for Current Term
            </button>
            <button className="w-full text-left px-4 py-3 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors">
              Update Pupil Conduct
            </button>
            <button className="w-full text-left px-4 py-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors">
              Generate Class Report
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Class Overview</h3>
          <div className="space-y-3 text-sm text-gray-600">
            <p><strong>Class:</strong> {profile?.assigned_class}</p>
            <p><strong>Total Pupils:</strong> {stats.totalPupils}</p>
            <p><strong>Current Term:</strong> Term 1, 2025</p>
            <p><strong>Academic Year:</strong> 2025</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;