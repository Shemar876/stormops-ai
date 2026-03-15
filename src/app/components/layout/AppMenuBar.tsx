import { Link, useLocation } from 'react-router';
import { ChevronDown, Home, LayoutDashboard, MapPinned, Route, Shield, Wrench } from 'lucide-react';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/dashboard/report', label: 'Report Incident', icon: MapPinned },
  { to: '/dashboard/logistics', label: 'Route Planner', icon: Route },
  { to: '/dashboard/equipment', label: 'Equipment AI', icon: Wrench },
];

export default function AppMenuBar() {
  const location = useLocation();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="border-slate-700 text-slate-200 bg-slate-900/70">
            <Shield className="mr-2 h-4 w-4" /> Operations <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="border-slate-700 bg-slate-900 text-slate-100">
          <DropdownMenuLabel>Core pages</DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-slate-700" />
          {links.map(({ to, label, icon: Icon }) => (
            <DropdownMenuItem key={to} asChild className="focus:bg-slate-800 focus:text-white">
              <Link to={to} className="flex w-full items-center gap-2">
                <Icon className="h-4 w-4" />
                <span>{label}</span>
                {location.pathname === to && <span className="ml-auto text-[10px] uppercase tracking-wide text-cyan-300">Open</span>}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="hidden md:flex items-center gap-2">
        {links.map(({ to, label }) => (
          <Link key={to} to={to}>
            <Button
              variant="ghost"
              className={location.pathname === to ? 'bg-cyan-600/15 text-cyan-300 hover:bg-cyan-600/20' : 'text-slate-300 hover:text-white hover:bg-slate-800'}
            >
              {label}
            </Button>
          </Link>
        ))}
      </div>

      <Link to="/">
        <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-800">
          <Home className="mr-2 h-4 w-4" /> Home
        </Button>
      </Link>
    </div>
  );
}
