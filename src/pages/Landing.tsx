// Fix: Implemented the Landing page component.
import React from 'react';
import { Link } from 'react-router-dom';

const Landing: React.FC = () => {
  return (
    <div className="flex flex-col justify-center items-center h-full text-center p-4 bg-pink-50 dark:bg-gray-900">
      <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600">
        Welcome to NexusChat
      </h1>
      <p className="mt-4 text-lg text-gray-700 dark:text-gray-300 max-w-2xl">
        An intelligent chat application powered by Google's Gemini API.
        Sign up or log in to start your conversation with a powerful AI assistant.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row gap-4">
        <Link
          to="/login"
          className="px-8 py-3 text-lg font-semibold text-white bg-pink-600 rounded-lg hover:bg-pink-700 transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
        >
          Login
        </Link>
        <Link
          to="/signup"
          className="px-8 py-3 text-lg font-semibold text-pink-600 bg-transparent border-2 border-pink-600 rounded-lg hover:bg-pink-100 dark:hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
};

export default Landing;