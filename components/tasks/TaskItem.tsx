import React, { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '../../types';
import { GripVertical, Check, Trash2, MoreVertical, Edit2 } from 'lucide-react';
import { cn, playGameSound } from '../../lib/utils';
import { useAppStore } from '../../store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';

interface TaskItemProps {
  task: Task;
}

const TinyTomato = () => (
  <motion.svg 
    initial={{ scale: 0 }} 
    animate={{ scale: 1 }} 
    width="14" height="14" viewBox="0 0 100 100" 
    className="inline-block text-tomato-500"
  >
     <path d="M50,95 C75,95 90,75 90,55 C90,35 70,25 50,25 C30,25 10,35 10,55 C10,75 25,95 50,95 Z" fill="currentColor" />
     <path d="M50,25 Q60,10 70,15 Q60,25 50,25 Q40,25 30,15 Q40,10 50,25" fill="#A7D948" />
  </motion.svg>
);

const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const { 
    toggleTask, 
    deleteTask, 
    updateTaskTitle, 
    setActiveTask, 
    activeTaskId,
    settings
  } = useAppStore();

  const isActive = activeTaskId === task.id;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
  };

  const handleToggle = () => {
    if (settings.soundEnabled && !task.completed) {
      playGameSound('success');
    }
    toggleTask(task.id);
  }

  const handleDelete = () => {
    if (settings.soundEnabled) playGameSound('click');
    deleteTask(task.id);
  }

  const handleSave = () => {
    if (editTitle.trim()) {
      updateTaskTitle(task.id, editTitle);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative mb-3 outline-none",
        isDragging ? "z-50" : "z-auto"
      )}
    >
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0, scale: isDragging ? 1.05 : 1, rotate: isDragging ? 1 : 0 }}
        exit={{ opacity: 0, scale: 0.8 }}
        whileHover={{ scale: isDragging ? 1.05 : 1.01, y: isDragging ? 0 : -2 }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        onMouseEnter={() => !task.completed && settings.soundEnabled && Math.random() > 0.8 && playGameSound('pop')}
        className={cn(
          "group flex items-center gap-3 p-4 rounded-2xl border transition-colors duration-200",
          isDragging ? "shadow-2xl bg-white dark:bg-dark-800" : "bg-white dark:bg-dark-800 shadow-sm",
          isActive ? "border-tomato-300 ring-2 ring-tomato-100 bg-tomato-50/50 dark:bg-tomato-900/10 dark:border-tomato-800 dark:ring-tomato-900" : "border-gray-100 dark:border-dark-700",
          task.completed ? "opacity-70 bg-gray-50 dark:bg-dark-900 grayscale-[0.2]" : ""
        )}
      >
        {/* Drag Handle */}
        <div {...attributes} {...listeners} className="text-gray-300 hover:text-tomato-400 cursor-grab active:cursor-grabbing transition-colors p-1 rounded hover:bg-gray-100 dark:hover:bg-dark-700">
          <GripVertical size={16} />
        </div>

        {/* Checkbox */}
        <motion.button
          whileTap={{ scale: 0.8 }}
          onClick={handleToggle}
          className={cn(
            "flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-300 overflow-hidden relative",
            task.completed
              ? "bg-tomato-500 border-tomato-500"
              : "border-gray-300 dark:border-gray-600 hover:border-tomato-400"
          )}
        >
          <AnimatePresence>
            {task.completed && (
              <motion.div 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }} 
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
              >
                <Check size={14} strokeWidth={4} className="text-white" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Content */}
        <div 
          className="flex-1 min-w-0 cursor-pointer" 
          onClick={() => !isEditing && !task.completed && setActiveTask(isActive ? null : task.id)}
        >
          {isEditing ? (
            <input
              autoFocus
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent border-none outline-none text-gray-900 dark:text-white font-medium font-sans text-lg"
            />
          ) : (
            <div className="flex flex-col gap-1">
              <span className={cn(
                  "font-medium text-lg truncate text-gray-800 dark:text-gray-100 font-display transition-all duration-300 relative inline-block",
                  task.completed && "text-gray-400"
                )}>
                  {task.title}
                  {task.completed && (
                    <motion.div 
                      layoutId={`line-${task.id}`} 
                      className="absolute left-0 top-1/2 h-0.5 bg-gray-400 w-full" 
                      initial={{ width: 0 }} 
                      animate={{ width: "100%" }} 
                    />
                  )}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {/* Tiny Tomato Stamps */}
                {task.actPomos > 0 && (
                    <div className="flex items-center gap-0.5" title={`${task.actPomos} Pomodoros completed`}>
                        {Array.from({length: Math.min(task.actPomos, 5)}).map((_, i) => (
                            <TinyTomato key={i} />
                        ))}
                        {task.actPomos > 5 && <span className="text-xs text-tomato-500 font-bold ml-1">+{task.actPomos - 5}</span>}
                    </div>
                )}
                
                <span className="text-xs text-gray-400 dark:text-gray-500 font-mono bg-gray-100 dark:bg-dark-700 px-1.5 py-0.5 rounded-md">
                  {task.actPomos}/{task.estPomos}
                </span>
                
                {isActive && (
                  <motion.span 
                    layoutId="active-badge"
                    className="text-[10px] bg-tomato-100 dark:bg-tomato-900/50 text-tomato-600 dark:text-tomato-300 px-2 py-0.5 rounded-full font-bold uppercase tracking-wide"
                  >
                    Active
                  </motion.span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="relative" ref={menuRef}>
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); if(settings.soundEnabled) playGameSound('click'); }}
            className="p-1.5 text-gray-300 hover:text-tomato-500 dark:hover:text-tomato-400 rounded-lg hover:bg-tomato-50 dark:hover:bg-dark-700 transition-colors"
          >
            <MoreVertical size={18} />
          </motion.button>
          
          <AnimatePresence>
            {showMenu && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                className="absolute right-0 top-8 z-50 w-36 bg-white dark:bg-dark-800 rounded-xl shadow-xl border border-gray-100 dark:border-dark-600 py-1 overflow-hidden"
              >
                <button
                  onClick={() => { setIsEditing(true); setShowMenu(false); }}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-dark-700 flex items-center gap-2 transition-colors"
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default TaskItem;