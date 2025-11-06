import { useState, useEffect, FormEvent } from "react";
import { Navbar } from "../components/Navbar";
import { PDFUpload } from "../components/PDFUpload";
import { ProjectTable } from "../components/ProjectTable";
import { useAuth } from "../contexts/AuthContext";
import { supabase, Project } from "../lib/supabase";

const categories = [
  "AI",
  "Web Development",
  "Data Science",
  "IoT",
  "Mobile Development",
  "Cybersecurity",
  "file systems"
] as const;

export function StudentDashboard() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [category, setCategory] =
    useState<typeof categories[number]>("Web Development");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [remainingCategories, setRemainingCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [points, setPoints] = useState(0); // 10 points per approved unique category

  useEffect(() => {
    if (user) loadProjects();
  }, [user]);

  const loadProjects = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("student_id", user.id)
        .order("submission_date", { ascending: false });

      if (error) throw error;
      setProjects(data || []);

      // Compute remaining categories
      const submittedCategories = (data || []).map((p) => p.category);
      const remaining = categories.filter(
        (cat) => !submittedCategories.includes(cat)
      );
      setRemainingCategories(remaining);

      // ✅ Compute points (10 points per approved unique category)
      const approvedCategories = (data || [])
        .filter((p) => p.status === "approved")
        .map((p) => p.category);

      const uniqueApprovedCategories = new Set(approvedCategories);
      setPoints(uniqueApprovedCategories.size * 10);
    } catch (err) {
      console.error("Error loading projects:", err);
      setError("Failed to load projects");
      setTimeout(() => setError(""), 4000);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !selectedFile) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      // 1️⃣ Send file + student_id + category to FastAPI
      const formData = new FormData();
      formData.append("student_id", user.id);
      formData.append("category", category);
      formData.append("file", selectedFile);

      const response = await fetch("http://127.0.0.1:8000/upload_pdf", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        const errorMessage = result.detail || "Error during upload.";
        throw new Error(errorMessage);
      }

      // 2️⃣ Upload PDF to Supabase storage
      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("project-files")
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("project-files")
        .getPublicUrl(fileName);

      // 3️⃣ Insert record in Supabase table
      const { error: insertError } = await supabase.from("projects").insert({
        student_id: user.id,
        title,
        category,
        file_url: urlData.publicUrl,
        status: "pending",
      });

      if (insertError) throw insertError;

      setSuccess(result.message || "Project submitted successfully!");
      setTitle("");
      setCategory("Web Development");
      setSelectedFile(null);

      // reload projects to refresh remaining categories & points
      await loadProjects();

      setTimeout(() => setSuccess(""), 4000);
    } catch (err: any) {
      console.error("Submission Error:", err);
      setError(err.message || "Submission failed");
      setTimeout(() => setError(""), 4000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Student Dashboard" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Submit New Project
          </h2>
          <p className="text-gray-600">
            Upload your project for AI + Plagiarism check
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Project Title
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter project title"
                />
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Category
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as typeof categories[number])
                  }
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project File (PDF)
              </label>
              <PDFUpload onFileSelect={setSelectedFile} selectedFile={selectedFile} />
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedFile}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Analyzing..." : "Submit Project"}
            </button>
          </form>
        </div>

        {/* Remaining Categories + Points Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Remaining Categories
            </h2>

            {/* Points Section (10 points per approved unique category) */}
            <div className="bg-blue-100 text-blue-800 font-semibold px-4 py-2 rounded-lg shadow-sm">
              🏆 Points: {points}
            </div>
          </div>

          {remainingCategories.length > 0 ? (
            <div className="flex flex-wrap gap-2 mt-2">
              {remainingCategories.map((cat) => (
                <span
                  key={cat}
                  className="bg-yellow-100 text-yellow-800 text-sm font-medium px-3 py-1 rounded-full"
                >
                  {cat}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-green-600 font-medium mt-2">
              🎉 You’ve submitted all categories!
            </p>
          )}
        </div>

        {/* Project Table Section */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">My Projects</h2>
          <p className="text-gray-600">
            Track the status of your submitted projects
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <p className="text-gray-500">Loading projects...</p>
            </div>
          ) : (
            <ProjectTable projects={projects} />
          )}
        </div>
      </div>
    </div>
  );
}
