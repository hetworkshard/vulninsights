import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, User, ExternalLink, Clock, Share2, AlertCircle, Lock } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const normalizeCategories = (categories: unknown): string[] => {
  if (Array.isArray(categories)) return categories;
  if (typeof categories === "string")
    return categories.split(",").map(c => c.trim()).filter(Boolean);
  return [];
};


interface BlogPost {
  id: number;
  title: string;
  link: string;
  pub_date: string;
  description: string;
  content: string;
  author: string;
  categories: string[];
  thumbnail?: string;
  slug: string;
  source_type: string;
  read_time?: number;
  is_premium?: boolean;
}

function BlogReader() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) {
        setError('No slug provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${API_URL}/api/blogs/${slug}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          if (response.status === 404) {
            setError('Post not found');
          } else {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return;
        }

        const data = await response.json();

        if (data.success && data.post) {
          setPost(data.post);
        } else {
          setError('Post not found');
        }
      } catch (err) {
        console.error('Error fetching blog post:', err);
        setError(err instanceof Error ? err.message : 'Failed to load blog post');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Recent';
    }
  };

  const handleShare = async () => {
    if (navigator.share && post) {
      try {
        await navigator.share({
          title: post.title,
          text: post.description,
          url: window.location.href,
        });
      } catch (error) {
        navigator.clipboard.writeText(window.location.href);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const openOriginalArticle = () => {
    if (post?.link) {
      window.open(post.link, '_blank');
    }
  };

  const openFreediumVersion = () => {
    if (post?.link) {
      const freediumUrl = `https://freedium.cfd/${post.link}`;
      window.open(freediumUrl, '_blank');
    }
  };

  const processContent = (content: string) => {
    if (!content) return '';

    let processedContent = content
      // Remove any remaining scripts, styles, iframes
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<style[^>]*>.*?<\/style>/gi, '')
      .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')

      // Remove all class and style attributes to prevent style conflicts
      .replace(/\s+class="[^"]*"/gi, '')
      .replace(/\s+style="[^"]*"/gi, '')
      .replace(/\s+id="[^"]*"/gi, '')

      // Clean up figure tags
      .replace(/<figure[^>]*>/gi, '<div>')
      .replace(/<\/figure>/gi, '</div>')

      // Ensure images are responsive
      .replace(/<img([^>]*)>/gi, (match, attrs) => {
        // Keep src and alt, remove everything else
        const srcMatch = attrs.match(/src="([^"]*)"/);
        const altMatch = attrs.match(/alt="([^"]*)"/);
        const src = srcMatch ? srcMatch[1] : '';
        const alt = altMatch ? altMatch[1] : '';
        return `<img src="${src}" alt="${alt}" />`;
      })

      // Remove any onclick or inline event handlers
      .replace(/\s+on\w+="[^"]*"/gi, '')

      // Clean up anchor tags - keep only href
      .replace(/<a([^>]*)>/gi, (match, attrs) => {
        const hrefMatch = attrs.match(/href="([^"]*)"/);
        const href = hrefMatch ? hrefMatch[1] : '#';
        return `<a href="${href}" target="_blank" rel="noopener noreferrer">`;
      })

      // Remove empty paragraphs
      .replace(/<p>\s*<\/p>/gi, '')

      // Remove multiple consecutive line breaks
      .replace(/(<br\s*\/?>){3,}/gi, '<br/><br/>')

      // Ensure code blocks are properly formatted
      .replace(/<pre([^>]*)>/gi, '<pre>')
      .replace(/<code([^>]*)>/gi, '<code>');

    return processedContent;
  };

  if (loading) {
    return (
      <div className="min-h-screen py-16">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-700 rounded w-1/4 mb-8"></div>
            <div className="h-12 bg-slate-700 rounded w-3/4 mb-4"></div>
            <div className="h-6 bg-slate-700 rounded w-1/2 mb-8"></div>
            <div className="space-y-4">
              <div className="h-4 bg-slate-700 rounded"></div>
              <div className="h-4 bg-slate-700 rounded w-5/6"></div>
              <div className="h-4 bg-slate-700 rounded w-4/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen py-16">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <AlertCircle className="h-16 w-16 text-red-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-4">Blog Post Not Found</h1>
            <p className="text-slate-400 mb-8">
              {error || "The blog post you're looking for doesn't exist or couldn't be loaded."}
            </p>
            <Link to="/blogs">
              <Button className="bg-cyan-600 hover:bg-cyan-700 text-white">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blogs
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-16">
      <div className="mx-auto max-w-4xl px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/blogs')}
            className="text-slate-400 hover:text-cyan-400 hover:bg-slate-800/50"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Blogs
          </Button>
        </div>

        {/* Premium Content Notice - Only if marked as premium */}
        {post.is_premium && (
          <div className="mb-6 p-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-lg">
            <div className="flex items-start gap-3">
              <Lock className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-amber-400 font-semibold mb-1">
                  Premium Content Detected
                </p>
                <p className="text-slate-300 text-sm mb-3">
                  This article was behind a paywall. We've automatically fetched the full content using Freedium so you can read it for free.
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={openFreediumVersion}
                    className="border-amber-500/50 text-amber-400 hover:bg-amber-500/10 text-xs"
                  >
                    Open in Freedium
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={openOriginalArticle}
                    className="text-slate-400 hover:text-slate-300 text-xs"
                  >
                    View Original (Paywall)
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Article Header */}
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700/50 mb-8">
          {/* Thumbnail Image */}
          {post.thumbnail && (
            <div className="relative overflow-hidden">
              <img
                src={post.thumbnail}
                alt={post.title}
                className="w-full h-64 object-cover"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
              {post.is_premium && (
                <div className="absolute top-4 right-4">
                  <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg">
                    <Lock className="h-3 w-3 mr-1" />
                    Premium (Unlocked)
                  </Badge>
                </div>
              )}
            </div>
          )}

          <CardHeader className="space-y-6">
            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{post.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(post.pub_date)}</span>
              </div>
              {post.read_time && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{post.read_time} min read</span>
                </div>
              )}
              <Badge variant="outline" className="border-slate-600 text-slate-400">
                {post.source_type}
              </Badge>
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">
              {post.title}
            </h1>

            {/* Description */}
            {post.description && (
              <p className="text-lg text-slate-300 leading-relaxed">
                {post.description}
              </p>
            )}

            {/* Tags */}
            {post.categories && post.categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {normalizeCategories(post.categories).map((tag, index) => (

                  <Badge
                    key={index}
                    variant="outline"
                    className="border-slate-600 text-slate-400 hover:border-cyan-500/50 hover:text-cyan-400 transition-colors"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-700/50">
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="border-slate-600 text-slate-400 hover:border-cyan-500/50 hover:text-cyan-400"
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>

              {post.link && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={openOriginalArticle}
                  className="border-slate-600 text-slate-400 hover:border-cyan-500/50 hover:text-cyan-400"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Original
                </Button>
              )}

              {!post.link && (
                <Badge variant="outline" className="border-slate-600 text-slate-500">
                  Original Content
                </Badge>
              )}
            </div>
          </CardHeader>
        </Card>

        {/* Article Content */}
        <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700/50">
          <CardContent className="p-8">
            {post.content ? (
              <>
                <style>{`
                  /* Override any external styles */
                  .article-content * {
                    all: revert;
                  }
                  
                  .article-content {
                    color: rgb(203 213 225) !important;
                    background: transparent !important;
                  }
                  
                  .article-content h1,
                  .article-content h2,
                  .article-content h3,
                  .article-content h4,
                  .article-content h5,
                  .article-content h6 {
                    color: white !important;
                    font-weight: bold !important;
                    margin-top: 1.5em !important;
                    margin-bottom: 0.75em !important;
                  }
                  
                  .article-content p {
                    color: rgb(203 213 225) !important;
                    line-height: 1.75 !important;
                    margin-bottom: 1em !important;
                  }
                  
                  .article-content a {
                    color: rgb(34 211 238) !important;
                    text-decoration: none !important;
                  }
                  
                  .article-content a:hover {
                    color: rgb(103 232 249) !important;
                  }
                  
                  .article-content img {
                    max-width: 100% !important;
                    height: auto !important;
                    border-radius: 0.5rem !important;
                    margin: 1.5em 0 !important;
                  }
                  
                  .article-content pre {
                    background: rgba(15, 23, 42, 0.5) !important;
                    border: 1px solid rgb(51 65 85) !important;
                    border-radius: 0.5rem !important;
                    padding: 1rem !important;
                    overflow-x: auto !important;
                  }
                  
                  .article-content code {
                    color: rgb(34 211 238) !important;
                    background: rgba(15, 23, 42, 0.5) !important;
                    padding: 0.125rem 0.25rem !important;
                    border-radius: 0.25rem !important;
                    font-family: monospace !important;
                  }
                  
                  .article-content pre code {
                    background: transparent !important;
                    padding: 0 !important;
                  }
                  
                  .article-content blockquote {
                    border-left: 4px solid rgba(34, 211, 238, 0.5) !important;
                    padding-left: 1rem !important;
                    font-style: italic !important;
                    color: rgb(148 163 184) !important;
                    margin: 1.5em 0 !important;
                  }
                  
                  .article-content ul,
                  .article-content ol {
                    color: rgb(203 213 225) !important;
                    padding-left: 1.5rem !important;
                    margin: 1em 0 !important;
                  }
                  
                  .article-content li {
                    margin-bottom: 0.5em !important;
                  }
                  
                  .article-content strong {
                    color: white !important;
                    font-weight: 600 !important;
                  }
                  
                  .article-content em {
                    font-style: italic !important;
                  }
                `}</style>

                <div
                  className="article-content prose prose-invert prose-slate max-w-none
                    prose-headings:text-white prose-headings:font-bold
                    prose-h1:text-3xl prose-h1:mb-6 prose-h1:mt-8
                    prose-h2:text-2xl prose-h2:mb-4 prose-h2:mt-6
                    prose-h3:text-xl prose-h3:mb-3 prose-h3:mt-5
                    prose-p:text-slate-300 prose-p:leading-relaxed prose-p:mb-4
                    prose-a:text-cyan-400 prose-a:no-underline hover:prose-a:text-cyan-300
                    prose-strong:text-white prose-strong:font-semibold
                    prose-code:text-cyan-400 prose-code:bg-slate-900/50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded
                    prose-pre:bg-slate-900/50 prose-pre:border prose-pre:border-slate-700
                    prose-blockquote:border-l-4 prose-blockquote:border-cyan-500/50 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-slate-400
                    prose-ul:text-slate-300 prose-ol:text-slate-300
                    prose-li:mb-2
                    prose-img:rounded-lg prose-img:shadow-lg prose-img:w-full"
                  dangerouslySetInnerHTML={{
                    __html: processContent(post.content)
                  }}
                />
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-400 mb-4">Content not available for this post.</p>
                {post.link && (
                  <div className="flex gap-3 justify-center">
                    {post.is_premium && (
                      <Button
                        onClick={openFreediumVersion}
                        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                      >
                        Read via Freedium
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      onClick={openOriginalArticle}
                      variant="outline"
                      className="border-slate-600 text-slate-300"
                    >
                      Read on Original Site
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-12 space-y-4">
          <p className="text-slate-400 text-center">
            {post.is_premium
              ? `Full article content fetched automatically via Freedium.`
              : post.link
                ? `Enjoyed this article? Check out more from ${post.author}.`
                : `This is original content by ${post.author}.`
            }
          </p>
          <div className="flex justify-center gap-4">
            {post.link && (
              <Button
                className="bg-cyan-600 hover:bg-cyan-700 text-white"
                onClick={openOriginalArticle}
              >
                More from {post.author}
                <ExternalLink className="ml-2 h-4 w-4" />
              </Button>
            )}
            <Link to="/blogs">
              <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700/50">
                Browse All Articles
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlogReader;