import React, { useState } from 'react';
import { Memory } from '../types';
import { X, Camera, Type, MapPin, Users, Lock, Smile, Atom as At, ChevronDown, Mic } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';
import { supabase } from '../lib/supabase';
import VoiceRecorder from './VoiceRecorder';

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMemory: (memory: Omit<Memory, 'id'>) => void;
}

const moods = ['😊', '😢', '😍', '😎', '🤔', '😴', '🎉', '😌', '🌅', '📚', '💭', '🎵'];

const AddMemoryModal: React.FC<AddMemoryModalProps> = ({ isOpen, onClose, onAddMemory }) => {
  const { user } = useAuth();
  const { friends: friendsList } = useFriends();
  const [type, setType] = useState<'text' | 'image' | 'audio'>('text');
  const [includeText, setIncludeText] = useState(true);
  const [includeImage, setIncludeImage] = useState(false);
  const [includeAudio, setIncludeAudio] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('😊');
  const [tags, setTags] = useState('');
  const [friendsInput, setFriendsInput] = useState('');
  const [taggedUsers, setTaggedUsers] = useState<string[]>([]);
  const [showFriendsDropdown, setShowFriendsDropdown] = useState(false);
  const [friendSearchTerm, setFriendSearchTerm] = useState('');
  const [location, setLocation] = useState('');
  const [privacy, setPrivacy] = useState<'private' | 'friends'>('friends');
  const [memoryDate, setMemoryDate] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleFriendTag = (friendId: string) => {
    setTaggedUsers(prev => {
      if (prev.includes(friendId)) {
        return prev.filter(id => id !== friendId);
      } else {
        return [...prev, friendId];
      }
    });
  };


  // Filter friends based on search term
  const filteredFriends = friendsList.filter((friend: any) => {
    if (!friendSearchTerm) return true;
    const searchTerm = friendSearchTerm.toLowerCase();
    const nameMatch = friend.name?.toLowerCase().includes(searchTerm);
    const usernameMatch = friend.username?.toLowerCase().includes(searchTerm);
    return nameMatch || usernameMatch;
  });

  // Handle audio recording completion
  const handleAudioRecording = (dataUrl: string) => {
    console.log('✅ Audio recording received:', dataUrl ? 'Data URL set' : 'No data');
    setAudioDataUrl(dataUrl);
  };

  // Handle drag and drop for images
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // Handle type change and clear inappropriate files

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      setImageFile(imageFile);
    }
  };

  // Prevent body scroll when modal is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup function to restore scroll when component unmounts
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    // Validate title is required
    if (!title.trim()) {
      setError('Please enter a title for your memory');
      setIsSubmitting(false);
      return;
    }

    // Validate that at least one format is selected
    if (!includeText && !includeImage && !includeAudio) {
      setError('Please select at least one format (Text, Picture, or Audio)');
      setIsSubmitting(false);
      return;
    }

    // Validate format-specific requirements
    if (includeText && !content.trim()) {
      setError('Please enter text content');
      setIsSubmitting(false);
      return;
    }
    
    if (includeImage && !imageFile) {
      setError('Please select an image');
      setIsSubmitting(false);
      return;
    }

    if (includeAudio && !audioDataUrl) {
      setError('Please record audio. Click the microphone to start recording, then stop when done.');
      setIsSubmitting(false);
      return;
    }
    
    console.log('📝 Form validation passed:', {
      title: !!title.trim(),
      includeText,
      includeImage: !!imageFile,
      includeAudio: !!audioDataUrl,
      audioDataUrlLength: audioDataUrl?.length || 0
    });
    
    try {
      console.log('AddMemoryModal: Starting memory creation...');
      
      let imageUrl: string | undefined;
      let audioUrl: string | undefined;

      // Upload image to Supabase Storage if present
      if (includeImage && imageFile && user?.id) {
        console.log('Uploading image to Supabase Storage...');
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        
        const { error } = await supabase.storage
          .from('memory-images')
          .upload(fileName, imageFile, {
            cacheControl: '3600',
            upsert: false
          });
        
        if (error) throw error;
        
        const { data: publicUrlData } = supabase.storage
          .from('memory-images')
          .getPublicUrl(fileName);
        
        imageUrl = publicUrlData.publicUrl;
      }

      // Upload audio to Supabase Storage if present
      if (includeAudio && audioDataUrl && user?.id) {
        console.log('Uploading audio to Supabase Storage...');
        try {
          // Convert data URL to File for upload
          const response = await fetch(audioDataUrl);
          const blob = await response.blob();
          
          console.log('Audio blob info:', {
            size: blob.size,
            type: blob.type,
            blobType: typeof blob
          });
          
          // Determine file extension and MIME type based on actual blob
          // Try to preserve original format, but fallback to mp4
          let mimeType = blob.type || 'audio/webm';
          let fileExt = 'webm';
          
          // Map MIME types to file extensions
          if (mimeType.includes('webm')) {
            mimeType = 'audio/webm';
            fileExt = 'webm';
          } else if (mimeType.includes('mp4') || mimeType.includes('m4a')) {
            mimeType = 'audio/mp4';
            fileExt = 'm4a';
          } else if (mimeType.includes('wav')) {
            mimeType = 'audio/wav';
            fileExt = 'wav';
          } else {
            // Default to webm (most common for browser recordings)
            mimeType = 'audio/webm';
            fileExt = 'webm';
          }
          
          const audioFile = new File([blob], `audio.${fileExt}`, { type: mimeType });
          const fileName = `${user.id}/${Date.now()}.${fileExt}`;
          
          console.log('Attempting upload:', {
            fileName,
            fileSize: audioFile.size,
            mimeType: audioFile.type,
            bucket: 'memory-audio'
          });
          
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('memory-audio')
            .upload(fileName, audioFile, {
              cacheControl: '3600',
              upsert: false
            });
          
          if (uploadError) {
            console.error('❌ Audio upload error:', uploadError);
            console.error('Error details:', {
              message: uploadError.message,
              statusCode: uploadError.statusCode,
              error: uploadError
            });
            throw new Error(`Failed to upload audio: ${uploadError.message}`);
          }
          
          console.log('✅ Audio uploaded successfully:', uploadData);
          
          const { data: publicUrlData } = supabase.storage
            .from('memory-audio')
            .getPublicUrl(uploadData.path);
          
          audioUrl = publicUrlData.publicUrl;
          console.log('✅ Audio URL generated:', audioUrl);
        } catch (audioError) {
          console.error('❌ Error in audio upload process:', audioError);
          setError(`Failed to upload audio: ${audioError instanceof Error ? audioError.message : 'Unknown error'}`);
          setIsSubmitting(false);
          return;
        }
      }
      
      // Create custom date if user specified one
      let customDate = new Date();
      if (memoryDate) {
        // Use noon (12:00) for consistent date display
        customDate = new Date(`${memoryDate}T12:00:00`);
      }
      
      // Determine primary type based on what's included
      // Priority: image > audio > text
      let primaryType: 'text' | 'image' | 'audio' = 'text';
      if (includeImage && imageUrl) {
        primaryType = 'image';
      } else if (includeAudio && audioUrl) {
        primaryType = 'audio';
      }
      
      const newMemory: Omit<Memory, 'id'> = {
        type: primaryType,
        title: title.trim(),
        content: includeText ? content.trim() : '',
        date: customDate,
        mood,
        tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
        friends: friendsInput.split(',').map(friend => friend.trim()).filter(Boolean),
        taggedUsers: taggedUsers,
        location: location.trim(),
        privacy,
        imageUrl,
        audioUrl,
        userId: user?.id // Include userId if user is logged in
      };

      console.log('Adding memory:', newMemory); // Debug log
      
      // Call the onAddMemory function and await the result
      await onAddMemory(newMemory);
      
      console.log('AddMemoryModal: Memory creation completed successfully');
      
      // Reset form
      setIncludeText(true);
      setIncludeImage(false);
      setIncludeAudio(false);
      setType('text');
      setTitle('');
      setContent('');
      setMood('😊');
      setTags('');
      setFriendsInput('');
      setTaggedUsers([]);
      setLocation('');
      setMemoryDate('');
      setPrivacy('friends');
      setImageFile(null);
      setAudioDataUrl(null);
      setError(null);
      setIsSubmitting(false);
      onClose();
    
    } catch (err) {
      console.error('Error adding memory:', err); // Debug log
      setError(err instanceof Error ? err.message : 'Failed to add memory');
      setIsSubmitting(false);
    }
  };


  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-sm modal-container overflow-y-auto"
      onClick={(e) => {
        // Close modal if clicking on backdrop
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-white rounded-3xl shadow-large max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-hidden modal-content animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 sm:p-8 border-b border-pearl-grey/50 bg-gradient-to-r from-primary/5 to-accent/5">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Add New Memory</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-pearl-grey/50 rounded-full transition-all transform hover:rotate-90"
          >
            <X className="w-5 h-5 text-cool-charcoal" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto max-h-[calc(95vh-140px)] sm:max-h-[calc(90vh-140px)] form-mobile">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600">
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Guest user notice */}
          {!user && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-600">
              <span className="text-sm">
                💡 You're creating a memory as a guest. Sign in to sync your memories across devices!
              </span>
            </div>
          )}

          {/* Type Selection - Multiple formats */}
          <div>
            <label className="block text-sm font-medium text-cool-charcoal mb-3">
              What do you want to include? (Select one or more)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIncludeText(!includeText)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border-2 transition-all transform hover:scale-105 ${
                  includeText 
                    ? 'bg-gradient-primary text-white border-transparent shadow-medium' 
                    : 'bg-white border-pearl-grey text-cool-charcoal hover:border-primary hover:bg-primary/5'
                }`}
              >
                <Type className="w-4 h-4" />
                <span className="font-medium">Text</span>
                {includeText && <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded-full">✓</span>}
              </button>
              <button
                type="button"
                onClick={() => setIncludeImage(!includeImage)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border-2 transition-all transform hover:scale-105 ${
                  includeImage 
                    ? 'bg-gradient-primary text-white border-transparent shadow-medium' 
                    : 'bg-white border-pearl-grey text-cool-charcoal hover:border-primary hover:bg-primary/5'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span className="font-medium">Picture</span>
                {includeImage && <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded-full">✓</span>}
              </button>
              <button
                type="button"
                onClick={() => setIncludeAudio(!includeAudio)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border-2 transition-all transform hover:scale-105 ${
                  includeAudio 
                    ? 'bg-gradient-primary text-white border-transparent shadow-medium' 
                    : 'bg-white border-pearl-grey text-cool-charcoal hover:border-primary hover:bg-primary/5'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span className="font-medium">Audio</span>
                {includeAudio && <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded-full">✓</span>}
              </button>
            </div>
            <p className="text-xs text-dusty-slate mt-2">
              You can combine multiple formats in one memory!
            </p>
          </div>

          {/* Memory Date - Fun Header */}
          <div className="bg-gradient-to-r from-primary/10 to-accent/10 border-2 border-primary/20 rounded-2xl p-5 shadow-soft">
            <label className="block text-sm font-bold text-cool-charcoal mb-3">
              📅 When was this magical moment?
            </label>
            <div className="relative">
              <input
                type="date"
                value={memoryDate}
                onChange={(e) => setMemoryDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                placeholder="Select a date..."
                className="w-full px-4 py-3 border-2 border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-cool-charcoal font-medium bg-white shadow-soft hover:shadow-medium transition-all"
              />
              {memoryDate && (
                <button
                  type="button"
                  onClick={() => setMemoryDate('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dusty-slate hover:text-red-500 transition-colors"
                  title="Clear date"
                >
                  ✕
                </button>
              )}
            </div>
            <p className="text-xs text-dusty-slate mt-2 flex items-center gap-1">
              ✨ <span>{memoryDate ? 'Memory set to this date!' : 'Leave blank to capture this moment as "right now"'}</span>
            </p>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-cool-charcoal mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your memory a title..."
              required
              className="w-full px-4 py-2 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-dusty-slate focus:border-transparent text-cool-charcoal"
            />
          </div>

          {/* Text Content */}
          {includeText && (
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-cool-charcoal mb-2">
                Text Content <span className="text-red-500">*</span>
              </label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind?"
                rows={4}
                required
                className="w-full px-4 py-2 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-dusty-slate focus:border-transparent resize-none text-cool-charcoal"
              />
            </div>
          )}

          {/* Image Upload */}
          {includeImage && (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-cool-charcoal">
                <Camera className="inline w-4 h-4 mr-1" />
                Upload Image
              </label>
              
              {!imageFile ? (
                <div 
                  className="border-2 border-dashed border-pearl-grey rounded-xl p-8 text-center hover:border-dusty-slate transition-colors"
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <Camera className="w-12 h-12 text-dusty-slate mx-auto mb-4" />
                  <p className="text-dusty-slate mb-4">Drag & drop an image here, or click to upload</p>
                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <label
                    htmlFor="image"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-steel-blue hover:bg-dusty-slate text-white rounded-lg cursor-pointer transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    Choose Image
                  </label>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative rounded-xl overflow-hidden">
                    <img
                      src={URL.createObjectURL(imageFile)}
                      alt="Preview"
                      className="w-full h-48 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageFile(null)}
                      className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-cool-charcoal font-medium">{imageFile.name}</span>
                    <span className="text-dusty-slate">{(imageFile.size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Audio Recording */}
          {includeAudio && (
            <div>
              <label className="block text-sm font-medium text-cool-charcoal mb-2">
                <Mic className="inline w-4 h-4 mr-1" />
                Record Audio
              </label>
              <VoiceRecorder onRecordingComplete={handleAudioRecording} />
            </div>
          )}

          {/* Mood Selection */}
          <div>
            <label className="block text-sm font-medium text-cool-charcoal mb-2">
              <Smile className="inline w-4 h-4 mr-1" />
              Mood
            </label>
            <div className="flex flex-wrap gap-2">
              {moods.map((moodOption) => (
                <button
                  key={moodOption}
                  type="button"
                  onClick={() => setMood(moodOption)}
                  className={`text-2xl p-2 rounded-full border ${
                    mood === moodOption 
                      ? 'bg-dusty-slate/10 border-dusty-slate' 
                      : 'bg-pearl-grey border-pearl-grey hover:bg-dusty-slate/5'
                  }`}
                >
                  {moodOption}
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-cool-charcoal mb-2">
              <MapPin className="inline w-4 h-4 mr-1" />
              Location
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Where was this moment?"
              className="w-full px-4 py-2 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-dusty-slate focus:border-transparent text-cool-charcoal"
            />
          </div>

          {/* Tag Friends */}
          <div>
            <label className="block text-sm font-medium text-cool-charcoal mb-2">
              <At className="inline w-4 h-4 mr-1" />
              Tag Friends
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowFriendsDropdown(!showFriendsDropdown);
                  if (showFriendsDropdown) {
                    setFriendSearchTerm(''); // Clear search when closing
                  }
                }}
                className="w-full px-4 py-2 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-dusty-slate focus:border-transparent text-cool-charcoal flex items-center justify-between"
              >
                <span>
                  {taggedUsers.length > 0 
                    ? `${taggedUsers.length} friend${taggedUsers.length > 1 ? 's' : ''} tagged`
                    : 'Select friends to tag'
                  }
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showFriendsDropdown ? 'rotate-180' : ''}`} />
              </button>
              
              {/* Friends dropdown */}
              {showFriendsDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-pearl-grey rounded-xl shadow-lg z-10 max-h-60 overflow-hidden">
                  {/* Search input */}
                  <div className="p-3 border-b border-pearl-grey">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search friends..."
                        value={friendSearchTerm}
                        onChange={(e) => setFriendSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 pl-8 border border-pearl-grey rounded-lg focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-transparent text-sm"
                      />
                      <svg className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-dusty-slate" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Friends list */}
                  <div className="max-h-40 overflow-y-auto">
                    {friendsList.length === 0 ? (
                      <div className="p-4 text-center text-dusty-slate">
                        No friends to tag. Add friends first!
                      </div>
                    ) : filteredFriends.length === 0 ? (
                      <div className="p-4 text-center text-dusty-slate">
                        No friends found matching "{friendSearchTerm}"
                      </div>
                    ) : (
                      filteredFriends.map((friend: any) => (
                        <button
                          key={friend.friendId}
                          type="button"
                          onClick={() => toggleFriendTag(friend.friendId)}
                          className={`w-full px-4 py-3 text-left hover:bg-pearl-grey transition-colors flex items-center gap-3 ${
                            taggedUsers.includes(friend.friendId) ? 'bg-steel-blue/10' : ''
                          }`}
                        >
                          <div className="w-8 h-8 bg-gradient-to-br from-sage-green to-steel-blue rounded-full flex items-center justify-center text-white font-bold text-sm">
                            {(friend.name || friend.friendId).charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-cool-charcoal">{friend.name || `User ${friend.friendId.slice(0, 8)}`}</div>
                            <div className="text-sm text-dusty-slate">
                              {friend.username ? `@${friend.username}` : `@${friend.friendId.slice(0, 8)}`}
                            </div>
                          </div>
                          {taggedUsers.includes(friend.friendId) && (
                            <div className="w-5 h-5 bg-steel-blue rounded-full flex items-center justify-center">
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {taggedUsers.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {taggedUsers.map((friendId) => {
                  const friend = friendsList.find(f => f.friendId === friendId);
                  return (
                    <span
                      key={friendId}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-steel-blue/10 text-steel-blue rounded-full text-sm"
                    >
                      {friend?.name || `User ${friendId.slice(0, 8)}`}
                      <button
                        type="button"
                        onClick={() => toggleFriendTag(friendId)}
                        className="ml-1 hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Core Memory Privacy Checkbox */}
          <div className="bg-pearl-grey/30 border border-pearl-grey rounded-xl p-4">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={privacy === 'private'}
                onChange={(e) => setPrivacy(e.target.checked ? 'private' : 'friends')}
                className="mt-0.5 w-5 h-5 text-steel-blue border-dusty-slate rounded focus:ring-2 focus:ring-steel-blue cursor-pointer"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-cool-charcoal" />
                  <span className="font-medium text-cool-charcoal">Core Memory (Keep Private)</span>
                </div>
                <p className="text-sm text-dusty-slate mt-1">
                  {privacy === 'private' 
                    ? 'Only you can see this memory in your Timeline' 
                    : 'Shared with friends in their Feed and your Timeline'}
                </p>
              </div>
            </label>
          </div>

          {/* Submit Button */}
          <div className="flex items-center gap-3 pt-4">
            <button
              type="submit"
              disabled={
                isSubmitting || 
                !title.trim() ||
                (!includeText && !includeImage && !includeAudio) ||
                (includeText && !content.trim()) ||
                (includeImage && !imageFile) ||
                (includeAudio && !audioDataUrl)
              }
              className="flex-1 bg-gradient-primary text-white py-3.5 px-6 rounded-full font-semibold hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 disabled:transform-none flex items-center justify-center gap-2 shadow-medium"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Adding...</span>
                </>
              ) : (
                'Add Memory'
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-6 py-3.5 border-2 border-pearl-grey rounded-full font-semibold text-cool-charcoal hover:bg-pearl-grey hover:border-cool-charcoal/20 transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMemoryModal;