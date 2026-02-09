import React, { useState, useEffect, useMemo } from 'react';
import { Memory, Location, SearchIntent } from './types';
import MapDisplay from './components/MapDisplay';
import MemoryList from './components/MemoryList';
import AddMemoryModal from './components/AddMemoryModal';
import MemoryDetailModal from './components/MemoryDetailModal';
import StatsView from './components/StatsView';
import { parseSearchQuery } from './services/geminiService';
import { Search, Map as MapIcon, BarChart2, Plus, Menu, X, Locate } from 'lucide-react';

// Helper to sort memories: Latest date first
const sortMemoriesByDate = (memories: Memory[]) => {
  return [...memories].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'map' | 'list' | 'stats'>('map');
  const [memories, setMemories] = useState<Memory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filteredMemories, setFilteredMemories] = useState<Memory[]>([]);
  
  // New Memory State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedMapLocation, setSelectedMapLocation] = useState<Location | null>(null);

  // Viewing/Detailed State
  const [viewingMemory, setViewingMemory] = useState<Memory | null>(null);

  // Load initial data
  useEffect(() => {
    // Mock initial data
    const mockMemories: Memory[] = [
      {
        id: '1',
        title: 'Eiffel Tower Visit',
        description: 'Amazing view from the top. The iron lady sparkles at night.',
        date: '2023-06-15',
        location: { lat: 48.8584, lng: 2.2945, name: 'Eiffel Tower, Paris' },
        photos: [{ id: 'p1', url: 'https://picsum.photos/400/300?random=1', timestamp: 1686825600000 }],
        type: 'check-in',
        aiData: {
          summary: "A breathtaking evening at the Eiffel Tower, witnessing the city lights.",
          highlights: ["Sparkling lights", "Champagne bar at top", "River cruise view"],
          tags: ["landmark", "romantic", "city view"],
          mood: "Romantic"
        }
      },
      {
        id: '2',
        title: 'Senso-ji Temple',
        description: 'Very crowded but spiritual. The lantern is huge!',
        date: '2023-11-20',
        location: { lat: 35.7148, lng: 139.7967, name: 'Asakusa, Tokyo' },
        photos: [{ id: 'p2', url: 'https://picsum.photos/400/300?random=2', timestamp: 1700438400000 }],
        type: 'check-in',
        aiData: {
          summary: "Immersed in tradition at Senso-ji, amidst the bustling crowds and incense smoke.",
          highlights: ["Kaminari-mon Gate", "Nakamise shopping", "Incense purification"],
          tags: ["culture", "temple", "history"],
          mood: "Spiritual"
        }
      }
    ];
    // Sort initially
    const sorted = sortMemoriesByDate(mockMemories);
    setMemories(sorted);
    setFilteredMemories(sorted);
  }, []);

  // Search Handler
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setFilteredMemories(sortMemoriesByDate(memories));
      return;
    }

    setIsSearching(true);
    // Use Gemini to parse intent
    const filters = await parseSearchQuery(searchQuery);
    
    // Client-side filtering based on AI parsed filters
    const results = memories.filter(mem => {
      let matches = true;
      
      // Filter by tags
      if (filters.tags && filters.tags.length > 0) {
        const memTags = mem.aiData?.tags?.map(t => t.toLowerCase()) || [];
        const hasTag = filters.tags.some(t => memTags.includes(t.toLowerCase()));
        if (!hasTag) matches = false;
      }
      
      // Filter by location (simple string match for now)
      if (filters.location) {
        if (!mem.location.name.toLowerCase().includes(filters.location.toLowerCase())) {
          matches = false;
        }
      }
      
      // Filter by date range
      if (filters.dateRange?.start && filters.dateRange?.end) {
        if (mem.date < filters.dateRange.start || mem.date > filters.dateRange.end) {
          matches = false;
        }
      }

      return matches;
    });

    setFilteredMemories(sortMemoriesByDate(results));
    setIsSearching(false);
  };

  const handleMapClick = (loc: Location) => {
    setSelectedMapLocation(loc);
    setIsAddModalOpen(true);
  };

  const handleSaveMemory = (newMemory: Memory) => {
    setMemories(prev => sortMemoriesByDate([...prev, newMemory]));
    setFilteredMemories(prev => sortMemoriesByDate([...prev, newMemory]));
    setIsAddModalOpen(false);
    setSelectedMapLocation(null);
    setActiveTab('list'); // Switch to list to see it
  };

  const handleAutoCheckIn = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc: Location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            name: 'Current Location'
          };
          setSelectedMapLocation(loc);
          setIsAddModalOpen(true);
        },
        (error) => alert("Could not get location: " + error.message)
      );
    } else {
      alert("Geolocation not supported");
    }
  };

  const handleDeleteMemory = (id: string) => {
    if (confirm('Are you sure you want to delete this memory?')) {
      const updated = memories.filter(m => m.id !== id);
      setMemories(updated); // Order is preserved from filter, but could resort if needed
      setFilteredMemories(prev => prev.filter(m => m.id !== id));
      
      // If the map was showing the deleted location, clear it
      if (selectedMapLocation && memories.find(m => m.id === id)?.location.lat === selectedMapLocation.lat) {
        setSelectedMapLocation(null);
      }
    }
  };

  const handleLocateMemory = (mem: Memory) => {
    setSelectedMapLocation(mem.location);
    setActiveTab('map');
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50">
      {/* Header / Search Bar */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 z-20 shadow-sm flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg" aria-label="Traveller logo">T</div>
          <h1 className="text-xl font-bold text-slate-800 hidden md:block">Traveller</h1>
        </div>

        <form onSubmit={handleSearch} className="flex-1 max-w-md mx-4 relative">
          <input 
            type="text" 
            placeholder="Search memories (e.g., 'museums in Europe last year')" 
            className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full focus:ring-2 focus:ring-indigo-500 text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          {isSearching && <div className="absolute right-3 top-2.5 w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>}
        </form>

        <button 
          onClick={handleAutoCheckIn}
          className="p-2 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition"
          title="Auto Check-in"
        >
          <Locate size={20} />
        </button>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col md:flex-row">
        
        {/* Mobile Tab Switcher (Visible only on small screens) */}
        <div className="md:hidden flex border-b border-slate-200 bg-white shrink-0">
          <button 
            onClick={() => setActiveTab('map')} 
            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'map' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
          >
            Map
          </button>
          <button 
            onClick={() => setActiveTab('list')} 
            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'list' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
          >
            Memories
          </button>
          <button 
            onClick={() => setActiveTab('stats')} 
            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'stats' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
          >
            Stats
          </button>
        </div>

        {/* Sidebar (List/Stats) - Hidden on mobile if map is active */}
        <div className={`
          md:w-96 bg-white border-r border-slate-200 overflow-y-auto z-10
          ${activeTab === 'map' ? 'hidden md:block' : 'flex-1'}
          ${activeTab === 'list' || activeTab === 'stats' ? 'block' : ''}
        `}>
          {activeTab === 'stats' ? (
             <StatsView memories={memories} />
          ) : (
            <div className="p-4">
               <div className="flex items-center justify-between mb-4">
                 <h2 className="text-lg font-bold text-slate-800">Your Timeline</h2>
                 <span className="text-xs font-semibold bg-slate-100 px-2 py-1 rounded text-slate-600">{filteredMemories.length} entries</span>
               </div>
               <MemoryList 
                 memories={filteredMemories} 
                 onView={setViewingMemory}
                 onLocate={handleLocateMemory}
                 onDelete={handleDeleteMemory}
               />
            </div>
          )}
        </div>

        {/* Map Area */}
        <div className={`flex-1 relative ${activeTab !== 'map' ? 'hidden md:block' : 'block'}`}>
          <MapDisplay 
            memories={filteredMemories} 
            onMapClick={handleMapClick} 
            selectedLocation={selectedMapLocation}
          />
          
          {/* Floating Action Button for Map View */}
          <button 
            onClick={() => {
              // Default to current location or center of map if simulated
              handleAutoCheckIn(); 
            }}
            className="absolute bottom-6 right-6 z-[400] bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition transform hover:scale-105"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      {/* Modals */}
      {isAddModalOpen && selectedMapLocation && (
        <AddMemoryModal 
          location={selectedMapLocation} 
          onClose={() => {
            setIsAddModalOpen(false);
            setSelectedMapLocation(null);
          }} 
          onSave={handleSaveMemory} 
        />
      )}

      {viewingMemory && (
        <MemoryDetailModal 
          memory={viewingMemory} 
          onClose={() => setViewingMemory(null)}
        />
      )}
    </div>
  );
};

export default App;