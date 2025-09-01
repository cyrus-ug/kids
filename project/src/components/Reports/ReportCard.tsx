import React, { useState, useEffect } from 'react';
import { FileText, Download, Printer } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Pupil, Mark } from '../../types';

interface ReportCardProps {
  pupil: Pupil;
  term: string;
  year: number;
  assessmentType: 'mid-term' | 'end-term';
}

const ReportCard: React.FC<ReportCardProps> = ({ pupil, term, year, assessmentType }) => {
  const [marks, setMarks] = useState<Mark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarks();
  }, [pupil.id, term, year, assessmentType]);

  const fetchMarks = async () => {
    try {
      const { data, error } = await supabase
        .from('marks')
        .select('*')
        .eq('pupil_id', pupil.id)
        .eq('term', term)
        .eq('year', year)
        .eq('assessment_type', assessmentType);

      if (error) throw error;
      setMarks(data || []);
    } catch (error) {
      console.error('Error fetching marks:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateGrade = (percentage: number) => {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  };

  const totalMarks = marks.reduce((sum, mark) => sum + mark.mark, 0);
  const totalMaxMarks = marks.reduce((sum, mark) => sum + mark.max_mark, 0);
  const overallPercentage = totalMaxMarks > 0 ? (totalMarks / totalMaxMarks) * 100 : 0;

  if (loading) {
    return <div className="animate-pulse bg-gray-200 h-96 rounded-lg"></div>;
  }

  return (
    <div className="bg-white border-2 border-gray-300 rounded-lg p-8 max-w-4xl mx-auto print:shadow-none print:border-black">
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-6 mb-6">
        <h1 className="text-2xl font-bold text-blue-800">KIDS CAMPUS NURSERY AND PRIMARY SCHOOL</h1>
        <p className="text-sm text-gray-600 mt-1">Seeta Nantabulirwa, Mukono District, Uganda</p>
        <h2 className="text-xl font-semibold mt-4 text-gray-800">ACADEMIC REPORT CARD</h2>
        <p className="text-sm text-gray-600 capitalize">{assessmentType.replace('-', ' ')} • {term} • {year}</p>
      </div>

      {/* Student Info */}
      <div className="grid grid-cols-2 gap-6 mb-6 text-sm">
        <div>
          <p><strong>Student Name:</strong> {pupil.full_name}</p>
          <p><strong>Class:</strong> {pupil.class_name}</p>
          <p><strong>Section:</strong> {pupil.section}</p>
        </div>
        <div>
          <p><strong>Gender:</strong> {pupil.gender}</p>
          <p><strong>Date of Birth:</strong> {new Date(pupil.date_of_birth).toLocaleDateString()}</p>
          <p><strong>Parent/Guardian:</strong> {pupil.parent_name}</p>
        </div>
      </div>

      {/* Marks Table */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Academic Performance</h3>
        <table className="w-full border-collapse border border-gray-300 text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-300 px-4 py-2 text-left">Subject</th>
              <th className="border border-gray-300 px-4 py-2 text-center">Mark</th>
              <th className="border border-gray-300 px-4 py-2 text-center">Out of</th>
              <th className="border border-gray-300 px-4 py-2 text-center">Percentage</th>
              <th className="border border-gray-300 px-4 py-2 text-center">Grade</th>
            </tr>
          </thead>
          <tbody>
            {marks.map((mark) => {
              const percentage = (mark.mark / mark.max_mark) * 100;
              return (
                <tr key={mark.id}>
                  <td className="border border-gray-300 px-4 py-2">{mark.subject}</td>
                  <td className="border border-gray-300 px-4 py-2 text-center">{mark.mark}</td>
                  <td className="border border-gray-300 px-4 py-2 text-center">{mark.max_mark}</td>
                  <td className="border border-gray-300 px-4 py-2 text-center">{percentage.toFixed(1)}%</td>
                  <td className="border border-gray-300 px-4 py-2 text-center font-bold">
                    {calculateGrade(percentage)}
                  </td>
                </tr>
              );
            })}
            <tr className="bg-gray-50 font-bold">
              <td className="border border-gray-300 px-4 py-2">TOTAL</td>
              <td className="border border-gray-300 px-4 py-2 text-center">{totalMarks}</td>
              <td className="border border-gray-300 px-4 py-2 text-center">{totalMaxMarks}</td>
              <td className="border border-gray-300 px-4 py-2 text-center">{overallPercentage.toFixed(1)}%</td>
              <td className="border border-gray-300 px-4 py-2 text-center">{calculateGrade(overallPercentage)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Comments Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3">Teacher's Comments</h3>
        <div className="border border-gray-300 p-4 h-20 bg-gray-50"></div>
      </div>

      {/* Signature Section */}
      <div className="grid grid-cols-2 gap-12 mt-8 text-sm">
        <div>
          <p className="mb-8">Class Teacher: _____________________</p>
          <p>Date: _____________________</p>
        </div>
        <div>
          <p className="mb-8">Head Teacher: _____________________</p>
          <p>Date: _____________________</p>
        </div>
      </div>
    </div>
  );
};

export default ReportCard;