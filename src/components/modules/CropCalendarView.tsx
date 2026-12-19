/**
 * Module 11: Seasonal Crop Calendar & Milestone Task Tracker
 */

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CropCalendarTask } from '../../types';
import { PageHeader, StatusBadge, EmptyState } from '../ui/AgroUI';
import { CalendarDays, CheckCircle2, Circle, Plus, X, Filter } from 'lucide-react';

export const CropCalendarView: React.FC = () => {
  const { calendarTasks, toggleCalendarTask, addCalendarTask } = useApp();

  const [selectedCrop, setSelectedCrop] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const [taskCrop, setTaskCrop] = useState('Wheat');
  const [taskStage, setTaskStage] = useState('Vegetative Growth');
  const [taskDAS, setTaskDAS] = useState('Day 45 DAS');
  const [taskActivity, setTaskActivity] = useState('');
  const [taskCategory, setTaskCategory] = useState<CropCalendarTask['category']>('Irrigation');

  const filteredTasks = calendarTasks.filter(
    (t) => selectedCrop === 'all' || t.crop.toLowerCase().includes(selectedCrop.toLowerCase())
  );

  const completedCount = calendarTasks.filter((t) => t.completed).length;
  const completionPct = Math.round((completedCount / (calendarTasks.length || 1)) * 100);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskActivity.trim()) return;

    addCalendarTask({
      crop: taskCrop,
      stageName: taskStage,
      daysAfterSowing: taskDAS,
      activity: taskActivity.trim(),
      details: 'Custom farmer scheduled activity',
      category: taskCategory,
    });

    setTaskActivity('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        category="Phenological Sowing-to-Harvest Roadmap"
        title="Crop Calendar & Milestone Task Tracker"
        subtitle="Track critical field operations by Days After Sowing (DAS) — irrigation, top-dressing, pest scouting, and harvest windows."
        icon={<CalendarDays className="w-5 h-5" />}
        actions={
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="agro-btn-primary text-xs px-3.5 py-2 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Farm Task</span>
          </button>
        }
      />

      {/* Progress & Filter Bar */}
      <div className="agro-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-[#778477]">
              Milestone Completion Progress
            </span>
            <span className="text-xs font-bold text-[#176B45] tabular-nums">
              {completedCount} of {calendarTasks.length} Done ({completionPct}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#E6F0DF] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#176B45] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Filter className="w-4 h-4 text-[#778477]" />
          <label htmlFor="calendar-crop-filter" className="text-xs font-semibold text-[#202820]">
            Crop:
          </label>
          <select
            id="calendar-crop-filter"
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="agro-input py-1.5 px-3 text-xs"
          >
            <option value="all">All Crops</option>
            <option value="Wheat">Wheat (गेहूं)</option>
            <option value="Paddy">Paddy / Rice (धान)</option>
            <option value="Cotton">Bt Cotton (कपास)</option>
            <option value="Soybean">Soybean (सोयाबीन)</option>
          </select>
        </div>
      </div>

      {/* Tasks Chronological Timeline List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="w-6 h-6" />}
          title="No tasks match this crop filter"
          description="Select All Crops or add a custom field milestone to track your upcoming farm operations."
          action={
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="agro-btn-primary text-xs px-4 py-2"
            >
              Add Custom Farm Task
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => toggleCalendarTask(task.id)}
              aria-pressed={task.completed}
              className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                task.completed
                  ? 'bg-[#F7F8EF] border-[#E5EAE2] opacity-80'
                  : 'bg-white border-[#E5EAE2] hover:border-[#66B84A] shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className="mt-0.5 shrink-0">
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#176B45]" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#A5B3A5]" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#202820]">{task.stageName}</span>
                    <span className="text-xs text-[#778477] tabular-nums font-medium">
                      {task.daysAfterSowing}
                    </span>
                    <StatusBadge variant={task.completed ? 'success' : 'neutral'}>
                      {task.category}
                    </StatusBadge>
                  </div>
                  <p
                    className={`text-sm mt-1 leading-relaxed ${
                      task.completed ? 'line-through text-[#778477]' : 'text-[#202820]'
                    }`}
                  >
                    {task.activity}
                  </p>
                  {task.details && (
                    <p className="text-xs text-[#778477] mt-1 leading-snug">
                      Note: {task.details}
                    </p>
                  )}
                </div>
              </div>

              <StatusBadge variant={task.completed ? 'success' : 'warning'}>
                {task.completed ? 'Done' : 'Pending'}
              </StatusBadge>
            </button>
          ))}
        </div>
      )}

      {/* Add Task Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-task-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123D2A]/45 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCreateTask}
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E5EAE2] p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EAE2]">
              <h3 id="add-task-title" className="text-base font-bold text-[#202820]">
                Schedule Field Task
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="p-1 rounded-lg text-[#778477] hover:text-[#202820] hover:bg-[#F7F8EF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="modal-crop" className="block text-xs font-semibold text-[#202820] mb-1">
                  Crop
                </label>
                <input
                  id="modal-crop"
                  type="text"
                  value={taskCrop}
                  onChange={(e) => setTaskCrop(e.target.value)}
                  className="agro-input w-full text-sm"
                />
              </div>
              <div>
                <label htmlFor="modal-category" className="block text-xs font-semibold text-[#202820] mb-1">
                  Category
                </label>
                <select
                  id="modal-category"
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value as CropCalendarTask['category'])}
                  className="agro-input w-full text-sm"
                >
                  <option value="Land Prep">Land Prep</option>
                  <option value="Sowing">Sowing</option>
                  <option value="Nutrition">Nutrition</option>
                  <option value="Irrigation">Irrigation</option>
                  <option value="Protection">Protection</option>
                  <option value="Harvest">Harvest</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="modal-stage" className="block text-xs font-semibold text-[#202820] mb-1">
                  Growth Stage
                </label>
                <input
                  id="modal-stage"
                  type="text"
                  value={taskStage}
                  onChange={(e) => setTaskStage(e.target.value)}
                  className="agro-input w-full text-sm"
                />
              </div>
              <div>
                <label htmlFor="modal-das" className="block text-xs font-semibold text-[#202820] mb-1">
                  Timing / DAS
                </label>
                <input
                  id="modal-das"
                  type="text"
                  value={taskDAS}
                  onChange={(e) => setTaskDAS(e.target.value)}
                  placeholder="e.g. Day 45 DAS"
                  className="agro-input w-full text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="modal-activity" className="block text-xs font-semibold text-[#202820] mb-1">
                Activity Description
              </label>
              <textarea
                id="modal-activity"
                rows={3}
                value={taskActivity}
                onChange={(e) => setTaskActivity(e.target.value)}
                placeholder="e.g. Second round of Urea top dressing followed by canal irrigation."
                className="agro-input w-full text-sm"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="agro-btn-secondary text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="agro-btn-primary text-xs px-4 py-2"
              >
                Save Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
