"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { db } from "@/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import {
  Users,
  Shield,
  Search,
  Mail,
  Calendar,
  Clock,
  UserCircle,
  ChevronDown,
  X,
} from "lucide-react";

interface UserData {
  id: string;
  name: string;
  email: string;
  photoURL: string;
  isAdmin: boolean;
  createdAt: string;
  lastLogin: string;
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function formatDateTime(dateStr: string | undefined): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "—";
  }
}

function timeAgo(dateStr: string | undefined): string {
  if (!dateStr) return "Never";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Never";
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months}mo ago`;
    return `${Math.floor(months / 12)}y ago`;
  } catch {
    return "Never";
  }
}

function getInitials(name: string, email: string): string {
  if (name && name.trim()) {
    return name
      .trim()
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }
  return email ? email[0].toUpperCase() : "?";
}

type FilterType = "all" | "admin" | "customer";
type SortType = "newest" | "oldest" | "last-active" | "name";

export default function UsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortType>("newest");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), (snapshot) => {
      const data: UserData[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name || "",
        email: doc.data().email || "",
        photoURL: doc.data().photoURL || "",
        isAdmin: doc.data().isAdmin === true,
        createdAt: doc.data().createdAt || "",
        lastLogin: doc.data().lastLogin || "",
      }));
      setUsers(data);
      setIsLoading(false);
    });
    return () => unsub();
  }, []);

  const filteredUsers = useMemo(() => {
    let result = [...users];

    // Filter
    if (filter === "admin") result = result.filter((u) => u.isAdmin);
    if (filter === "customer") result = result.filter((u) => !u.isAdmin);

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sort) {
        case "newest":
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
        case "oldest":
          return (
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime()
          );
        case "last-active":
          return (
            new Date(b.lastLogin || 0).getTime() -
            new Date(a.lastLogin || 0).getTime()
          );
        case "name":
          return (a.name || a.email).localeCompare(b.name || b.email);
        default:
          return 0;
      }
    });

    return result;
  }, [users, filter, searchQuery, sort]);

  const adminCount = users.filter((u) => u.isAdmin).length;
  const customerCount = users.filter((u) => !u.isAdmin).length;

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto h-full relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-poppins font-bold text-primary mb-2">
            Registered Users
          </h1>
          <p className="text-gray-500 font-inter text-sm">
            All users who have signed up on the FATHOM store
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-lg bg-primary/5 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 block">
              Total Users
            </span>
            <span className="text-2xl font-bold text-primary font-poppins">
              {users.length}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-lg bg-amber-50 flex items-center justify-center">
            <Shield className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 block">
              Admins
            </span>
            <span className="text-2xl font-bold text-primary font-poppins">
              {adminCount}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-lg bg-blue-50 flex items-center justify-center">
            <UserCircle className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 block">
              Customers
            </span>
            <span className="text-2xl font-bold text-primary font-poppins">
              {customerCount}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Filters & Search */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-gray-200 py-2.5 pl-10 pr-4 rounded-lg text-sm font-inter text-primary outline-none focus:border-accent transition-colors"
          />
        </div>

        <div className="relative">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as FilterType)}
            className="appearance-none bg-white border border-gray-200 py-2.5 pl-4 pr-10 rounded-lg text-sm font-inter text-primary outline-none focus:border-accent cursor-pointer"
          >
            <option value="all">All Users</option>
            <option value="admin">Admins Only</option>
            <option value="customer">Customers Only</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortType)}
            className="appearance-none bg-white border border-gray-200 py-2.5 pl-4 pr-10 rounded-lg text-sm font-inter text-primary outline-none focus:border-accent cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="last-active">Last Active</option>
            <option value="name">Name A–Z</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>

        <span className="text-xs text-gray-400 font-inter ml-auto">
          {filteredUsers.length} user{filteredUsers.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Users Table */}
      <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF9F6] border-b border-gray-100">
              <tr>
                <th className="py-4 px-6 text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400">
                  User
                </th>
                <th className="py-4 px-6 text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400">
                  Role
                </th>
                <th className="py-4 px-6 text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400">
                  Registered
                </th>
                <th className="py-4 px-6 text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 text-right">
                  Last Active
                </th>
              </tr>
            </thead>
            <tbody className="text-sm font-inter">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                      <span className="text-sm text-gray-400">Loading users...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="w-10 h-10 text-gray-200" />
                      <span className="text-sm text-gray-400">No users found</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    className={`border-b border-gray-50 cursor-pointer transition-colors ${
                      selectedUser?.id === user.id
                        ? "bg-accent/5 relative"
                        : "hover:bg-gray-50/50"
                    }`}
                  >
                    {selectedUser?.id === user.id && (
                      <motion.td
                        layoutId="active-user"
                        className="absolute left-0 top-0 bottom-0 w-1 bg-accent z-10"
                      />
                    )}

                    {/* User Info */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center font-bold text-xs text-primary shrink-0 overflow-hidden border border-gray-200">
                          {user.photoURL ? (
                            <Image
                              src={user.photoURL}
                              alt={user.name || user.email}
                              width={36}
                              height={36}
                              className="rounded-full object-cover"
                            />
                          ) : (
                            <span>{getInitials(user.name, user.email)}</span>
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-semibold text-primary truncate">
                            {user.name || "(No Name)"}
                          </span>
                          <span className="text-xs text-gray-500 truncate">
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-4 px-6">
                      {user.isAdmin ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                          <Shield className="w-3 h-3" />
                          Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                          <UserCircle className="w-3 h-3" />
                          Customer
                        </span>
                      )}
                    </td>

                    {/* Registered */}
                    <td className="py-4 px-6 text-gray-500 whitespace-nowrap">
                      {formatDate(user.createdAt)}
                    </td>

                    {/* Last Active */}
                    <td className="py-4 px-6 text-right">
                      <span className="text-gray-500 whitespace-nowrap">
                        {timeAgo(user.lastLogin)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Panel Overlay */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setSelectedUser(null)}
            className="absolute inset-[-40px] bg-primary/20 backdrop-blur-[2px] z-40 hidden lg:block"
          />
        )}
      </AnimatePresence>

      {/* Slide-out Detail Panel */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div
            initial={{ x: "100%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="absolute top-0 right-0 h-full w-full lg:w-[450px] bg-white shadow-[-10px_0_30px_rgba(0,0,0,0.05)] border-l border-gray-100 z-50 flex flex-col overflow-y-auto"
          >
            {/* Profile Header */}
            <div className="bg-gradient-to-br from-primary to-gray-800 px-8 pt-8 pb-10 relative">
              <button
                onClick={() => setSelectedUser(null)}
                className="absolute top-4 right-4 p-2 text-white/60 hover:text-white transition-colors rounded-full hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-accent mb-4 block">
                User Profile
              </span>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center shrink-0 overflow-hidden">
                  {selectedUser.photoURL ? (
                    <Image
                      src={selectedUser.photoURL}
                      alt={selectedUser.name || selectedUser.email}
                      width={64}
                      height={64}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-bold text-white">
                      {getInitials(selectedUser.name, selectedUser.email)}
                    </span>
                  )}
                </div>
                <div className="flex flex-col min-w-0">
                  <h2 className="text-xl font-poppins font-bold text-white truncate">
                    {selectedUser.name || "(No Name)"}
                  </h2>
                  <span className="text-sm text-white/60 truncate">
                    {selectedUser.email}
                  </span>
                </div>
              </div>

              {/* Role Badge */}
              <div className="mt-4">
                {selectedUser.isAdmin ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    <Shield className="w-3.5 h-3.5" />
                    Administrator
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-blue-400/20 text-blue-300 border border-blue-400/30">
                    <UserCircle className="w-3.5 h-3.5" />
                    Customer
                  </span>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="px-8 py-8 flex-1">
              <div className="grid grid-cols-1 gap-6">
                {/* Email */}
                <div className="flex items-start gap-4 p-4 rounded-lg bg-[#FAF9F6] border border-gray-100">
                  <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 mb-0.5">
                      Email Address
                    </span>
                    <a
                      href={`mailto:${selectedUser.email}`}
                      className="text-sm font-semibold text-primary hover:text-accent transition-colors truncate"
                    >
                      {selectedUser.email}
                    </a>
                  </div>
                </div>

                {/* Member Since */}
                <div className="flex items-start gap-4 p-4 rounded-lg bg-[#FAF9F6] border border-gray-100">
                  <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 mb-0.5">
                      Member Since
                    </span>
                    <span className="text-sm font-semibold text-primary">
                      {formatDateTime(selectedUser.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Last Login */}
                <div className="flex items-start gap-4 p-4 rounded-lg bg-[#FAF9F6] border border-gray-100">
                  <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 mb-0.5">
                      Last Login
                    </span>
                    <span className="text-sm font-semibold text-primary">
                      {formatDateTime(selectedUser.lastLogin)}
                    </span>
                    <span className="text-xs text-gray-400 mt-0.5">
                      {timeAgo(selectedUser.lastLogin)}
                    </span>
                  </div>
                </div>

                {/* Firebase UID */}
                <div className="flex items-start gap-4 p-4 rounded-lg bg-[#FAF9F6] border border-gray-100">
                  <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400 mb-0.5">
                      User ID
                    </span>
                    <span className="text-xs font-mono text-gray-500 truncate">
                      {selectedUser.id}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="px-8 py-6 border-t border-gray-100 mt-auto">
              <a
                href={`mailto:${selectedUser.email}`}
                className="w-full bg-primary hover:bg-gray-800 text-white font-bold tracking-[0.1em] text-sm py-3.5 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <Mail className="w-4 h-4" />
                Send Email
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
