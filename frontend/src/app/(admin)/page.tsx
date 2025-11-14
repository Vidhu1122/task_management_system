"use client";

import React, { useState } from "react";
import TaskTable from "@/components/tasks/TaskTable";
import TaskModal from "@/components/tasks/TaskModal";
import toast from "react-hot-toast";
import type { Metadata } from "next";

interface Task {
  id?: number;
  title: string;
  description: string;
  status: "Pending" | "In Progress" | "Completed";
  priority: "Low" | "Medium" | "High";
  due_date: string | null;
}

export default function TasksPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const API_URL = "/api";  // Use Next.js API routes instead of backend directly

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (task: Task) => {
    try {
      const method = task.id ? "PUT" : "POST";
      const url = task.id ? `${API_URL}/tasks/${task.id}` : `${API_URL}/tasks`;
      const payload = {
        ...task,
        due_date: task.due_date || null,
      };

      console.log("Saving task:", { method, url, payload });

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("Save response status:", response.status);

      if (response.ok) {
        toast.success(task.id ? "task is updated successfully" : "task is created successfully");
        setIsModalOpen(false);
        setEditingTask(null);
        setRefreshKey((prev) => prev + 1);
      } else {
        const error = await response.json();
        toast.error(error.detail || "Failed to save task");
      }
    } catch (error) {
      console.error("Error saving task:", error);
      toast.error("Failed to save task");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Tasks
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage and track your tasks
            </p>
          </div>
          <button
            onClick={() => {
              setEditingTask(null);
              setIsModalOpen(true);
            }}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
          >
            <span>+</span> New Task
          </button>
        </div>

        {/* Task Table */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
          <TaskTable
            key={refreshKey}
            onEdit={handleEdit}
          />
        </div>
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        task={editingTask}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />
    </div>
  );
}
