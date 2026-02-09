export interface Location {
  lat: number;
  lng: number;
  name: string;
  country?: string;
  geohash?: string; // Simplified for this demo
}

export interface Photo {
  id: string;
  url: string;
  timestamp: number;
}

export interface AISummary {
  summary: string;
  highlights: string[];
  tags: string[];
  mood: string;
}

export interface Memory {
  id: string;
  title: string;
  description?: string; // User input or AI refined
  location: Location;
  photos: Photo[];
  date: string;
  aiData?: AISummary;
  type: 'check-in' | 'post';
  tripId?: string;
}

export interface Trip {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  coverPhoto?: string;
}

export interface SearchIntent {
  query: string;
  filters: {
    tags?: string[];
    placeType?: string[];
    dateRange?: {
      start?: string;
      end?: string;
    };
    location?: string;
  };
}
