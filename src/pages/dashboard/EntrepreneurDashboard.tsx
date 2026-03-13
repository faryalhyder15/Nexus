import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Bell, Calendar, TrendingUp, AlertCircle, PlusCircle, Clock, ArrowRight, Wallet } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { CollaborationRequestCard } from '../../components/collaboration/CollaborationRequestCard';
import { InvestorCard } from '../../components/investor/InvestorCard';
import { WalletBalanceWidget } from '../../components/dashboard/WalletBalanceWidget';
import { GuidedTour, TourTriggerButton } from '../../components/ui/Guidedtour';
import { useAuth } from '../../context/AuthContext';
import { CollaborationRequest } from '../../types';
import { getRequestsForEntrepreneur } from '../../data/collaborationRequests';
import { investors } from '../../data/users';
import useEvents, { CalendarEvent } from '../../hooks/useEvents';

// ── Helper ────────────────────────────────────────────────────────────────────
function formatDisplay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function daysUntil(iso: string): string {
  const diff = new Date(iso).getTime() - Date.now();
  const days = Math.ceil(diff / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

// ── Component ──────────────────────────────────────────────────────────────────
export const EntrepreneurDashboard: React.FC = () => {
  const { user } = useAuth();
  const [collaborationRequests, setCollaborationRequests] = useState<CollaborationRequest[]>([]);
  const [recommendedInvestors] = useState(investors.slice(0, 3));
  const [tourOpen, setTourOpen] = useState(false);
  const { confirmedEvents, pendingEvents } = useEvents();

  useEffect(() => {
    if (user) {
      const requests = getRequestsForEntrepreneur(user.id);
      setCollaborationRequests(requests);
    }
  }, [user]);

  const handleRequestStatusUpdate = (requestId: string, status: 'accepted' | 'rejected') => {
    setCollaborationRequests(prev =>
      prev.map(req => req.id === requestId ? { ...req, status } : req)
    );
  };

  if (!user) return null;

  const pendingRequests = collaborationRequests.filter(req => req.status === 'pending');

  const upcomingMeetings = confirmedEvents
    .filter(e => new Date(e.start) >= new Date())
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user.name}</h1>
          <p className="text-gray-600">Here's what's happening with your startup today</p>
        </div>
        <div className="flex gap-2">
          <Link to="/investors">
            <Button leftIcon={<PlusCircle size={18} />}>Find Investors</Button>
          </Link>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-primary-50 border border-primary-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-full mr-4">
                <Bell size={20} className="text-primary-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-primary-700">Pending Requests</p>
                <h3 className="text-xl font-semibold text-primary-900">{pendingRequests.length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-secondary-50 border border-secondary-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-secondary-100 rounded-full mr-4">
                <Users size={20} className="text-secondary-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-700">Total Connections</p>
                <h3 className="text-xl font-semibold text-secondary-900">
                  {collaborationRequests.filter(req => req.status === 'accepted').length}
                </h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-accent-50 border border-accent-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-accent-100 rounded-full mr-4">
                <Calendar size={20} className="text-accent-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-accent-700">Upcoming Meetings</p>
                <h3 className="text-xl font-semibold text-accent-900">{upcomingMeetings.length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-success-50 border border-success-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full mr-4">
                <TrendingUp size={20} className="text-success-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-success-700">Profile Views</p>
                <h3 className="text-xl font-semibold text-success-900">24</h3>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: collaboration requests + meetings */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Collaboration Requests</h2>
              <Badge variant="primary">{pendingRequests.length} pending</Badge>
            </CardHeader>
            <CardBody>
              {collaborationRequests.length > 0 ? (
                <div className="space-y-4">
                  {collaborationRequests.map(request => (
                    <CollaborationRequestCard
                      key={request.id}
                      request={request}
                      onStatusUpdate={handleRequestStatusUpdate}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                    <AlertCircle size={24} className="text-gray-500" />
                  </div>
                  <p className="text-gray-600">No collaboration requests yet</p>
                  <p className="text-sm text-gray-500 mt-1">
                    When investors are interested in your startup, their requests will appear here
                  </p>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Upcoming Confirmed Meetings */}
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Upcoming Meetings</h2>
              <Link to="/calendar" className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-500">
                View calendar <ArrowRight size={14} />
              </Link>
            </CardHeader>
            <CardBody>
              {upcomingMeetings.length === 0 ? (
                <div className="text-center py-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
                    <Calendar size={20} className="text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-sm">No upcoming meetings</p>
                  <Link to="/calendar">
                    <Button variant="outline" size="sm" className="mt-2">Schedule a Meeting</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {upcomingMeetings.map((ev: CalendarEvent) => (
                    <div key={ev.id} className="flex items-center gap-3 p-3 bg-green-50 border border-green-100 rounded-xl">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {(ev.requesterName || ev.title)[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{ev.title}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock size={10} /> {formatDisplay(ev.start)}
                        </p>
                      </div>
                      <span className="text-xs font-semibold px-2 py-1 rounded-lg bg-blue-100 text-blue-700 flex-shrink-0">
                        {daysUntil(ev.start)}
                      </span>
                    </div>
                  ))}
                  {confirmedEvents.length > 3 && (
                    <Link to="/calendar" className="block text-center text-xs text-primary-600 font-medium pt-1 hover:underline">
                      +{confirmedEvents.length - 3} more meetings →
                    </Link>
                  )}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Right: wallet widget + investors + pending meetings */}
        <div className="space-y-4">
          {/* ── Week 3: Wallet Widget ── */}
          <WalletBalanceWidget />

          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Recommended Investors</h2>
              <Link to="/investors" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                View all
              </Link>
            </CardHeader>
            <CardBody className="space-y-4">
              {recommendedInvestors.map(investor => (
                <InvestorCard key={investor.id} investor={investor} showActions={false} />
              ))}
            </CardBody>
          </Card>

          {pendingEvents.length > 0 && (
            <Card>
              <CardHeader className="flex justify-between items-center">
                <h2 className="text-base font-medium text-gray-900">Meeting Requests</h2>
                <Badge variant="warning">{pendingEvents.length}</Badge>
              </CardHeader>
              <CardBody>
                <div className="space-y-2">
                  {pendingEvents.slice(0, 2).map((ev: CalendarEvent) => (
                    <div key={ev.id} className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-sm font-medium text-gray-900">{ev.requesterName || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{ev.title}</p>
                    </div>
                  ))}
                  <Link to="/calendar">
                    <Button variant="outline" size="sm" className="w-full mt-1">Manage in Calendar</Button>
                  </Link>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      {/* ── Week 3: Guided Tour ── */}
      <TourTriggerButton onClick={() => setTourOpen(true)} />
      <GuidedTour isOpen={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  );
};