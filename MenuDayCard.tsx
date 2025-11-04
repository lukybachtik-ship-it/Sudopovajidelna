import React, { useState } from 'react';
import { DayMenu } from '../types';
import { ChevronDown, SoupIcon, MealIcon } from './Icons';

interface MenuDayCardProps {
  dayName: string;
  dayMenu: DayMenu;
  defaultOpen?: boolean;
}

const MenuItem: React.FC<{ item: { name: string, description?: string, price?: number } }> = ({ item }) => (
  <li className="flex items-start gap-4 py-3">
    <MealIcon className="w-6 h-6 text-gray-400 flex-shrink-0 mt-1" />
    <div className="flex-grow">
      <p className="font-medium text-gray-800">{item.name}</p>
      {item.description && <p className="text-sm text-gray-500">{item.description}</p>}
    </div>
    {item.price && <p className="font-semibold text-gray-900 whitespace-nowrap">{item.price} Kč</p>}
  </li>
);

export const MenuDayCard: React.FC<MenuDayCardProps> = ({ dayName, dayMenu, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-4 bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-inset"
        aria-expanded={isOpen}
      >
        <h2 className="text-xl font-bold text-gray-800">{dayName}</h2>
        <ChevronDown className={`w-6 h-6 text-gray-500 transition-transform duration-300 ${isOpen ? 'transform rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="p-4 border-t border-gray-200">
          {dayMenu.notes ? (
            <p className="text-center font-semibold text-gray-500 py-4">{dayMenu.notes}</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {(dayMenu.soups || []).map((soup, index) => (
                <li key={`soup-${index}`} className="flex items-start gap-4 py-3 border-b-2 border-dashed border-gray-200 mb-2">
                   <SoupIcon className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                   <div className="flex-grow">
                     <p className="font-medium text-gray-800">{soup.name}</p>
                     {soup.description && <p className="text-sm text-gray-500">{soup.description}</p>}
                   </div>
                   {soup.price && <p className="font-semibold text-gray-900 whitespace-nowrap">{soup.price} Kč</p>}
                </li>
              ))}
              {(dayMenu.main_courses || []).map((item, index) => (
                <MenuItem key={index} item={item} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};