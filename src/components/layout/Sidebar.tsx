import { NavLink } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  Users,
  FileText,
  Building2,
  Activity,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getRegelingen } from '@/lib/regelingen';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Matches', href: '/matches', icon: Users },
  { name: 'Regelingen', href: '/regelingen', icon: FileText },
  { name: 'Bedrijven', href: '/bedrijven', icon: Building2 },
  { name: 'Verstrekkers', href: '/verstrekkers', icon: Building2 },
  { name: 'Activity Logs', href: '/activity-logs', icon: Activity },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const queryClient = useQueryClient();

  const handlePrefetchRegelingen = () => {
    // Prefetch regelingen data wanneer gebruiker over link hover
    queryClient.prefetchQuery({
      queryKey: ['regelingen'],
      queryFn: getRegelingen,
      staleTime: 5 * 60 * 1000,
    });
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-64 bg-white border-r border-gray-200 transition-transform duration-300 lg:translate-x-0 lg:static',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-24 items-center justify-between border-b border-gray-200 px-6">
            <div className="flex items-center gap-3">
              <img 
                src="/assets/logo.svg" 
                alt="SubsidieBuddy Logo" 
                className="h-16 w-16 rounded-lg border-2 border-[#fcc4b0] shadow-sm"
              />
              <h1 className="text-lg font-bold uppercase">
                <span className="text-gray-600">SUBSIDIE</span>
                <span className="text-gray-400">BUDDY</span>
              </h1>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-3 py-4">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => onClose()}
                onMouseEnter={() => {
                  // Prefetch regelingen data bij hover op Regelingen link
                  if (item.href === '/regelingen') {
                    handlePrefetchRegelingen();
                  }
                }}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-white bg-[#f58a76]'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  )
                }
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div className="border-t border-gray-200 p-4">
            <p className="text-xs text-gray-500 text-center">
              Admin Panel v1.0
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

