import React, { useState, useEffect } from 'react';
import { Mail, AlertTriangle, Send, Clock, Eye, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Intervention {
  id: number;
  farmer_id: number;
  type: string;
  notes: string;
  ai_summary: string;
  risk_level: string;
  notification_sent: boolean;
  date: string;
}

interface Notification {
  id: number;
  subject: string;
  message: string;
  ai_summary: string;
  notification_type: string;
  status: string;
  risk_level: string;
  sent_at: string;
}

export const InterventionPanel = ({ farmerId, farmerName, farmerEmail, farmerCrop }: {
  farmerId: number;
  farmerName: string;
  farmerEmail: string;
  farmerCrop: string;
}) => {
  const [activeTab, setActiveTab] = useState<'log' | 'notifications' | 'history'>('log');
  const [logFormData, setLogFormData] = useState({
    type: 'EMAIL',
    notes: '',
    risk_level: 'medium'
  });
  
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [aiSummary, setAiSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedIntervention, setSelectedIntervention] = useState<Intervention | null>(null);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchInterventions();
    } else if (activeTab === 'notifications') {
      fetchNotifications();
    }
  }, [activeTab]);

  const fetchInterventions = async () => {
    try {
      const res = await fetch(`/api/interventions/${farmerId}`);
      const data = await res.json();
      setInterventions(data.interventions || []);
    } catch (error) {
      console.error("Error fetching interventions:", error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`/api/notifications/${farmerId}`);
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const [lastInterventionId, setLastInterventionId] = useState<number | null>(null);

  const handleLogIntervention = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch('/api/interventions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmer_id: farmerId,
          type: logFormData.type,
          notes: logFormData.notes,
          risk_level: logFormData.risk_level
        })
      });
      
      const data = await res.json();
      if (data.ai_summary) {
        setAiSummary(data.ai_summary);
        setShowPreview(true);
      }
      if (data.id) {
        setLastInterventionId(data.id);
      }
      
      // Reset form
      setLogFormData({
        type: 'EMAIL',
        notes: '',
        risk_level: 'medium'
      });
      
      // Refresh data
      fetchInterventions();
    } catch (error) {
      console.error("Error logging intervention:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendNotification = async () => {
    try {
      const bodyData: any = {
        farmer_id: farmerId,
        subject: `Risk Alert for ${farmerCrop} - ${logFormData.risk_level.toUpperCase()}`,
        message: logFormData.notes,
        notification_type: 'email',
        risk_level: logFormData.risk_level,
        ai_summary: aiSummary
      };
      if (lastInterventionId) {
        bodyData.intervention_id = lastInterventionId;
      }

      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData)
      });
      
      const data = await res.json();
      if (data.success) {
        alert('Notification sent successfully!');
        setShowPreview(false);
        fetchNotifications();
        // mark notification sent on the intervention locally
        if (lastInterventionId) {
          setInterventions((prev) =>
            prev.map((intv) =>
              intv.id === lastInterventionId ? { ...intv, notification_sent: true } : intv
            )
          );
        }
      }
    } catch (error) {
      console.error("Error sending notification:", error);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'medium':
        return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'low':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Intervention & Notifications</h2>
            <p className="text-blue-100 mt-1">Manage farmer communications and risk alerts</p>
          </div>
          <Mail className="w-8 h-8 opacity-80" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        {['log', 'notifications', 'history'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 py-4 px-6 font-semibold text-center transition-colors ${
              activeTab === tab
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab === 'log' && '+ Log Intervention'}
            {tab === 'notifications' && '📧 Notifications'}
            {tab === 'history' && '📋 History'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-8">
        <AnimatePresence mode="wait">
          {/* Log Intervention Tab */}
          {activeTab === 'log' && (
            <motion.div
              key="log"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <p className="text-sm text-blue-900">
                  <strong>Farmer:</strong> {farmerName} ({farmerEmail})
                </p>
                <p className="text-sm text-blue-900">
                  <strong>Crop:</strong> {farmerCrop}
                </p>
              </div>

              <form onSubmit={handleLogIntervention} className="space-y-6">
                {/* Intervention Type */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Intervention Type</label>
                  <select
                    value={logFormData.type}
                    onChange={(e) => setLogFormData({ ...logFormData, type: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="EMAIL">Email Notification</option>
                    <option value="SMS">SMS Alert</option>
                    <option value="CALL">Phone Call</option>
                    <option value="VISIT">Farm Visit</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                {/* Risk Level */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Risk Level</label>
                  <div className="grid grid-cols-3 gap-4">
                    {['low', 'medium', 'high'].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setLogFormData({ ...logFormData, risk_level: level })}
                        className={`py-3 px-4 rounded-lg font-semibold transition-all ${
                          logFormData.risk_level === level
                            ? level === 'high'
                              ? 'bg-red-600 text-white'
                              : level === 'medium'
                              ? 'bg-amber-600 text-white'
                              : 'bg-green-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes/Message */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Notes & Details</label>
                  <textarea
                    value={logFormData.notes}
                    onChange={(e) => setLogFormData({ ...logFormData, notes: e.target.value })}
                    placeholder="Describe the intervention, issues observed, or recommendations..."
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    rows={5}
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowPreview(!showPreview)}
                    className="flex-1 py-3 px-4 border-2 border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Eye className="w-5 h-5" />
                    Preview AI Summary
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Send className="w-5 h-5" />
                    {loading ? 'Processing...' : 'Generate & Send Alert'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <motion.div
              key="notifications"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* manual risk alert trigger */}
              <div className="flex justify-end">
                <button
                  onClick={async () => {
                    try {
                      const res = await fetch(`/api/notifications/send-risk-alert/${farmerId}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' }
                      });
                      const data = await res.json();
                      alert(data.message || 'Risk alert processed');
                      fetchNotifications();
                    } catch (err) {
                      console.error('Error triggering risk alert', err);
                    }
                  }}
                  className="py-2 px-4 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Send Risk Alert
                </button>
              </div>
              {notifications.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <Mail className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>No notifications sent yet</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-4 border-2 rounded-xl ${getRiskColor(notif.risk_level)}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {notif.status === 'sent' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : notif.status === 'failed' ? (
                            <XCircle className="w-5 h-5 text-red-600" />
                          ) : (
                            <Clock className="w-5 h-5 text-amber-600" />
                          )}
                          <span className="font-semibold">{notif.subject}</span>
                        </div>
                        <p className="text-sm mb-2">{notif.message}</p>
                        {notif.ai_summary && (
                          <details className="mt-3 text-sm">
                            <summary className="cursor-pointer font-semibold hover:underline">
                              View AI Analysis
                            </summary>
                            <pre className="mt-2 p-3 bg-white rounded text-xs overflow-auto whitespace-pre-wrap">
                              {notif.ai_summary}
                            </pre>
                          </details>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {interventions.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <AlertTriangle className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>No interventions logged yet</p>
                </div>
              ) : (
                interventions.map((intervention) => (
                  <div
                    key={intervention.id}
                    onClick={() => setSelectedIntervention(selectedIntervention?.id === intervention.id ? null : intervention)}
                    className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${getRiskColor(intervention.risk_level)}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-lg">{intervention.type}</span>
                        <span className="text-xs px-2 py-1 bg-white rounded-full">
                          {new Date(intervention.date).toLocaleDateString()}
                        </span>
                      </div>
                      {intervention.notification_sent && (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                    <p className="text-sm mb-2">{intervention.notes}</p>
                    
                    {selectedIntervention?.id === intervention.id && intervention.ai_summary && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mt-3 pt-3 border-t-2 border-current"
                      >
                        <p className="font-semibold text-sm mb-2">AI Analysis:</p>
                        <pre className="p-3 bg-white rounded text-xs overflow-auto whitespace-pre-wrap">
                          {intervention.ai_summary}
                        </pre>
                      </motion.div>
                    )}
                  </div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Summary Preview Modal */}
      {showPreview && aiSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
              <h3 className="text-2xl font-bold">AI-Generated Risk Summary</h3>
              <p className="text-blue-100 mt-1">For {farmerName}</p>
            </div>
            <div className="p-6 max-h-96 overflow-y-auto">
              <pre className="text-sm whitespace-pre-wrap font-sans text-slate-700">
                {aiSummary}
              </pre>
            </div>
            <div className="bg-slate-50 p-6 flex gap-4 border-t border-slate-200">
              <button
                onClick={() => setShowPreview(false)}
                className="flex-1 py-3 border-2 border-slate-300 rounded-lg font-semibold hover:bg-slate-100 transition-colors"
              >
                Close
              </button>
              <button
                onClick={handleSendNotification}
                className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" />
                Send to Farmer
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
