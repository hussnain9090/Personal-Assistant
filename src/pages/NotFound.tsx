import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="flex flex-col justify-center items-center h-full text-center p-4">
      <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600">404</h1>
      <p className="text-xl mt-4 text-gray-700 dark:text-gray-300">Page Not Found</p>
      <p className="mt-2 text-gray-500 dark:text-gray-400 max-w-sm">
        Sorry, the page you are looking for could not be found. It might have been removed or is temporarily unavailable.
      </p>
      <Link
        to="/"
        className="mt-8 px-6 py-2 text-white font-semibold bg-pink-600 rounded-lg hover:bg-pink-700 transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
      >
        Go Back Home
      </Link>
    </div>
  );
};

export default NotFound;