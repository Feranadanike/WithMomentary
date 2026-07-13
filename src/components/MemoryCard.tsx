import React from 'react';
import { Memory } from '../types';
import { Clock, MapPin, Lock, Globe, Heart, MessageCircle, Share2, MoreHorizontal, Trash2, Edit, Atom as At, X, Users, Play, Pause, EyeOff, Calendar, CalendarPlus, Image as ImageIcon, Music, Video, Mic } from 'lucide-react';
import { formatDate, formatFullDate } from '../utils/dateUtils';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { MemoryTagService } from '../services/memoryTagService';
import { ProfileService } from '../services/profileService';
import { LikeService } from '../services/likeService';
import { CommentService, Comment } from '../services/commentService';
import { supabase } from '../lib/supabase';
import EditMemoryModal from './EditMemoryModal';

interface MemoryCardProps {
  memory: Memory;
  onDelete?: (memoryId: string) => void;
  onRemoveTag?: (memoryId: string) => void;
  onEdit?: (memoryId: string, updatedMemory: Partial<Memory>) => void;
  hideMedia?: boolean;
  onClick?: () => void;
  variant?: 'default' | 'feed';
}

const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onDelete, onRemoveTag, onEdit, hideMedia = false, onClick, variant = 'default' }) => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [showMenu, setShowMenu] = React.useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [isLiked, setIsLiked] = React.useState(false);
  const [likeCount, setLikeCount] = React.useState(0);
  const [showComments, setShowComments] = React.useState(false);
  const [commentText, setCommentText] = React.useState('');
  const [comments, setComments] = React.useState<Comment[]>([]);
  const [isPlayingAudio, setIsPlayingAudio] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  
  // Feed/Timeline state
  const [tagStatus, setTagStatus] = React.useState({
    isTagged: false,
    hiddenFromFeed: false,
    addedToTimeline: false
  });
  const [loadingFeedAction, setLoadingFeedAction] = React.useState(false);
  const [loadingTimelineAction, setLoadingTimelineAction] = React.useState(false);
  
  // Tagged users state
  const [taggedUserProfiles, setTaggedUserProfiles] = React.useState<Array<{id: string, name: string, username: string}>>([]);
  
  // Check if current user can delete this memory
  const canDelete = user ? (memory.userId === user.id || !memory.userId) : (!memory.userId || memory.id.startsWith('guest_'));

  // Load tagged user profiles
  React.useEffect(() => {
    const loadTaggedUserProfiles = async () => {
      if (!memory.taggedUsers || memory.taggedUsers.length === 0) {
        setTaggedUserProfiles([]);
        return;
      }

      try {
        const profiles = [];
        for (const identifier of memory.taggedUsers) {
          try {
            let user = null;
            
            // Check if identifier looks like a UUID (user ID) or username
            const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
            
            if (isUUID) {
              // It's a user ID, fetch by ID
              const { data, error } = await supabase
                .from('profiles')
                .select('id, name, username, avatar')
                .eq('id', identifier)
                .single();
              
              if (!error && data) {
                user = {
                  id: data.id,
                  name: data.name,
                  username: data.username,
                  avatar: data.avatar
                };
              }
            } else {
              // It's a username, fetch by username
              user = await ProfileService.findByUsername(identifier);
            }
            
            if (user) {
              profiles.push({
                id: user.id,
                name: user.name || `User ${user.id.slice(0, 8)}`,
                username: user.username || user.id.slice(0, 8)
              });
            } else {
              // Add fallback profile if user not found
              profiles.push({
                id: identifier,
                name: `User ${identifier.slice(0, 8)}`,
                username: identifier
              });
            }
          } catch (error) {
            console.warn(`Could not load profile for ${identifier}:`, error);
            // Add fallback profile
            profiles.push({
              id: identifier,
              name: `User ${identifier.slice(0, 8)}`,
              username: identifier
            });
          }
        }
        setTaggedUserProfiles(profiles);
      } catch (error) {
        console.error('Error loading tagged user profiles:', error);
        setTaggedUserProfiles([]);
      }
    };

    loadTaggedUserProfiles();
  }, [memory.taggedUsers]);

  // Load likes and comments
  React.useEffect(() => {
    const loadLikesAndComments = async () => {
      if (!user) return;

      try {
        // Load like status and count
        const [liked, count] = await Promise.all([
          LikeService.isLiked(memory.id, user.id),
          LikeService.getLikeCount(memory.id)
        ]);
        
        setIsLiked(liked);
        setLikeCount(count);

        // Load comments
        const commentsData = await CommentService.getComments(memory.id);
        setComments(commentsData);
      } catch (error) {
        console.error('Error loading likes and comments:', error);
      }
    };

    loadLikesAndComments();
  }, [memory.id, user]);

  // Handle like functionality
  const handleLike = async () => {
    if (!user) return;

    try {
      if (isLiked) {
        // Unlike
        await LikeService.removeLike(memory.id, user.id);
        setIsLiked(false);
        setLikeCount(prev => prev - 1);
      } else {
        // Like
        await LikeService.addLike(memory.id, user.id);
        setIsLiked(true);
        setLikeCount(prev => prev + 1);

        // Create notification for memory owner (if not liking own memory)
        if (memory.userId && memory.userId !== user.id) {
          try {
            await addNotification({
              type: 'like',
              fromUserId: user.id,
              toUserId: memory.userId,
              memoryId: memory.id,
              message: `${user.name || user.email?.split('@')[0] || 'Someone'} liked your memory "${memory.title || 'Untitled'}"`,
              read: false
            });
          } catch (error) {
            console.error('Error creating like notification:', error);
          }
        }
      }
    } catch (error) {
      console.error('Error handling like:', error);
    }
  };

  // Handle comment functionality
  const handleComment = async () => {
    if (!user || !commentText.trim()) return;

    try {
      // Add comment to database
      const newComment = await CommentService.addComment(memory.id, user.id, commentText.trim());
      
      // Add to local state
      setComments(prev => [...prev, newComment]);
      setCommentText('');

      // Create notification for memory owner (if not commenting on own memory)
      if (memory.userId && memory.userId !== user.id) {
        try {
          await addNotification({
            type: 'comment',
            fromUserId: user.id,
            toUserId: memory.userId,
            memoryId: memory.id,
            message: `${user.name || user.email?.split('@')[0] || 'Someone'} commented on your memory "${memory.title || 'Untitled'}"`,
            read: false
          });
        } catch (error) {
          console.error('Error creating comment notification:', error);
        }
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };
  
  // Enhanced tagged user detection with debug logging
  const isTaggedUser = React.useMemo(() => {
    if (!user) return false;
    
    const userEmail = user.email?.split('@')[0]?.toLowerCase();
    const userId = user.id.toLowerCase();
    
    // Check if explicitly marked as tagged memory
    if (memory.isTaggedMemory) {
      console.log(`Memory ${memory.id} is marked as tagged memory`);
      return true;
    }
    
    // Check if user is in taggedUsers array
    const isInTaggedUsers = memory.taggedUsers?.some(taggedUsername => {
      const cleanTaggedUsername = taggedUsername.replace('@', '').toLowerCase();
      const matches = cleanTaggedUsername === userEmail || 
                     cleanTaggedUsername === userId ||
                     cleanTaggedUsername === 'test' || // For testing
                     cleanTaggedUsername === 'demo';   // For testing
      
      if (matches) {
        console.log(`User ${userEmail} is tagged in memory ${memory.id} via username: ${taggedUsername}`);
      }
      return matches;
    });
    
    return isInTaggedUsers || false;
  }, [user, memory]);
  
  // Can remove tag if user is tagged AND it's not their own memory
  const canRemoveTag = isTaggedUser && memory.userId !== user?.id;
  
  const handleDelete = () => {
    if (onDelete) {
      onDelete(memory.id);
      setShowDeleteConfirm(false);
      setShowMenu(false);
    }
  };

  const handleRemoveTag = () => {
    if (onRemoveTag) {
      onRemoveTag(memory.id);
      setShowMenu(false);
    }
  };

  const handleEdit = (memoryId: string, updatedMemory: Partial<Memory>) => {
    if (onEdit) {
      onEdit(memoryId, updatedMemory);
      setShowEditModal(false);
    }
  };

  // Handle hiding/showing from feed
  const handleToggleFeed = async () => {
    if (!user || !tagStatus.isTagged) return;
    
    setLoadingFeedAction(true);
    try {
      if (tagStatus.hiddenFromFeed) {
        await MemoryTagService.showInFeed(memory.id, user.id);
        setTagStatus(prev => ({ ...prev, hiddenFromFeed: false }));
      } else {
        await MemoryTagService.hideFromFeed(memory.id, user.id);
        setTagStatus(prev => ({ ...prev, hiddenFromFeed: true }));
      }
      setShowMenu(false);
    } catch (error) {
      console.error('Error toggling feed visibility:', error);
    } finally {
      setLoadingFeedAction(false);
    }
  };

  // Handle adding/removing from timeline
  const handleToggleTimeline = async () => {
    if (!user || !tagStatus.isTagged) return;
    
    setLoadingTimelineAction(true);
    try {
      if (tagStatus.addedToTimeline) {
        await MemoryTagService.removeFromTimeline(memory.id, user.id);
        setTagStatus(prev => ({ ...prev, addedToTimeline: false }));
      } else {
        await MemoryTagService.addToTimeline(memory.id, user.id);
        setTagStatus(prev => ({ ...prev, addedToTimeline: true }));
      }
      setShowMenu(false);
    } catch (error) {
      console.error('Error toggling timeline:', error);
    } finally {
      setLoadingTimelineAction(false);
    }
  };

  // Handle audio playback
  const toggleAudioPlayback = () => {
    if (!memory.audioUrl) return;

    if (isPlayingAudio) {
      // Pause audio
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlayingAudio(false);
      }
    } else {
      // Play audio
      const audio = new Audio(memory.audioUrl);
      audioRef.current = audio;
      
      audio.onended = () => {
        setIsPlayingAudio(false);
        audioRef.current = null;
      };
      
      audio.onerror = () => {
        console.error('Error playing audio');
        setIsPlayingAudio(false);
        audioRef.current = null;
      };
      
      audio.play().then(() => {
        setIsPlayingAudio(true);
      }).catch((error) => {
        console.error('Error playing audio:', error);
        setIsPlayingAudio(false);
      });
    }
  };

  // Load tag status for current user
  React.useEffect(() => {
    const loadTagStatus = async () => {
      if (!user || !isTaggedUser) return;
      
      try {
        const status = await MemoryTagService.getMemoryTagStatus(memory.id, user.id);
        setTagStatus(status);
      } catch (error) {
        console.error('Error loading tag status:', error);
      }
    };

    loadTagStatus();
  }, [memory.id, user?.id, isTaggedUser]);

  // Cleanup audio on unmount
  React.useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Use the same logic for display
  const isDefinitelyTagged = isTaggedUser;
  const hasMedia = memory.imageUrl || memory.audioUrl || memory.videoUrl;

  const isFeedVariant = variant === 'feed';

  return (
    <div 
      id={`memory-${memory.id}`}
      className={`overflow-hidden group relative memory-card animate-fade-in ${onClick && hasMedia ? 'cursor-pointer transition-colors' : ''} ${
        isFeedVariant
          ? 'rounded-2xl border border-white/25 shadow-xl'
          : 'bg-white dark:bg-gray-800 rounded-xl border border-pearl-grey/30 dark:border-gray-600'
      }`}
      style={isFeedVariant ? { background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(16px)' } : undefined}
      onClick={(e) => {
        if (onClick && hasMedia) {
          const target = e.target as HTMLElement;
          // Don't trigger if clicking on buttons, links, or interactive elements
          if (!target.closest('button') && !target.closest('a') && !target.closest('[role="button"]')) {
            onClick();
          }
        }
      }}
    >
      <div className={isFeedVariant ? 'p-4 sm:p-5' : 'p-4 sm:p-5'}>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-4">
            {isFeedVariant ? (
              <>
                <div
                  className="flex-shrink-0 w-12 h-12 rounded-full border border-white/30 flex items-center justify-center text-white font-semibold text-lg shadow-inner"
                  style={{ background: 'linear-gradient(135deg, rgba(163, 91, 163, 0.9) 0%, rgba(128, 2, 153, 0.9) 50%, rgba(78, 0, 105, 0.9) 100%)' }}
                >
                  {memory.title?.[0]?.toUpperCase() || memory.mood || 'M'}
                </div>
                <div>
                  <h3 className="font-semibold text-white text-lg mb-1">
                    {memory.title || 'Untitled Memory'}
                  </h3>
                  {(memory.content && memory.content.trim()) && (
                    <p className="text-white/90 text-sm leading-relaxed line-clamp-2">
                      {memory.content}
                    </p>
                  )}
                  {!memory.content?.trim() && (
                    <div className="flex items-center gap-2 text-sm text-white/70 flex-wrap">
                      <span className="font-medium">{formatDate(memory.date)}</span>
                      {memory.location && <span> · {memory.location}</span>}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="text-3xl transform hover:scale-110 transition-transform">{memory.mood}</div>
                <div>
                  <h3 className="font-semibold text-cool-charcoal text-lg mb-1">
                    {memory.title || 'Untitled Memory'}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-dusty-slate flex-wrap">
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-pearl-grey/50 rounded-lg" title={formatFullDate(memory.date)}>
                      <Clock className="w-3.5 h-3.5" />
                      <span className="font-medium">{formatDate(memory.date)}</span>
                    </div>
                    {memory.location && (
                      <>
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-pearl-grey/50 rounded-lg">
                          <MapPin className="w-3.5 h-3.5" />
                          <span className="font-medium">{memory.location}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {memory.privacy === 'private' && (
              <div className={`flex items-center gap-1 ${isFeedVariant ? 'text-red-200' : 'text-red-500'}`}>
                <Lock className="w-4 h-4" />
                <span className="text-xs font-medium">Private</span>
              </div>
            )}
            {memory.privacy === 'friends' && (
              <div className={`flex items-center gap-1 ${isFeedVariant ? 'text-white/80' : 'text-blue-500'}`}>
                <Users className="w-4 h-4" />
                <span className="text-xs font-medium">Friends Only</span>
              </div>
            )}
            {memory.privacy === 'public' && (
              <div className={`flex items-center gap-1 ${isFeedVariant ? 'text-white/80' : 'text-sage-green'}`}>
                <Users className="w-4 h-4" />
                <span className="text-xs font-medium">Friends Only</span>
              </div>
            )}
            
            {/* Menu button - only show if user can delete */}
            {(canDelete || canRemoveTag) && (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className={`p-2 rounded-full transition-colors opacity-0 group-hover:opacity-100 md:opacity-100 ${isFeedVariant ? 'hover:bg-white/20 text-white' : 'hover:bg-pearl-grey text-dusty-slate'}`}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                
                {showMenu && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setShowMenu(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-pearl-grey rounded-xl shadow-lg z-20">
                          {canDelete && (
                            <>
                              <button 
                                onClick={() => {
                                  setShowEditModal(true);
                                  setShowMenu(false);
                                }}
                                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-pearl-grey transition-colors text-cool-charcoal"
                              >
                                <Edit className="w-4 h-4 text-dusty-slate" />
                                <span>Edit Memory</span>
                              </button>
                              <button 
                                onClick={() => {
                                  setShowDeleteConfirm(true);
                                  setShowMenu(false);
                                }}
                                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-red-50 transition-colors text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Delete Memory</span>
                              </button>
                            </>
                          )}
                          
                          {canRemoveTag && !tagStatus.isTagged && (
                            <>
                              {canDelete && <div className="border-t border-pearl-grey my-2" />}
                              <button 
                                onClick={handleRemoveTag}
                                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-orange-50 transition-colors text-orange-600"
                              >
                                <X className="w-4 h-4" />
                                <span>Remove from My Timeline</span>
                              </button>
                            </>
                          )}

                          {/* Feed and Timeline controls for tagged users */}
                          {tagStatus.isTagged && memory.userId !== user?.id && (
                            <>
                              {(canDelete || (canRemoveTag && !tagStatus.isTagged)) && <div className="border-t border-pearl-grey my-2" />}
                              
                              {/* Feed toggle */}
                              <button 
                                onClick={handleToggleFeed}
                                disabled={loadingFeedAction}
                                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors text-blue-600 disabled:opacity-50"
                              >
                                <EyeOff className="w-4 h-4" />
                                <span>
                                  {loadingFeedAction ? 'Loading...' : 
                                   tagStatus.hiddenFromFeed ? 'Show in Feed' : 'Hide from Feed'}
                                </span>
                              </button>
                              
                              {/* Timeline toggle */}
                              <button 
                                onClick={handleToggleTimeline}
                                disabled={loadingTimelineAction}
                                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-green-50 transition-colors text-green-600 disabled:opacity-50"
                              >
                                {tagStatus.addedToTimeline ? (
                                  <Calendar className="w-4 h-4" />
                                ) : (
                                  <CalendarPlus className="w-4 h-4" />
                                )}
                                <span>
                                  {loadingTimelineAction ? 'Loading...' : 
                                   tagStatus.addedToTimeline ? 'Remove from Timeline' : 'Add to Timeline'}
                                </span>
                              </button>
                            </>
                          )}
                          
                          {!canDelete && !(canRemoveTag && !tagStatus.isTagged) && !(tagStatus.isTagged && memory.userId !== user?.id) && (
                            <button 
                              onClick={() => setShowMenu(false)}
                              className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-pearl-grey transition-colors text-cool-charcoal"
                            >
                              <span>Report Memory</span>
                            </button>
                          )}
                      </div>
                    </>
                )}
              </div>
            )}
          </div>
        </div>

        {!hideMedia && memory.imageUrl && (
          <div className="mb-3 rounded-lg overflow-hidden group/image">
            <img
              src={memory.imageUrl}
              className="w-full h-48 sm:h-52 object-cover group-hover/image:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        {!hideMedia && memory.audioUrl && (
          <div className="mb-3 bg-pearl-grey/30 rounded-lg p-3">
            <div className="flex items-center gap-3">
              <button
                onClick={toggleAudioPlayback}
                className="w-10 h-10 bg-steel-blue hover:bg-dusty-slate text-white rounded-full flex items-center justify-center transition-colors"
              >
                {isPlayingAudio ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" />
                )}
              </button>
              <div className="flex-1">
                <div className="text-sm font-medium text-cool-charcoal">
                  {isPlayingAudio ? 'Playing audio...' : 'Audio recording'}
                </div>
                <div className="text-xs text-dusty-slate">
                  Click to {isPlayingAudio ? 'pause' : 'play'}
                </div>
              </div>
            </div>
          </div>
        )}

        {hideMedia && hasMedia && (
          <div className="mb-3 flex items-center gap-2 text-dusty-slate/60 text-xs">
            {memory.imageUrl && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-pearl-grey/30 rounded-lg">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Image</span>
              </div>
            )}
            {memory.audioUrl && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-pearl-grey/30 rounded-lg">
                <Music className="w-3.5 h-3.5" />
                <span>Audio</span>
              </div>
            )}
            {memory.videoUrl && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-pearl-grey/30 rounded-lg">
                <Video className="w-3.5 h-3.5" />
                <span>Video</span>
              </div>
            )}
          </div>
        )}

        {memory.content && memory.content.trim() && !isFeedVariant && (
          <p className="text-cool-charcoal leading-relaxed mb-3 text-sm">
            {memory.content}
          </p>
        )}

        {memory.tags && memory.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {memory.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1.5 bg-gradient-to-r from-primary/10 to-accent/10 text-primary text-xs rounded-full font-semibold border border-primary/20 hover:border-primary/40 transition-colors"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {isFeedVariant && (
          <div className="flex items-center justify-between pt-2 mt-2 border-t border-white/20">
            <span className="text-white/70 text-sm flex items-center gap-1.5">
              <Mic className="w-4 h-4" />
              {formatDate(memory.date)}{memory.location ? ` · ${memory.location}` : ''}
            </span>
          </div>
        )}

        <div className={`flex items-center justify-between pt-3 ${isFeedVariant ? 'border-t border-white/20' : 'border-t border-pearl-grey/30'}`}>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleLike}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ${
                isFeedVariant
                  ? isLiked
                    ? 'text-pink-200 bg-white/20'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                  : isLiked 
                    ? 'text-accent bg-accent/10 hover:bg-accent/20 transform scale-105' 
                    : 'text-dusty-slate hover:text-accent hover:bg-pearl-grey/50'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current animate-scale-in' : ''}`} />
              <span className="text-sm font-medium">
                {likeCount > 0 ? `${likeCount} Like${likeCount > 1 ? 's' : ''}` : 'Like'}
              </span>
            </button>
            <button 
              onClick={() => setShowComments(!showComments)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ${isFeedVariant ? 'text-white/80 hover:text-white hover:bg-white/10' : 'text-dusty-slate hover:text-primary hover:bg-primary/10'}`}
            >
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm font-medium">
                {comments.length > 0 ? `${comments.length} ${comments.length === 1 ? 'Comment' : 'Comments'}` : 'Comment'}
              </span>
            </button>
          </div>
          <button className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ${isFeedVariant ? 'text-white/80 hover:text-white hover:bg-white/10' : 'text-dusty-slate hover:text-primary hover:bg-primary/10'}`}>
            <Share2 className="w-5 h-5" />
            <span className="text-sm font-medium">Share</span>
          </button>
        </div>

        {/* Comment Section */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-pearl-grey">
            {/* Existing Comments */}
            {comments.length > 0 && (
              <div className="mb-3 space-y-2">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    {comment.user_profile?.avatar ? (
                      <img
                        src={comment.user_profile.avatar}
                        alt={comment.user_profile.name || 'User'}
                        className="w-8 h-8 rounded-full object-cover border border-pearl-grey"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-semibold">
                          {comment.user_profile?.name?.[0] || comment.user_profile?.username?.[0] || '?'}
                        </span>
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-cool-charcoal text-sm">
                          {comment.user_profile?.name || comment.user_profile?.username || 'Unknown User'}
                        </span>
                        <span className="text-xs text-dusty-slate">
                          {formatDate(new Date(comment.created_at))}
                        </span>
                      </div>
                      <p className="text-sm text-cool-charcoal">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Comment Input */}
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-semibold">
                  {user?.name?.[0] || user?.email?.[0] || '?'}
                </span>
              </div>
              <div className="flex-1">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="w-full p-3 border border-pearl-grey rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent"
                  rows={2}
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={handleComment}
                    disabled={!commentText.trim()}
                    className="px-4 py-2 bg-steel-blue text-white rounded-lg hover:bg-dusty-slate transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Comment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 my-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-cool-charcoal">Delete Memory</h3>
                <p className="text-sm text-dusty-slate">This action cannot be undone</p>
              </div>
            </div>
            
            <p className="text-cool-charcoal mb-6">
              Are you sure you want to delete "{memory.title || 'this memory'}"? 
              This will permanently remove it from your timeline.
              {canRemoveTag && (
                <span className="block mt-2 text-sm text-dusty-slate">
                  Note: This will only remove it from your timeline. The original memory will remain on the author's timeline.
                </span>
              )}
            </p>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-3 border border-pearl-grey rounded-xl font-medium text-cool-charcoal hover:bg-pearl-grey transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className={`flex-1 py-3 px-4 rounded-xl font-medium text-white transition-colors ${
                  canRemoveTag
                    ? 'bg-orange-600 hover:bg-orange-700 text-white' 
                    : 'bg-red-600 hover:bg-red-700 text-white'
                }`}
              >
                {canRemoveTag ? 'Remove from Timeline' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Memory Modal */}
      <EditMemoryModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onUpdateMemory={handleEdit}
        memory={memory}
      />
    </div>
  );
};

export default MemoryCard;