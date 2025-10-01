"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  UserPlus, 
  Search, 
  Check, 
  X, 
  MessageCircle, 
  Loader2,
  AtSign,
  Clock,
  UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { SecureAvatar } from '@/components/ui/SecureAvatar';
import { toast } from 'sonner';
import { auth } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { ConnectionSkeleton, UserSearchSkeleton } from '@/components/ui/SkeletonLoaders';
import { Skeleton } from '@/components/ui/skeleton';
import { OptimisticConnectionRequest } from '@/components/ui/OptimisticMessage';

export default function ConnectionsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('connections');
  const [connections, setConnections] = useState({
    pending_sent: [],
    pending_received: [],
    accepted: []
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingConnections, setIsLoadingConnections] = useState(false);
  

  // Fetch connections on component mount
  useEffect(() => {
    fetchConnections();
  }, []);

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        searchUsers(searchQuery.trim());
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const fetchConnections = async () => {
    setIsLoadingConnections(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/connections', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConnections(data);
      } else {
        toast.error('Failed to fetch connections');
      }
    } catch (error) {
      console.error('Error fetching connections:', error);
      toast.error('Failed to fetch connections');
    } finally {
      setIsLoadingConnections(false);
      setIsLoading(false);
    }
  };

  const searchUsers = async (query) => {
    setIsSearching(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const response = await fetch('/api/connections/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ query })
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.users || []);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Error searching users:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };


  const respondToConnection = async (senderId, response) => {
    try {
      const token = await auth.currentUser.getIdToken();
      const apiResponse = await fetch('/api/connections/respond', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          sender_id: senderId, 
          response: response 
        })
      });

      const data = await apiResponse.json();

      if (apiResponse.ok) {
        toast.success(
          response === 'accept' 
            ? 'Connection request accepted!' 
            : 'Connection request declined'
        );
        // Refresh connections
        fetchConnections();
      } else {
        toast.error(data.message || 'Failed to respond to connection request');
      }
    } catch (error) {
      console.error('Error responding to connection:', error);
      toast.error('Failed to respond to connection request');
    }
  };

  const startConversation = async (recipientId) => {
    try {
      const token = await auth.currentUser.getIdToken();
      const requestBody = { recipientId: recipientId };
      
      const response = await fetch('/api/conversations/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();

      if (response.ok) {
        // Navigate to the conversation
        router.push(data.conversation.url);
      } else {
        toast.error(data.message || 'Failed to start conversation');
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
      toast.error('Failed to start conversation');
    }
  };

  const UserCard = ({ user, showActions = true, actionType = 'search' }) => (
    <div className="flex items-center gap-3 md:gap-4 p-3 md:p-4 bg-background border border-border/30 rounded-lg hover:bg-muted/50 transition-colors duration-200">
      <SecureAvatar
        avatarKey={user.profile_url}
        fallbackText={user.full_name}
        className="h-10 w-10 md:h-12 md:w-12 flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1 md:gap-2">
          <h3 className="font-medium truncate text-sm md:text-base">{user.full_name}</h3>
          <Badge variant="outline" className="text-xs hidden sm:flex">
            <AtSign className="h-3 w-3 mr-1" />
            {user.username}
          </Badge>
        </div>
        <p className="text-xs md:text-sm text-muted-foreground truncate">@{user.username || 'no-username'}</p>
      </div>
      {showActions && (
        <div className="flex gap-1 md:gap-2 flex-shrink-0">
          {actionType === 'search' && (
            <OptimisticConnectionRequest
              userId={user.id}
              onSuccess={() => {
                // Refresh connections to show the new sent request
                fetchConnections();
              }}
              className="gap-1 md:gap-2 text-xs md:text-sm px-2 md:px-3"
            />
          )}
          {actionType === 'pending_received' && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => respondToConnection(user.id, 'decline')}
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Decline
              </Button>
              <Button
                size="sm"
                onClick={() => respondToConnection(user.id, 'accept')}
                className="gap-2"
              >
                <Check className="h-4 w-4" />
                Accept
              </Button>
            </>
          )}
          {actionType === 'accepted' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => startConversation(user.id)}
              className="gap-1 md:gap-2 text-xs md:text-sm px-2 md:px-3"
            >
              <MessageCircle className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Message</span>
              <span className="sm:hidden">Chat</span>
            </Button>
          )}
        </div>
      )}
    </div>
  );

  const LoadingState = () => (
    <div className="flex items-center justify-center py-12">
      <div className="flex items-center gap-2 text-muted-foreground bg-muted border border-border/30 rounded-lg px-4 py-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading...
      </div>
    </div>
  );

  const EmptyState = ({ icon: Icon, title, description }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 bg-muted border border-border/30 rounded-full flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="font-medium mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm">{description}</p>
    </div>
  );

  if (isLoading) {
    return (
      <div className="h-full overflow-hidden">
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-6 w-32" />
            </div>
            <ConnectionSkeleton count={6} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-hidden">
      <div className="flex h-full p-2 md:p-4 gap-2 md:gap-4">
        <div className="flex-1">
          <div className="bg-background border border-border/50 rounded-xl h-full overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-4 md:p-6">
              <div className="flex items-center gap-3 mb-2">
                <Users className="h-6 w-6 text-primary" />
                <h1 className="text-2xl font-bold">Connections</h1>
              </div>
              <p className="text-muted-foreground">
                Connect with other users and manage your network
              </p>
            </div>

            {/* Tabs */}
            <div className="flex-1 overflow-hidden">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
                <div className="px-3 md:px-6 pt-2">
                  <TabsList className="grid w-full grid-cols-3 h-auto p-1">
                    <TabsTrigger value="connections" className="gap-1 md:gap-2 text-xs md:text-sm py-2 md:py-3 flex-col md:flex-row">
                      <UserCheck className="h-3 w-3 md:h-4 md:w-4" />
                      <span className="hidden sm:inline">My Connections</span>
                      <span className="sm:hidden">Connections</span>
                      {connections.accepted.length > 0 && (
                        <Badge variant="secondary" className="ml-1 text-xs">
                          {connections.accepted.length}
                        </Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="pending" className="gap-1 md:gap-2 text-xs md:text-sm py-2 md:py-3 flex-col md:flex-row">
                      <Clock className="h-3 w-3 md:h-4 md:w-4" />
                      <span>Pending</span>
                      {(connections.pending_received.length + connections.pending_sent.length) > 0 && (
                        <Badge variant="secondary" className="ml-1 text-xs">
                          {connections.pending_received.length + connections.pending_sent.length}
                        </Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="find" className="gap-1 md:gap-2 text-xs md:text-sm py-2 md:py-3 flex-col md:flex-row">
                      <Search className="h-3 w-3 md:h-4 md:w-4" />
                      <span className="hidden sm:inline">Find People</span>
                      <span className="sm:hidden">Find</span>
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="flex-1 overflow-y-auto p-3 md:p-6 pt-2">
                  <TabsContent value="connections" className="h-full">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Accepted Connections</h2>
                        {isLoadingConnections && <Loader2 className="h-4 w-4 animate-spin" />}
                      </div>
                      
                      {connections.accepted.length > 0 ? (
                        <div className="space-y-3">
                          {connections.accepted.map((user) => (
                            <UserCard key={user.id} user={user} actionType="accepted" />
                          ))}
                        </div>
                      ) : (
                        <EmptyState
                          icon={UserCheck}
                          title="No connections yet"
                          description="Start connecting with people to build your network"
                        />
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="pending" className="h-full">
                    <div className="space-y-6">
                      {/* Pending Received */}
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-lg font-semibold">Received Requests</h2>
                          {connections.pending_received.length > 0 && (
                            <Badge variant="outline">{connections.pending_received.length}</Badge>
                          )}
                        </div>
                        
                        {connections.pending_received.length > 0 ? (
                          <div className="space-y-3">
                            {connections.pending_received.map((user) => (
                              <UserCard key={user.id} user={user} actionType="pending_received" />
                            ))}
                          </div>
                        ) : (
                          <EmptyState
                            icon={Clock}
                            title="No pending requests"
                            description="You don't have any pending connection requests"
                          />
                        )}
                      </div>

                      {/* Pending Sent */}
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-lg font-semibold">Sent Requests</h2>
                          {connections.pending_sent.length > 0 && (
                            <Badge variant="outline">{connections.pending_sent.length}</Badge>
                          )}
                        </div>
                        
                        {connections.pending_sent.length > 0 ? (
                          <div className="space-y-3">
                            {connections.pending_sent.map((user) => (
                              <UserCard key={user.id} user={user} showActions={false} />
                            ))}
                          </div>
                        ) : (
                          <EmptyState
                            icon={UserPlus}
                            title="No sent requests"
                            description="You haven't sent any connection requests yet"
                          />
                        )}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="find" className="h-full">
                    <div className="space-y-4 h-full flex flex-col">
                      <div className="flex-shrink-0">
                        <h2 className="text-lg font-semibold mb-4">Find People</h2>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Search by name or username..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                          />
                          {isSearching && (
                            <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin" />
                          )}
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto min-h-0">
                        {searchQuery.trim().length >= 2 && (
                          <div className="space-y-4">
                            <h3 className="font-medium text-sm md:text-base">
                              Search Results {searchResults.length > 0 && `(${searchResults.length})`}
                            </h3>
                            
                            {isSearching ? (
                              <UserSearchSkeleton count={4} />
                            ) : searchResults.length > 0 ? (
                              <div className="space-y-3 pb-4">
                                {searchResults.map((user) => (
                                  <UserCard key={user.id} user={user} actionType="search" />
                                ))}
                              </div>
                            ) : (
                              <EmptyState
                                icon={Search}
                                title="No users found"
                                description="Try searching with a different name or username"
                              />
                            )}
                          </div>
                        )}

                        {searchQuery.trim().length < 2 && (
                          <EmptyState
                            icon={Search}
                            title="Start searching"
                            description="Type at least 2 characters to search for users"
                          />
                        )}
                      </div>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
