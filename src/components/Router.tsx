import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCurrentPath, useNavigate } from '../hooks/useNavigate';
import { LandingPage } from '../pages/LandingPage';
import { StudentLogin } from '../pages/StudentLogin';
import { StudentSignup } from '../pages/StudentSignup';
import { TeacherLogin } from '../pages/TeacherLogin';
import { TeacherSignup } from '../pages/TeacherSignup';
import { StudentDashboard } from '../pages/StudentDashboard';
import { TeacherDashboard } from '../pages/TeacherDashboard';

export function Router() {
  const path = useCurrentPath();
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    if (user && profile) {
      if (path === '/' || path === '/student/login' || path === '/student/signup') {
        if (profile.role === 'student') {
          navigate('/student/dashboard');
        }
      }

      if (path === '/' || path === '/teacher/login' || path === '/teacher/signup') {
        if (profile.role === 'teacher') {
          navigate('/teacher/dashboard');
        }
      }

      if (path === '/student/dashboard' && profile.role !== 'student') {
        navigate('/teacher/dashboard');
      }

      if (path === '/teacher/dashboard' && profile.role !== 'teacher') {
        navigate('/student/dashboard');
      }
    } else if (!loading && user === null) {
      if (path.includes('/dashboard')) {
        navigate('/');
      }
    }
  }, [user, profile, loading, path, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  switch (path) {
    case '/':
      return <LandingPage />;
    case '/student/login':
      return <StudentLogin />;
    case '/student/signup':
      return <StudentSignup />;
    case '/teacher/login':
      return <TeacherLogin />;
    case '/teacher/signup':
      return <TeacherSignup />;
    case '/student/dashboard':
      return user && profile?.role === 'student' ? <StudentDashboard /> : <LandingPage />;
    case '/teacher/dashboard':
      return user && profile?.role === 'teacher' ? <TeacherDashboard /> : <LandingPage />;
    default:
      return <LandingPage />;
  }
}
