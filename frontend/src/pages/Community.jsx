import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import communityService from '../services/communityService';
import gamificationService from '../services/gamificationService';

const Community = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('forum');
  const [forumCategories, setForumCategories] = useState([]);
  const [forumPosts, setForumPosts] = useState([]);
  const [events, setEvents] = useState([]);
  const [leaderboards, setLeaderboards] = useState(null);
  const [mentorships, setMentorships] = useState([]);
  const [loading, setLoading] = useState(true);

  // Forum state
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', categoryId: '', tags: '' });

  useEffect(() => {
    fetchCommunityData();
  }, []);

  const fetchCommunityData = async () => {
    setLoading(true);
    try {
      // Fetch forum categories
      const categoriesResult = await communityService.getForumCategories();
      if (categoriesResult.success) {
        setForumCategories(categoriesResult.data);
      }

      // Fetch recent forum posts
      const postsResult = await communityService.getForumPosts();
      if (postsResult.success) {
        setForumPosts(postsResult.data.posts || []);
      }

      // Fetch upcoming events
      const eventsResult = await communityService.getEvents();
      if (eventsResult.success) {
        setEvents(eventsResult.data);
      }

      // Fetch leaderboards
      const leaderboardResult = await gamificationService.getLeaderboards();
      if (leaderboardResult.success) {
        setLeaderboards(leaderboardResult.data);
      }

      // Fetch mentorship programs if user is athlete or coach
      if (user.role === 'athlete' || user.role === 'coach') {
        const mentorshipResult = await communityService.getMentorshipPrograms();
        if (mentorshipResult.success) {
          setMentorships(mentorshipResult.data);
        }
      }

    } catch (error) {
      console.error('Error fetching community data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      const tags = newPost.tags ? newPost.tags.split(',').map(tag => tag.trim()) : [];
      const result = await communityService.createForumPost(
        newPost.title,
        newPost.content,
        newPost.categoryId,
        tags
      );

      if (result.success) {
        setShowCreatePost(false);
        setNewPost({ title: '', content: '', categoryId: '', tags: '' });
        // Refresh posts
        const postsResult = await communityService.getForumPosts(selectedCategory);
        if (postsResult.success) {
          setForumPosts(postsResult.data.posts || []);
        }
        alert('Post created successfully!');
      } else {
        alert('Failed to create post: ' + result.error);
      }
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Error creating post');
    }
  };

  const handleCategorySelect = async (categoryId) => {
    setSelectedCategory(categoryId);
    try {
      const result = await communityService.getForumPosts(categoryId);
      if (result.success) {
        setForumPosts(result.data.posts || []);
      }
    } catch (error) {
      console.error('Error fetching posts for category:', error);
    }
  };

  const handleRegisterForEvent = async (eventId) => {
    try {
      const result = await communityService.registerForEvent(eventId);
      if (result.success) {
        alert('Successfully registered for the event!');
        // Refresh events
        const eventsResult = await communityService.getEvents();
        if (eventsResult.success) {
          setEvents(eventsResult.data);
        }
      } else {
        alert('Failed to register: ' + result.error);
      }
    } catch (error) {
      console.error('Error registering for event:', error);
      alert('Error registering for event');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Community Hub</h1>
          <p className="mt-2 text-gray-600">Connect, learn, and grow with the sports community</p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            {['forum', 'events', 'leaderboards', 'mentorship'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'forum' && '💬 Forum'}
                {tab === 'events' && '📅 Events'}
                {tab === 'leaderboards' && '🏆 Leaderboards'}
                {tab === 'mentorship' && '🧑‍🏫 Mentorship'}
              </button>
            ))}
          </nav>
        </div>

        {/* Forum Tab */}
        {activeTab === 'forum' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Categories Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">Categories</h2>
                  <button
                    onClick={() => setShowCreatePost(true)}
                    className="bg-primary-600 text-white px-3 py-1 text-sm rounded hover:bg-primary-700"
                  >
                    New Post
                  </button>
                </div>
                <div className="space-y-2">
                  <button
                    onClick={() => handleCategorySelect(null)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      !selectedCategory ? 'bg-primary-100 text-primary-800' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span>📋</span>
                      <span>All Posts</span>
                    </div>
                  </button>
                  {forumCategories.map((category) => (
                    <button
                      key={category._id}
                      onClick={() => handleCategorySelect(category._id)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedCategory === category._id ? 'bg-primary-100 text-primary-800' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <span>{category.icon}</span>
                        <div>
                          <div className="font-medium">{category.name}</div>
                          <div className="text-xs text-gray-500">{category.postCount || 0} posts</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Posts Content */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  {selectedCategory 
                    ? forumCategories.find(c => c._id === selectedCategory)?.name || 'Posts'
                    : 'Recent Posts'
                  }
                </h2>
                
                {forumPosts.length > 0 ? (
                  <div className="space-y-4">
                    {forumPosts.map((post) => (
                      <div key={post._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                              {post.authorId?.name?.charAt(0) || 'U'}
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h3 className="font-medium text-gray-900">{post.title}</h3>
                              {post.isPinned && <span className="text-yellow-500">📌</span>}
                            </div>
                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">{post.content}</p>
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <div className="flex items-center space-x-4">
                                <span>by {post.authorId?.name}</span>
                                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                <span>{post.views || 0} views</span>
                                <span>{post.likes?.length || 0} ❤️</span>
                                <span>{post.replies?.length || 0} replies</span>
                              </div>
                              {post.tags && post.tags.length > 0 && (
                                <div className="flex space-x-1">
                                  {post.tags.slice(0, 2).map((tag, index) => (
                                    <span key={index} className="bg-gray-100 px-2 py-1 rounded text-xs">
                                      #{tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No posts yet. Be the first to start a discussion!</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Events</h2>
              {events.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {events.map((event) => (
                    <div key={event._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">{communityService.getEventTypeIcon(event.type)}</span>
                        <h3 className="font-medium text-gray-900">{event.title}</h3>
                      </div>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{event.description}</p>
                      <div className="space-y-2 text-xs text-gray-500">
                        <div>📅 {communityService.formatEventDate(event.startDate)}</div>
                        <div>📍 {event.location?.type === 'online' ? 'Online' : event.location?.address}</div>
                        <div>👥 {event.participants?.length || 0} registered</div>
                        {event.entryFee?.amount && (
                          <div>💰 ₹{event.entryFee.amount}</div>
                        )}
                      </div>
                      {user.role === 'athlete' && event.status === 'open' && (
                        <button
                          onClick={() => handleRegisterForEvent(event._id)}
                          className="w-full mt-3 bg-primary-600 text-white py-2 px-4 rounded text-sm hover:bg-primary-700"
                        >
                          Register
                        </button>
                      )}
                      <div className="mt-2">
                        <span 
                          className="inline-block px-2 py-1 text-xs rounded"
                          style={{ 
                            backgroundColor: communityService.getEventStatusColor(event.status) + '20',
                            color: communityService.getEventStatusColor(event.status)
                          }}
                        >
                          {event.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No upcoming events at the moment.</p>
              )}
            </div>
          </div>
        )}

        {/* Leaderboards Tab */}
        {activeTab === 'leaderboards' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Global Leaderboards</h2>
              {leaderboards ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {leaderboards.entries?.slice(0, 10).map((entry, index) => (
                      <div 
                        key={entry.userId?._id} 
                        className={`p-4 rounded-lg ${
                          index < 3 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white' : 'bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="text-2xl font-bold">
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${entry.rank}`}
                          </div>
                          <div>
                            <div className="font-medium">{entry.userId?.name}</div>
                            <div className={`text-sm ${index < 3 ? 'text-yellow-100' : 'text-gray-600'}`}>
                              {gamificationService.formatPoints(entry.score)} points
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">Leaderboards are being updated...</p>
              )}
            </div>
          </div>
        )}

        {/* Mentorship Tab */}
        {activeTab === 'mentorship' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Mentorship Programs</h2>
              {mentorships.length > 0 ? (
                <div className="space-y-4">
                  {mentorships.map((mentorship) => (
                    <div key={mentorship._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-gray-900">
                          {user._id === mentorship.mentorId?._id ? 
                            `Mentoring ${mentorship.menteeId?.name}` : 
                            `Mentored by ${mentorship.mentorId?.name}`
                          }
                        </h3>
                        <span 
                          className="px-2 py-1 text-xs rounded"
                          style={{
                            backgroundColor: communityService.getMentorshipStatusColor(mentorship.status) + '20',
                            color: communityService.getMentorshipStatusColor(mentorship.status)
                          }}
                        >
                          {mentorship.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div>Program: {mentorship.program}</div>
                        <div>Sessions: {mentorship.progress?.completedSessions || 0}</div>
                        <div>Goals: {mentorship.goals?.join(', ') || 'General mentorship'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">No mentorship programs yet.</p>
                  {user.role === 'athlete' && (
                    <button className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">
                      Find a Mentor
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Create Post Modal */}
        {showCreatePost && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Post</h3>
              <form onSubmit={handleCreatePost} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={newPost.categoryId}
                    onChange={(e) => setNewPost({...newPost, categoryId: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">Select a category</option>
                    {forumCategories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={newPost.title}
                    onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter post title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                  <textarea
                    value={newPost.content}
                    onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                    required
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Write your post content..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tags (optional)</label>
                  <input
                    type="text"
                    value={newPost.tags}
                    onChange={(e) => setNewPost({...newPost, tags: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    placeholder="training, nutrition, tips (separated by commas)"
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700"
                  >
                    Create Post
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreatePost(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Community;
