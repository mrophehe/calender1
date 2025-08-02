import { useState, useEffect } from 'react';
import { Task, DayTasks } from '../types';
import { formatDateKey } from '../utils/dateUtils';
import { 
  initDatabase, 
  addTaskToDb, 
  updateTaskInDb, 
  deleteTaskFromDb, 
  getTasksFromDb, 
  getAllTasksFromDb 
} from '../utils/database';

export const useTasks = () => {
  const [tasks, setTasks] = useState<DayTasks>({});
  const [generalTasks, setGeneralTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load tasks from database on mount
  useEffect(() => {
    const loadTasks = async () => {
      try {
        await initDatabase();
        
        // Load daily tasks
        const dailyTasks = await getAllTasksFromDb();
        setTasks(dailyTasks);
        
        // Load general tasks
        const general = await getTasksFromDb(undefined, true);
        setGeneralTasks(general);
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading tasks from database:', error);
        setIsLoading(false);
      }
    };

    loadTasks();
  }, []);

  const addTask = async (date: Date, text: string) => {
    const dateKey = formatDateKey(date);
    const newTask: Task = {
      id: crypto.randomUUID(),
      text: text.trim(),
      completed: false,
      createdAt: new Date()
    };

    try {
      await addTaskToDb(newTask, dateKey, false);
      
      const newTasks = {
        ...tasks,
        [dateKey]: [...(tasks[dateKey] || []), newTask]
      };
      setTasks(newTasks);
    } catch (error) {
      console.error('Error adding task to database:', error);
    }
  };

  const updateTask = async (date: Date, taskId: string, updates: Partial<Task>) => {
    const dateKey = formatDateKey(date);
    
    try {
      await updateTaskInDb(taskId, updates);
      
      const dayTasks = tasks[dateKey] || [];
      const newTasks = {
        ...tasks,
        [dateKey]: dayTasks.map(task => 
          task.id === taskId ? { ...task, ...updates } : task
        )
      };
      setTasks(newTasks);
    } catch (error) {
      console.error('Error updating task in database:', error);
    }
  };

  const deleteTask = async (date: Date, taskId: string) => {
    const dateKey = formatDateKey(date);
    
    try {
      await deleteTaskFromDb(taskId);
      
      const dayTasks = tasks[dateKey] || [];
      const newTasks = {
        ...tasks,
        [dateKey]: dayTasks.filter(task => task.id !== taskId)
      };
      setTasks(newTasks);
    } catch (error) {
      console.error('Error deleting task from database:', error);
    }
  };

  const getTasksForDate = (date: Date): Task[] => {
    const dateKey = formatDateKey(date);
    return tasks[dateKey] || [];
  };

  const getAllTasks = (): { date: Date; tasks: Task[] }[] => {
    const allTasks: { date: Date; tasks: Task[] }[] = [];
    
    Object.keys(tasks).forEach(dateKey => {
      const date = new Date(dateKey);
      const dayTasks = tasks[dateKey];
      if (dayTasks.length > 0) {
        allTasks.push({ date, tasks: dayTasks });
      }
    });
    
    return allTasks.sort((a, b) => b.date.getTime() - a.date.getTime());
  };

  const addGeneralTask = async (text: string) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      text: text.trim(),
      completed: false,
      createdAt: new Date()
    };

    try {
      await addTaskToDb(newTask, undefined, true);
      setGeneralTasks([...generalTasks, newTask]);
    } catch (error) {
      console.error('Error adding general task to database:', error);
    }
  };

  const updateGeneralTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      await updateTaskInDb(taskId, updates);
      
      const newTasks = generalTasks.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      );
      setGeneralTasks(newTasks);
    } catch (error) {
      console.error('Error updating general task in database:', error);
    }
  };

  const deleteGeneralTask = async (taskId: string) => {
    try {
      await deleteTaskFromDb(taskId);
      
      const newTasks = generalTasks.filter(task => task.id !== taskId);
      setGeneralTasks(newTasks);
    } catch (error) {
      console.error('Error deleting general task from database:', error);
    }
  };

  const getGeneralTasks = (): Task[] => {
    return generalTasks;
  };

  return {
    addTask,
    updateTask,
    deleteTask,
    getTasksForDate,
    getAllTasks,
    addGeneralTask,
    updateGeneralTask,
    deleteGeneralTask,
    getGeneralTasks,
    isLoading
  };
};