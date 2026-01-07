import { useState } from "react";
import { Search, Download, Filter, Users, Building2, MapPin, Briefcase, Settings, AlertCircle, CheckCircle, Link2, X, ExternalLink, Target } from "lucide-react";
import { SiLinkedin } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Follower, FollowerFilters, ConnectionCredentials } from "@shared/schema";

function FollowerCard({ follower }: { follower: Follower }) {
  return (
    <div
      className="p-4 rounded-md border border-border bg-card space-y-3"
      data-testid={`mobile-card-follower-${follower.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <p className="font-medium truncate" data-testid={`mobile-text-name-${follower.id}`}>
            {follower.name}
          </p>
          <p className="text-sm text-muted-foreground truncate" data-testid={`mobile-text-title-${follower.id}`}>
            {follower.title}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          asChild
          data-testid={`mobile-button-profile-${follower.id}`}
        >
          <a
            href={follower.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${follower.name}'s LinkedIn profile`}
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="space-y-1">
          <p className="text-muted-foreground text-xs">Company</p>
          <p className="truncate" data-testid={`mobile-text-company-${follower.id}`}>{follower.company}</p>
        </div>
        <div className="space-y-1">
          <p className="text-muted-foreground text-xs">Location</p>
          <p className="truncate" data-testid={`mobile-text-location-${follower.id}`}>{follower.location}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Badge
          variant={
            follower.connectionDegree === "1st"
              ? "default"
              : follower.connectionDegree === "2nd"
              ? "secondary"
              : "outline"
          }
          data-testid={`mobile-badge-connection-${follower.id}`}
        >
          {follower.connectionDegree}
        </Badge>
        <Badge variant="outline" data-testid={`mobile-badge-industry-${follower.id}`}>
          {follower.industry}
        </Badge>
      </div>
    </div>
  );
}

