"use client";

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, User, AtSign, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { auth } from '@/lib/firebase';

export function ConnectionSearch({ onUserSelect, placeholder = "Search your connections...", className }) {
  const [query, setQuery] = useState('');
  const [connections, setConnections] = useState([]);
  const [filteredConnections, setFilteredConnections] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef(null);
  const resultsRef = useRef(null);

  // Fetch connections on component mount
  useEffect(() => {
    fetchConnections();
  }, []);

  // Filter connections based on query
  useEffect(() => {
    if (query.trim().length === 0) {
      setFilteredConnections([]);
      setIsOpen(false);
      return;
    }

    const filtered = connections.filter(connection => 
      connection.full_name.toLowerCase().includes(query.toLowerCase()) ||
      connection.username.toLowerCase().includes(query.toLowerCase())
    );
    
    setFilteredConnections(filtered);
    setIsOpen(filtered.length > 0);
    setSelectedIndex(-1);
  }, [query, connections]);

  const fetchConnections = async () => {
    setIsLoading(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/connections', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConnections(data.accepted || []);
      } else {
        console.error('Failed to fetch connections');
      }
    } catch (error) {
      console.error('Error fetching connections:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserSelect = (user) => {
    onUserSelect(user);
    setQuery('');
    setFilteredConnections([]);
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!isOpen || filteredConnections.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < filteredConnections.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : filteredConnections.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < filteredConnections.length) {
          handleUserSelect(filteredConnections[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleClickOutside = (e) => {
    if (searchRef.current && !searchRef.current.contains(e.target)) {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={searchRef} className={cn("relative", className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          className="pl-10 pr-4"
          disabled={isLoading}
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery('');
              setFilteredConnections([]);
              setIsOpen(false);
            }}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && filteredConnections.length > 0 && (
          <motion.div
            ref={resultsRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 w-full mt-1 bg-background border border-border rounded-md shadow-lg max-h-60 overflow-y-auto"
          >
            {filteredConnections.map((connection, index) => (
              <motion.div
                key={connection.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "flex items-center gap-3 p-3 cursor-pointer transition-colors",
                  "hover:bg-accent/50",
                  selectedIndex === index && "bg-accent"
                )}
                onClick={() => handleUserSelect(connection)}
              >
                <SecureAvatar
                  avatarKey={connection.profile_url}
                  fallbackText={connection.full_name}
                  className="h-8 w-8"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {connection.full_name}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <AtSign className="h-3 w-3" />
                    {connection.username}
                  </p>
                </div>
                <Badge variant="secondary" className="text-xs">
                  Connection
                </Badge>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {query && !isLoading && filteredConnections.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-background border border-border rounded-md shadow-lg p-3">
          <p className="text-sm text-muted-foreground text-center">
            No connections found matching "{query}"
          </p>
        </div>
      )}
    </div>
  );
}
