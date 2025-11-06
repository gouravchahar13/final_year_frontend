import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { ProjectTable } from '../components/ProjectTable';
import { CategoryFilter } from '../components/CategoryFilter';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Project } from '../lib/supabase';

type TabType = 'pending' | 'approved' | 'rejected';

export function TeacherDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [user]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('submission_date', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (err) {
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (projectId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('projects')
        .update({
          status: 'approved',
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', projectId);

      if (error) throw error;
      loadProjects();
    } catch (err) {
      console.error('Error approving project:', err);
    }
  };

  const handleReject = async (projectId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('projects')
        .update({
          status: 'rejected',
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', projectId);

      if (error) throw error;
      loadProjects();
    } catch (err) {
      console.error('Error rejecting project:', err);
    }
  };

  const getFilteredProjects = () => {
    let filtered = projects.filter((p) => p.status === activeTab);

    if (categoryFilter !== 'All') {
      filtered = filtered.filter((p) => p.category === categoryFilter);
    }

    return filtered;
  };

  const getTabCount = (status: TabType) => {
    return projects.filter((p) => p.status === status).length;
  };

  const filteredProjects = getFilteredProjects();

  const tabs = [
    { id: 'pending' as TabType, label: 'Pending', color: 'text-yellow-600 border-yellow-600 bg-yellow-50' },
    { id: 'approved' as TabType, label: 'Approved', color: 'text-green-600 border-green-600 bg-green-50' },
    { id: 'rejected' as TabType, label: 'Rejected', color: 'text-red-600 border-red-600 bg-red-50' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Teacher Dashboard" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Project Reviews</h2>
          <p className="text-gray-600">Review and manage student project submissions</p>
        </div>

        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                      ? `${tab.color}`
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  {tab.label}
                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-200">
                    {getTabCount(tab.id)}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="mb-6 flex justify-between items-center">
          <CategoryFilter value={categoryFilter} onChange={setCategoryFilter} />

          <div className="text-sm text-gray-600">
            Showing {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <p className="text-gray-500">Loading projects...</p>
            </div>
          ) : (
            <ProjectTable
              projects={filteredProjects}
              showActions={activeTab === 'pending'}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          )}
        </div>
      </div>
    </div>
  );
}
