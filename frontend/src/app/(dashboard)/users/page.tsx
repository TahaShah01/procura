"use client";

import React, { useState, useEffect } from "react";
import { User, Search, Plus, Edit, Shield, MoreVertical, Trash2 } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Toast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { UserRole } from "@/types";
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem 
} from "@/components/ui/dropdown-menu";
import { UserFormDialog } from "@/components/users/UserFormDialog";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; userId: string; name: string }>({
    open: false, userId: "", name: ""
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/users?search=${searchTerm}`);
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (e) {
      setToast({ message: "Failed to fetch users", type: "error" });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [searchTerm]);

  const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await api.patch(`/users/${userId}/status`, { isActive: !currentStatus });
      if (res.data.success) {
        setToast({ message: "User status updated", type: "success" });
        fetchUsers();
      } else {
        setToast({ message: res.data.message, type: "error" });
      }
    } catch (e: any) {
      setToast({ message: e.response?.data?.message || "Error updating status", type: "error" });
    }
  };

  const handleDeleteUser = async () => {
    setIsDeleting(true);
    try {
      const res = await api.delete(`/users/${deleteConfirm.userId}`);
      if (res.data.success) {
        setToast({ message: "User deleted successfully", type: "success" });
        fetchUsers();
      } else {
        setToast({ message: res.data.message || "Failed to delete user", type: "error" });
      }
    } catch (e: any) {
      setToast({ message: e.response?.data?.message || "Error deleting user", type: "error" });
    } finally {
      setIsDeleting(false);
      setDeleteConfirm({ open: false, userId: "", name: "" });
    }
  };

  return (
    <RoleGuard allowedRoles={["Administrator"]}>
      <div className="space-y-6 max-w-7xl mx-auto w-full animate-in fade-in zoom-in-95 duration-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">User Management</h1>
            <p className="text-[14px] text-[var(--color-text-secondary)]">
              Manage system access and roles for all users.
            </p>
          </div>
          <Button className="shrink-0 flex items-center gap-2" onClick={() => setIsAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add New User
          </Button>
        </div>

        <Card className="p-4 md:p-6 flex flex-col sm:flex-row gap-4 items-center justify-between bg-[var(--color-surface)]">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
            <Input 
              placeholder="Search by name or email..." 
              className="pl-9 bg-[var(--color-background)]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </Card>

        <Card className="overflow-hidden border border-[var(--color-border)] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[var(--color-surface)] border-b border-[var(--color-border)] text-[12px] font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Last Login</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-background)]">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-[var(--color-text-muted)]">
                      <div className="flex flex-col items-center justify-center">
                        <div className="animate-spin h-6 w-6 rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-brand)] mb-4"></div>
                        <p>Loading users...</p>
                      </div>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-[var(--color-text-muted)]">
                      No users found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user._id} className="hover:bg-[var(--color-surface)]/50 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-[var(--color-brand)]/10 text-[var(--color-brand)] flex items-center justify-center font-bold text-[12px]">
                            {user.fullName.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-[var(--color-text-primary)]">{user.fullName}</p>
                            <p className="text-[12px] text-[var(--color-text-secondary)]">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {user.role === "Administrator" ? (
                            <Shield className="h-3.5 w-3.5 text-[var(--color-danger)]" />
                          ) : (
                            <User className="h-3.5 w-3.5 text-[var(--color-info)]" />
                          )}
                          <span className="text-[13px]">{user.role}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                          user.isActive 
                            ? "bg-[var(--color-success)]/10 text-[var(--color-success)] border border-[var(--color-success)]/20" 
                            : "bg-[var(--color-danger)]/10 text-[var(--color-danger)] border border-[var(--color-danger)]/20"
                        }`}>
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-[13px] text-[var(--color-text-secondary)]">
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "Never"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-[var(--color-text-secondary)] opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="cursor-pointer">
                              <Edit className="mr-2 h-4 w-4" />
                              <span>Edit User</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className={`cursor-pointer ${user.isActive ? 'text-[var(--color-danger)] focus:text-[var(--color-danger)]' : 'text-[var(--color-success)] focus:text-[var(--color-success)]'}`}
                              onClick={() => handleToggleStatus(user._id, user.isActive)}
                            >
                              <Shield className="mr-2 h-4 w-4" />
                              <span>{user.isActive ? "Deactivate" : "Activate"}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="cursor-pointer text-[var(--color-danger)] focus:text-[var(--color-danger)]"
                              onClick={() => setDeleteConfirm({ open: true, userId: user._id, name: user.fullName })}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              <span>Delete</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Delete Confirmation Modal */}
        {deleteConfirm.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-2xl p-6">
              <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-2">
                Delete User
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)] mb-6">
                Are you sure you want to delete <span className="font-semibold text-[var(--color-text-primary)]">{deleteConfirm.name}</span>? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <Button variant="outline" size="sm" onClick={() => setDeleteConfirm({ open: false, userId: "", name: "" })} disabled={isDeleting}>
                  Cancel
                </Button>
                <Button variant="destructive" size="sm" onClick={handleDeleteUser} disabled={isDeleting}>
                  {isDeleting ? "Deleting..." : "Delete User"}
                </Button>
              </div>
            </div>
          </div>
        )}

        <UserFormDialog 
          open={isAddOpen} 
          onClose={() => setIsAddOpen(false)} 
          onSuccess={() => {
            setToast({ message: "User created successfully", type: "success" });
            fetchUsers();
          }}
        />

        {toast && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
          />
        )}
      </div>
    </RoleGuard>
  );
}
