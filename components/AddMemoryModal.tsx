import React, { useState, useRef } from 'react';
import { Location, Memory, Photo, AISummary } from '../types';
import { generateMemorySummary } from '../services/geminiService';
import { X, Camera, MapPin, Sparkles, Loader2, Plus, Trash2 } from 'lucide-react';

interface AddMemoryModalProps {
  location: Location;
  onClose: () => void;
  onSave: (memory: Memory) => void;
}

const AddMemoryModal: React.FC<AddMemoryModalProps> = ({ location, onClose, onSave }) => {
  const [title, setTitle] = useState(location.name || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // New state for manual highlights and AI metadata
  const [highlights, setHighlights] = useState<string[]>([]);
  const [newHighlight, setNewHighlight] = useState('');
  const [aiMetadata, setAiMetadata] = useState<{tags: string[], mood: string} | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newPhotos: Photo[] = Array.from(e.target.files).map((file) => ({
        id: Math.random().toString(36).substring(2, 9),
        url: URL.createObjectURL(file as unknown as Blob),
        timestamp: Date.now()
      }));
      setPhotos(prev => [...prev, ...newPhotos]);
    }
  };

  const handleAddHighlight = () => {
    if (newHighlight.trim()) {
      setHighlights([...highlights, newHighlight.trim()]);
      setNewHighlight('');
    }
  };

  const handleRemoveHighlight = (index: number) => {
    setHighlights(highlights.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddHighlight();
    }
  };

  const handleAIGenerate = async () => {
    setIsGenerating(true);
    const summary = await generateMemorySummary(location.name || title, description, date);
    setIsGenerating(false);
    
    if (summary) {
      setDescription(summary.summary);
      // Merge unique highlights
      const uniqueHighlights = Array.from(new Set([...highlights, ...summary.highlights]));
      setHighlights(uniqueHighlights);
      setAiMetadata({ tags: summary.tags, mood: summary.mood });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalAiData: AISummary;

    // Use existing AI data if available, otherwise generate
    if (aiMetadata) {
        finalAiData = {
            summary: description,
            highlights: highlights,
            tags: aiMetadata.tags,
            mood: aiMetadata.mood
        };
    } else {
        setIsGenerating(true);
        const generated = await generateMemorySummary(location.name || title, description, date);
        setIsGenerating(false);

        // If user added manual highlights, merge them with generated ones (or prioritize user ones if preferred)
        // Here we merge them to ensure we don't lose user input but also get AI suggestions
        const mergedHighlights = highlights.length > 0 
            ? Array.from(new Set([...highlights, ...generated.highlights]))
            : generated.highlights;

        finalAiData = {
            summary: generated.summary || description,
            highlights: mergedHighlights,
            tags: generated.tags,
            mood: generated.mood
        };
    }

    const newMemory: Memory = {
      id: Math.random().toString(36).substring(2, 9),
      title,
      description: finalAiData.summary || description, 
      location,
      date,
      photos,
      type: 'check-in',
      aiData: finalAiData
    };

    onSave(newMemory);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-indigo-600 text-white">
          <h2 className="font-semibold text-lg flex items-center">
            <MapPin className="mr-2" size={18} />
            New Memory
          </h2>
          <button onClick={onClose} className="hover:bg-white/20 rounded-full p-1 transition">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Place Name</label>
            <input
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="E.g., Eiffel Tower"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notes / Rough Draft</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
              placeholder="What happened? What did you see?"
            />
            <button
              type="button"
              onClick={handleAIGenerate}
              disabled={isGenerating || !description}
              className="mt-2 text-xs flex items-center text-indigo-600 font-medium hover:text-indigo-700 disabled:opacity-50"
            >
              {isGenerating ? <Loader2 size={12} className="animate-spin mr-1" /> : <Sparkles size={12} className="mr-1" />}
              Enhance with Gemini
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Highlights</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newHighlight}
                onChange={e => setNewHighlight(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                placeholder="Add a highlight (e.g., 'Great coffee')"
              />
              <button
                type="button"
                onClick={handleAddHighlight}
                disabled={!newHighlight.trim()}
                className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 disabled:opacity-50"
              >
                <Plus size={20} />
              </button>
            </div>
            
            {highlights.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {highlights.map((highlight, index) => (
                  <div key={index} className="flex items-center bg-yellow-50 border border-yellow-200 text-yellow-800 px-2 py-1 rounded-md text-sm">
                    <span>{highlight}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveHighlight(index)}
                      className="ml-2 text-yellow-600 hover:text-yellow-900"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Photos</label>
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center w-20 h-20 border-2 border-dashed border-slate-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition shrink-0"
              >
                <Camera size={24} className="text-slate-400" />
                <span className="text-[10px] text-slate-500 mt-1">Add</span>
              </button>
              {photos.map(photo => (
                <div key={photo.id} className="relative w-20 h-20 shrink-0">
                  <img src={photo.url} alt="upload" className="w-full h-full object-cover rounded-lg" />
                </div>
              ))}
            </div>
            <input
              type="file"
              ref={fileInputRef}
              multiple
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition disabled:opacity-70 flex justify-center items-center"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                'Save Memory'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMemoryModal;