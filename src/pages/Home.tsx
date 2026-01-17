import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Lock, Eye, ExternalLink, Users, BookOpen, ArrowRight, AlertCircle } from "lucide-react";

// Backend API URL - change this to your production URL when deploying
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const normalizeCategories = (categories: unknown): string[] => {
  if (Array.isArray(categories)) return categories;
  if (typeof categories === "string")
    return categories.split(",").map(c => c.trim()).filter(Boolean);
  return [];
};


interface MediumPost {
  id: number;
  title: string;
  link: string;
  pub_date: string;
  description: string;
  author: string;
  categories: string[];
  guid: string;
  slug: string;
  thumbnail?: string;
}

function Home() {
  const [latestPosts, setLatestPosts] = useState<MediumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLatestPosts = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log('Fetching from:', `${API_URL}/api/blogs?limit=4`);

        const response = await fetch(`${API_URL}/api/blogs?limit=4`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Received data:', data);

        if (data.success && data.posts) {
          setLatestPosts(data.posts);
          console.log('Posts set:', data.posts.length);
        } else {
          console.warn('No posts in response, using fallback');
          setLatestPosts(getFallbackPosts());
        }
      } catch (error) {
        console.error('Error fetching Medium posts:', error);
        setError(error instanceof Error ? error.message : 'Failed to fetch posts');
        // Use fallback data on error
        setLatestPosts(getFallbackPosts());
      } finally {
        setLoading(false);
      }
    };

    fetchLatestPosts();
  }, []);

  const getFallbackPosts = (): MediumPost[] => [
    {
      id: 1,
      title: "Advanced Penetration Testing Techniques",
      link: "https://medium.com/@hettt",
      pub_date: new Date().toISOString(),
      description: "Exploring cutting-edge methodologies for ethical hacking and vulnerability assessment in modern enterprise environments...",
      author: "Het",
      categories: ["Penetration Testing", "Security"],
      guid: "advanced-penetration-testing-techniques",
      slug: "advanced-penetration-testing-techniques",
      thumbnail: undefined
    },
    {
      id: 2,
      title: "Zero-Day Vulnerabilities: Detection & Response",
      link: "https://medium.com/@SKaif009",
      pub_date: new Date().toISOString(),
      description: "A comprehensive guide to identifying, analyzing, and mitigating zero-day exploits before they compromise your infrastructure...",
      author: "Kaif",
      categories: ["Zero-Day", "Incident Response"],
      guid: "zero-day-vulnerabilities-detection-response",
      slug: "zero-day-vulnerabilities-detection-response",
      thumbnail: undefined
    }
  ];

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" />

        <div className="relative px-6 pt-14 lg:px-8">
          <div className="mx-auto max-w-4xl py-32 sm:py-48 lg:py-56">
            <div className="text-center">
              {/* Icon */}
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full" />
                  <img
                    src="/favicon/windows11/favicon.png"
                    alt="logo"
                    className="w-30 h-35 relative z-10"
                  />
                </div>
              </div>

              {/* Title */}
              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
                <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                  VulnInsights
                </span>
              </h1>

              <p className="mt-6 text-lg leading-8 text-slate-300 max-w-2xl mx-auto">
                Exploring the frontiers of cybersecurity through expert insights, advanced techniques, and real-world vulnerability research.
              </p>

              {/* Stats */}
              <div className="mt-10 flex items-center justify-center gap-x-8 text-sm text-slate-400">
                <div className="flex items-center gap-x-2">
                  <Users className="h-4 w-4" />
                  <span>Security Researchers</span>
                </div>
                <div className="flex items-center gap-x-2">
                  <BookOpen className="h-4 w-4" />
                  <span>Latest Insights</span>
                </div>
                <div className="flex items-center gap-x-2">
                  <Eye className="h-4 w-4" />
                  <span>Vulnerability Focus</span>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="mt-10 flex items-center justify-center gap-x-6">
                <Link to="/blogs">
                  <Button className="bg-cyan-600 hover:bg-cyan-700 text-white">
                    Explore Our Research
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/about">
                  <Button variant="outline" className="bg-cyan-600 hover:bg-cyan-700 text-white">
                    About the Team
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Latest Posts Section */}
      <div className="relative px-6 pb-24 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Latest Security Research</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Recent vulnerability discoveries, security insights, and research findings from our team.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <div className="flex items-center gap-2 text-yellow-400">
                <AlertCircle className="h-5 w-5" />
                <p className="text-sm">
                  Unable to connect to backend: {error}. Showing sample data.
                </p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="grid gap-8 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="bg-slate-800/50 backdrop-blur-sm border-slate-700/50 animate-pulse">
                  <CardHeader className="space-y-4">
                    <div className="h-4 bg-slate-700 rounded w-1/4"></div>
                    <div className="h-6 bg-slate-700 rounded w-3/4"></div>
                    <div className="h-16 bg-slate-700 rounded"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2">
              {latestPosts.map((post) => (
                <Card key={post.id} className="bg-slate-800/50 backdrop-blur-sm border-slate-700/50 hover:border-cyan-500/50 transition-all duration-300 group">
                  <CardHeader className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
                        {post.author}
                      </Badge>
                      <span className="text-xs text-slate-500">{formatDate(post.pub_date)}</span>
                    </div>

                    <CardTitle className="text-xl text-white group-hover:text-cyan-400 transition-colors line-clamp-2">
                      {post.title}
                    </CardTitle>

                    <CardDescription className="text-slate-300 leading-relaxed line-clamp-3">
                      {post.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Tags */}
                    {post.categories && post.categories.length > 0 && (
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
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                      <span className="text-sm text-slate-500 flex items-center gap-1">
                        <Lock className="h-3 w-3" />
                        Medium Article
                      </span>

                      <div className="flex gap-2">
                        <Link to={`/blogs/${post.slug}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 group/btn"
                          >
                            Read More
                            <ArrowRight className="ml-2 h-3 w-3 group-hover/btn:translate-x-0.5 transition-transform" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* View All Blogs CTA */}
          <div className="mt-16 text-center">
            <Link to="/blogs">
              <Button variant="outline" className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10">
                View All Research Articles
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;