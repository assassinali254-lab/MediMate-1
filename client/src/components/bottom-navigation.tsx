import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { 
  Home, 
  Plus, 
  Search, 
  BarChart3, 
  Settings 
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/add-medicine', label: 'Add', icon: Plus },
  { path: '/identify', label: 'Identify', icon: Search },
  { path: '/history', label: 'History', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function BottomNavigation() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-2">
      <div className="flex items-center justify-around">
        {navItems.map(({ path, label, icon: Icon }) => {
          const isActive = location === path;
          return (
            <Link key={path} href={path}>
              <button 
                className={cn(
                  "flex flex-col items-center py-2 px-3 transition-colors duration-200",
                  isActive 
                    ? "text-primary" 
                    : "text-gray-600 dark:text-gray-400 hover:text-primary"
                )}
                data-testid={`button-nav-${label.toLowerCase()}`}
              >
                <Icon className="w-6 h-6 mb-1" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
