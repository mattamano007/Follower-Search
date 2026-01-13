import { useState, useRef } from "react";
import { Upload, FileText, Download, Search, AlertCircle, CheckCircle, X, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { ImportedFollower, ParseResponse } from "@shared/schema";

function ImportedFollowerCard({ follower }: { follower: ImportedFollower }) {
  return (
    <div
      className="p-4 rounded-md border border-border bg-card space-y-3"
      data-testid={`import-card-${follower.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          {follower.person_name && (
            <p className="font-medium truncate" data-testid={`import-text-name-${follower.id}`}>
              {follower.person_name}
            </p>
          )}
          {follower.title && (
            <p className="text-sm text-muted-foreground truncate" data-testid={`import-text-title-${follower.id}`}>
              {follower.title}
            </p>
          )}
        </div>
        {follower.profile_url && (
          <Button
            variant="ghost"
            size="icon"
            asChild
            data-testid={`import-button-profile-${follower.id}`}
          >
            <a
              href={follower.profile_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View LinkedIn profile"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-muted-foreground text-xs">Company</p>
        <p className="truncate font-medium" data-testid={`import-text-company-${follower.id}`}>
          {follower.company_name}
        </p>
        {follower.company_url && (
          <a
            href={follower.company_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary hover:underline truncate block"
            data-testid={`import-link-company-${follower.id}`}
          >
            {follower.company_url}
          </a>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="text-xs" data-testid={`import-badge-source-${follower.id}`}>
          {follower.source === "salesnav_export_csv" ? "CSV Import" : "Pasted"}
        </Badge>
      </div>
    </div>
  );
}

export default function ImportFollowers() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [importedFollowers, setImportedFollowers] = useState<ImportedFollower[]>([]);
  const [searchFilter, setSearchFilter] = useState("");
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [parseStats, setParseStats] = useState<{ total: number; duplicatesRemoved: number } | null>(null);

  const parseMutation = useMutation({
    mutationFn: async (data: { content: string; source: "salesnav_export_csv" | "pasted_text" }) => {
      const res = await apiRequest("POST", "/api/parse", data);
      return res.json() as Promise<ParseResponse>;
    },
    onSuccess: (data) => {
      setImportedFollowers(data.followers);
      setParseStats({ total: data.total, duplicatesRemoved: data.duplicatesRemoved });
      setParseErrors(data.errors || []);
      
      if (data.followers.length > 0) {
        toast({
          title: "Import Successful",
          description: `Imported ${data.total} followers${data.duplicatesRemoved > 0 ? ` (${data.duplicatesRemoved} duplicates removed)` : ""}`,
        });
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const content = await file.text();
    parseMutation.mutate({ content, source: "salesnav_export_csv" });
    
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

  const filteredFollowers = importedFollowers.filter((follower) => {
    if (!searchFilter) return true;
    const search = searchFilter.toLowerCase();
    return (
      follower.company_name.toLowerCase().includes(search) ||
      follower.person_name?.toLowerCase().includes(search) ||
      follower.title?.toLowerCase().includes(search)
    );
  });

  const exportToCSV = () => {
    if (filteredFollowers.length === 0) {
      toast({
        title: "No Data to Export",
        description: "Please import followers first.",
        variant: "destructive",
      });
      return;
    }

    const headers = ["Person Name", "Title", "Company Name", "Company URL", "Profile URL", "Source", "Import Timestamp"];
    const csvContent = [
      headers.join(","),
      ...filteredFollowers.map((f) =>
        [f.person_name || "", f.title || "", f.company_name, f.company_url || "", f.profile_url || "", f.source, f.import_timestamp]
          .map((field) => `"${field}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `imported_followers_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: `Exported ${filteredFollowers.length} followers to CSV`,
    });
  };

  const exportToJSON = () => {
    if (filteredFollowers.length === 0) {
      toast({
        title: "No Data to Export",
        description: "Please import followers first.",
        variant: "destructive",
      });
      return;
    }

    const jsonContent = JSON.stringify(filteredFollowers, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `imported_followers_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: `Exported ${filteredFollowers.length} followers to JSON`,
    });
  };

  const clearImport = () => {
    setImportedFollowers([]);
    setPastedText("");
    setParseErrors([]);
    setParseStats(null);
    setSearchFilter("");
  };

  const previewFollowers = filteredFollowers.slice(0, 20);
  const hasMoreFollowers = filteredFollowers.length > 20;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2" data-testid="button-import-followers">
          <Upload className="h-4 w-4" />
          Import Followers
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-import">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2" data-testid="text-import-title">
            <Upload className="h-5 w-5" />
            Import Followers
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {importedFollowers.length === 0 ? (
            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full grid-cols-2" data-testid="tabs-import-method">
                <TabsTrigger value="upload" data-testid="tab-upload">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload CSV
                </TabsTrigger>
                <TabsTrigger value="paste" data-testid="tab-paste">
                  <FileText className="h-4 w-4 mr-2" />
                  Paste Text
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="space-y-4" data-testid="content-upload">
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                  <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Upload a CSV file exported from LinkedIn Sales Navigator
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    data-testid="input-file-upload"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={parseMutation.isPending}
                    data-testid="button-select-file"
                  >
                    {parseMutation.isPending ? "Processing..." : "Select CSV File"}
                  </Button>
                </div>
                <div className="p-4 rounded-md bg-muted/50 border border-border">
                  <p className="text-sm font-medium mb-2">Supported CSV Headers:</p>
                  <p className="text-xs text-muted-foreground">
                    Name, Full Name, Title, Job Title, Company, Current Company, Organization, 
                    Profile URL, LinkedIn URL, Company URL
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="paste" className="space-y-4" data-testid="content-paste">
                <Textarea
                  placeholder="Paste your follower data here (tab-separated, pipe-separated, or plain text)..."
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  className="min-h-[200px] font-mono text-sm"
                  data-testid="textarea-paste"
                />
                <Button
                  onClick={handlePaste}
                  disabled={!pastedText.trim() || parseMutation.isPending}
                  className="w-full"
                  data-testid="button-parse-paste"
                >
                  {parseMutation.isPending ? "Processing..." : "Parse Pasted Data"}
                </Button>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="space-y-4">
              {parseStats && (
                <div className="flex items-center gap-3 p-4 rounded-md bg-green-500/10 border border-green-500/20">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <div>
                    <p className="font-medium text-green-400" data-testid="text-import-success">
                      Imported {parseStats.total} followers
                    </p>
                    {parseStats.duplicatesRemoved > 0 && (
                      <p className="text-sm text-muted-foreground" data-testid="text-duplicates-removed">
                        {parseStats.duplicatesRemoved} duplicates removed
                      </p>
                    )}
                  </div>
                </div>
              )}

              {parseErrors.length > 0 && (
                <div className="flex items-start gap-3 p-4 rounded-md bg-amber-500/10 border border-amber-500/20">
                  <AlertCircle className="h-5 w-5 text-amber-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-400">Warnings</p>
                    <ul className="text-sm text-muted-foreground list-disc ml-4 mt-1">
                      {parseErrors.map((error, i) => (
                        <li key={i} data-testid={`text-parse-error-${i}`}>{error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Filter by company name, person, or title..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="pl-10"
                    data-testid="input-filter-imported"
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={exportToCSV} data-testid="button-export-csv">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" onClick={exportToJSON} data-testid="button-export-json">
                    JSON
                  </Button>
                  <Button variant="ghost" size="icon" onClick={clearImport} data-testid="button-clear-import">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="text-sm text-muted-foreground" data-testid="text-result-count">
                Showing {previewFollowers.length} of {filteredFollowers.length} followers
                {hasMoreFollowers && " (first 20 shown)"}
              </div>

              <div className="hidden md:block border border-border rounded-lg overflow-hidden" data-testid="table-imported-desktop">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Company URL</TableHead>
                      <TableHead>Profile</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewFollowers.map((follower) => (
                      <TableRow key={follower.id} data-testid={`desktop-row-${follower.id}`}>
                        <TableCell className="font-medium" data-testid={`desktop-text-name-${follower.id}`}>
                          {follower.person_name || "-"}
                        </TableCell>
                        <TableCell data-testid={`desktop-text-title-${follower.id}`}>
                          {follower.title || "-"}
                        </TableCell>
                        <TableCell className="font-medium" data-testid={`desktop-text-company-${follower.id}`}>
                          {follower.company_name}
                        </TableCell>
                        <TableCell data-testid={`desktop-text-company-url-${follower.id}`}>
                          {follower.company_url ? (
                            <a
                              href={follower.company_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline truncate block max-w-[200px]"
                            >
                              {follower.company_url}
                            </a>
                          ) : "-"}
                        </TableCell>
                        <TableCell data-testid={`desktop-cell-profile-${follower.id}`}>
                          {follower.profile_url ? (
                            <Button variant="ghost" size="icon" asChild>
                              <a
                                href={follower.profile_url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          ) : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="md:hidden space-y-3" data-testid="cards-imported-mobile">
                {previewFollowers.map((follower) => (
                  <ImportedFollowerCard key={follower.id} follower={follower} />
                ))}
              </div>

              {hasMoreFollowers && (
                <p className="text-center text-sm text-muted-foreground" data-testid="text-more-followers">
                  Export to see all {filteredFollowers.length} followers
                </p>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
