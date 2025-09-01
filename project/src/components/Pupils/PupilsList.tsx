import React, { useEffect, useState } from 'react';
import { Search, Plus, Edit, Trash2, Filter } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Pupil } from '../../types';
import { SCHOOL_CLASSES } from '../../types';

const PupilsList: React.FC = () => {
  const [pupils, setPupils] = useState<Pupil[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [selectedClass, setSelectedClass] = useState<string>('');

  useEffect(() => {
    fetchPupils();
  }, []);

  const fetchPupils = async () => {
    try {
      const { data, error } = await supabase
        .from('pupils')
        .select('*')
        .order('full_name');

      if (error) throw error;
      setPupils(data || []);
    } catch (error) {
      console.error('Error fetching pupils:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPupils = pupils.filter(pupil => {
    const matchesSearch = pupil.full_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSection = !selectedSection || pupil.section === selectedSection;
    const matchesClass = !selectedClass || pupil.class_name === selectedClass;
    return matchesSearch && matchesSection && matchesClass;
  });

  const getAvailableClasses = () => {
    if (!selectedSection) return [];
    return SCHOOL_CLASSES[selectedSection as keyof typeof SCHOOL_CLASSES] || [];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pupils Management</h1>
          <p className="text-gray-600">Manage all school pupils across different sections</p>
        </div>
        <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="h-5 w-5" />
          <span>Add New Pupil</span>
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 md:space-x-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search pupils..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex space-x-3">
            <select
              value={selectedSection}
              onChange={(e) => {
                setSelectedSection(e.target.value);
                setSelectedClass('');
              }}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">All Sections</option>
              {Object.keys(SCHOOL_CLASSES).map(section => (
                <option key={section} value={section}>{section}</option>
              ))}
            </select>
            
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
              disabled={!selectedSection}
            >
              <option value="">All Classes</option>
              {getAvailableClasses().map(className => (
                <option key={className} value={className}>{className}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pupil Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Class
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Section
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPupils.map((pupil) => (
                <tr key={pupil.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{pupil.full_name}</p>
                      <p className="text-sm text-gray-500">{pupil.gender}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {pupil.class_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {pupil.section}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <p className="text-sm text-gray-900">{pupil.parent_name}</p>
                      <p className="text-sm text-gray-500">{pupil.parent_contact}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button className="text-red-600 hover:text-red-900">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredPupils.length === 0 && (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No pupils found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || selectedSection || selectedClass 
                  ? 'Try adjusting your search or filter criteria.'
                  : 'Get started by adding a new pupil.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PupilsList;