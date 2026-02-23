"use client";

import { useState } from "react";

interface LoginSecurityModalProps {
  onClose: () => void;
  walletAddress?: string;
}

type Section = "overview" | "email" | "password" | "delete";

export default function LoginSecurityModal({ onClose, walletAddress }: LoginSecurityModalProps) {
  const [section, setSection] = useState<Section>("overview");

  // Email form state
  const [newEmail, setNewEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Delete account state
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function handleEmailChange(e: React.FormEvent) {
    e.preventDefault();
    setEmailError(null);
    setEmailStatus(null);
    if (!newEmail || !confirmEmail) return setEmailError("Please fill in all fields.");
    if (newEmail !== confirmEmail) return setEmailError("Emails do not match.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) return setEmailError("Please enter a valid email address.");
    // TODO: wire up to your backend
    setEmailStatus("Email updated successfully!");
    setNewEmail("");
    setConfirmEmail("");
  }

  function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordStatus(null);
    if (!currentPassword || !newPassword || !confirmPassword) return setPasswordError("Please fill in all fields.");
    if (newPassword !== confirmPassword) return setPasswordError("Passwords do not match.");
    if (newPassword.length < 8) return setPasswordError("Password must be at least 8 characters.");
    // TODO: wire up to your backend
    setPasswordStatus("Password updated successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  function handleDeleteAccount(e: React.FormEvent) {
    e.preventDefault();
    setDeleteError(null);
    if (deleteConfirm !== "DELETE") return setDeleteError('Type "DELETE" to confirm.');
    // TODO: wire up to your backend
    alert("Account deletion requested. You will receive a confirmation email.");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            {section !== "overview" && (
              <button
                onClick={() => {
                  setSection("overview");
                  setEmailError(null);
                  setEmailStatus(null);
                  setPasswordError(null);
                  setPasswordStatus(null);
                  setDeleteError(null);
                }}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            <h2 className="text-white font-semibold text-lg">
              {section === "overview" && "Login & Security"}
              {section === "email" && "Change Email"}
              {section === "password" && "Change Password"}
              {section === "delete" && "Delete Account"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">

          {/* Overview */}
          {section === "overview" && (
            <div className="space-y-3">
              {/* Wallet info */}
              {walletAddress && (
                <div className="bg-gray-800/60 rounded-xl px-4 py-3 mb-5">
                  <p className="text-gray-400 text-xs mb-1">Connected Wallet</p>
                  <p className="text-white text-sm font-mono break-all">{walletAddress}</p>
                </div>
              )}

              <button
                onClick={() => setSection("email")}
                className="w-full flex items-center justify-between group bg-gray-800/40 hover:bg-gray-800 border border-gray-700/50 rounded-xl px-4 py-4 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="text-white text-sm font-medium">Change Email</p>
                    <p className="text-gray-400 text-xs">Update your account email address</p>
                  </div>
                </div>
                <svg className="w-4 h-4 text-gray-500 group-hover:text-gray-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => setSection("password")}
                className="w-full flex items-center justify-between group bg-gray-800/40 hover:bg-gray-800 border border-gray-700/50 rounded-xl px-4 py-4 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="text-white text-sm font-medium">Change Password</p>
                    <p className="text-gray-400 text-xs">Update your account password</p>
                  </div>
                </div>
                <svg className="w-4 h-4 text-gray-500 group-hover:text-gray-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>

              <button
                onClick={() => setSection("delete")}
                className="w-full flex items-center justify-between group bg-red-950/20 hover:bg-red-950/40 border border-red-900/40 rounded-xl px-4 py-4 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-red-500/20 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="text-red-400 text-sm font-medium">Delete Account</p>
                    <p className="text-gray-400 text-xs">Permanently remove your account</p>
                  </div>
                </div>
                <svg className="w-4 h-4 text-gray-500 group-hover:text-red-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          {/* Change Email */}
          {section === "email" && (
            <form onSubmit={handleEmailChange} className="space-y-4">
              <p className="text-gray-400 text-sm">Enter your new email address below. A verification may be sent to confirm the change.</p>
              <div>
                <label className="block text-gray-300 text-sm mb-1.5">New Email Address</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-1.5">Confirm New Email</label>
                <input
                  type="email"
                  value={confirmEmail}
                  onChange={(e) => setConfirmEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              {emailError && <p className="text-red-400 text-sm">{emailError}</p>}
              {emailStatus && <p className="text-green-400 text-sm">{emailStatus}</p>}
              <button
                type="submit"
                className="w-full rounded-xl py-2.5 text-sm font-medium text-white transition-colors"
                style={{ backgroundColor: "rgb(0, 56, 223)" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgb(0, 46, 203)")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "rgb(0, 56, 223)")}
              >
                Update Email
              </button>
            </form>
          )}

          {/* Change Password */}
          {section === "password" && (
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <p className="text-gray-400 text-sm">Choose a strong password that you don't use elsewhere.</p>
              <div>
                <label className="block text-gray-300 text-sm mb-1.5">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-1.5">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
              {passwordError && <p className="text-red-400 text-sm">{passwordError}</p>}
              {passwordStatus && <p className="text-green-400 text-sm">{passwordStatus}</p>}
              <button
                type="submit"
                className="w-full rounded-xl py-2.5 text-sm font-medium text-white transition-colors"
                style={{ backgroundColor: "rgb(0, 56, 223)" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgb(0, 46, 203)")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "rgb(0, 56, 223)")}
              >
                Update Password
              </button>
            </form>
          )}

          {/* Delete Account */}
          {section === "delete" && (
            <form onSubmit={handleDeleteAccount} className="space-y-4">
              <div className="bg-red-950/30 border border-red-900/40 rounded-xl px-4 py-3">
                <p className="text-red-400 text-sm font-medium mb-1">⚠ This action is irreversible</p>
                <p className="text-gray-400 text-sm">Deleting your account will permanently remove all your data, portfolio history, and preferences. This cannot be undone.</p>
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-1.5">
                  Type <span className="text-red-400 font-mono font-bold">DELETE</span> to confirm
                </label>
                <input
                  type="text"
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                  placeholder="DELETE"
                  className="w-full bg-gray-800 border border-red-900/50 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
              {deleteError && <p className="text-red-400 text-sm">{deleteError}</p>}
              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 rounded-xl py-2.5 text-sm font-medium text-white transition-colors"
              >
                Delete My Account
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
