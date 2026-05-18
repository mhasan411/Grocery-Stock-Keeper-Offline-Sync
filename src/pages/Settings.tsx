import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getSettings, saveSettings } from "@/db";
import type { AppSettings } from "@/types";

export function Settings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const s = await getSettings();
      setSettings(s);
    } catch (e) {
      console.error("Settings load error:", e);
    } finally {
      setLoading(false);
    }
  }

  async function toggleHostMode() {
    if (!settings) return;
    const updated = { ...settings, isHost: !settings.isHost };
    const saved = await saveSettings(updated);
    setSettings(saved);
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
          <div>
            <h1 className="text-lg font-semibold">{settings?.deviceName ?? "আমার দোকান"}</h1>
            <p className="text-teal-200 text-sm mt-0.5">{settings?.userName ?? "Manager"}</p>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full font-medium ${
            settings?.isHost ? "bg-white/20 text-white" : "bg-orange-400/80 text-white"
          }`}>
            {settings?.isHost ? "হোস্ট" : "ক্লায়েন্ট"}
          </span>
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

        {/* Data */}
        <SettingsGroup title="ডাটা ম্যানেজমেন্ট" icon="fa-database">
          <SettingsItem
            label="ব্যাকআপ"
            value="শেষ: আজ"
            icon="fa-cloud-arrow-up"
            onClick={() => {}}
          />
          <SettingsItem
            label="স্টোরেজ"
            value="ক্যালকুলেট করুন"
            icon="fa-hard-drive"
            onClick={() => {}}
          />
          <SettingsItem
            label="ডাটা এক্সপোর্ট"
            value="CSV / JSON"
            icon="fa-file-export"
            onClick={() => {}}
          />
        </SettingsGroup>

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
