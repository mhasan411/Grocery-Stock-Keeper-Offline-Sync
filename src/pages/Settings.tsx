import { useState, useEffect, useRef } from "react";
import { getSettings, saveSettings, getAllUsers, saveUser, deleteUser } from "@/db";
import type { AppSettings, AppUser } from "@/types";
import { createBackup, restoreBackup } from "@/lib/backup";
import { exportProductsCSV, exportPurchasesCSV } from "@/lib/export";

export function Settings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [deviceNameInput, setDeviceNameInput] = useState("");
  const [userNameInput, setUserNameInput] = useState("");
  const [users, setUsers] = useState<AppUser[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserRole, setNewUserRole] = useState<"manager" | "cashier">("cashier");
  const [restoreMsg, setRestoreMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [s, u] = await Promise.all([getSettings(), getAllUsers()]);
      setSettings(s);
      setUsers(u);
      setDeviceNameInput(s.deviceName);
      setUserNameInput(s.userName);
    } catch (e) {
      console.error("Settings load error:", e);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveDeviceName() {
    if (!settings) return;
    const updated = { ...settings, deviceName: deviceNameInput, userName: userNameInput };
    const saved = await saveSettings(updated);
    setSettings(saved);
    setEditingName(false);
  }

  async function toggleHostMode() {
    if (!settings) return;
    const updated = { ...settings, isHost: !settings.isHost };
    const saved = await saveSettings(updated);
    setSettings(saved);
  }

  async function handleAddUser() {
    if (!newUserName.trim()) return;
    await saveUser({
      name: newUserName.trim(),
      role: newUserRole,
      active: true,
      permissions: {
        canAddProduct: newUserRole === "manager",
        canEditProduct: newUserRole === "manager",
        canDeleteProduct: newUserRole === "manager",
        canPurchase: true,
        canCount: true,
        canViewReports: newUserRole === "manager",
      },
    });
    setNewUserName("");
    setShowAddUser(false);
    const updated = await getAllUsers();
    setUsers(updated);
  }

  async function handleDeleteUser(id: string) {
    await deleteUser(id);
    const updated = await getAllUsers();
    setUsers(updated);
  }

  async function handleBackup() {
    try {
      await createBackup();
    } catch (e) {
      console.error("Backup error:", e);
    }
  }

  async function handleRestore(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await restoreBackup(file);
    setRestoreMsg(result.message);
    if (result.success) {
      await loadData();
    }
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Teal Header */}
      <div className="bg-brand rounded-b-3xl px-5 pt-8 pb-8 text-white">
        <div className="flex items-center justify-between">
          {editingName ? (
            <div className="flex-1 space-y-2">
              <input
                type="text"
                value={deviceNameInput}
                onChange={(e) => setDeviceNameInput(e.target.value)}
                className="w-full bg-white/20 rounded-lg px-3 py-2 text-white placeholder-teal-200 text-sm"
                placeholder="ডিভাইসের নাম"
              />
              <input
                type="text"
                value={userNameInput}
                onChange={(e) => setUserNameInput(e.target.value)}
                className="w-full bg-white/20 rounded-lg px-3 py-2 text-white placeholder-teal-200 text-sm"
                placeholder="ব্যবহারকারীর নাম"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSaveDeviceName}
                  className="text-xs bg-white/30 px-3 py-1.5 rounded-lg font-medium"
                >
                  সংরক্ষণ
                </button>
                <button
                  onClick={() => setEditingName(false)}
                  className="text-xs bg-white/10 px-3 py-1.5 rounded-lg"
                >
                  বাতিল
                </button>
              </div>
            </div>
          ) : (
            <div onClick={() => setEditingName(true)} className="cursor-pointer">
              <h1 className="text-lg font-semibold">{settings?.deviceName ?? "আমার দোকান"}</h1>
              <p className="text-teal-200 text-sm mt-0.5">{settings?.userName ?? "Manager"}</p>
              <p className="text-teal-300 text-[10px] mt-1">ট্যাপ করে এডিট করুন</p>
            </div>
          )}
          {!editingName && (
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${
              settings?.isHost ? "bg-white/20 text-white" : "bg-orange-400/80 text-white"
            }`}>
              {settings?.isHost ? "হোস্ট" : "ক্লায়েন্ট"}
            </span>
          )}
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-4 pb-6">
        {/* Connected Devices */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700">সংযুক্ত ডিভাইস</h3>
            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">0 সংযুক্ত</span>
          </div>
          <div className="text-center py-4">
            <i className="fa-solid fa-wifi text-2xl text-gray-300 mb-2"></i>
            <p className="text-sm text-gray-400">কোনো ডিভাইস সংযুক্ত নেই</p>
            <p className="text-xs text-gray-400 mt-1">সিঙ্ক শুরু করতে অন্য ডিভাইসে শেয়ার কোড দিন</p>
          </div>
        </div>

        {/* Sync Settings */}
        <SettingsGroup title="সিঙ্ক সেটিংস" icon="fa-sync">
          <SettingsToggle
            label="হোস্ট মোড"
            description="এই ডিভাইসকে মূল ডাটাবেজ হিসেবে ব্যবহার করুন"
            enabled={settings?.isHost ?? true}
            onToggle={toggleHostMode}
          />
          <SettingsItem
            label="শেয়ার কোড"
            value="তৈরি করুন"
            icon="fa-qrcode"
            onClick={() => {}}
          />
        </SettingsGroup>

        {/* User Management */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-users text-sm text-brand"></i>
              <h3 className="text-sm font-semibold text-gray-700">ব্যবহারকারী ম্যানেজমেন্ট</h3>
            </div>
            <button
              onClick={() => setShowAddUser(!showAddUser)}
              className="text-xs bg-brand/10 text-brand px-2.5 py-1 rounded-lg font-medium"
            >
              {showAddUser ? "বাতিল" : "+ যোগ করুন"}
            </button>
          </div>

          {showAddUser && (
            <div className="px-4 py-3 border-b border-gray-100 space-y-2 bg-gray-50">
              <input
                type="text"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                placeholder="ব্যবহারকারীর নাম"
              />
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as "manager" | "cashier")}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="manager">ম্যানেজার</option>
                <option value="cashier">ক্যাশিয়ার</option>
              </select>
              <button
                onClick={handleAddUser}
                className="w-full bg-brand text-white py-2 rounded-lg text-sm font-medium"
              >
                ব্যবহারকারী যোগ করুন
              </button>
            </div>
          )}

          <div className="divide-y divide-gray-50">
            {users.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm text-gray-400">কোনো ব্যবহারকারী নেই</p>
              </div>
            ) : (
              users.map((user) => (
                <div key={user._id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-700 font-medium">{user.name}</p>
                    <p className="text-xs text-gray-400">
                      {user.role === "manager" ? "ম্যানেজার" : "ক্যাশিয়ার"}
                      {!user.active && " • নিষ্ক্রিয়"}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteUser(user._id)}
                    className="text-red-400 text-xs px-2 py-1"
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* General */}
        <SettingsGroup title="সাধারণ" icon="fa-sliders">
          <SettingsItem
            label="ভাষা"
            value="বাংলা"
            icon="fa-language"
            onClick={() => {}}
          />
          <SettingsItem
            label="নোটিফিকেশন"
            value="চালু"
            icon="fa-bell"
            onClick={() => {}}
          />
        </SettingsGroup>

        {/* Data Management */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-2">
            <i className="fa-solid fa-database text-sm text-brand"></i>
            <h3 className="text-sm font-semibold text-gray-700">ডাটা ম্যানেজমেন্ট</h3>
          </div>
          <div className="p-4 space-y-3">
            <button
              onClick={handleBackup}
              className="w-full flex items-center gap-3 px-4 py-3 bg-brand/5 border border-brand/20 rounded-xl active:bg-brand/10"
            >
              <i className="fa-solid fa-cloud-arrow-down text-brand"></i>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-700">ব্যাকআপ ডাউনলোড</p>
                <p className="text-xs text-gray-400">সম্পূর্ণ ডাটা JSON ফাইলে সংরক্ষণ</p>
              </div>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-3 px-4 py-3 bg-orange-50 border border-orange-200 rounded-xl active:bg-orange-100"
            >
              <i className="fa-solid fa-cloud-arrow-up text-orange-500"></i>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-700">রিস্টোর</p>
                <p className="text-xs text-gray-400">ব্যাকআপ ফাইল থেকে ডাটা পুনরুদ্ধার</p>
              </div>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleRestore}
              className="hidden"
            />

            {restoreMsg && (
              <p className="text-xs text-center text-gray-600 bg-gray-50 rounded-lg py-2 px-3">
                {restoreMsg}
              </p>
            )}

            <button
              onClick={exportProductsCSV}
              className="w-full flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-xl active:bg-green-100"
            >
              <i className="fa-solid fa-file-csv text-green-600"></i>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-700">CSV এক্সপোর্ট (পণ্য)</p>
                <p className="text-xs text-gray-400">সকল পণ্যের তালিকা CSV ফাইলে</p>
              </div>
            </button>

            <button
              onClick={exportPurchasesCSV}
              className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl active:bg-blue-100"
            >
              <i className="fa-solid fa-file-csv text-blue-600"></i>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-700">CSV এক্সপোর্ট (ক্রয়)</p>
                <p className="text-xs text-gray-400">সকল ক্রয়ের তালিকা CSV ফাইলে</p>
              </div>
            </button>
          </div>
        </div>

        {/* App Version */}
        <div className="text-center pt-4">
          <p className="text-xs text-gray-400">Grocery Stock Keeper v1.0.0</p>
          <p className="text-xs text-gray-300 mt-0.5">অফলাইন-ফার্স্ট PWA</p>
        </div>
      </div>
    </div>
  );
}

// Sub-components

function SettingsGroup({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-2">
        <i className={`fa-solid ${icon} text-sm text-brand`}></i>
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      </div>
      <div className="divide-y divide-gray-50">{children}</div>
    </div>
  );
}

function SettingsItem({
  label,
  value,
  icon,
  onClick,
}: {
  label: string;
  value: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="w-full px-4 py-3.5 flex items-center justify-between active:bg-gray-50">
      <div className="flex items-center gap-3">
        <i className={`fa-solid ${icon} text-sm text-gray-400 w-5 text-center`}></i>
        <span className="text-sm text-gray-700">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400">{value}</span>
        <i className="fa-solid fa-chevron-right text-xs text-gray-300"></i>
      </div>
    </button>
  );
}

function SettingsToggle({
  label,
  description,
  enabled,
  onToggle,
}: {
  label: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="px-4 py-3.5 flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-700">{label}</p>
        <p className="text-xs text-gray-400 mt-0.5">{description}</p>
      </div>
      <button
        onClick={onToggle}
        className={`w-11 h-6 rounded-full relative transition-colors ${
          enabled ? "bg-brand" : "bg-gray-300"
        }`}
      >
        <div
          className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm ${
            enabled ? "translate-x-5.5 right-0.5" : "left-0.5"
          }`}
        ></div>
      </button>
    </div>
  );
}
