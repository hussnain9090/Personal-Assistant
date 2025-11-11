
import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { supabase } from '../supabaseClient';
import { Message, Role } from '../types';
import LoadingSpinner from './LoadingSpinner';

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const getSessionAndHistory = async () => {
      setLoading(true);
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        
        if (session) {
          const id = session.user.id;
          setUserId(id);
          await fetchHistory(id);
        }
      } catch (error: any) {
        setError('Failed to initialize chat session.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    getSessionAndHistory();
  }, []);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const fetchHistory = async (uid: string) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('role, content')
        .eq('user_id', uid)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      
      if (data) {
        setMessages(data as Message[]);
      }
    } catch (error: any) {
      setError('Failed to fetch chat history.');
      console.error(error);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !userId || loading) return;

    const userMessage: Message = { role: Role.USER, content: input };
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: currentInput, user_id: userId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'The server returned an error.');
      }

      const data = await response.json();
      const modelMessage: Message = { role: Role.MODEL, content: data.reply };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      // Revert optimistic UI update on failure
      setMessages(prev => prev.filter(msg => msg !== userMessage));
      setInput(currentInput); // Restore input for user to retry
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto">
      <div className="flex-grow p-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === Role.USER ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-lg px-4 py-2 rounded-lg shadow ${
                  msg.role === Role.USER
                    ? 'bg-pink-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                }`}
              >
                {/* A simple way to render newlines */}
                {msg.content.split('\n').map((line, i) => <p key={i}>{line}</p>)}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
               <div className="bg-gray-200 dark:bg-gray-700 rounded-lg p-2 shadow">
                 <div className="animate-pulse flex space-x-2">
                    <div className="rounded-full bg-gray-400 h-2 w-2"></div>
                    <div className="rounded-full bg-gray-400 h-2 w-2"></div>
                    <div className="rounded-full bg-gray-400 h-2 w-2"></div>
                 </div>
               </div>
            </div>
          )}
          {error && <p className="text-red-500 text-center py-2">{error}</p>}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-grow w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-pink-500 focus:border-pink-500 sm:text-sm"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-pink-600 hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
