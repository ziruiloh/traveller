import React from 'react';
import { Memory } from '../types';
import { MapPin, Calendar, Tag, Sparkles, Trash2, Eye, Map } from 'lucide-react';

interface MemoryListProps {
  memories: Memory[];
  onView: (memory: Memory) => void;
  onLocate: (memory: Memory) => void;
  onDelete: (id: string) => void;
}

const MemoryList: React.FC<MemoryListProps> = ({ memories, onView, onLocate, onDelete }) => {
  if (memories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center">
        <MapPin size={48} className="mb-4 opacity-50" />
        <p>No memories yet. Tap the map or click + to add one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20">
      {memories.map((mem) => (
        <div 
          key={mem.id} 
          className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-md transition-shadow relative"
        >
          {/* Card Image Area - Click to View */}
          <div onClick={() => onView(mem)} className="cursor-pointer">
            {mem.photos.length > 0 && (
              <div className="h-32 w-full overflow-hidden relative">
                <img src={mem.photos[0].url} alt={mem.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {mem.photos.length > 1 && (
                  <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                    +{mem.photos.length - 1}
                  </div>
                )}
              </div>
            )}
            <div className="p-4 pb-12"> {/* Added padding bottom for actions */}
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-slate-800 text-lg line-clamp-1">{mem.title}</h3>
                {mem.aiData?.mood && (
                  <span className="text-xs px-2 py-1 bg-indigo-50 text-indigo-600 rounded-full capitalize shrink-0 ml-2">
                    {mem.aiData.mood}
                  </span>
                )}
              </div>
              
              <div className="flex items-center text-slate-500 text-sm mt-1 mb-2">
                <MapPin size={14} className="mr-1" />
                <span className="truncate max-w-[150px]">{mem.location.name}</span>
                <span className="mx-2">•</span>
                <Calendar size={14} className="mr-1" />
                <span>{mem.date}</span>
              </div>

              {mem.aiData?.summary ? (
                <p className="text-slate-600 text-sm line-clamp-2 italic border-l-2 border-indigo-200 pl-2">
                  "{mem.aiData.summary}"
                </p>
              ) : (
                <p className="text-slate-600 text-sm line-clamp-2">{mem.description}</p>
              )}
            </div>
          </div>

          {/* Action Bar */}
          <div className="absolute bottom-0 left-0 right-0 p-2 bg-white/90 backdrop-blur-sm border-t border-slate-100 flex justify-between items-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
             <div className="flex space-x-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); onView(mem); }}
                  className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                  title="View Details"
                >
                  <Eye size={18} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onLocate(mem); }}
                  className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                  title="View on Map"
                >
                  <Map size={18} />
                </button>
             </div>
             <button 
                onClick={(e) => { e.stopPropagation(); onDelete(mem.id); }}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Delete Memory"
             >
                <Trash2 size={18} />
             </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MemoryList;