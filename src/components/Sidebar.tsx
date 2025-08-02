import React, { useState } from 'react';
import { X, Plus, Check, Trash2, Edit3, Lightbulb, Calendar, ChevronDown, ChevronRight, Heart, Briefcase, User, AlertCircle, BookOpen, MoreHorizontal } from 'lucide-react';
import { Task, Thought } from '../types';
import { formatDateKey } from '../utils/dateUtils';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  tasks: { date: Date; tasks: Task[] }[];
  thoughts: Thought[];
  onAddTask: (text: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onDeleteTask: (taskId: string) => void;
  generalTasks: Task[];
  onAddThought: (text: string, category: Thought['category']) => void;
  onUpdateThought: (thoughtId: string, updates: Partial<Thought>) => void;
  onDeleteThought: (thoughtId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onToggle,
  generalTasks,
  thoughts,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onAddThought,
  onUpdateThought,
  onDeleteThought
}) => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'thoughts'>('tasks');
  const [newTask, setNewTask] = useState('');
  const [newThought, setNewThought] = useState('');
  const [thoughtCategory, setThoughtCategory] = useState<Thought['category']>('personal');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingThoughtId, setEditingThoughtId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [editingCategory, setEditingCategory] = useState<Thought['category']>('personal');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.trim()) {
      onAddTask(newTask);
      setNewTask('');
    }
  };

  const handleAddThought = (e: React.FormEvent) => {
    e.preventDefault();
    if (newThought.trim()) {
      onAddThought(newThought, thoughtCategory);
      setNewThought('');
      setThoughtCategory('personal');
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingText(task.text);
  };

  const handleEditThought = (thought: Thought) => {
    setEditingThoughtId(thought.id);
    setEditingText(thought.text);
    setEditingCategory(thought.category);
  };

  const handleSaveTaskEdit = (taskId: string) => {
    if (editingText.trim()) {
      onUpdateTask(taskId, { text: editingText.trim() });
      setEditingTaskId(null);
      setEditingText('');
    }
  };

  const handleSaveThoughtEdit = (thoughtId: string) => {
    if (editingText.trim()) {
      onUpdateThought(thoughtId, { 
        text: editingText.trim(),
        category: editingCategory
      });
      setEditingThoughtId(null);
      setEditingText('');
      setEditingCategory('personal');
    }
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setEditingThoughtId(null);
    setEditingText('');
    setEditingCategory('personal');
  };

  const toggleTaskComplete = (task: Task) => {
    onUpdateTask(task.id, { completed: !task.completed });
  };

  const getCategoryIcon = (category: Thought['category']) => {
    const iconMap = {
      'life-tip': Lightbulb,
      'reminder': AlertCircle,
      'mom-advice': Heart,
      'personal': User,
      'work': Briefcase,
      'other': MoreHorizontal
    };
    return iconMap[category];
  };

  const getCategoryColor = (category: Thought['category']) => {
    const colorMap = {
      'life-tip': 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30',
      'reminder': 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30',
      'mom-advice': 'text-pink-600 dark:text-pink-400 bg-pink-100 dark:bg-pink-900/30',
      'personal': 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30',
      'work': 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30',
      'other': 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/30'
    };
    return colorMap[category];
  };

  const getCategoryLabel = (category: Thought['category']) => {
    const labelMap = {
      'life-tip': 'Life Tip',
      'reminder': 'Reminder',
      'mom-advice': "Mom's Advice",
      'personal': 'Personal',
      'work': 'Work',
      'other': 'Other'
    };
    return labelMap[category];
  };

  const thoughtCategories: Thought['category'][] = ['life-tip', 'reminder', 'mom-advice', 'personal', 'work', 'other'];

  // Get pending tasks count
  const pendingTasksCount = generalTasks.filter(task => !task.completed).length;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && window.innerWidth < 1024 && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div className={`w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 z-50 flex-shrink-0 ${
        isOpen ? 'lg:block' : 'lg:hidden'
      } ${isOpen ? 'fixed lg:relative inset-y-0 left-0' : 'hidden'}`}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">My Workspace</h2>
          <button
            onClick={onToggle}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200 lg:hidden"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
              activeTab === 'tasks'
                ? 'text-blue-600 dark:text-blue-400 bg-white dark:bg-gray-800 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>Tasks ({pendingTasksCount})</span>
          </button>
          <button
            onClick={() => setActiveTab('thoughts')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
              activeTab === 'thoughts'
                ? 'text-purple-600 dark:text-purple-400 bg-white dark:bg-gray-800 border-b-2 border-purple-600 dark:border-purple-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>Thoughts ({thoughts.length})</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'tasks' ? (
              // Tasks Tab
              <div className="space-y-4">
                {generalTasks.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-gray-400 dark:text-gray-600 mb-4">
                      <div className="w-12 h-12 mx-auto bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <Check className="w-6 h-6" />
                      </div>
                    </div>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">No tasks yet</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Add your first task below</p>
                  </div>
                ) : (
                  generalTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center space-x-2 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg group hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                    >
                      <button
                        onClick={() => toggleTaskComplete(task)}
                        className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                          task.completed
                            ? 'bg-green-500 border-green-500 text-white'
                            : 'border-gray-300 dark:border-gray-600 hover:border-green-400 dark:hover:border-green-500'
                        }`}
                      >
                        {task.completed && <Check className="w-3 h-3" />}
                      </button>

                      {editingTaskId === task.id ? (
                        <div className="flex-1 flex items-center space-x-2">
                          <input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="flex-1 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveTaskEdit(task.id);
                              if (e.key === 'Escape') handleCancelEdit();
                            }}
                          />
                          <button
                            onClick={() => handleSaveTaskEdit(task.id)}
                            className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 p-1"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 p-1"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span
                            className={`flex-1 text-sm ${
                              task.completed
                                ? 'text-gray-500 dark:text-gray-400 line-through'
                                : 'text-gray-900 dark:text-gray-100'
                            }`}
                          >
                            {task.text}
                          </span>
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-1">
                            <button
                              onClick={() => handleEditTask(task)}
                              className="p-1 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => onDeleteTask(task.id)}
                              className="p-1 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            ) : (
              // Thoughts Tab
              <div className="space-y-4">
                {thoughts.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-gray-400 dark:text-gray-600 mb-4">
                      <div className="w-12 h-12 mx-auto bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <Lightbulb className="w-6 h-6" />
                      </div>
                    </div>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">No thoughts saved</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Save your first thought below</p>
                  </div>
                ) : (
                  thoughts.map((thought) => {
                    const IconComponent = getCategoryIcon(thought.category);
                    const colorClasses = getCategoryColor(thought.category);
                    
                    return (
                      <div
                        key={thought.id}
                        className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg group hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                      >
                        {editingThoughtId === thought.id ? (
                          <div className="space-y-3">
                            <textarea
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm resize-none"
                              rows={3}
                              autoFocus
                            />
                            <div className="flex items-center justify-between">
                              <select
                                value={editingCategory}
                                onChange={(e) => setEditingCategory(e.target.value as Thought['category'])}
                                className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 dark:focus:ring-purple-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
                              >
                                {thoughtCategories.map((category) => (
                                  <option key={category} value={category}>
                                    {getCategoryLabel(category)}
                                  </option>
                                ))}
                              </select>
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleSaveThoughtEdit(thought.id)}
                                  className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 p-1"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 p-1"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-start justify-between mb-2">
                              <div className={`flex items-center space-x-2 px-2 py-1 rounded-full text-xs font-medium ${colorClasses}`}>
                                <IconComponent className="w-3 h-3" />
                                <span>{getCategoryLabel(thought.category)}</span>
                              </div>
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-1">
                                <button
                                  onClick={() => handleEditThought(thought)}
                                  className="p-1 text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors duration-200"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => onDeleteThought(thought.id)}
                                  className="p-1 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                            <p className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed">
                              {thought.text}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                              {thought.updatedAt.toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Add forms */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
            {activeTab === 'tasks' ? (
              <form onSubmit={handleAddTask} className="flex space-x-2">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Add a general task..."
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 text-sm"
                />
                <button
                  type="submit"
                  disabled={!newTask.trim()}
                  className="px-3 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleAddThought} className="space-y-3">
                <textarea
                  value={newThought}
                  onChange={(e) => setNewThought(e.target.value)}
                  placeholder="Save a thought, tip, or reminder..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 text-sm resize-none"
                  rows={3}
                />
                <div className="flex space-x-2">
                  <select
                    value={thoughtCategory}
                    onChange={(e) => setThoughtCategory(e.target.value as Thought['category'])}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
                  >
                    {thoughtCategories.map((category) => (
                      <option key={category} value={category}>
                        {getCategoryLabel(category)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={!newThought.trim()}
                    className="px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
};