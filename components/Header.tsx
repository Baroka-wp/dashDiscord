
import React from 'react';

interface HeaderProps {
  title: string;
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-10 p-6 border-b border-gray-700">
      <h1 className="text-2xl font-bold text-white">{title}</h1>
    </header>
  );
};

export default Header;
