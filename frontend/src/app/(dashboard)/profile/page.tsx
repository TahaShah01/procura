"use client";

import React, { useState, useEffect } from "react";
import { User, Shield, Building, Bell, Camera, Smartphone, SmartphoneNfc } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui/toast";
import { api } from "@/lib/api";

type TabKey = "profile" | "security" | "company" | "notifications";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>("profile");
  
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Profile Form
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // Security Form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Sessions
  const [sessions, setSessions] = useState<any[]>([]);

  // Vendor State
  const [vendorDetails, setVendorDetails] = useState<any>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setEmail(user.email || "");
      
      if (user.role === "Vendor") {
        fetchVendorDetails();
      }
    }
  }, [user]);

  const fetchVendorDetails = async () => {
    try {
      const res = await api.get("/vendors");
      if (res.data.success && res.data.data.length > 0) {
        setVendorDetails(res.data.data[0]); // User is Vendor, RBAC returns only their own profile
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadSessions = async () => {
    try {
      const res = await api.get("/auth/sessions");
      if (res.data.success) {
        setSessions(res.data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (activeTab === "security") {
      loadSessions();
    }
  }, [activeTab]);

  const handleUpdateProfile = async () => {
    setIsLoading(true);
    try {
      const res = await api.put("/auth/profile", { fullName, phone });
      if (res.data.success) {
        setToast({ message: "Profile updated successfully!", type: "success" });
        await refreshUser();
      } else {
        setToast({ message: res.data.message, type: "error" });
      }
    } catch (e: any) {
      setToast({ message: e.response?.data?.message || "Error updating profile", type: "error" });
    }
    setIsLoading(false);
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      return setToast({ message: "New passwords do not match", type: "error" });
    }
    setIsLoading(true);
    try {
      const res = await api.put("/auth/change-password", { currentPassword, newPassword });
      if (res.data.success) {
        setToast({ message: "Password updated successfully!", type: "success" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setToast({ message: res.data.message, type: "error" });
      }
    } catch (e: any) {
      setToast({ message: e.response?.data?.message || "Error updating password", type: "error" });
    }
    setIsLoading(false);
  };

  const handleLogoutAll = async () => {
    if (!confirm("Are you sure you want to log out from all devices?")) return;
    try {
      const res = await api.post("/auth/logout-all");
      if (res.data.success) {
        window.location.href = "/login";
      }
    } catch (e: any) {
      setToast({ message: "Error logging out", type: "error" });
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full animate-in fade-in zoom-in-95 duration-200">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">My Profile</h1>
        <p className="text-[14px] text-[var(--color-text-secondary)]">
          Manage your account settings, security, and preferences.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <Card className="w-full md:w-64 flex-shrink-0 h-fit p-2">
          <nav className="flex flex-col gap-1">
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-[14px] font-medium transition-colors ${
                activeTab === "profile" 
                  ? "bg-[var(--color-brand)]/10 text-[var(--color-brand)]" 
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              <User className="h-4 w-4" />
              General Profile
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-[14px] font-medium transition-colors ${
                activeTab === "security" 
                  ? "bg-[var(--color-brand)]/10 text-[var(--color-brand)]" 
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              <Shield className="h-4 w-4" />
              Security & Sessions
            </button>
            <button
              onClick={() => setActiveTab("notifications")}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-[14px] font-medium transition-colors ${
                activeTab === "notifications" 
                  ? "bg-[var(--color-brand)]/10 text-[var(--color-brand)]" 
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              <Bell className="h-4 w-4" />
              Notifications
            </button>
            
            {user?.role === "Vendor" && (
              <button
                onClick={() => setActiveTab("company")}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-[14px] font-medium transition-colors ${
                  activeTab === "company" 
                    ? "bg-[var(--color-brand)]/10 text-[var(--color-brand)]" 
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                <Building className="h-4 w-4" />
                Company Information
              </button>
            )}
          </nav>
        </Card>

        <Card className="flex-1 p-6 md:p-8">
          {activeTab === "profile" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">Profile Information</h3>
                <p className="text-[13px] text-[var(--color-text-secondary)] mb-6">Update your personal details and public profile.</p>
                
                <div className="flex items-center gap-6 mb-8">
                  <div className="relative group">
                    <div className="h-20 w-20 rounded-full bg-[var(--color-brand)]/10 border-2 border-[var(--color-brand)] flex items-center justify-center text-[24px] font-bold text-[var(--color-brand)]">
                      {fullName ? fullName.charAt(0) : "U"}
                    </div>
                    <button className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="h-6 w-6 text-white" />
                    </button>
                  </div>
                  <div>
                    <Button variant="outline" size="sm">Change Avatar</Button>
                    <p className="text-[11px] text-[var(--color-text-muted)] mt-2">JPG, GIF or PNG. Max size 2MB.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Full Name</label>
                    <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Email Address</label>
                    <Input type="email" value={email} disabled className="bg-[var(--color-surface)] opacity-70" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Contact Number</label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 000-0000" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Role</label>
                    <Input value={user?.role} disabled className="bg-[var(--color-surface)] opacity-70" />
                  </div>
                </div>
                
                <div className="mt-6">
                  <Button onClick={handleUpdateProfile} disabled={isLoading}>
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">Change Password</h3>
                <p className="text-[13px] text-[var(--color-text-secondary)] mb-6">Ensure your account is using a long, random password to stay secure.</p>
                
                <div className="space-y-5 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Current Password</label>
                    <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">New Password</label>
                    <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Confirm New Password</label>
                    <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                  </div>
                  <Button onClick={handleChangePassword} disabled={isLoading}>Update Password</Button>
                </div>
              </div>

              <div className="pt-6 border-t border-[var(--color-border)]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">Active Sessions</h3>
                    <p className="text-[13px] text-[var(--color-text-secondary)]">Manage and revoke your active sessions across devices.</p>
                  </div>
                  <Button variant="outline" className="text-[var(--color-danger)] border-[var(--color-danger)]/20 hover:bg-[var(--color-danger)]/10" onClick={handleLogoutAll}>
                    Log Out All Devices
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {sessions.map((session, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)]">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-[var(--color-background)] flex items-center justify-center text-[var(--color-text-secondary)]">
                          {session.device.toLowerCase().includes("mobile") ? <Smartphone className="h-5 w-5" /> : <SmartphoneNfc className="h-5 w-5" />}
                        </div>
                        <div>
                          <p className="text-[14px] font-medium text-[var(--color-text-primary)]">
                            {session.device} {session.isCurrent && <span className="ml-2 text-[10px] bg-[var(--color-success)]/10 text-[var(--color-success)] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">This Device</span>}
                          </p>
                          <p className="text-[12px] text-[var(--color-text-secondary)]">IP: {session.ipAddress} • Last active: {new Date(session.lastActive).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">Notification Preferences</h3>
                <p className="text-[13px] text-[var(--color-text-secondary)] mb-6">Choose what you want to be notified about.</p>
                <div className="p-8 text-center border border-dashed border-[var(--color-border)] rounded-[var(--radius-lg)]">
                  <p className="text-[var(--color-text-secondary)]">Notification preferences will be available in Phase 10.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "company" && user?.role === "Vendor" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-1">Company Information</h3>
                <p className="text-[13px] text-[var(--color-text-secondary)] mb-6">Manage your business profile.</p>
                
                {vendorDetails ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Company Name</label>
                        <Input value={vendorDetails.companyName} disabled className="bg-[var(--color-surface)] opacity-70" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Vendor/Contact Name</label>
                        <Input value={vendorDetails.vendorName} disabled className="bg-[var(--color-surface)] opacity-70" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Business Email</label>
                        <Input value={vendorDetails.email} disabled className="bg-[var(--color-surface)] opacity-70" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Contact Number</label>
                        <Input value={vendorDetails.contactNumber} disabled className="bg-[var(--color-surface)] opacity-70" />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Business Address</label>
                        <Input value={vendorDetails.businessAddress} disabled className="bg-[var(--color-surface)] opacity-70" />
                      </div>
                    </div>
                    <div className="p-4 bg-[var(--color-info)]/10 text-[var(--color-info)] text-[13px] rounded-[var(--radius-md)] border border-[var(--color-info)]/20">
                      Company information is managed by Procurement Officers. If you need to update these details, please contact your Procura representative.
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center border border-dashed border-[var(--color-border)] rounded-[var(--radius-lg)]">
                    <p className="text-[var(--color-text-secondary)]">Fetching company details...</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}
