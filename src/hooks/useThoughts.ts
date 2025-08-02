import { useState, useEffect } from 'react';
import { Thought } from '../types';
import { 
  initDatabase, 
  addThoughtToDb, 
  updateThoughtInDb, 
  deleteThoughtFromDb, 
  getThoughtsFromDb 
} from '../utils/database';

export const useThoughts = () => {
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load thoughts from database on mount
  useEffect(() => {
    const loadThoughts = async () => {
      try {
        await initDatabase();
        const dbThoughts = await getThoughtsFromDb();
        setThoughts(dbThoughts);
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading thoughts from database:', error);
        setIsLoading(false);
      }
    };

    loadThoughts();
  }, []);

  const addThought = async (text: string, category: Thought['category']) => {
    const newThought: Thought = {
      id: crypto.randomUUID(),
      text: text.trim(),
      category,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    try {
      await addThoughtToDb(newThought);
      setThoughts([newThought, ...thoughts]);
    } catch (error) {
      console.error('Error adding thought to database:', error);
    }
  };

  const updateThought = async (thoughtId: string, updates: Partial<Thought>) => {
    try {
      await updateThoughtInDb(thoughtId, updates);
      
      const newThoughts = thoughts.map(thought => 
        thought.id === thoughtId 
          ? { ...thought, ...updates, updatedAt: new Date() } 
          : thought
      );
      setThoughts(newThoughts);
    } catch (error) {
      console.error('Error updating thought in database:', error);
    }
  };

  const deleteThought = async (thoughtId: string) => {
    try {
      await deleteThoughtFromDb(thoughtId);
      
      const newThoughts = thoughts.filter(thought => thought.id !== thoughtId);
      setThoughts(newThoughts);
    } catch (error) {
      console.error('Error deleting thought from database:', error);
    }
  };

  const getAllThoughts = (): Thought[] => {
    return thoughts.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  };

  return {
    addThought,
    updateThought,
    deleteThought,
    getAllThoughts,
    isLoading
  };
};