export default function Home() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [followers, setFollowers] = useState<Follower[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  
  const [filters, setFilters] = useState<FollowerFilters>({
    title: "",
    location: "",
    connectionDegree: "all",
    industry: "",
  });

  const [credentials, setCredentials] = useState<ConnectionCredentials>({
    apiKey: "",
    clientId: "",
    clientSecret: "",
  });

  const connectMutation = useMutation({
    mutationFn: async (creds: ConnectionCredentials) => {
      const res = await apiRequest("POST", "/api/connect", creds);
      return res.json();
    },
    onSuccess: (data) => {
      setIsConnected(true);
      setConnectionStatus({ type: "success", message: data.message || "Connected to LinkedIn Sales Navigator" });
      setShowSettings(false);
      toast({
        title: "Connected",
        description: "Successfully connected to LinkedIn Sales Navigator",
      });
    },
    onError: () => {
      setConnectionStatus({ type: "error", message: "Failed to connect. Check your credentials." });
      toast({
        title: "Connection Failed",
        description: "Failed to connect. Please check your credentials.",
        variant: "destructive",
      });
    },
  });

  const searchMutation = useMutation({
    mutationFn: async (companyName: string) => {
      const res = await apiRequest("POST", "/api/search", { companyName, filters });
      return res.json();
    },
    onSuccess: (data) => {
      setFollowers(data.followers || []);
      toast({
        title: "Search Complete",
        description: `Found ${data.followers?.length || 0} followers`,
      });
    },
    onError: () => {
      toast({
        title: "Search Failed",
        description: "Failed to search followers. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleConnect = () => {
    if (!credentials.apiKey) {
      toast({
        title: "API Key Required",
        description: "Please enter your API key to connect.",
        variant: "destructive",
      });
      return;
    }
    connectMutation.mutate(credentials);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setConnectionStatus(null);
    setFollowers([]);
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      toast({
        title: "Company Name Required",
        description: "Please enter a company name to search.",
        variant: "destructive",
      });
      return;
    }
    searchMutation.mutate(searchQuery);
  };

  const filteredFollowers = followers.filter((follower) => {
    if (filters.title && !follower.title.toLowerCase().includes(filters.title.toLowerCase())) {
      return false;
    }
    if (filters.location && !follower.location.toLowerCase().includes(filters.location.toLowerCase())) {
      return false;
    }
    if (filters.industry && !follower.industry.toLowerCase().includes(filters.industry.toLowerCase())) {
      return false;
    }
    if (filters.connectionDegree !== "all" && follower.connectionDegree !== filters.connectionDegree) {
      return false;
    }
    return true;
  });

  const exportToCSV = () => {
    if (filteredFollowers.length === 0) {
      toast({
        title: "No Data to Export",
        description: "Please search for followers first.",
        variant: "destructive",
      });
      return;
    }

    const headers = ["Name", "Title", "Company", "Location", "Connection", "Industry", "Following Company", "Profile URL", "Email"];
    const csvContent = [
      headers.join(","),
      ...filteredFollowers.map((f) =>
        [f.name, f.title, f.company, f.location, f.connectionDegree, f.industry, f.followingCompany, f.profileUrl, f.email]
          .map((field) => `"${field}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${searchQuery}_followers_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: `Exported ${filteredFollowers.length} followers to CSV`,
    });
  };

  const clearFilters = () => {
    setFilters({
      title: "",
      location: "",
      connectionDegree: "all",
      industry: "",
    });
  };

  const activeFiltersCount = [
    filters.title,
    filters.location,
    filters.industry,
    filters.connectionDegree !== "all" ? filters.connectionDegree : "",
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background" data-testid="page-home">
      {/* Hero Section */}
      <div className="border-b border-border relative overflow-hidden">
        {/* Mesh gradient background similar to Innovation Lab */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-background to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,50,190,0.3),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_80%_at_80%_50%,rgba(80,50,150,0.15),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_20%_80%,rgba(100,40,180,0.1),transparent)]" />
        <div className="absolute inset-0 opacity-30 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNhKSIgb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')]" />
        <div className="relative max-w-6xl mx-auto px-4 md:px-6 py-16 md:py-24">
          <div className="flex flex-col items-center text-center gap-8">
            <div className="space-y-6 flex flex-col items-center">
              <Badge variant="secondary" className="text-xs gap-1.5" data-testid="badge-connection-status">
                {isConnected ? (
                  <>
                    <CheckCircle className="h-3 w-3" />
                    Connected
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3" />
                    Mock Mode
                  </>
                )}
              </Badge>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight" data-testid="text-page-title">
                <span className="bg-gradient-to-r from-white via-white to-muted-foreground bg-clip-text text-transparent">
                  Competitor Follower
                </span>
                <br />
                <span className="bg-gradient-to-r from-primary via-primary to-purple-400 bg-clip-text text-transparent">
                  Search
                </span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl" data-testid="text-page-description">
                Extract and analyze competitor follower lists from LinkedIn Sales Navigator. Identify leads, discover patterns, and export data.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowSettings(!showSettings)}
                data-testid="button-settings"
                aria-label="Connection Settings"
              >
                <Settings className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Connection Status Message */}
          {connectionStatus && (
            <div
              className={`flex items-center gap-2 p-3 rounded-md text-sm mt-6 ${
                connectionStatus.type === "success"
                  ? "bg-green-500/10 text-green-400 border border-green-500/20"
                  : "bg-destructive/10 text-destructive border border-destructive/20"
              }`}
              data-testid="alert-connection-status"
            >
              {connectionStatus.type === "success" ? (
                <CheckCircle className="h-4 w-4 flex-shrink-0" data-testid="icon-status-success" />
              ) : (
                <AlertCircle className="h-4 w-4 flex-shrink-0" data-testid="icon-status-error" />
              )}
              <span data-testid="text-connection-message">{connectionStatus.message}</span>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-8">
        {/* Settings Panel */}
        {showSettings && (
          <div className="rounded-lg border border-border bg-card p-6" data-testid="panel-settings">
            <div className="flex flex-row flex-wrap items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-3">
                <SiLinkedin className="h-6 w-6 text-[#0A66C2]" data-testid="icon-linkedin" />
                <h2 className="text-xl font-semibold" data-testid="text-settings-title">LinkedIn Sales Navigator Connection</h2>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowSettings(false)} data-testid="button-close-settings">
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            {!isConnected ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="apiKey" data-testid="label-api-key">API Key / Access Token</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    placeholder="Enter your Sales Navigator API key"
                    value={credentials.apiKey}
                    onChange={(e) => setCredentials({ ...credentials, apiKey: e.target.value })}
                    data-testid="input-api-key"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientId" data-testid="label-client-id">Client ID (Optional)</Label>
                    <Input
                      id="clientId"
                      placeholder="OAuth Client ID"
                      value={credentials.clientId || ""}
                      onChange={(e) => setCredentials({ ...credentials, clientId: e.target.value })}
                      data-testid="input-client-id"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientSecret" data-testid="label-client-secret">Client Secret (Optional)</Label>
                    <Input
                      id="clientSecret"
                      type="password"
                      placeholder="OAuth Client Secret"
                      value={credentials.clientSecret || ""}
                      onChange={(e) => setCredentials({ ...credentials, clientSecret: e.target.value })}
                      data-testid="input-client-secret"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-md bg-amber-500/10 border border-amber-500/20" data-testid="banner-setup-required">
                  <p className="text-sm font-medium text-amber-400" data-testid="text-setup-title">Setup Required:</p>
                  <ul className="text-sm text-muted-foreground mt-2 ml-4 list-disc space-y-1" data-testid="list-setup-requirements">
                    <li data-testid="item-requirement-1">An active LinkedIn Sales Navigator subscription</li>
                    <li data-testid="item-requirement-2">API access through LinkedIn's developer program</li>
                    <li data-testid="item-requirement-3">OAuth credentials or API tokens</li>
                  </ul>
                </div>

                <Button
                  className="w-full gap-2"
                  onClick={handleConnect}
                  disabled={!credentials.apiKey || connectMutation.isPending}
                  data-testid="button-connect"
                >
                  <Link2 className="h-4 w-4" />
                  {connectMutation.isPending ? "Connecting..." : "Connect to Sales Navigator"}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 rounded-md bg-green-500/10 border border-green-500/20" data-testid="banner-connected">
                  <CheckCircle className="h-5 w-5 text-green-400" data-testid="icon-connected" />
                  <div data-testid="container-connected-text">
                    <p className="font-medium text-green-400" data-testid="text-connected-title">Connected to LinkedIn Sales Navigator</p>
                    <p className="text-sm text-muted-foreground" data-testid="text-connected-description">You can now search for real follower data.</p>
                  </div>
                </div>
                <Button variant="destructive" className="w-full" onClick={handleDisconnect} data-testid="button-disconnect">
                  Disconnect
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Mock Mode Banner */}
        {!isConnected && !showSettings && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20" data-testid="banner-mock-mode">
            <AlertCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" data-testid="icon-mock-mode" />
            <div className="space-y-1" data-testid="container-mock-mode-text">
              <p className="text-sm font-medium" data-testid="text-mock-title">Currently using mock data</p>
              <p className="text-sm text-muted-foreground" data-testid="text-mock-description">
                Connect your LinkedIn Sales Navigator account to access real follower data.
                Click the settings icon to configure your connection.
              </p>
            </div>
          </div>
        )}

        {/* Search & Filters */}
        <div className="space-y-4" data-testid="card-search">
          {/* Search Bar */}
          <div className="flex flex-col gap-3">
            <div className="relative flex-1" data-testid="container-search-input">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" data-testid="icon-search" />
              <Input
                type="search"
                placeholder="Enter competitor company name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="pl-12 h-12 text-base"
                data-testid="input-search"
              />
            </div>
            <div className="flex flex-wrap gap-2" data-testid="container-search-actions">
              <Button onClick={handleSearch} disabled={searchMutation.isPending} className="flex-1 sm:flex-none h-10" data-testid="button-search">
                {searchMutation.isPending ? "Searching..." : "Search Followers"}
              </Button>
              <Button
                variant="outline"
                className="gap-2 flex-1 sm:flex-none"
                onClick={() => setShowFilters(!showFilters)}
                data-testid="button-toggle-filters"
              >
                <Filter className="h-4 w-4" />
                Filters
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-1" data-testid="badge-filter-count">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
              <Button
                variant="outline"
                className="gap-2 flex-1 sm:flex-none"
                onClick={exportToCSV}
                disabled={filteredFollowers.length === 0}
                data-testid="button-export"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>

          {/* Filters Panel */}
          <Collapsible open={showFilters} onOpenChange={setShowFilters}>
            <CollapsibleContent className="space-y-4 pt-4" data-testid="panel-filters">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-card border border-border" data-testid="container-filter-inputs">
                <div className="space-y-2">
                  <Label htmlFor="filterTitle" className="text-sm flex items-center gap-2" data-testid="label-filter-title">
                    <Briefcase className="h-3.5 w-3.5" />
                    Job Title
                  </Label>
                  <Input
                    id="filterTitle"
                    placeholder="e.g., CEO, CFO, Manager"
                    value={filters.title || ""}
                    onChange={(e) => setFilters({ ...filters, title: e.target.value })}
                    data-testid="input-filter-title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="filterLocation" className="text-sm flex items-center gap-2" data-testid="label-filter-location">
                    <MapPin className="h-3.5 w-3.5" />
                    Location
                  </Label>
                  <Input
                    id="filterLocation"
                    placeholder="e.g., San Francisco, CA"
                    value={filters.location || ""}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                    data-testid="input-filter-location"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="filterIndustry" className="text-sm flex items-center gap-2" data-testid="label-filter-industry">
                    <Building2 className="h-3.5 w-3.5" />
                    Industry
                  </Label>
                  <Input
                    id="filterIndustry"
                    placeholder="e.g., Technology, Finance"
                    value={filters.industry || ""}
                    onChange={(e) => setFilters({ ...filters, industry: e.target.value })}
                    data-testid="input-filter-industry"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="filterConnection" className="text-sm flex items-center gap-2" data-testid="label-filter-connection">
                    <Users className="h-3.5 w-3.5" />
                    Connection Degree
                  </Label>
                  <Select
                    value={filters.connectionDegree || "all"}
                    onValueChange={(value) => setFilters({ ...filters, connectionDegree: value as FollowerFilters["connectionDegree"] })}
                  >
                    <SelectTrigger id="filterConnection" data-testid="select-filter-connection">
                      <SelectValue placeholder="All connections" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" data-testid="option-connection-all">All Connections</SelectItem>
                      <SelectItem value="1st" data-testid="option-connection-1st">1st Degree</SelectItem>
                      <SelectItem value="2nd" data-testid="option-connection-2nd">2nd Degree</SelectItem>
                      <SelectItem value="3rd" data-testid="option-connection-3rd">3rd Degree</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {activeFiltersCount > 0 && (
                <div className="flex items-center justify-between flex-wrap gap-2" data-testid="container-filter-actions">
                  <p className="text-sm text-muted-foreground" data-testid="text-filters-applied">
                    {activeFiltersCount} filter{activeFiltersCount > 1 ? "s" : ""} applied
                  </p>
                  <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                    Clear all filters
                  </Button>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        </div>

        {/* Results */}
        <div data-testid="card-results">
          <div className="flex flex-row flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold" data-testid="text-results-title">Results</h2>
              {followers.length > 0 && (
                <Badge variant="secondary" data-testid="badge-results-count">
                  {filteredFollowers.length} of {followers.length}
                </Badge>
              )}
            </div>
            {followers.length > 0 && filteredFollowers.length !== followers.length && (
              <p className="text-sm text-muted-foreground" data-testid="text-filtered-results">
                Showing filtered results
              </p>
            )}
          </div>
          
          <div className="rounded-lg border border-border overflow-hidden">
            {searchMutation.isPending ? (
              <div className="p-6 space-y-3 bg-card" data-testid="skeleton-loading">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-md border border-border" data-testid={`skeleton-row-${i}`}>
                    <Skeleton className="h-10 w-10 rounded-full" data-testid={`skeleton-avatar-${i}`} />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/4" data-testid={`skeleton-name-${i}`} />
                      <Skeleton className="h-3 w-1/3" data-testid={`skeleton-title-${i}`} />
                    </div>
                    <Skeleton className="h-6 w-16" data-testid={`skeleton-badge-${i}`} />
                  </div>
                ))}
              </div>
            ) : followers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center bg-card" data-testid="empty-state">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4" data-testid="icon-container-empty">
                  <Users className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-1" data-testid="text-empty-title">No followers yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm" data-testid="text-empty-description">
                  Enter a competitor company name above and click Search to find their followers on LinkedIn.
                </p>
              </div>
            ) : filteredFollowers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center bg-card" data-testid="no-results-state">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4" data-testid="icon-container-no-results">
                  <Filter className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-1" data-testid="text-no-results-title">No matching results</h3>
                <p className="text-sm text-muted-foreground max-w-sm mb-4" data-testid="text-no-results-description">
                  No followers match your current filters. Try adjusting or clearing your filters.
                </p>
                <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters-empty">
                  Clear filters
                </Button>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block" data-testid="desktop-table-container">
                  <Table data-testid="table-followers">
                    <TableHeader>
                      <TableRow className="bg-muted/50 hover:bg-muted/50" data-testid="table-header-row">
                        <TableHead className="font-semibold" data-testid="table-header-name">Name</TableHead>
                        <TableHead className="font-semibold" data-testid="table-header-title">Title</TableHead>
                        <TableHead className="font-semibold" data-testid="table-header-company">Company</TableHead>
                        <TableHead className="font-semibold" data-testid="table-header-location">Location</TableHead>
                        <TableHead className="font-semibold" data-testid="table-header-connection">Connection</TableHead>
                        <TableHead className="font-semibold" data-testid="table-header-industry">Industry</TableHead>
                        <TableHead className="font-semibold text-right" data-testid="table-header-actions">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFollowers.map((follower) => (
                        <TableRow key={follower.id} className="hover:bg-muted/30" data-testid={`desktop-row-follower-${follower.id}`}>
                          <TableCell className="font-medium" data-testid={`desktop-cell-name-${follower.id}`}>{follower.name}</TableCell>
                          <TableCell className="text-muted-foreground" data-testid={`desktop-cell-title-${follower.id}`}>{follower.title}</TableCell>
                          <TableCell data-testid={`desktop-cell-company-${follower.id}`}>{follower.company}</TableCell>
                          <TableCell className="text-muted-foreground" data-testid={`desktop-cell-location-${follower.id}`}>{follower.location}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                follower.connectionDegree === "1st"
                                  ? "default"
                                  : follower.connectionDegree === "2nd"
                                  ? "secondary"
                                  : "outline"
                              }
                              data-testid={`desktop-badge-connection-${follower.id}`}
                            >
                              {follower.connectionDegree}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" data-testid={`desktop-badge-industry-${follower.id}`}>{follower.industry}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              asChild
                              className="gap-1"
                              data-testid={`desktop-button-profile-${follower.id}`}
                            >
                              <a
                                href={follower.profileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                View
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden p-4 space-y-3 bg-card" data-testid="mobile-cards-container">
                  {filteredFollowers.map((follower) => (
                    <FollowerCard key={follower.id} follower={follower} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
