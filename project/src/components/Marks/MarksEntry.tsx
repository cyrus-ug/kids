import React, { useState, useEffect } from 'react';
import { BookOpen, Save, Users } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import type { Pupil } from '../../types';
import { SUBJECTS } from '../../types';

const MarksEntry: React.FC = () => {
  const { profile } = useAuth();
  const [pupils, setPupils] = useState<Pupil[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<'Term 1' | 'Term 2' | 'Term 3'>('Term 1');
  const [selectedAssessment, setSelectedAssessment] = useState<'mid-term' | 'end-term'>('mid-term');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [marks, setMarks] = useState<Record<string, { mark: number; maxMark: number }>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile?.assigned_class) {
      fetchClassPupils();
    }
  }, [profile]);

  const fetchClassPupils = async () => {
    try {
      const { data, error } = await supabase
        .from('pupils')
        .select('*')
        .eq('class_name', profile?.assigned_class)
        .order('full_name');

      if (error) throw error;
      setPupils(data || []);
      
      // Set default subject based on class section
      const firstPupil = data?.[0];
      if (firstPupil) {
        const availableSubjects = SUBJECTS[firstPupil.section as keyof typeof SUBJECTS];
        setSelectedSubject(availableSubjects[0]);
      }
    } catch (error) {
      console.error('Error fetching pupils:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkChange = (pupilId: string, field: 'mark' | 'maxMark', value: number) => {
    setMarks(prev => ({
      ...prev,
      [pupilId]: {
        ...prev[pupilId],
        [field]: value
      }
    }));
  };

  const handleSaveMarks = async () => {
    setSaving(true);
    try {
      const marksToSave = Object.entries(marks).map(([pupilId, markData]) => ({
        pupil_id: pupilId,
        subject: selectedSubject,
        mark: markData.mark || 0,
        max_mark: markData.maxMark || 100,
        term: selectedTerm,
        year: 2025,
        assessment_type: selectedAssessment
      }));

      const { error } = await supabase
        .from('marks')
        .upsert(marksToSave, { 
          onConflict: 'pupil_id,subject,term,year,assessment_type' 
        });

      if (error) throw error;
      
      alert('Marks saved successfully!');
      setMarks({});
    } catch (error) {
      console.error('Error saving marks:', error);
      alert('Error saving marks. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile?.assigned_class) {
    return (
      <div className="text-center py-12">
        <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-lg font-medium text-gray-900">No Class Assigned</h3>
        <p className="mt-1 text-sm text-gray-500">Please contact the administrator to assign you to a class.</p>
      </div>
    );
  }

  const section = pupils[0]?.section;
  const availableSubjects = section ? SUBJECTS[section as keyof typeof SUBJECTS] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Enter Marks</h1>
        <p className="text-gray-600">Record pupil marks for {profile.assigned_class}</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Term</label>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value as typeof selectedTerm)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="Term 1">Term 1</option>
              <option value="Term 2">Term 2</option>
              <option value="Term 3">Term 3</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assessment</label>
            <select
              value={selectedAssessment}
              onChange={(e) => setSelectedAssessment(e.target.value as typeof selectedAssessment)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="mid-term">Mid-term</option>
              <option value="end-term">End-term</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
            >
              {availableSubjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={handleSaveMarks}
              disabled={saving || Object.keys(marks).length === 0}
              className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Marks'}</span>
            </button>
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
                  Mark Obtained
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Max Mark
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentage
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {pupils.map((pupil) => {
                const pupilMark = marks[pupil.id] || { mark: 0, maxMark: 100 };
                const percentage = pupilMark.maxMark > 0 ? (pupilMark.mark / pupilMark.maxMark) * 100 : 0;
                
                return (
                  <tr key={pupil.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{pupil.full_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="number"
                        min="0"
                        max={pupilMark.maxMark}
                        value={pupilMark.mark || ''}
                        onChange={(e) => handleMarkChange(pupil.id, 'mark', parseInt(e.target.value) || 0)}
                        className="w-20 rounded-md border border-gray-300 px-3 py-1 text-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="0"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="number"
                        min="1"
                        value={pupilMark.maxMark || ''}
                        onChange={(e) => handleMarkChange(pupil.id, 'maxMark', parseInt(e.target.value) || 100)}
                        className="w-20 rounded-md border border-gray-300 px-3 py-1 text-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="100"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        percentage >= 80 ? 'bg-emerald-100 text-emerald-800' :
                        percentage >= 60 ? 'bg-orange-100 text-orange-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {percentage.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {pupils.length === 0 && (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No pupils in your class</h3>
              <p className="mt-1 text-sm text-gray-500">Contact the administrator to add pupils to your class.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MarksEntry;