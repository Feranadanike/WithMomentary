import React, { useState, useEffect } from 'react';
import { Memory } from '../types';
import { X, Camera, Type, MapPin, Users, Lock, Smile, Atom as At, ChevronDown, Mic } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';
import { getUserDisplayNameSync } from '../utils/userUtils';
import VoiceRecorder from './VoiceRecorder';

interface EditMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateMemory: (memoryId: string, updatedMemory: Partial<Memory>) => void;
  memory: Memory | null;
}

const EditMemoryModal: React.FC<EditMemoryModalProps> = ({ 
  isOpen, 
  onClose, 
  onUpdateMemory, 
  memory 
}) => {
  const { user } = useAuth();
  const { friends: friendsList } = useFriends();
  
  const [type, setType] = useState<'text' | 'image' | 'audio'>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('😊');
  const [tags, setTags] = useState('');
  const [friendsInput, setFriendsInput] = useState('');
  const [taggedUsers, setTaggedUsers] = useState<string[]>([]);
  const [showFriendsDropdown, setShowFriendsDropdown] = useState(false);
  const [location, setLocation] = useState('');
  const [privacy, setPrivacy] = useState<'private' | 'public' | 'friends'>('friends');
  const [memoryDate, setMemoryDate] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form with memory data when modal opens
  useEffect(() => {
    if (isOpen && memory) {
      setType(memory.type);
      setTitle(memory.title || '');
      setContent(memory.content);
      setMood(memory.mood || '😊');
      setTags(memory.tags?.join(', ') || '');
      setFriendsInput(memory.friends?.join(', ') || '');
      setTaggedUsers(memory.taggedUsers || []);
      setLocation(memory.location || '');
      setPrivacy(memory.privacy);
      
      // Set date from memory
      if (memory.date) {
        const memDate = new Date(memory.date);
        setMemoryDate(memDate.toISOString().split('T')[0]); // YYYY-MM-DD
      }
      
      setImageFile(null); // Don't pre-load existing image file
      setAudioDataUrl(memory.audioUrl || null);
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen, memory]);

  const toggleFriendTag = (friendId: string) => {
    setTaggedUsers(prev => {
      if (prev.includes(friendId)) {
        return prev.filter(id => id !== friendId);
      } else {
        return [...prev, friendId];
      }
    });
  };

  // Use the utility function for getting display names
  const getDisplayName = (userId: string) => getUserDisplayNameSync(userId);

  // Handle audio recording completion
  const handleAudioRecording = (dataUrl: string) => {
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

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!memory) return;
    
    // Validate title is required
    if (!title.trim()) {
      setError('Please enter a title for your memory');
      setIsSubmitting(false);
      return;
    }
    
    setIsSubmitting(true);
    setError(null);

    try {
      // Create custom date if user specified one
      let customDate: Date | undefined = undefined;
      if (memoryDate) {
        // Use noon (12:00) for consistent date display
        customDate = new Date(`${memoryDate}T12:00:00`);
      }
      
      const updatedMemory: Partial<Memory> = {
        type,
        title: title.trim(),
        content: content.trim(),
        ...(customDate && { date: customDate }), // Only include date if changed
        mood,
        tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
        friends: friendsInput.split(',').map(friend => friend.trim()).filter(Boolean),
        taggedUsers: taggedUsers,
        location: location.trim(),
        privacy,
        imageUrl: imageFile ? URL.createObjectURL(imageFile) : memory.imageUrl,
        audioUrl: audioDataUrl || memory.audioUrl,
      };

      console.log('Updating memory:', updatedMemory); // Debug log
      
      await onUpdateMemory(memory.id, updatedMemory);
      
      // Reset form and close modal
      setError(null);
      setIsSubmitting(false);
      onClose();
    } catch (err) {
      console.error('EditMemoryModal: Memory update failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to update memory');
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !memory) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        // Close modal if clicking on backdrop
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto my-auto">
        <div className="sticky top-0 bg-white border-b border-pearl-grey px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-xl font-semibold text-cool-charcoal">Edit Memory</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-pearl-grey rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-dusty-slate" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Memory Type Selection */}
          <div>
            <label className="block text-sm font-medium text-cool-charcoal mb-3">
              Memory Type
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setType('text')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
                  type === 'text'
                    ? 'bg-steel-blue text-white border-steel-blue'
                    : 'bg-white text-cool-charcoal border-pearl-grey hover:border-dusty-slate'
                }`}
              >
                <Type className="w-4 h-4" />
                <span>Text</span>
              </button>
              <button
                type="button"
                onClick={() => setType('image')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
                  type === 'image'
                    ? 'bg-steel-blue text-white border-steel-blue'
                    : 'bg-white text-cool-charcoal border-pearl-grey hover:border-dusty-slate'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>Pictures</span>
              </button>
              <button
                type="button"
                onClick={() => setType('audio')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
                  type === 'audio'
                    ? 'bg-steel-blue text-white border-steel-blue'
                    : 'bg-white text-cool-charcoal border-pearl-grey hover:border-dusty-slate'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>Audio</span>
              </button>
            </div>
          </div>

          {/* Memory Date - Fun Header */}
          <div className="bg-gradient-to-r from-sage-green/10 to-steel-blue/10 border border-sage-green/30 rounded-2xl p-4">
            <label className="block text-sm font-semibold text-cool-charcoal mb-3">
              📅 When was this magical moment?
            </label>
            <div className="relative">
              <input
                type="date"
                value={memoryDate}
                onChange={(e) => setMemoryDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 border-2 border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-steel-blue focus:border-steel-blue text-cool-charcoal font-medium"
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
              ✨ <span>{memoryDate ? 'Memory date updated!' : 'Using the original date'}</span>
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

          {/* Content */}
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-cool-charcoal mb-2">
              Content <span className="text-dusty-slate font-normal">(optional)</span>
            </label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind?"
              rows={4}
              className="w-full px-4 py-2 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-dusty-slate focus:border-transparent resize-none text-cool-charcoal"
            />
          </div>

          {/* Image Upload */}
          {type === 'image' && (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-cool-charcoal">
                <Camera className="inline w-4 h-4 mr-1" />
                Upload Image
              </label>
              
              {!imageFile && !memory.imageUrl ? (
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
                      src={imageFile ? URL.createObjectURL(imageFile) : memory.imageUrl}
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
                  {imageFile && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-cool-charcoal font-medium">{imageFile.name}</span>
                      <span className="text-dusty-slate">{(imageFile.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Audio Recording */}
          {type === 'audio' && (
            <div className="space-y-4">
              {audioDataUrl || memory.audioUrl ? (
                <div className="bg-pearl-grey/30 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-cool-charcoal">Current Audio</span>
                    <button
                      type="button"
                      onClick={() => setAudioDataUrl(null)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                  <audio 
                    controls 
                    src={audioDataUrl || memory.audioUrl} 
                    className="w-full"
                  />
                </div>
              ) : null}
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
              {['😊', '😢', '😍', '😎', '🤔', '😴', '🎉', '😤'].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setMood(emoji)}
                  className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-xl transition-all ${
                    mood === emoji
                      ? 'border-steel-blue bg-steel-blue/10'
                      : 'border-pearl-grey hover:border-dusty-slate'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-cool-charcoal mb-2">
              <MapPin className="inline w-4 h-4 mr-1" />
              Location (optional)
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Where was this memory made?"
              className="w-full px-4 py-2 border border-pearl-grey rounded-xl focus:outline-none focus:ring-2 focus:ring-dusty-slate focus:border-transparent text-cool-charcoal"
            />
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

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 border border-pearl-grey text-cool-charcoal rounded-xl font-medium hover:bg-pearl-grey transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className="flex-1 px-6 py-3 bg-steel-blue text-white rounded-xl font-medium hover:bg-dusty-slate transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Updating...' : 'Update Memory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMemoryModal;