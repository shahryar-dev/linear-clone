import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, Trash2, CheckCircle2, Circle, HelpCircle, AlertCircle, BarChart2, Flame } from 'lucide-react';

const COLUMNS = [
  { id: 'todo', title: 'Todo', icon: Circle, color: 'text-amber-500' },
  { id: 'in_progress', title: 'In Progress', icon: HelpCircle, color: 'text-blue-400' },
  { id: 'done', title: 'Done', icon: CheckCircle2, color: 'text-emerald-500' }
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Track if we are editing an existing task or creating a new one
  const [editingId, setEditingId] = useState(null);
  
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStatus, setNewStatus] = useState('todo');
  const [newPriority, setNewPriority] = useState('medium');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('http://localhost:5001/api/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
  };

  // Open modal for a NEW task
  const openNewTaskModal = () => {
    setEditingId(null);
    setNewTitle('');
    setNewDesc('');
    setNewStatus('todo');
    setNewPriority('medium');
    setIsModalOpen(true);
  };

  // Open modal to EDIT an existing task
  const openEditModal = (task) => {
    setEditingId(task.id);
    setNewTitle(task.title);
    setNewDesc(task.description);
    setNewStatus(task.status);
    setNewPriority(task.priority);
    setIsModalOpen(true);
  };

  // Handles BOTH creating and editing based on editingId state
  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    if (editingId) {
      // --- EDIT EXISTING TASK LOGIC ---
      const updatedTask = {
        id: editingId, title: newTitle, description: newDesc, status: newStatus, priority: newPriority
      };
      
      // Optimistic frontend update
      setTasks(prev => prev.map(t => t.id === editingId ? { ...t, ...updatedTask } : t));
      setIsModalOpen(false);

      try {
        await fetch(`http://localhost:5001/api/tasks/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedTask)
        });
      } catch (err) {
        fetchTasks();
      }
    } else {
      // --- CREATE NEW TASK LOGIC ---
      const newTask = {
        id: Date.now().toString(), title: newTitle, description: newDesc, status: newStatus, 
        priority: newPriority, sort_order: tasks.filter(t => t.status === newStatus).length
      };

      setTasks(prev => [...prev, newTask]);
      setIsModalOpen(false);

      try {
        await fetch('http://localhost:5001/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask)
        });
      } catch (err) {
        fetchTasks();
      }
    }
  };

  const handleDeleteTask = async (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    try {
      await fetch(`http://localhost:5001/api/tasks/${id}`, { method: 'DELETE' });
    } catch (err) {
      fetchTasks();
    }
  };

  const handleClearDone = async () => {
    setTasks(prev => prev.filter(t => t.status !== 'done'));
    try {
      await fetch('http://localhost:5001/api/tasks/clear/done', { method: 'DELETE' });
    } catch (err) {
      fetchTasks();
    }
  };

  const onDragEnd = async (result) => {
    const { source, destination } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const updatedTasks = Array.from(tasks);
    const sourceTasks = updatedTasks.filter(t => t.status === source.droppableId);
    const [movedTask] = sourceTasks.splice(source.index, 1);
    
    movedTask.status = destination.droppableId;
    const destTasks = updatedTasks.filter(t => t.status === destination.droppableId);
    destTasks.splice(destination.index, 0, movedTask);

    const finalTasks = updatedTasks.map(task => {
      if (task.id === movedTask.id) return movedTask;
      const colTasks = task.status === source.droppableId ? sourceTasks : (task.status === destination.droppableId ? destTasks : null);
      if (colTasks) {
        const idx = colTasks.findIndex(t => t.id === task.id);
        if (idx !== -1) return { ...task, sort_order: idx };
      }
      return task;
    });

    setTasks(finalTasks);

    try {
      await fetch('http://localhost:5001/api/tasks/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: finalTasks })
      });
    } catch (err) {
      fetchTasks();
    }
  };

  const getPriorityStyles = (prio) => {
    switch (prio) {
      case 'high': return { bg: 'bg-red-500/10', text: 'text-red-400', icon: Flame };
      case 'medium': return { bg: 'bg-blue-500/10', text: 'text-blue-400', icon: BarChart2 };
      default: return { bg: 'bg-zinc-500/10', text: 'text-zinc-400', icon: AlertCircle };
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-gray-100 flex flex-col selection:bg-brand/30">
      <header className="px-6 h-14 border-b border-borderLine flex items-center justify-between bg-panel/50 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-brand to-violet-400 flex items-center justify-center shadow-lg shadow-brand/20" />
          <span className="font-semibold text-sm tracking-wide bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">LINEAR WORKSPACE</span>
        </div>
        <button 
          onClick={openNewTaskModal}
          className="bg-brand hover:bg-brand/90 transition text-white px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 shadow-md shadow-brand/10"
        >
          <Plus size={14} /> Add Issue
        </button>
      </header>

      <main className="flex-1 p-6 overflow-x-auto">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-6 min-h-[calc(100vh-8rem)] min-w-[900px]">
            {COLUMNS.map(col => {
              const ColumnIcon = col.icon;
              const columnTasks = tasks
                .filter(t => t.status === col.id)
                .sort((a, b) => a.sort_order - b.sort_order);

              return (
                <div key={col.id} className="flex-1 flex flex-col bg-panel/30 rounded-lg border border-borderLine/50 p-4 min-w-[300px]">
                  <div className="flex items-center justify-between mb-4 px-1">
                    <div className="flex items-center gap-2">
                      <ColumnIcon size={16} className={col.color} />
                      <h3 className="font-medium text-sm text-zinc-200">{col.title}</h3>
                      <span className="text-xs bg-card px-2 py-0.5 rounded-full border border-borderLine text-mutedText font-mono">{columnTasks.length}</span>
                    </div>
                    {/* Add Clear Button for the Done column */}
                    {col.id === 'done' && columnTasks.length > 0 && (
                      <button onClick={handleClearDone} className="text-[10px] text-mutedText hover:text-zinc-200 uppercase tracking-wider transition">
                        Clear
                      </button>
                    )}
                  </div>

                  <Droppable droppableId={col.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 flex flex-col gap-2.5 rounded-md transition-colors duration-200 p-1 ${snapshot.isDraggingOver ? 'bg-panel/40' : ''}`}
                      >
                        {columnTasks.map((task, index) => {
                          const prioStyle = getPriorityStyles(task.priority);
                          const PrioIcon = prioStyle.icon;
                          const isDone = task.status === 'done';

                          return (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  // ADDED 'group' CLASS HERE FOR THE HOVER FIX
                                  className={`group bg-card border rounded-lg p-3.5 hover:border-zinc-700/80 transition-all shadow-sm ${
                                    snapshot.isDragging ? 'border-brand ring-2 ring-brand/20 shadow-xl scale-[1.02] bg-card' : 'border-borderLine'
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2 mb-1.5">
                                    {/* Visual Done State applied to the title */}
                                    <h4 
                                      onClick={() => openEditModal(task)}
                                      className={`font-medium text-sm tracking-wide leading-snug cursor-pointer hover:text-brand transition ${isDone ? 'text-zinc-500 line-through' : 'text-zinc-100'}`}
                                    >
                                      {task.title}
                                    </h4>
                                    <button 
                                      onClick={() => handleDeleteTask(task.id)}
                                      className="text-mutedText hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-panel"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                  
                                  {task.description && (
                                    <p className={`text-xs line-clamp-2 mb-3 leading-relaxed ${isDone ? 'text-zinc-600' : 'text-mutedText'}`}>{task.description}</p>
                                  )}

                                  <div className="flex items-center gap-2">
                                    <span className={`inline-flex items-center gap-1 text-[10px] uppercase font-mono px-2 py-0.5 rounded ${isDone ? 'bg-zinc-800/50 text-zinc-600' : `${prioStyle.bg} ${prioStyle.text}`}`}>
                                      <PrioIcon size={10} />
                                      {task.priority}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          );
                        })}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-canvas/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-panel border border-borderLine rounded-xl max-w-md w-full p-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <h2 className="text-base font-semibold text-zinc-100 mb-4">{editingId ? 'Edit Issue' : 'Create New Issue'}</h2>
            <form onSubmit={handleSaveTask} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-mutedText mb-1">Issue Title</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="Task title"
                  className="w-full bg-card border border-borderLine rounded-md px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-brand"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-mutedText mb-1">Description</label>
                <textarea 
                  value={newDesc} 
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="Add details..."
                  className="w-full bg-card border border-borderLine rounded-md px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-brand h-20 resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-mutedText mb-1">Status</label>
                  <select 
                    value={newStatus} 
                    onChange={e => setNewStatus(e.target.value)}
                    className="w-full bg-card border border-borderLine rounded-md px-2.5 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-brand"
                  >
                    <option value="todo">Todo</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-mutedText mb-1">Priority</label>
                  <select 
                    value={newPriority} 
                    onChange={e => setNewPriority(e.target.value)}
                    className="w-full bg-card border border-borderLine rounded-md px-2.5 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-brand"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-2 border border-borderLine hover:bg-card rounded-md text-xs font-medium text-zinc-300 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-3 py-2 bg-brand hover:bg-brand/90 text-white rounded-md text-xs font-medium transition shadow-md shadow-brand/10"
                >
                  {editingId ? 'Save Changes' : 'Create Issue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}