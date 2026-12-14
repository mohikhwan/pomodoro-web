"use client";

import React, { useState } from "react";
import { Check, Plus, Target, Trash2 } from "lucide-react";
import { GlassDrawer } from "@/components/GlassDrawer";
import type { TaskItem } from "@/types/pomodoro";

interface TasksDrawerProps {
  open: boolean;
  tasks: TaskItem[];
  activeTaskId: string | null;
  onClose: () => void;
  onAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
  onSelectActiveTask: (id: string | null) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
}

export function TasksDrawer({
  open,
  tasks,
  activeTaskId,
  onClose,
  onAddTask,
  onToggleTask,
  onSelectActiveTask,
  onDeleteTask,
  onClearCompleted,
}: TasksDrawerProps) {
  const [draft, setDraft] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onAddTask(trimmed);
    setDraft("");
  };

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <GlassDrawer
      open={open}
      title="Focus Tasks"
      subtitle="Saved locally on this device"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="mb-5 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="What are you focusing on?"
          maxLength={140}
          className="liquid-glass-input flex-1 rounded-2xl px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          aria-label="Add task"
          className="liquid-glass-cta flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl"
          style={{ color: "var(--fg-primary)" }}
        >
          <Plus className="h-5 w-5" />
        </button>
      </form>

      {tasks.length === 0 ? (
        <div
          className="rounded-3xl px-5 py-10 text-center"
          style={{
            background: "var(--glass-pill-bg)",
            border: "1px dashed var(--glass-border-subtle)",
          }}
        >
          <Target
            className="mx-auto mb-2.5 h-6 w-6 opacity-60"
            style={{ color: "var(--fg-secondary)" }}
          />
          <p className="text-sm font-medium" style={{ color: "var(--fg-primary)" }}>
            No tasks yet
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--fg-secondary)" }}>
            Add a task and pin it to keep your current session grounded.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {tasks.map((task) => {
            const isActive = task.id === activeTaskId;
            return (
              <div
                key={task.id}
                className={`group flex items-center gap-3 rounded-2xl px-3.5 py-3 transition-all ${
                  isActive
                    ? "liquid-glass-option-selected"
                    : "liquid-glass-pill"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? `Mark "${task.title}" incomplete`
                      : `Mark "${task.title}" complete`
                  }
                  className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors"
                  style={{
                    borderColor: task.completed
                      ? "var(--accent-short)"
                      : "var(--fg-muted)",
                    background: task.completed
                      ? "var(--accent-short)"
                      : "transparent",
                    color: "#04120c",
                  }}
                >
                  {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </button>

                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() =>
                    onSelectActiveTask(isActive ? null : task.id)
                  }
                  className="min-w-0 flex-1 cursor-pointer text-left"
                >
                  <p
                    className={`truncate text-sm ${
                      isActive ? "font-semibold" : "font-medium"
                    } ${task.completed ? "line-through opacity-55" : ""}`}
                    style={{
                      color: isActive
                        ? "var(--fg-primary)"
                        : "var(--fg-secondary)",
                    }}
                  >
                    {task.title}
                  </p>
                  {isActive && (
                    <span
                      className="mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide"
                      style={{
                        background: "var(--option-badge-bg)",
                        color: "var(--option-badge-fg)",
                      }}
                    >
                      <Target className="h-2.5 w-2.5" /> Active focus
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`Delete "${task.title}"`}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl opacity-60 transition-opacity hover:opacity-100"
                  style={{ color: "var(--fg-secondary)" }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {completedCount > 0 && (
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClearCompleted}
            className="liquid-glass-pill cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium"
            style={{ color: "var(--fg-secondary)" }}
          >
            Clear {completedCount} completed
          </button>
        </div>
      )}
    </GlassDrawer>
  );
}
