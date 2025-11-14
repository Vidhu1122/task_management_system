"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import toast from "react-hot-toast";

interface Task {
  id: number;
  title: string;
  description: string;
  status: "Pending" | "In Progress" | "Completed";
  priority: "Low" | "Medium" | "High";
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

interface TaskTableProps {
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: number) => void;
  onStatusChange?: (taskId: number, status: string) => void;
}

const TaskTable: React.FC<TaskTableProps> = ({ onEdit, onDelete, onStatusChange }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("due_date");
  const [dueFilter, setDueFilter] = useState("all");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const API_URL = "/api";  // Use Next.js API routes instead of backend directly

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    filterAndSortTasks();
  }, [tasks, searchTerm, statusFilter, priorityFilter, sortBy, dueFilter]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("Fetching tasks from:", `${API_URL}/tasks`);
      
      const response = await fetch(`${API_URL}/tasks`);
      console.log("Response status:", response.status);
      if (response.ok) {
        const data = await response.json();
        console.log("Tasks loaded:", data);
        setTasks(data);
      } else {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to fetch tasks";
      console.error("Error fetching tasks:", errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortTasks = () => {
    let filtered = tasks;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          task.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "All") {
      filtered = filtered.filter((task) => task.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== "All") {
      filtered = filtered.filter((task) => task.priority === priorityFilter);
    }

    // Due-date filtering (upcoming / overdue)
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (dueFilter === "upcoming") {
      filtered = filtered.filter((task) => task.due_date && new Date(task.due_date).getTime() >= startOfToday);
    } else if (dueFilter === "overdue") {
      filtered = filtered.filter((task) => task.due_date && new Date(task.due_date).getTime() < now.getTime() && task.status !== "Completed");
    }

    // Sorting
    filtered.sort((a, b) => {
      if (sortBy === "due_date_upcoming" || sortBy === "due_date_overdue") {
        const dateA = a.due_date ? new Date(a.due_date).getTime() : Infinity;
        const dateB = b.due_date ? new Date(b.due_date).getTime() : Infinity;
        return dateA - dateB;
      } else if (sortBy === "priority") {
        const priorityOrder = { High: 0, Medium: 1, Low: 2 };
        return priorityOrder[a.priority as keyof typeof priorityOrder] - 
               priorityOrder[b.priority as keyof typeof priorityOrder];
      } else if (sortBy === "created_at") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      } else if (sortBy === "priority") {
      }
      return 0;
    });

    setFilteredTasks(filtered);
  };

  const handleDelete = async (taskId: number) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setTasks(tasks.filter((t) => t.id !== taskId));
        setDeleteConfirm(null);
        toast.success("task is deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting task:", error);
      toast.error("Error deleting task");
    }
  };

  const handleMarkCompleted = async (taskId: number) => {
    try {
      console.log("Marking task as completed:", taskId);
      const response = await fetch(`${API_URL}/tasks/${taskId}/mark_completed`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      console.log("Mark completed response status:", response.status);
      
      if (response.ok) {
        const updatedTask = await response.json();
        console.log("Updated task:", updatedTask);
        setTasks(tasks.map((t) => (t.id === taskId ? updatedTask : t)));
        toast.success("task is completed successfully");
      } else {
        const error = await response.json();
        console.error("Error marking task as completed:", error);
        toast.error(error.detail || "Failed to complete task");
      }
    } catch (error) {
      console.error("Error updating task:", error);
      toast.error("Failed to complete task");
    }
  };

  const isOverdue = (dueDate: string | null, status: string) => {
    if (!dueDate || status === "Completed") return false;
    return new Date(dueDate) < new Date();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "No due date";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "Medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "Low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "In Progress":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "Pending":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-gray-500 dark:text-gray-400">Loading tasks...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-red-600 dark:text-red-400">
          <p className="font-semibold">Error loading tasks</p>
          <p className="text-sm">{error}</p>
          <button
            onClick={() => fetchTasks()}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      {/* Search and Filters */}
      <div className="space-y-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
          >
            <option value="All">All Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              const val = e.target.value;
              setSortBy(val);
              if (val === "due_date_upcoming") {
                setDueFilter("upcoming");
              } else if (val === "due_date_overdue") {
                setDueFilter("overdue");
              } else {
                setDueFilter("all");
              }
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
          >
            <optgroup label="Due Date">
              <option value="due_date_upcoming">Upcoming</option>
              <option value="due_date_overdue">Overdue</option>
            </optgroup>
            <option value="created_at">Sort by Created</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                Title
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                Status
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                Priority
              </th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">
                Due Date
              </th>
              <th className="px-4 py-3 text-center font-semibold text-gray-700 dark:text-gray-300">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredTasks.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                  No tasks found
                </td>
              </tr>
            ) : (
              filteredTasks.map((task) => (
                <tr
                  key={task.id}
                  className={`${
                    task.status === "Completed"
                      ? "bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30"
                      : task.status === "In Progress"
                      ? "bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/30"
                      : isOverdue(task.due_date, task.status)
                      ? "bg-red-50 dark:bg-red-900/20"
                      : "hover:bg-gray-50 dark:hover:bg-gray-800"
                  } transition-colors`}
                >
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <div className={`font-medium ${
                        task.status === "Completed"
                          ? "text-green-700 dark:text-green-400"
                          : task.status === "In Progress"
                          ? "text-yellow-700 dark:text-yellow-400"
                          : "text-gray-900 dark:text-white"
                      }`}>
                        {task.title}
                      </div>
                      <div className={`text-xs line-clamp-1 ${
                        task.status === "Completed"
                          ? "text-green-600 dark:text-green-500"
                          : task.status === "In Progress"
                          ? "text-yellow-600 dark:text-yellow-500"
                          : "text-gray-500 dark:text-gray-400"
                      }`}>
                        {task.description}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <div className={`text-xs ${
                        isOverdue(task.due_date, task.status)
                          ? "text-red-600 dark:text-red-400 font-semibold"
                          : task.status === "Completed"
                          ? "text-green-600 dark:text-green-400"
                          : "text-gray-600 dark:text-gray-400"
                      }`}>
                        {formatDate(task.due_date)}
                      </div>
                      {isOverdue(task.due_date, task.status) && (
                        <div className="text-xs text-red-600 dark:text-red-400 font-semibold">
                          ⚠️ Overdue
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      {task.status !== "Completed" && (
                        <button
                          onClick={() => handleMarkCompleted(task.id)}
                          className="p-1 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                          title="Mark as completed"
                        >
                          ✓
                        </button>
                      )}
                      {task.status === "Completed" && (
                        <span className="p-1 text-green-600 font-bold">
                          ✓
                        </span>
                      )}
                      <button
                        onClick={() => onEdit?.(task)}
                        className="p-1 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        title="Edit"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(task.id)}
                        className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        title="Delete"
                      >
                        🗑
                      </button>
                    </div>

                    {/* Delete Confirmation */}
                    {deleteConfirm === task.id && (
                      <div className="absolute bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3 z-10 min-w-max">
                        <p className="text-xs text-gray-700 dark:text-gray-300 mb-2">
                          Delete this task?
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDelete(task.id)}
                            className="px-2 py-1 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 transition-colors"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="px-2 py-1 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs rounded-lg hover:bg-gray-400 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      {filteredTasks.length > 0 && (
        <div className="text-xs text-gray-500 dark:text-gray-400 text-right">
          Showing {filteredTasks.length} of {tasks.length} tasks
        </div>
      )}
    </div>
  );
};

export default TaskTable;
