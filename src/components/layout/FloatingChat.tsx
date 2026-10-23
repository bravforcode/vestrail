import React, { useState } from 'react';
import { ChatIcon, CloseIcon } from '../common/Icons';

export const FloatingChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="floating-chat-container">
      {isOpen && (
        <div className="floating-chat-panel" role="dialog" aria-label="Support Chat">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-heading)' }}>
              Vestrail Assistant
            </span>
            <button
              type="button"
              className="btn btn-icon btn-secondary btn-sm"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat window"
            >
              <CloseIcon size={12} />
            </button>
          </div>
          <p className="floating-chat-text">Chat is not available in this build.</p>
        </div>
      )}

      <button
        type="button"
        className="floating-chat-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle assistant chat"
        aria-expanded={isOpen}
      >
        <ChatIcon size={22} />
      </button>
    </div>
  );
};
