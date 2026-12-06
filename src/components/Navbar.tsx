'tsx' // marker
import React from 'react';

interface NavbarProps {
  userEmail: string | null;
  onLogout: () => void;
}

export default function Navbar({ userEmail, onLogout }: NavbarProps) {
  return (
    <header className="border-b bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <span className="text-2xl font-black text-indigo-600 tracking-tight">DocForge</span>
          <span className="text-xs bg-indigo-100 text-indigo-800 font-semibold px-2 py-0.5 rounded">AI Generator</span>
        </div>
        {userEmail && (
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 font-medium">{userEmail}</span>
            <button
              onClick={onLogout}
              className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md font-medium transition"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
