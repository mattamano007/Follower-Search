import { useState, useRef, useCallback, useMemo } from "react";
import { Upload, FileText, Download, Search, HelpCircle, X, ExternalLink, Users, Building2, AlertTriangle, Linkedin, LogOut, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ImportedFollower, ParseResponse } from "@shared/schema";

interface LinkedInUser {
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
  email: string;
}

function LinkedInConnect() {
  const { data, isLoading } = useQuery<{ authenticated: boolean; user?: LinkedInUser }>({
    queryKey: ["/api/linkedin-user"],
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/auth/linkedin/logout");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/linkedin-user"] });
    },
  });

  const handleLinkedInLogin = () => {
    window.location.href = "/auth/linkedin";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4 rounded-lg border border-border bg-card">
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  if (data?.authenticated && data.user) {
    return (
      <div className="flex items-center justify-between p-4 rounded-lg border border-green-500/30 bg-green-500/5" data-testid="linkedin-connected">
        <div className="flex items-center gap-3">
          {data.user.picture ? (
            <img src={data.user.picture} alt={data.user.name} className="w-10 h-10 rounded-full" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#0A66C2] flex items-center justify-center">
              <Linkedin className="w-5 h-5 text-white" />
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-foreground">{data.user.name}</p>
            <p className="text-xs text-muted-foreground">{data.user.email}</p>
          </div>
          <Badge variant="outline" className="border-green-500/50 text-green-400 ml-2">
            <CheckCircle className="w-3 h-3 mr-1" />
            Connected
          </Badge>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          data-testid="button-linkedin-disconnect"
        >
          <LogOut className="w-4 h-4 mr-1" />
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-lg border border-border bg-card gap-4" data-testid="linkedin-connect">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#0A66C2] flex items-center justify-center">
          <Linkedin className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">Connect LinkedIn</p>
          <p className="text-xs text-muted-foreground">Optional: Link your account for enhanced features</p>
        </div>
      </div>
      <Button 
        onClick={handleLinkedInLogin}
        className="bg-[#0A66C2] hover:bg-[#004182] text-white gap-2"
        data-testid="button-linkedin-connect"
      >
        <Linkedin className="w-4 h-4" />
        Sign in with LinkedIn
      </Button>
    </div>
  );
}

interface ParseStats {
  total: number;
  duplicatesRemoved: number;
  uniqueCompanies: number;
  withProfileUrl: number;
  withTitle: number;
}

function HelpModal() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" className="text-sm gap-1 text-muted-foreground p-0 h-auto" data-testid="link-how-to-export">
          <HelpCircle className="h-4 w-4" />
          How do I export from LinkedIn?
        </Button>
      </DialogTrigger>
      <DialogContent data-testid="modal-help">
        <DialogHeader>
          <DialogTitle data-testid="modal-help-title">How to Export Followers</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <p className="text-muted-foreground">
            You can export your follower data from LinkedIn Sales Navigator:
          </p>
          <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
            <li>
              <span className="font-medium text-foreground">Go to your target company's page</span> in Sales Navigator
            </li>
            <li>
              <span className="font-medium text-foreground">Click "View all followers"</span> to see the full list
            </li>
            <li>
              <span className="font-medium text-foreground">Use the Export/Download option</span> to save as CSV
            </li>
          </ol>
          <p className="text-xs text-muted-foreground border-t pt-4">
            You can also copy and paste data directly from tables or spreadsheets.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StatCard({ icon: Icon, label, value }: { 
  icon: React.ElementType; 
  label: string; 
  value: number | string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-md border border-border bg-card">
      <div className="p-2 rounded-md bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <p className="text-lg font-semibold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export default function FollowerWizard() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [pastedText, setPastedText] = useState("");
  const [importedFollowers, setImportedFollowers] = useState<ImportedFollower[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchFilter, setSearchFilter] = useState("");
  const [parseStats, setParseStats] = useState<ParseStats | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);

  const parseMutation = useMutation({
    mutationFn: async (data: { content: string; source: "salesnav_export_csv" | "pasted_text" }) => {
      const res = await apiRequest("POST", "/api/parse", data);
      return res.json() as Promise<ParseResponse>;
    },
    onSuccess: (data) => {
      setImportedFollowers(data.followers);
      setSelectedIds(new Set(data.followers.map(f => f.id)));
      setWarnings(data.warnings || []);
      
      if (data.stats) {
        setParseStats({
          total: data.total,
          duplicatesRemoved: data.duplicatesRemoved,
          uniqueCompanies: data.stats.uniqueCompanies,
          withProfileUrl: data.stats.withProfileUrl,
          withTitle: data.stats.withTitle,
        });
      } else {
        setParseStats({
          total: data.total,
          duplicatesRemoved: data.duplicatesRemoved,
          uniqueCompanies: 0,
          withProfileUrl: 0,
          withTitle: 0,
        });
      }
      
      if (data.followers.length > 0) {
        toast({
          title: "Import Successful",
          description: `Imported ${data.total} followers${data.duplicatesRemoved > 0 ? ` (${data.duplicatesRemoved} duplicates removed)` : ""}`,
        });
        setPastedText("");
      } else if (data.errors && data.errors.length > 0) {
        toast({
          title: "Import Failed",
          description: data.errors[0],
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Import Failed",
        description: "Failed to parse the imported data. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = async (file: File) => {
    const content = await file.text();
    parseMutation.mutate({ content, source: "salesnav_export_csv" });
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleFileUpload(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handlePaste = () => {
    if (!pastedText.trim()) {
      toast({
        title: "No Content",
        description: "Please paste some text to import.",
        variant: "destructive",
      });
      return;
    }
    parseMutation.mutate({ content: pastedText, source: "pasted_text" });
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file && (file.name.endsWith(".csv") || file.type === "text/csv")) {
      await handleFileUpload(file);
    } else {
      toast({
        title: "Invalid File",
        description: "Please upload a CSV file.",
        variant: "destructive",
      });
    }
  }, []);

  const downloadSampleCSV = () => {
    const sampleData = `Name,Title,Company,Company URL,Profile URL,Location
John Smith,Product Manager,Acme Corp,https://linkedin.com/company/acme,https://linkedin.com/in/johnsmith,San Francisco CA
Jane Doe,Software Engineer,TechStart Inc,https://linkedin.com/company/techstart,https://linkedin.com/in/janedoe,New York NY
Mike Johnson,VP of Sales,Global Solutions,https://linkedin.com/company/globalsolutions,https://linkedin.com/in/mikejohnson,Austin TX`;

    const blob = new Blob([sampleData], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_followers.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const isIncomplete = (follower: ImportedFollower) => {
    return !follower.person_name || !follower.title || !follower.profile_url;
  };

  const filteredFollowers = useMemo(() => {
    return importedFollowers.filter((follower) => {
      if (!searchFilter) return true;
      const search = searchFilter.toLowerCase();
      return (
        follower.company_name.toLowerCase().includes(search) ||
        follower.person_name?.toLowerCase().includes(search) ||
        follower.title?.toLowerCase().includes(search)
      );
    });
  }, [importedFollowers, searchFilter]);

  const selectedFollowers = useMemo(() => {
    return importedFollowers.filter(f => selectedIds.has(f.id));
  }, [importedFollowers, selectedIds]);

  const toggleFollower = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    const allCurrentlySelected = filteredFollowers.every(f => selectedIds.has(f.id));
    if (allCurrentlySelected && filteredFollowers.length > 0) {
      const newSet = new Set(selectedIds);
      filteredFollowers.forEach(f => newSet.delete(f.id));
      setSelectedIds(newSet);
    } else {
      const newSet = new Set(selectedIds);
      filteredFollowers.forEach(f => newSet.add(f.id));
      setSelectedIds(newSet);
    }
  }, [filteredFollowers, selectedIds]);

  const exportToCSV = () => {
    if (selectedFollowers.length === 0) {
      toast({
        title: "No Data",
        description: "Please select at least one follower to export.",
        variant: "destructive",
      });
      return;
    }

    const headers = ["Person Name", "Title", "Company Name", "Company URL", "Profile URL"];
    const csvContent = [
      headers.join(","),
      ...selectedFollowers.map((f) =>
        [f.person_name || "", f.title || "", f.company_name, f.company_url || "", f.profile_url || ""]
          .map((field) => `"${field.replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `followers_export_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: `Exported ${selectedFollowers.length} followers to CSV`,
    });
  };

  const clearData = () => {
    setImportedFollowers([]);
    setSelectedIds(new Set());
    setParseStats(null);
    setWarnings([]);
    setSearchFilter("");
  };

  const hasData = importedFollowers.length > 0;
  const previewFollowers = filteredFollowers.slice(0, 50);
  const allFilteredSelected = filteredFollowers.length > 0 && filteredFollowers.every(f => selectedIds.has(f.id));

  return (
    <div className="space-y-6">
      <LinkedInConnect />

      {/* Import Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold" data-testid="section-import-title">Import Followers</h2>
          <HelpModal />
        </div>

        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload" data-testid="tab-upload">
              <Upload className="h-4 w-4 mr-2" />
              Upload CSV
            </TabsTrigger>
            <TabsTrigger value="paste" data-testid="tab-paste">
              <FileText className="h-4 w-4 mr-2" />
              Paste Text
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-4">
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              data-testid="dropzone-csv"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleFileInputChange}
                data-testid="input-file"
              />
              <Upload className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-1">
                {isDragging ? "Drop your file here" : "Drag & drop your CSV file"}
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                or click to browse
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  downloadSampleCSV();
                }}
                data-testid="button-sample-csv"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Sample CSV
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="paste" className="space-y-4">
            <Textarea
              placeholder="Paste your follower data here (CSV format, tab-separated, or comma-separated)..."
              className="min-h-[200px] font-mono text-sm"
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              data-testid="textarea-paste"
            />
            <Button
              className="w-full gap-2"
              onClick={handlePaste}
              disabled={parseMutation.isPending || !pastedText.trim()}
              data-testid="button-import-paste"
            >
              {parseMutation.isPending ? "Importing..." : "Import Data"}
            </Button>
          </TabsContent>
        </Tabs>
      </div>

      {/* Results Section */}
      {hasData && (
        <div className="space-y-4 border-t pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold" data-testid="section-results-title">
                Imported Followers
              </h2>
              <p className="text-sm text-muted-foreground">
                {selectedIds.size} of {importedFollowers.length} selected
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={clearData}
                data-testid="button-clear"
              >
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
              <Button 
                size="sm" 
                onClick={exportToCSV}
                disabled={selectedIds.size === 0}
                className="gap-2"
                data-testid="button-download"
              >
                <Download className="h-4 w-4" />
                Download CSV ({selectedIds.size})
              </Button>
            </div>
          </div>

          {/* Stats */}
          {parseStats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="stats-panel">
              <StatCard icon={Users} label="Total Imported" value={parseStats.total} />
              <StatCard icon={Building2} label="Companies" value={parseStats.uniqueCompanies} />
              <StatCard icon={ExternalLink} label="With Profile URL" value={parseStats.withProfileUrl} />
              {parseStats.duplicatesRemoved > 0 && (
                <StatCard icon={X} label="Duplicates Removed" value={parseStats.duplicatesRemoved} />
              )}
            </div>
          )}

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="p-3 rounded-md border border-yellow-500/30 bg-yellow-500/5" data-testid="warnings-panel">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                <div className="text-sm text-yellow-400">
                  {warnings.map((w, i) => <p key={i}>{w}</p>)}
                </div>
              </div>
            </div>
          )}

          {/* Search & Select All */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter by name, title, or company..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="pl-10"
                data-testid="input-filter"
              />
            </div>
            <Button
              variant="outline"
              onClick={toggleAll}
              className="gap-2"
              data-testid="button-toggle-all"
            >
              <Checkbox checked={allFilteredSelected} />
              {allFilteredSelected ? "Deselect All" : "Select All"}
            </Button>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block border rounded-md overflow-hidden" data-testid="table-results">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox 
                      checked={allFilteredSelected}
                      onCheckedChange={toggleAll}
                      data-testid="checkbox-header"
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead className="w-[100px]">Profile</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {previewFollowers.map((follower) => {
                  const incomplete = isIncomplete(follower);
                  const selected = selectedIds.has(follower.id);
                  return (
                    <TableRow 
                      key={follower.id} 
                      className={!selected ? "opacity-50" : ""}
                      data-testid={`row-follower-${follower.id}`}
                    >
                      <TableCell>
                        <Checkbox 
                          checked={selected}
                          onCheckedChange={() => toggleFollower(follower.id)}
                          data-testid={`checkbox-row-${follower.id}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {follower.person_name || <span className="text-muted-foreground italic">No name</span>}
                          {incomplete && (
                            <Tooltip>
                              <TooltipTrigger>
                                <AlertTriangle className="h-3 w-3 text-yellow-500" />
                              </TooltipTrigger>
                              <TooltipContent>Incomplete profile</TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{follower.title || "-"}</TableCell>
                      <TableCell>{follower.company_name}</TableCell>
                      <TableCell>
                        {follower.profile_url ? (
                          <Button variant="ghost" size="icon" asChild>
                            <a href={follower.profile_url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3" data-testid="cards-results-mobile">
            {previewFollowers.map((follower) => {
              const selected = selectedIds.has(follower.id);
              const incomplete = isIncomplete(follower);
              return (
                <div
                  key={follower.id}
                  className={`p-4 rounded-md border space-y-3 transition-colors ${
                    selected ? "border-border bg-card" : "border-border/50 bg-muted/30 opacity-60"
                  }`}
                  data-testid={`card-follower-${follower.id}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <Checkbox 
                        checked={selected} 
                        onCheckedChange={() => toggleFollower(follower.id)}
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {follower.person_name ? (
                            <p className="font-medium truncate">{follower.person_name}</p>
                          ) : (
                            <p className="text-muted-foreground italic">No name</p>
                          )}
                          {incomplete && <AlertTriangle className="h-3 w-3 text-yellow-500" />}
                        </div>
                        {follower.title && (
                          <p className="text-sm text-muted-foreground truncate">{follower.title}</p>
                        )}
                      </div>
                    </div>
                    {follower.profile_url && (
                      <Button variant="ghost" size="icon" asChild>
                        <a href={follower.profile_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                  </div>
                  <div className="space-y-1 pl-7">
                    <p className="text-muted-foreground text-xs">Company</p>
                    <p className="truncate font-medium">{follower.company_name}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredFollowers.length > 50 && (
            <p className="text-center text-sm text-muted-foreground">
              Showing first 50 of {filteredFollowers.length} followers. All selected items will be exported.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
