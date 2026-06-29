"use client";

import React, { useState, useEffect } from "react";
import { User, Bell, Shield, Globe, Save } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toast } from "@/components/ui";

type TabKey = "profile" | "notifications" | "security" | "system";

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>("profile");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  
  const [settings, setSettings] = useState({
    fullName: user?.fullName || "John Smith",
    email: user?.email || "admin@procura.com",
    role: user?.role || "Procurement Officer",
    
    emailAlerts: true,
    pushNotifications: false,
    weeklyDigest: true,
    
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    
    companyName: "Procura Corp",
    currency: "USD",
    dateFormat: "MM/DD/YYYY",
    timeZone: "America/New_York",
  });

  // Sync user if it loads later
  useEffect(() => {
    if (user) {
      setSettings(s => ({ ...s, fullName: user.fullName, email: user.email, role: user.role }));
    }
  }, [user]);

  const update = (key: keyof typeof settings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    // In a real app, you would make an API call here.
    // For now, just simulate success.
    setToast({ message: "Settings saved successfully", type: "success" });
  };

  const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "profile", label: "My Profile", icon: <User className="h-4 w-4" /> },
    { key: "notifications", label: "Notifications", icon: <Bell className="h-4 w-4" /> },
    { key: "security", label: "Security", icon: <Shield className="h-4 w-4" /> },
    { key: "system", label: "System Preferences", icon: <Globe className="h-4 w-4" /> },
  ];

  return (
    <div className="flex-1 flex flex-col p-4 sm:p-8 space-y-6 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Settings
        </h2>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          Manage your account settings and system preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <Card className="p-2 md:col-span-1 h-fit flex flex-row md:flex-col overflow-x-auto md:overflow-visible gap-1 hide-scrollbar">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-[13px] font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.key
                  ? "bg-[var(--color-surface)] text-[var(--color-brand)]"
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </Card>

        {/* Content Area */}
        <div className="md:col-span-3 space-y-6">
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <Card className="p-6">
              <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-5">
                Profile Information
              </h3>
              <div className="flex items-center gap-5 mb-6">
                <div className="h-16 w-16 rounded-full bg-[var(--color-brand)]/10 border-2 border-[var(--color-brand)] flex items-center justify-center text-xl font-bold text-[var(--color-brand)]">
                  {settings.fullName.charAt(0)}
                </div>
                <div>
                  <Button variant="outline" size="sm">Change Avatar</Button>
                  <p className="text-[11px] text-[var(--color-text-secondary)] mt-2">
                    JPG, GIF or PNG. 1MB max.
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Full Name</label>
                  <Input
                    value={settings.fullName}
                    onChange={(e) => update("fullName", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Email Address</label>
                  <Input
                    type="email"
                    value={settings.email}
                    disabled
                    className="bg-[var(--color-surface)] opacity-70"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Role</label>
                  <Input
                    value={settings.role}
                    disabled
                    className="bg-[var(--color-surface)] opacity-70"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSave} className="gap-2">
                  <Save className="h-4 w-4" /> Save Profile
                </Button>
              </div>
            </Card>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <Card className="p-6">
              <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-5">
                Notification Preferences
              </h3>
              <div className="space-y-4 divide-y divide-[var(--color-border)]">
                {[
                  { key: "emailAlerts", label: "Email Alerts", desc: "Receive emails when quotation statuses change." },
                  { key: "pushNotifications", label: "Push Notifications", desc: "Show desktop notifications for important events." },
                  { key: "weeklyDigest", label: "Weekly Digest", desc: "Receive a weekly summary of procurement activities." },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between pt-4 first:pt-0">
                    <div>
                      <p className="text-[14px] font-medium text-[var(--color-text-primary)]">{label}</p>
                      <p className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">{desc}</p>
                    </div>
                    <button
                      onClick={() => update(key as keyof typeof settings, !settings[key as keyof typeof settings])}
                      className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 focus:outline-none ${
                        settings[key as keyof typeof settings] ? "bg-[var(--color-brand)]" : "bg-[var(--color-border)]"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          settings[key as keyof typeof settings] ? "translate-x-4.5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSave}>Save Preferences</Button>
              </div>
            </Card>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <Card className="p-6">
              <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-5">
                Change Password
              </h3>
              <div className="space-y-5 max-w-md">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Current Password</label>
                  <Input
                    type="password"
                    value={settings.currentPassword}
                    onChange={(e) => update("currentPassword", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">New Password</label>
                  <Input
                    type="password"
                    value={settings.newPassword}
                    onChange={(e) => update("newPassword", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Confirm New Password</label>
                  <Input
                    type="password"
                    value={settings.confirmPassword}
                    onChange={(e) => update("confirmPassword", e.target.value)}
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-start">
                <Button onClick={handleSave}>Update Password</Button>
              </div>
            </Card>
          )}

          {/* System Tab */}
          {activeTab === "system" && (
            <Card className="p-6">
              <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)] mb-5">
                System Preferences
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Theme</label>
                  <ThemeSelect />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Company Name</label>
                  <Input
                    value={settings.companyName}
                    onChange={(e) => update("companyName", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Currency</label>
                  <select
                    value={settings.currency}
                    onChange={(e) => update("currency", e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[var(--color-background)] border border-[var(--color-border)] rounded-[var(--radius-sm)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30 text-[var(--color-text-primary)]"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Date Format</label>
                  <select
                    value={settings.dateFormat}
                    onChange={(e) => update("dateFormat", e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[var(--color-background)] border border-[var(--color-border)] rounded-[var(--radius-sm)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30 text-[var(--color-text-primary)]"
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Time Zone</label>
                  <select
                    value={settings.timeZone}
                    onChange={(e) => update("timeZone", e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[var(--color-background)] border border-[var(--color-border)] rounded-[var(--radius-sm)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30 text-[var(--color-text-primary)]"
                  >
                    <option value="America/New_York">Eastern Time (ET)</option>
                    <option value="America/Chicago">Central Time (CT)</option>
                    <option value="America/Denver">Mountain Time (MT)</option>
                    <option value="America/Los_Angeles">Pacific Time (PT)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSave}>Save System Settings</Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

function ThemeSelect() {
  const { theme, setTheme } = require("@/lib/theme-context").useTheme();
  return (
    <select
      value={theme}
      onChange={(e) => setTheme(e.target.value as "light" | "dark" | "system")}
      className="w-full px-3 py-2 text-sm bg-[var(--color-background)] border border-[var(--color-border)] rounded-[var(--radius-sm)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30 text-[var(--color-text-primary)]"
    >
      <option value="system">System Default</option>
      <option value="light">Light Theme</option>
      <option value="dark">Dark Theme</option>
    </select>
  );
}
