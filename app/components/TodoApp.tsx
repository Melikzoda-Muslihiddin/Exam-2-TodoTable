"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useState } from "react";
import {
  getUsers,
  addUser,
  editUser,
  toggleUser,
  deleteUser,
  User,
} from "../lib/todos";

type FormData = {
  fullName: string;
  age: number;
  company: string;
};

export default function TodoApp() {
  const queryClient = useQueryClient();
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });

  const addForm = useForm<FormData>();
  const editForm = useForm<FormData>();

  const addMutation = useMutation({
    mutationFn: addUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      addForm.reset();
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) =>
      editUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setEditingUser(null);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: boolean }) =>
      toggleUser(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  function openEdit(user: User) {
    setEditingUser(user);
    editForm.setValue("fullName", user.fullName);
    editForm.setValue("age", user.age);
    editForm.setValue("company", user.company);
  }

  if (isLoading) return <p className="p-8 text-gray-500">Loading...</p>;

  return (
    <div className="max-w-5xl mx-auto p-8">
      <h1 className="text-xl font-semibold text-white mb-6">Users Table</h1>

      <form
        onSubmit={addForm.handleSubmit((data) =>
          addMutation.mutate({ ...data, age: Number(data.age) })
        )}
        className="mb-6 flex flex-wrap gap-2 items-start"
      >
        <div className="flex flex-col gap-1">
          <input
            {...addForm.register("fullName", { required: "Zapolni name" })}
            placeholder="Full Name"
            className="border rounded px-3 py-2 text-sm focus:outline-none bg-white"
          />
          {addForm.formState.errors.fullName && (
            <span className="text-red-400 text-xs">
              {addForm.formState.errors.fullName.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <input
            type="number"
            {...addForm.register("age", { required: "Zapolni age", min: 1 })}
            placeholder="Age"
            className="border rounded px-3 py-2 text-sm focus:outline-none bg-white w-24"
          />
          {addForm.formState.errors.age && (
            <span className="text-red-400 text-xs">
              {addForm.formState.errors.age.message}
            </span>
          )}
        </div>

        <input
          {...addForm.register("company")}
          placeholder="Company"
          className="border rounded px-3 py-2 text-sm focus:outline-none bg-white"
        />

        <button
          type="submit"
          disabled={addMutation.isPending}
          className="bg-gray-800 text-white text-sm px-4 py-2 rounded hover:bg-gray-700 disabled:opacity-40 transition-colors"
        >
          {addMutation.isPending ? "Mutating..." : "Add User"}
        </button>
      </form>

      <hr className="border-gray-100 mb-4" />

      {users.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-6">Danniye Otsutstvuyut</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse bg-white rounded-lg overflow-hidden shadow">
            <thead>
              <tr className="bg-gray-800 text-white text-left">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Avatar</th>
                <th className="px-4 py-3 font-medium">Full Name</th>
                <th className="px-4 py-3 font-medium">Age</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, i) => (
                <tr
                  key={user.id}
                  className={`border-t border-gray-100 hover:bg-gray-50 transition-colors ${
                    user.status ? "opacity-50" : ""
                  }`}
                >
                  <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                  <td className="px-4 py-3">
                    <img
                      src={user.avatar}
                      alt={user.fullName}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  </td>
                  <td className="px-4 py-3 text-gray-700 font-medium">
                    {user.fullName}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{user.age}</td>
                  <td className="px-4 py-3 text-gray-600">{user.company}</td>
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={user.status}
                      onChange={() =>
                        toggleMutation.mutate({ id: user.id, status: !user.status })
                      }
                      className="w-4 h-4 cursor-pointer accent-gray-600"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(user)}
                        className="px-2 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteMutation.mutate(user.id)}
                        disabled={deleteMutation.isPending}
                        className="px-2 py-1 text-xs text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors disabled:opacity-40"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-10">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-lg border border-gray-100">
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              Edit User
            </h2>

            <form
              onSubmit={editForm.handleSubmit((data) =>
                editMutation.mutate({
                  id: editingUser.id,
                  data: { ...data, age: Number(data.age) },
                })
              )}
              className="flex flex-col gap-2"
            >
              <input
                {...editForm.register("fullName", {
                  required: "Zapolni imya",
                })}
                placeholder="Full Name"
                className="border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
              />
              {editForm.formState.errors.fullName && (
                <span className="text-red-400 text-xs">
                  {editForm.formState.errors.fullName.message}
                </span>
              )}

              <input
                type="number"
                {...editForm.register("age", { required: "Zapolni age" })}
                placeholder="Age"
                className="border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
              />

              <input
                {...editForm.register("company")}
                placeholder="Company"
                className="border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
              />

              <div className="flex gap-2 mt-2">
                <button
                  type="submit"
                  disabled={editMutation.isPending}
                  className="flex-1 bg-gray-800 text-white text-sm px-4 py-2 rounded hover:bg-gray-700 disabled:opacity-40 transition-colors"
                >
                  {editMutation.isPending ? "Sayving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="flex-1 bg-gray-100 text-gray-700 text-sm px-4 py-2 rounded hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
