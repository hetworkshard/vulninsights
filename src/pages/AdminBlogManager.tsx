import { useState } from "react";
import { Plus, X, Save, Calendar, User, Tag, Link2, Loader, FileText, ExternalLink, Trash2, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = 'http://localhost:5000';

interface FormData {
  title: string;
  author: string;
  link: string;
  content: string;
  description: string;
  thumbnail: string;
  categories: string[];
  source_type: string;
  source_name: string;
  pub_date: string;
  contentMode: 'url' | 'manual';
}

interface MessageState {
  type: string;
  text: string;
}

export default function EnhancedBlogForm() {
  const [formData, setFormData] = useState<FormData>({
    title: '',
    author: '',
    link: '',
    content: '',
    description: '',
    thumbnail: '',
    categories: [],
    source_type: 'medium',
    source_name: '',
    pub_date: new Date().toISOString().split('T')[0],
    contentMode: 'url'
  });

  const [categoryInput, setCategoryInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<MessageState>({ type: '', text: '' });
  
  // Delete blog states
  const [deleteUrl, setDeleteUrl] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState<MessageState>({ type: '', text: '' });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleModeChange = (mode: 'url' | 'manual') => {
    setFormData(prev => ({
      ...prev,
      contentMode: mode,
      ...(mode === 'url' ? { content: '' } : { link: '' })
    }));
  };

  const addCategory = () => {
    if (categoryInput.trim() && !formData.categories.includes(categoryInput.trim())) {
      setFormData(prev => ({
        ...prev,
        categories: [...prev.categories, categoryInput.trim()]
      }));
      setCategoryInput('');
    }
  };

  const removeCategory = (category: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c !== category)
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    if (formData.contentMode === 'url' && !formData.link.trim()) {
      setMessage({ type: 'error', text: 'Please provide a link to fetch content from' });
      setLoading(false);
      return;
    }

    if (formData.contentMode === 'manual' && !formData.content.trim()) {
      setMessage({ type: 'error', text: 'Please provide content for the blog post' });
      setLoading(false);
      return;
    }

    if (!formData.title.trim() || !formData.author.trim()) {
      setMessage({ type: 'error', text: 'Title and Author are required' });
      setLoading(false);
      return;
    }

    try {
      const submitData: any = {
        title: formData.title,
        author: formData.author,
        pub_date: formData.pub_date,
        source_type: formData.source_type,
        categories: formData.categories
      };

      if (formData.description.trim()) {
        submitData.description = formData.description.trim();
      }

      if (formData.thumbnail.trim()) {
        submitData.thumbnail = formData.thumbnail.trim();
      }

      if (formData.source_name.trim()) {
        submitData.source_name = formData.source_name.trim();
      }

      if (formData.contentMode === 'url') {
        submitData.link = formData.link.trim();
      } else {
        submitData.content = formData.content.trim();
      }

      const response = await fetch(`${API_URL}/api/blogs/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({
          type: 'success',
          text: formData.contentMode === 'url'
            ? 'Blog post created successfully! Content fetched automatically. Redirecting...'
            : 'Blog post created successfully! Redirecting...'
        });

        setTimeout(() => {
          if (data.slug) {
            navigate(`/blogs/${data.slug}`);
          } else {
            navigate('/blogs');
          }
        }, 1500);

        setFormData({
          title: '',
          author: '',
          link: '',
          content: '',
          description: '',
          thumbnail: '',
          categories: [],
          source_type: 'medium',
          source_name: '',
          pub_date: new Date().toISOString().split('T')[0],
          contentMode: 'url'
        });
      } else {
        setMessage({
          type: 'error',
          text: data.error || 'Failed to create blog post'
        });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Network error: Unable to connect to server. Please ensure the backend is running.'
      });
    } finally {
      setLoading(false);
    }
  };

  const extractSlugFromUrl = (url: string): string => {
    // Extract slug from URLs like:
    // http://localhost:5173/blogs/stop-fuzzing-blindly
    // https://vulninsights.codes/blogs/stop-fuzzing-blindly
    const match = url.match(/\/blogs\/([^/?#]+)/);
    return match ? match[1] : url;
  };

  const handleDeleteBlog = async () => {
    if (!deleteUrl.trim()) {
      setDeleteMessage({ type: 'error', text: 'Please enter a blog URL or slug' });
      return;
    }

    setDeleteLoading(true);
    setDeleteMessage({ type: '', text: '' });

    try {
      const slug = extractSlugFromUrl(deleteUrl.trim());
      
      const response = await fetch(`${API_URL}/api/blogs/${slug}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setDeleteMessage({
          type: 'success',
          text: `Blog post "${slug}" has been permanently deleted from the database.`
        });
        setDeleteUrl('');
        setShowDeleteConfirm(false);
        
        // Refresh after 2 seconds
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        setDeleteMessage({
          type: 'error',
          text: data.error || 'Failed to delete blog post'
        });
        setShowDeleteConfirm(false);
      }
    } catch (error) {
      setDeleteMessage({
        type: 'error',
        text: 'Network error: Unable to connect to server'
      });
      setShowDeleteConfirm(false);
    } finally {
      setDeleteLoading(false);
    }
  };

  const sourceTypes = [
    { value: 'medium', label: 'Medium' },
    { value: 'devto', label: 'Dev.to' },
    { value: 'hashnode', label: 'Hashnode' },
    { value: 'substack', label: 'Substack' },
    { value: 'wordpress', label: 'WordPress' },
    { value: 'vulninsights', label: 'Vulninsights.codes' },
    { value: 'manual', label: 'Manual Entry' },
    { value: 'other', label: 'Other' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-3">
            Blog Management
          </h1>
          <p className="text-slate-400 text-lg">
            Create new blog posts or delete existing ones
          </p>
        </div>

        {/* Delete Blog Section */}
        <div className="bg-red-500/10 border-2 border-red-500/30 rounded-xl p-8 shadow-2xl backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-red-500/20 p-3 rounded-lg">
              <Trash2 className="h-6 w-6 text-red-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Delete Blog Post</h2>
              <p className="text-slate-400 text-sm">Permanently remove a blog post from database</p>
            </div>
          </div>

          {deleteMessage.text && (
            <div className={`p-4 mb-6 rounded-lg border ${
              deleteMessage.type === 'success'
                ? 'bg-green-500/10 border-green-500/30 text-green-400'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}>
              {deleteMessage.text}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-white font-medium mb-2">
                <Link2 size={18} />
                <span>Blog URL or Slug</span>
              </label>
              <input
                type="text"
                value={deleteUrl}
                onChange={(e) => setDeleteUrl(e.target.value)}
                placeholder="http://localhost:5173/blogs/your-blog-slug OR just-the-slug"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200"
              />
              <p className="text-slate-400 text-sm mt-2">
                Paste the full blog URL or just the slug (last part of the URL)
              </p>
            </div>

            {showDeleteConfirm ? (
              <div className="bg-red-500/20 border border-red-500/40 rounded-lg p-4">
                <div className="flex items-start gap-3 mb-4">
                  <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-red-400 font-semibold mb-1">
                      Are you absolutely sure?
                    </p>
                    <p className="text-slate-300 text-sm">
                      This will permanently delete the blog post. This action cannot be undone.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleDeleteBlog}
                    disabled={deleteLoading}
                    className="flex-1 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    {deleteLoading ? (
                      <>
                        <Loader size={16} className="animate-spin" />
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 size={16} />
                        <span>Yes, Delete Permanently</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={deleteLoading}
                    className="px-6 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-semibold rounded-lg transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  if (deleteUrl.trim()) {
                    setShowDeleteConfirm(true);
                    setDeleteMessage({ type: '', text: '' });
                  } else {
                    setDeleteMessage({ type: 'error', text: 'Please enter a blog URL or slug' });
                  }
                }}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Trash2 size={18} />
                <span>Delete Blog Post</span>
              </button>
            )}
          </div>
        </div>

        {/* Create Blog Section */}
        {message.text && (
          <div className={`p-4 rounded-lg border ${
            message.type === 'success'
              ? 'bg-green-500/10 border-green-500/30 text-green-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}>
            {message.text}
          </div>
        )}

        <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-8 shadow-2xl backdrop-blur-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Create New Blog Post</h2>
            <p className="text-slate-400">Add a blog post manually or fetch from URL</p>
          </div>

          <div className="space-y-6">
            {/* Content Mode Selector */}
            <div>
              <label className="flex items-center gap-2 text-white font-medium mb-3">
                <FileText size={18} />
                <span>Content Source *</span>
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleModeChange('url')}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    formData.contentMode === 'url'
                      ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                      : 'border-slate-600 bg-slate-900 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  <ExternalLink className="mx-auto mb-2" size={24} />
                  <div className="font-semibold">Fetch from URL</div>
                  <div className="text-xs mt-1 opacity-75">Auto-fetch content</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('manual')}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    formData.contentMode === 'manual'
                      ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                      : 'border-slate-600 bg-slate-900 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  <FileText className="mx-auto mb-2" size={24} />
                  <div className="font-semibold">Manual Content</div>
                  <div className="text-xs mt-1 opacity-75">Paste your content</div>
                </button>
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="flex items-center gap-2 text-white font-medium mb-2">
                <FileText size={18} />
                <span>Title *</span>
              </label>
              <input
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter blog post title"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
              />
            </div>

            {/* Author */}
            <div>
              <label className="flex items-center gap-2 text-white font-medium mb-2">
                <User size={18} />
                <span>Author Name *</span>
              </label>
              <input
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                placeholder="Your name"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
              />
            </div>

            {/* Conditional Fields */}
            {formData.contentMode === 'url' ? (
              <div>
                <label className="flex items-center gap-2 text-white font-medium mb-2">
                  <Link2 size={18} />
                  <span>Original Article Link *</span>
                </label>
                <input
                  name="link"
                  type="url"
                  value={formData.link}
                  onChange={handleInputChange}
                  placeholder="https://example.com/article"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
                />
                <p className="text-slate-400 text-sm mt-2">
                  We'll fetch the content, description, and images from this link automatically
                </p>
              </div>
            ) : (
              <div>
                <label className="flex items-center gap-2 text-white font-medium mb-2">
                  <FileText size={18} />
                  <span>Content (HTML/Markdown) *</span>
                </label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  placeholder="Paste your blog content here (HTML or Markdown)..."
                  rows={12}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 font-mono text-sm"
                />
              </div>
            )}

            {/* Description, Thumbnail, Date, Source, Categories - keep existing code */}
            <div>
              <label className="flex items-center gap-2 text-white font-medium mb-2">
                <span>Description (Optional)</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Brief description or excerpt"
                rows={3}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-white font-medium mb-2">
                <span>Thumbnail URL (Optional)</span>
              </label>
              <input
                name="thumbnail"
                type="url"
                value={formData.thumbnail}
                onChange={handleInputChange}
                placeholder="https://example.com/image.jpg"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-white font-medium mb-2">
                <Calendar size={18} />
                <span>Publication Date *</span>
              </label>
              <input
                name="pub_date"
                type="date"
                value={formData.pub_date}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-white font-medium mb-2">
                <span>Source Platform *</span>
              </label>
              <select
                name="source_type"
                value={formData.source_type}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
              >
                {sourceTypes.map(type => (
                  <option key={type.value} value={type.value} className="bg-slate-900">
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 text-white font-medium mb-2">
                <Tag size={18} />
                <span>Categories/Tags</span>
              </label>
              <div className="flex gap-2">
                <input
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCategory();
                    }
                  }}
                  placeholder="Add category and press Enter"
                  className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={addCategory}
                  className="px-4 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors duration-200 flex items-center justify-center"
                >
                  <Plus size={20} />
                </button>
              </div>

              {formData.categories.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.categories.map((category, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-lg text-sm"
                    >
                      {category}
                      <button
                        type="button"
                        onClick={() => removeCategory(category)}
                        className="hover:text-cyan-100 transition-colors duration-150"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-6 border-t border-slate-700">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-3 shadow-lg shadow-cyan-500/20"
              >
                {loading ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    <span>
                      {formData.contentMode === 'url' ? 'Fetching & Creating...' : 'Creating Blog Post...'}
                    </span>
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    <span>Create Blog Post</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}