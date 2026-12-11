import React, { useEffect, useState, useCallback } from 'react';
import { Mail, CheckCircle2, Clock, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import { ContactMessage } from '../../types';

export const AdminContact: React.FC = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getContactMessages({
        status: filter !== 'ALL' ? filter : undefined
      });
      if (res.data?.success) {
        setMessages(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await adminApi.updateMessageStatus(id, newStatus);
      fetchMessages();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Recruiting Inquiries</h2>
          <p className="text-xs text-slate-500">
            Messages and queries submitted through public portal contact forms
          </p>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-xs font-semibold rounded-xl border border-slate-200 py-2 px-3 bg-white"
        >
          <option value="ALL">All Inquiries</option>
          <option value="UNREAD">Unread</option>
          <option value="READ">Read</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-12 text-slate-400 text-xs">Loading inquiries...</div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs bg-white rounded-2xl border border-slate-200">
            No inquiries found.
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">{m.name}</span>
                  <span className="text-xs text-slate-400">({m.email})</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      m.status === 'UNREAD'
                        ? 'bg-rose-50 text-rose-700'
                        : m.status === 'READ'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <h4 className="font-semibold text-xs text-slate-800">{m.subject}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{m.message}</p>
                <span className="text-[10px] text-slate-400 block pt-1">
                  Received on {new Date(m.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {m.status !== 'RESOLVED' && (
                  <button
                    onClick={() => handleUpdateStatus(m._id, 'RESOLVED')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Resolved</span>
                  </button>
                )}
                {m.status === 'UNREAD' && (
                  <button
                    onClick={() => handleUpdateStatus(m._id, 'READ')}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
