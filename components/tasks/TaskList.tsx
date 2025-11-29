import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  TouchSensor,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useAppStore } from '../../store/useAppStore';
import TaskItem from './TaskItem';
import { Plus, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { playGameSound } from '../../lib/utils';

const TaskList: React.FC = () => {
  const { tasks, addTask, reorderTasks, activeTaskId, settings } = useAppStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskEst, setNewTaskEst] = useState(1);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(TouchSensor, {
        activationConstraint: {
            delay: 250,
            tolerance: 5,
        }
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((t) => t.id === active.id);
      const newIndex = tasks.findIndex((t) => t.id === over.id);
      reorderTasks(arrayMove(tasks, oldIndex, newIndex));
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      if (settings.soundEnabled) playGameSound('pop');
      addTask(newTaskTitle, newTaskEst);
      setNewTaskTitle('');
      setNewTaskEst(1);
      setIsAdding(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold font-display text-gray-800 dark:text-white">Tasks</h2>
        <button className="p-2 text-gray-400 hover:text-tomato-500 hover:bg-tomato-50 dark:hover:bg-dark-800 rounded-xl transition-colors">
          <MoreHorizontal size={24} />
        </button>
      </div>

      <AnimatePresence mode="popLayout">
        {activeTaskId && (
           <motion.div 
             initial={{ opacity: 0, scale: 0.9, y: -20 }}
             animate={{ opacity: 1, scale: 1, y: 0 }}
             exit={{ opacity: 0, scale: 0.9, y: -20 }}
             layout
             className="mb-6 p-5 bg-gradient-to-br from-tomato-50 to-white dark:from-tomato-900/20 dark:to-dark-800 border border-tomato-100 dark:border-tomato-900/30 rounded-2xl text-center shadow-sm"
           >
              <span className="text-xs uppercase font-bold text-tomato-500 tracking-widest mb-1 block">Active Task</span>
              <p className="font-bold text-lg text-gray-900 dark:text-gray-100 truncate font-display">
                  {tasks.find(t => t.id === activeTaskId)?.title}
              </p>
           </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto pr-2 -mr-2 pb-32">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={tasks.map(t => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex flex-col">
                <AnimatePresence mode='popLayout'>
                    {tasks.filter(t => !t.completed).map((task) => (
                    <TaskItem key={task.id} task={task} />
                    ))}
                </AnimatePresence>
            </div>
          </SortableContext>
          
          {/* Completed Tasks */}
          {tasks.filter(t => t.completed).length > 0 && (
             <div className="mt-8">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 pl-2">Completed</h3>
                <AnimatePresence mode="popLayout">
                    {tasks.filter(t => t.completed).map(task => (
                        <TaskItem key={task.id} task={task} />
                    ))}
                </AnimatePresence>
             </div>
          )}
        </DndContext>

        {!isAdding ? (
          <motion.button
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setIsAdding(true)}
            className="w-full py-4 border-2 border-dashed border-gray-200 dark:border-dark-600 rounded-2xl flex items-center justify-center gap-2 text-gray-400 hover:border-tomato-400 hover:text-tomato-500 dark:hover:text-tomato-400 transition-all duration-300 mt-2 hover:bg-tomato-50/50 dark:hover:bg-dark-800 group"
          >
            <Plus size={22} className="group-hover:scale-110 transition-transform" />
            <span className="font-bold font-display">Add Task</span>
          </motion.button>
        ) : (
          <motion.form 
            layout
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onSubmit={handleAddTask} 
            className="mt-2 p-5 bg-white dark:bg-dark-800 rounded-2xl shadow-xl border border-gray-100 dark:border-dark-700"
          >
            <input
              autoFocus
              type="text"
              placeholder="What needs to be done?"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full text-xl font-bold font-display placeholder:text-gray-300 bg-transparent border-none outline-none mb-4 text-gray-900 dark:text-white"
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500 font-medium">Est. Pomodoros</span>
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-dark-900 rounded-lg p-1 border border-gray-200 dark:border-dark-700">
                    <button type="button" onClick={() => setNewTaskEst(Math.max(1, newTaskEst - 1))} className="w-6 h-6 flex items-center justify-center text-gray-500 hover:bg-white dark:hover:bg-dark-800 rounded hover:text-tomato-500 transition-colors">-</button>
                    <span className="w-4 text-center text-sm font-bold text-gray-700 dark:text-gray-200">{newTaskEst}</span>
                    <button type="button" onClick={() => setNewTaskEst(Math.min(10, newTaskEst + 1))} className="w-6 h-6 flex items-center justify-center text-gray-500 hover:bg-white dark:hover:bg-dark-800 rounded hover:text-tomato-500 transition-colors">+</button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTaskTitle.trim()}
                  className="px-6 py-2 text-sm font-bold bg-tomato-500 text-white rounded-xl shadow-lg shadow-tomato-500/30 hover:bg-tomato-600 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </div>
    </div>
  );
};

export default TaskList;