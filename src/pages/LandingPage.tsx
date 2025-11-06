import { GraduationCap, UserCheck } from 'lucide-react';
import { useNavigate } from '../hooks/useNavigate';
import { motion } from 'framer-motion';

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen flex flex-col justify-center overflow-hidden">
      {/* 🌌 Background with gradient overlay */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1606761568499-6c1c5b6a8f92?auto=format&fit=crop&w=1920&q=80"
          alt="Background"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/60 via-blue-800/50 to-blue-600/50 backdrop-blur-[2px]" />
      </div>

      {/* Main content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 z-10">
        {/* Hero Section */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-4 drop-shadow-lg">
            AICTE Project Review Portal
          </h1>
          <p className="text-lg md:text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
            A unified digital platform for students to submit projects and teachers to review, validate, and manage academic excellence effortlessly.
          </p>
        </motion.div>

        {/* Portal Cards */}
        <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
          {/* Student Portal */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/30 overflow-hidden transition-all duration-300"
          >
            <div className="p-10 text-center flex flex-col items-center">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-blue-100 rounded-full mb-6 shadow-inner">
                <GraduationCap className="w-12 h-12 text-blue-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                Student Portal
              </h2>
              <p className="text-gray-700 mb-8 max-w-xs">
                Upload your project PDFs, get instant AI & plagiarism analysis, and track your approvals in real-time.
              </p>
              <div className="space-y-4 w-full">
                <button
                  onClick={() => navigate('/student/login')}
                  className="w-full py-3 px-6 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors shadow-md hover:shadow-lg"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate('/student/signup')}
                  className="w-full py-3 px-6 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg font-medium transition-colors"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </motion.div>

          {/* Teacher Portal */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/30 overflow-hidden transition-all duration-300"
          >
            <div className="p-10 text-center flex flex-col items-center">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 shadow-inner">
                <UserCheck className="w-12 h-12 text-green-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                Teacher Portal
              </h2>
              <p className="text-gray-700 mb-8 max-w-xs">
                Review, approve, or reject student submissions with AI assistance — organized by category and submission history.
              </p>
              <div className="space-y-4 w-full">
                <button
                  onClick={() => navigate('/teacher/login')}
                  className="w-full py-3 px-6 text-white bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors shadow-md hover:shadow-lg"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate('/teacher/signup')}
                  className="w-full py-3 px-6 text-green-700 bg-green-50 hover:bg-green-100 rounded-lg font-medium transition-colors"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          className="mt-20 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <p className="text-sm text-blue-100">
            🚀 Empowering academic collaboration — proudly powered by AICTE.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
