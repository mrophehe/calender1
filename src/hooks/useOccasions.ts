import { useState, useEffect } from 'react';
import { Occasion, DayOccasions } from '../types';
import { formatDateKey } from '../utils/dateUtils';
import { 
  initDatabase, 
  addOccasionToDb, 
  updateOccasionInDb, 
  deleteOccasionFromDb, 
  getOccasionsFromDb 
} from '../utils/database';

export const useOccasions = () => {
  const [occasions, setOccasions] = useState<DayOccasions>({});
  const [isLoading, setIsLoading] = useState(true);

  // Load occasions from database on mount
  useEffect(() => {
    const loadOccasions = async () => {
      try {
        await initDatabase();
        // We'll load occasions on-demand when needed
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing database for occasions:', error);
        setIsLoading(false);
      }
    };

    loadOccasions();
  }, []);

  const addOccasion = async (date: Date, text: string, color: Occasion['color']) => {
    const dateKey = formatDateKey(date);
    const newOccasion: Occasion = {
      id: crypto.randomUUID(),
      text: text.trim(),
      color,
      createdAt: new Date()
    };

    try {
      await addOccasionToDb(newOccasion, dateKey);
      
      const newOccasions = {
        ...occasions,
        [dateKey]: [...(occasions[dateKey] || []), newOccasion]
      };
      setOccasions(newOccasions);
    } catch (error) {
      console.error('Error adding occasion to database:', error);
    }
  };

  const updateOccasion = async (date: Date, occasionId: string, updates: Partial<Occasion>) => {
    const dateKey = formatDateKey(date);
    
    try {
      await updateOccasionInDb(occasionId, updates);
      
      const dayOccasions = occasions[dateKey] || [];
      const newOccasions = {
        ...occasions,
        [dateKey]: dayOccasions.map(occasion => 
          occasion.id === occasionId ? { ...occasion, ...updates } : occasion
        )
      };
      setOccasions(newOccasions);
    } catch (error) {
      console.error('Error updating occasion in database:', error);
    }
  };

  const deleteOccasion = async (date: Date, occasionId: string) => {
    const dateKey = formatDateKey(date);
    
    try {
      await deleteOccasionFromDb(occasionId);
      
      const dayOccasions = occasions[dateKey] || [];
      const newOccasions = {
        ...occasions,
        [dateKey]: dayOccasions.filter(occasion => occasion.id !== occasionId)
      };
      setOccasions(newOccasions);
    } catch (error) {
      console.error('Error deleting occasion from database:', error);
    }
  };

  const getOccasionsForDate = async (date: Date): Promise<Occasion[]> => {
    const dateKey = formatDateKey(date);
    
    // If we already have the data in state, return it
    if (occasions[dateKey]) {
      return occasions[dateKey];
    }
    
    // Otherwise, load from database
    try {
      const dbOccasions = await getOccasionsFromDb(dateKey);
      
      // Update state with loaded data
      setOccasions(prev => ({
        ...prev,
        [dateKey]: dbOccasions
      }));
      
      return dbOccasions;
    } catch (error) {
      console.error('Error loading occasions from database:', error);
      return [];
    }
  };

  return {
    addOccasion,
    updateOccasion,
    deleteOccasion,
    getOccasionsForDate,
    isLoading
  };
};