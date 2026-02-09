import React from 'react';
import { Memory } from '../types';
import { X, MapPin, Calendar, Tag, Sparkles } from 'lucide-react';

interface MemoryDetailModalProps {
  memory: Memory;
  onClose: () => void;
}

const MemoryDetailModal: React.FC<MemoryDetailModalProps> = ({ memory, onClose }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] relative animate-fade-in">
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition backdrop-blur-md"
        >
          <X size={20} />
        </button>

        <div className="overflow-y-auto">
          {memory.photos.length > 0 && (
            <div className="w-full h-64 md:h-80 relative">
              <img 
                src={memory.photos[0].url} 
                alt={memory.title} 
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-20">
                <h2 className="text-3xl font-bold text-white mb-2">{memory.title}</h2>
                <div className="flex items-center text-white/90 text-sm">
                   <MapPin size={16} className="mr-1" />
                   <span className="mr-4">{memory.location.name}</span>
                   <Calendar size={16} className="mr-1" />
                   <span>{memory.date}</span>
                </div>
              </div>
            </div>
          )}
          
          <div className="p-6 md:p-8 space-y-6">
            {!memory.photos.length && (
              <div className="border-b pb-4">
                <h2 className="text-3xl font-bold text-slate-800 mb-2">{memory.title}</h2>
                <div className="flex items-center text-slate-500 text-sm">
                   <MapPin size={16} className="mr-1" />
                   <span className="mr-4">{memory.location.name}</span>
                   <Calendar size={16} className="mr-1" />
                   <span>{memory.date}</span>
                </div>
              </div>
            )}

            {memory.aiData?.mood && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-slate-500 font-medium">Mood:</span>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium capitalize">
                  {memory.aiData.mood}
                </span>
              </div>
            )}

            <div className="prose prose-slate max-w-none">
               <h3 className="text-lg font-semibold text-slate-800 mb-2">Memory</h3>
               <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                 {memory.description}
               </p>
               {memory.aiData?.summary && memory.description !== memory.aiData.summary && (
                  <div className="mt-4 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                    <h4 className="text-sm font-bold text-indigo-800 mb-1 flex items-center">
                      <Sparkles size={14} className="mr-1" /> AI Summary
                    </h4>
                    <p className="text-indigo-700 text-sm italic">"{memory.aiData.summary}"</p>
                  </div>
               )}
            </div>

            {memory.aiData?.highlights && memory.aiData.highlights.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3">Highlights</h3>
                <ul className="space-y-2">
                  {memory.aiData.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start text-slate-600">
                      <span className="inline-block w-2 h-2 bg-yellow-400 rounded-full mt-2 mr-3 shrink-0" />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {memory.aiData?.tags && (
              <div className="pt-4 border-t border-slate-100">
                <div className="flex flex-wrap gap-2">
                  {memory.aiData.tags.map(tag => (
                    <span key={tag} className="flex items-center text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-md">
                      <Tag size={12} className="mr-1" /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {memory.photos.length > 1 && (
               <div className="pt-4">
                 <h3 className="text-sm font-semibold text-slate-800 mb-3">Gallery</h3>
                 <div className="grid grid-cols-3 gap-2">
                    {memory.photos.slice(1).map(photo => (
                       <img key={photo.id} src={photo.url} className="w-full h-24 object-cover rounded-lg hover:opacity-90 transition" alt="" />
                    ))}
                 </div>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemoryDetailModal;