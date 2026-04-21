"use client";

import React, { useState, useEffect } from 'react';

type Message = { id: string; content: string; sender: string };

export default function MessagingSidebar({ threadId }: { threadId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Fetch initial messages on load
  useEffect(() => {
    fetch(`/api/messaging?threadId=${threadId}`)
      .then(res => res.json())
      .then(data => {
        if (data.messages) setMessages(data.messages);
      })
      .catch(console.error);
  }, [threadId]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessage: Message = {
      id: `temp-${Date.now()}`,
      content: input,
      sender: 'patient',
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput('');
    setIsSending(true);

    try {
      const response = await fetch('/api/messaging', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId, content: newMessage.content, sender: 'patient' }),
      });

      if (!response.ok) throw new Error('Failed to send');
      
      const responseData = await response.json();
      
      if (responseData.data) {
        setMessages((prev) => prev.map(m => m.id === newMessage.id ? responseData.data : m));
      }
    } catch (error) {
      // Rollback on error
      setMessages((prev) => prev.filter(m => m.id !== newMessage.id));
      alert('Message failed to send. Please try again.');
      setInput(newMessage.content); // Restore draft
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-lg flex flex-col h-80 overflow-hidden mt-6">
      <div className="p-3 bg-zinc-800 border-b border-zinc-700">
        <h3 className="font-semibold text-white text-sm">Message your Clinic</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-zinc-950">
        {messages.length === 0 && (
          <p className="text-xs text-zinc-500 text-center mt-10">No messages yet. Ask your dentist a question!</p>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'patient' ? 'justify-end' : 'justify-start'}`}>
            <div className={`px-3 py-2 rounded-lg max-w-[80%] text-sm ${msg.sender === 'patient' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-200'}`}>
              {msg.content}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="p-3 border-t border-zinc-800 bg-zinc-900 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-zinc-950 border border-zinc-700 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
          disabled={isSending}
        />
        <button 
          type="submit" 
          disabled={!input.trim() || isSending} 
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 transition-opacity"
        >
          Send
        </button>
      </form>
    </div>
  );
}