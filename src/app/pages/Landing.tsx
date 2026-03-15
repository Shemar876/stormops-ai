import { Link } from 'react-router';
import {
  Camera,
  ChevronRight,
  Cloud,
  MapPin,
  Shield,
  Truck,
  AlertTriangle,
  Wrench,
  Bell,
} from 'lucide-react';
import { Button } from '../components/ui/button';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white">
      <nav className="border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="font-bold text-lg">StormOps AI Jamaica</div>
              <div className="text-xs text-cyan-400">Real-time disaster intelligence and route planning</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login"><Button variant="ghost" className="text-white hover:text-cyan-400">Sign In</Button></Link>
            <Link to="/dashboard"><Button className="bg-cyan-600 hover:bg-cyan-700 text-white">Open dashboard</Button></Link>
          </div>
        </div>
      </nav>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full mb-6 text-cyan-300 text-sm font-medium">
            <Bell className="w-4 h-4" /> Live mapping, precision codes, and route decisions in one place
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Detect damage.<br />
            Visualize routes.<br />
            <span className="text-cyan-400">Dispatch smarter.</span>
          </h1>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto mb-8">
            A demo-ready platform for Jamaica that combines incident reporting, precision-coded mapping, optional what3words reference links, route planning,
            and equipment recommendations for faster disaster response.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/dashboard">
              <Button size="lg" className="bg-cyan-600 hover:bg-cyan-700 text-white text-lg px-8 py-6">
                View Live Dashboard <ChevronRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/dashboard/report">
              <Button size="lg" variant="outline" className="border-amber-500 text-amber-400 hover:bg-amber-500/10 text-lg px-8 py-6">
                <Bell className="mr-2 w-5 h-5" /> Report Incident
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-12 text-left">
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-cyan-400">Live</div>
              <div className="text-sm text-slate-400">Interactive island map</div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-amber-400">Real</div>
              <div className="text-sm text-slate-400">Photo/video evidence</div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-400">Route</div>
              <div className="text-sm text-slate-400">Line visualization + Google Maps handoff</div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-400">AI</div>
              <div className="text-sm text-slate-400">Image-assisted + rule-based decisions</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-800/30">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6">
            <Cloud className="w-8 h-8 text-cyan-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Operational awareness</h3>
            <p className="text-slate-400">See blocked roads, bridge damage, flooding reports, and SOS locations together.</p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6">
            <MapPin className="w-8 h-8 text-green-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Map-click reporting</h3>
            <p className="text-slate-400">Citizens and responders can place exact incident pins directly on the map.</p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6">
            <Truck className="w-8 h-8 text-amber-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Route planner</h3>
            <p className="text-slate-400">Visualize live route lines, compare them with road blockages, and hand off to Google Maps.</p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-6">
            <Wrench className="w-8 h-8 text-purple-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Equipment AI</h3>
            <p className="text-slate-400">Use uploaded images plus rules-based recommendations to decide what equipment to deploy and where to send it.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
