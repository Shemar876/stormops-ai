import { Link, useNavigate } from 'react-router';
import { Shield, AlertTriangle, Fingerprint } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useState } from 'react';

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      <div className="relative w-full max-w-md">
        {/* Emergency Access Banner */}
        <div className="mb-6 bg-red-600/10 border border-red-600/30 rounded-lg p-3 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-red-400">Emergency Access Available</div>
            <div className="text-xs text-red-300/80">For urgent SOS reporting, click "Emergency Access" below</div>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-2xl shadow-2xl p-8">
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">StormOps AI Jamaica</h1>
            <p className="text-sm text-slate-400">National Disaster Intelligence Platform</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <Label htmlFor="role" className="text-slate-300 mb-2 block">Access Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="bg-slate-900/50 border-slate-600 text-white">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="citizen">Citizen / Community Member</SelectItem>
                  <SelectItem value="responder">Emergency Responder (ODPEM/JDF)</SelectItem>
                  <SelectItem value="nwa">National Works Agency</SelectItem>
                  <SelectItem value="farmer">Farmer / Agricultural Officer</SelectItem>
                  <SelectItem value="admin">System Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="email" className="text-slate-300 mb-2 block">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@gov.jm"
                className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
                required
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-slate-300 mb-2 block">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                className="bg-slate-900/50 border-slate-600 text-white placeholder:text-slate-500"
                required
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
                <input type="checkbox" className="rounded border-slate-600" />
                Remember me
              </label>
              <a href="#" className="text-cyan-400 hover:text-cyan-300">Forgot password?</a>
            </div>

            <Button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white py-6 text-base">
              Sign In Securely
            </Button>
          </form>

          {/* Biometric Option */}
          <div className="mt-6 pt-6 border-t border-slate-700">
            <Button variant="outline" className="w-full border-slate-600 text-slate-300 hover:bg-slate-700/50">
              <Fingerprint className="w-5 h-5 mr-2" />
              Sign in with Biometric
            </Button>
          </div>

          {/* Emergency Access */}
          <div className="mt-4">
            <Link to="/dashboard/report">
              <Button variant="outline" className="w-full border-amber-600 text-amber-400 hover:bg-amber-600/10">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Emergency Access (No Login Required)
              </Button>
            </Link>
          </div>

          {/* Footer Links */}
          <div className="mt-6 text-center text-sm text-slate-400">
            Don't have an account?{' '}
            <a href="#" className="text-cyan-400 hover:text-cyan-300 font-medium">Request Access</a>
          </div>

          <div className="mt-4 text-xs text-center text-slate-500">
            This is a secure government platform. All access is logged and monitored.
          </div>
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-slate-400 hover:text-cyan-400">
            ← Back to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
