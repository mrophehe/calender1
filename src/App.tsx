import React, { useState, useEffect } from 'react';
import { CalendarHeader } from './components/CalendarHeader';
import { MultiMonthGrid } from './components/MultiMonthGrid';
import { TaskModal } from './components/TaskModal';
import { Sidebar } from './components/Sidebar';
import { useTasks } from './hooks/useTasks';
import { useOccasions } from './hooks/useOccasions';
import { useThoughts } from './hooks/useThoughts';
import { useDarkMode } from './hooks/useDarkMode';
import { getCurrentDateIST } from './utils/dateUtils';
import { ViewMode } from './types';

function App() {
  const today = getCurrentDateIST();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Always open by default

  const { 
    addTask, 
    updateTask, 
    deleteTask, 
    getTasksForDate, 
    getAllTasks,
    addGeneralTask,
    updateGeneralTask,
    deleteGeneralTask,
    getGeneralTasks
  } = useTasks();
  const { addOccasion, updateOccasion, deleteOccasion, getOccasionsForDate } = useOccasions();
  const { addThought, updateThought, deleteThought, getAllThoughts } = useThoughts();
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  
  const [selectedOccasions, setSelectedOccasions] = useState<Occasion[]>([]);
  
  // Load occasions for selected date
  useEffect(() => {
    if (selectedDate) {
      getOccasionsForDate(selectedDate).then(setSelectedOccasions);
    }
  }, [selectedDate, getOccasionsForDate]);

  const handlePrevMonth = () => {
    const monthsToMove = viewMode === 'single' ? 1 : viewMode === 'double' ? 2 : 3;
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - monthsToMove, 1));
  };

  const handleNextMonth = () => {
    const monthsToMove = viewMode === 'single' ? 1 : viewMode === 'double' ? 2 : 3;
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + monthsToMove, 1));
  };

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    // Reset to current month when changing view modes
    const todayIST = getCurrentDateIST();
    setCurrentDate(new Date(todayIST.getFullYear(), todayIST.getMonth(), 1));
  };

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDate(null);
  };

  const selectedTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 flex">
      <div className="flex w-full h-screen">
        {/* Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          generalTasks={getGeneralTasks()}
          thoughts={getAllThoughts()}
          onAddTask={addGeneralTask}
          onUpdateTask={updateGeneralTask}
          onDeleteTask={deleteGeneralTask}
          onAddThought={addThought}
          onUpdateThought={updateThought}
          onDeleteThought={deleteThought}
        />

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <div className="p-4 sm:p-6 lg:p-8 h-full overflow-auto">
            <div className="max-w-7xl mx-auto">
              <CalendarHeader
                currentDate={currentDate}
                viewMode={viewMode}
                isDarkMode={isDarkMode}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onViewModeChange={handleViewModeChange}
                onToggleDarkMode={toggleDarkMode}
                onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
                isSidebarOpen={isSidebarOpen}
              />
              
              <MultiMonthGrid
                currentDate={currentDate}
                today={today}
                viewMode={viewMode}
                getTasksForDate={getTasksForDate}
                getOccasionsForDate={getOccasionsForDate}
                onDayClick={handleDayClick}
              />

              {selectedDate && (
                <TaskModal
                  isOpen={isModalOpen}
                  onClose={handleCloseModal}
                  selectedDate={selectedDate}
                  tasks={selectedTasks}
                  occasions={selectedOccasions}
                  onAddTask={addTask}
                  onUpdateTask={updateTask}
                  onDeleteTask={deleteTask}
                  onAddOccasion={addOccasion}
                  onUpdateOccasion={updateOccasion}
                  onDeleteOccasion={deleteOccasion}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;