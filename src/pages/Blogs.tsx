import { useState, useEffect } from "react";
import { Link } from "react-router-dom"; // ADD THIS
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExternalLink, Search, Calendar, User, Filter, BookOpen, Sparkles } from "lucide-react";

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
  author: string;
  categories: string[];
  thumbnail?: string;
  slug: string;
  source_type: string;
  read_time?: number;
}

function Blogs() { // Changed from BlogsList to Blogs for consistency
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAuthor, setSelectedAuthor] = useState("all");

  const sortPostsByDate = (postsArray: BlogPost[]) => {
    return [...postsArray].sort((a, b) => {
      const dateA = new Date(a.pub_date).getTime();
      const dateB = new Date(b.pub_date).getTime();
      return dateB - dateA;
    });
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/blogs`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.posts) {
        const sortedPosts = sortPostsByDate(data.posts);
        setPosts(sortedPosts);
        setFilteredPosts(sortedPosts);
      }
    } catch (error) {
      console.error('Error fetching blog posts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    let filtered = posts;

    if (selectedAuthor !== "all") {
      filtered = filtered.filter(post => post.author.toLowerCase() === selectedAuthor);
    }

    if (searchTerm) {
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        normalizeCategories(post.categories).some(cat =>
          cat.toLowerCase().includes(searchTerm.toLowerCase())
        )

      );
    }

    const sortedFiltered = sortPostsByDate(filtered);
    setFilteredPosts(sortedFiltered);
  }, [posts, selectedAuthor, searchTerm]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getAuthorPosts = (author: string) => {
    return posts.filter(post => post.author.toLowerCase() === author.toLowerCase());
  };

  const getRelativeTime = (dateString: string) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffMs = now.getTime() - postDate.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 24) {
      return diffHours === 0 ? 'Just now' : `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return formatDate(dateString);
    }
  };

  // Check if post is within 24 hours
  const isWithin24Hours = (dateString: string): boolean => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffMs = now.getTime() - postDate.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    return diffHours <= 24;
  };

  return (
    <div className="min-h-screen py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-white mb-4">
            Our Security Research
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            Comprehensive cybersecurity insights, vulnerability research, and security best practices from our team of experts.
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-12 space-y-6">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              placeholder="Search articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-400"
            />
          </div>

          <Tabs value={selectedAuthor} onValueChange={setSelectedAuthor} className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-slate-800/50 border border-slate-700">
              <TabsTrigger value="all" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                All Posts ({posts.length})
              </TabsTrigger>
              <TabsTrigger value="het" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                Het ({getAuthorPosts('Het').length})
              </TabsTrigger>
              <TabsTrigger value="kaif" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                Kaif ({getAuthorPosts('Kaif').length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Results Count */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-400">
            <Filter className="h-4 w-4" />
            <span>{filteredPosts.length} articles found</span>
          </div>
          <div className="text-slate-500 text-sm">
            Sorted by: Newest first
          </div>
        </div>

        {/* Blog Posts Grid */}
        {loading ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="bg-slate-800/50 backdrop-blur-sm border-slate-700/50 animate-pulse overflow-hidden">
                <div className="h-48 bg-slate-700"></div>
                <CardHeader className="space-y-4">
                  <div className="h-4 bg-slate-700 rounded w-1/4"></div>
                  <div className="h-6 bg-slate-700 rounded w-3/4"></div>
                  <div className="h-20 bg-slate-700 rounded"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-slate-400 text-lg mb-4">No articles found</div>
            <p className="text-slate-500">Try adjusting your search terms or filters</p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post) => (
              <Card key={post.id} className="bg-slate-800/50 backdrop-blur-sm border-slate-700/50 hover:border-cyan-500/50 transition-all duration-300 group h-full flex flex-col overflow-hidden">
                {post.thumbnail && (
                  <div className="relative overflow-hidden">
                    <img
                      src={post.thumbnail}
                      alt={post.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* NEW Badge for posts within 24 hours */}
                    {isWithin24Hours(post.pub_date) && (
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-gradient-to-r from-emerald-500 to-cyan-500 text-white border-0 shadow-lg animate-pulse">
                          <Sparkles className="h-3 w-3 mr-1" />
                          NEW
                        </Badge>
                      </div>
                    )}
                  </div>
                )}

                <CardHeader className="space-y-4 flex-1">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-semibold">
                      <User className="h-3 w-3 mr-1" />
                      {post.author}
                    </Badge>
                    <span className="text-xs text-slate-500 flex items-center gap-1" title={formatDate(post.pub_date)}>
                      <Calendar className="h-3 w-3" />
                      {getRelativeTime(post.pub_date)}
                    </span>
                  </div>

                  <CardTitle className="text-lg text-white group-hover:text-cyan-400 transition-colors line-clamp-2">
                    {post.title}
                  </CardTitle>

                  <CardDescription className="text-slate-300 leading-relaxed line-clamp-4 flex-1">
                    {post.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {normalizeCategories(post.categories).slice(0, 3).map((tag, tagIndex) => (

                      <Badge
                        key={tagIndex}
                        variant="outline"
                        className="text-xs border-slate-600 text-slate-400 hover:border-cyan-500/50 hover:text-cyan-400 transition-colors"
                      >
                        {tag}
                      </Badge>
                    ))}
                    {normalizeCategories(post.categories).length > 3 && (
                      <Badge variant="outline" className="text-xs border-slate-600 text-slate-500">
                        +{post.categories.length - 3}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-700/50">
                    {post.read_time && (
                      <span className="text-xs text-slate-500">
                        {post.read_time} min read
                      </span>
                    )}
                    <Badge
                      variant="outline"
                      className="text-xs border-slate-600 text-slate-500"
                    >
                      {post.source_type}
                    </Badge>
                  </div>

                  <div className="flex gap-2">
                    {/* FIXED: Added Link wrapper for navigation */}
                    <Link to={`/blogs/${post.slug}`} className="flex-1">
                      <Button
                        variant="default"
                        size="sm"
                        className="w-full bg-cyan-600 hover:bg-cyan-700 text-white"
                      >
                        <BookOpen className="mr-2 h-3 w-3" />
                        Read Article
                      </Button>
                    </Link>
                    {post.link && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10"
                        onClick={() => window.open(post.link, '_blank')}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* {filteredPosts.length > 0 && (
          <div className="mt-16 text-center">
            <p className="text-slate-400">
              Total articles in database: {posts.length}
            </p>
          </div>
        )} */}
      </div>
    </div>
  );
}

export default Blogs; // Single export at the end