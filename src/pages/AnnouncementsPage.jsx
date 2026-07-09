import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dataService } from "../services/dataService";
import {
  Megaphone,
  Bell,
  Calendar,
  FileText,
  Download,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  BookOpen
} from "lucide-react";

const iconMap = {
  Academic: FileText,
  Administrative: AlertCircle,
  Events: Calendar,
  Library: BookOpen,
  Placement: Briefcase,
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case "Urgent":
      return "bg-red-50 text-red-700 border-red-200";
    case "High":
      return "bg-orange-50 text-orange-700 border-orange-200";
    default:
      return "bg-gray-50 text-gray-700 border-gray-200";
  }
};

export const AnnouncementsPage = () => {
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All");

  useEffect(() => {
    if (user && user.role) {
      dataService.getNotices(user.role).then((data) => {
        setNotices(data);
        setLoading(false);
      });
    }
  }, [user]);

  const filteredAnnouncements = notices.filter((announcement) => {
    const matchesSearch =
      (announcement.title || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
      (announcement.content || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "All" || announcement.type === filterType;
    return matchesSearch && matchesType;
  });

  const unreadCount = notices.filter(a => !a.read).length;

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* ─── Header Section ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
        {/* Gradient Accent */}
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-brand-maroon to-brand-darkMaroon" />
        
        <div className="flex items-center gap-4 pl-2">
          <div className="p-3 bg-brand-maroon/10 text-brand-maroon rounded-xl">
            <Megaphone size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Notice Board</h2>
            <p className="text-sm text-gray-500 mt-1">
              You have <span className="font-bold text-brand-maroon">{unreadCount} unread</span> announcements
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search notices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-maroon/20 focus:border-brand-maroon transition-all"
            />
          </div>
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-maroon/20 focus:border-brand-maroon cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Academic">Academic</option>
              <option value="Administrative">Administrative</option>
              <option value="Events">Events</option>
              <option value="Placement">Placement</option>
            </select>
            <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* ─── Announcements List ─── */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <div className="w-8 h-8 border-4 border-brand-maroon border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-sans font-semibold text-gray-400 uppercase tracking-wider">
              Retrieving Notices...
            </span>
          </div>
        ) : filteredAnnouncements.length > 0 ? (
          filteredAnnouncements.map((announcement) => {
            const TypeIcon = iconMap[announcement.type] || Bell;
            return (
              <div 
                key={announcement.id} 
                className={`bg-white p-5 rounded-2xl border transition-all duration-200 hover:shadow-md ${
                  announcement.read ? 'border-gray-100 opacity-90' : 'border-brand-maroon/30 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`p-2.5 rounded-xl mt-1 shrink-0 ${
                    announcement.read ? 'bg-gray-100 text-gray-500' : 'bg-brand-maroon/10 text-brand-maroon'
                  }`}>
                    <TypeIcon size={20} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`text-base font-bold ${announcement.read ? 'text-gray-700' : 'text-gray-900'}`}>
                          {announcement.title}
                        </h3>
                        {!announcement.read && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-brand-maroon text-white uppercase tracking-wider">
                            New
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getPriorityColor(announcement.priority)}`}>
                          {announcement.priority}
                        </span>
                        <span className="text-xs font-medium text-gray-400 flex items-center gap-1">
                          <Calendar size={12} />
                          {announcement.timestamp}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                      {announcement.content}
                    </p>

                    {/* Footer / Actions */}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-50 text-gray-600 text-xs font-medium border border-gray-100">
                          {announcement.type}
                        </span>
                        {announcement.attachment && (
                          <button className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-colors border border-blue-100 cursor-pointer">
                            <Download size={14} />
                            {announcement.attachment}
                          </button>
                        )}
                      </div>
                      
                      {!announcement.read && (
                        <button className="text-xs font-bold text-brand-maroon hover:text-brand-darkMaroon flex items-center gap-1 transition-colors cursor-pointer">
                          <CheckCircle2 size={14} />
                          Mark as Read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Megaphone size={28} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-700">No announcements found</h3>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};
