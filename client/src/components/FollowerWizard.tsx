import { useState, useRef, useCallback } from "react";
import { Upload, FileText, Download, Search, CheckCircle, HelpCircle, ArrowRight, ArrowLeft, X, ExternalLink, Filter } from "lucide-react";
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

type WizardStep = 1 | 2 | 3;

function StepIndicator({ currentStep }: { currentStep: WizardStep }) {
  const steps = [
    { number: 1, label: "Import" },
    { number: 2, label: "Review" },
    { number: 3, label: "Export" },
  ];

  return (
    <div className="flex items-center justify-center gap-2 mb-8" data-testid="wizard-stepper">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
              step.number === currentStep
                ? "bg-primary text-primary-foreground"
                : step.number < currentStep
                ? "bg-primary/20 text-primary"
                : "bg-muted text-muted-foreground"
            }`}
            data-testid={`step-${step.number}`}
          >
            {step.number < currentStep ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <span className="w-4 h-4 flex items-center justify-center text-sm font-medium">
                {step.number}
              </span>
            )}
            <span className="text-sm font-medium">{step.label}</span>
          </div>
          {index < steps.length - 1 && (
            <ArrowRight className="h-4 w-4 mx-2 text-muted-foreground" />
          )}
        </div>
      ))}
    </div>
  );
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
      </div>
    </div>
  );
}

export default function FollowerWizard() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  
  const [step, setStep] = useState<WizardStep>(1);
  const [pastedText, setPastedText] = useState("");
  const [importedFollowers, setImportedFollowers] = useState<ImportedFollower[]>([]);
  const [searchFilter, setSearchFilter] = useState("");
  const [parseStats, setParseStats] = useState<{ total: number; duplicatesRemoved: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const parseMutation = useMutation({
    mutationFn: async (data: { content: string; source: "salesnav_export_csv" | "pasted_text" }) => {
      const res = await apiRequest("POST", "/api/parse", data);
      return res.json() as Promise<ParseResponse>;
    },
    onSuccess: (data) => {
      setImportedFollowers(data.followers);
      setParseStats({ total: data.total, duplicatesRemoved: data.duplicatesRemoved });
      
      if (data.followers.length > 0) {
        toast({
          title: "Import Successful",
          description: `Imported ${data.total} followers${data.duplicatesRemoved > 0 ? ` (${data.duplicatesRemoved} duplicates removed)` : ""}`,
        });
        setStep(2);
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
    const sampleData = `Name,Title,Company,Company URL,Profile URL
John Smith,Product Manager,Acme Corp,https://linkedin.com/company/acme,https://linkedin.com/in/johnsmith
Jane Doe,Software Engineer,TechStart Inc,https://linkedin.com/company/techstart,https://linkedin.com/in/janedoe
Mike Johnson,VP of Sales,Global Solutions,https://linkedin.com/company/globalsolutions,https://linkedin.com/in/mikejohnson`;

    const blob = new Blob([sampleData], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_followers.csv";
    a.click();
    window.URL.revokeObjectURL(url);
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
    const headers = ["Person Name", "Title", "Company Name", "Company URL", "Profile URL"];
    const csvContent = [
      headers.join(","),
      ...filteredFollowers.map((f) =>
        [f.person_name || "", f.title || "", f.company_name, f.company_url || "", f.profile_url || ""]
          .map((field) => `"${field}"`)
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
      description: `Exported ${filteredFollowers.length} followers to CSV`,
    });
  };

  const exportToJSON = () => {
    const jsonContent = JSON.stringify(filteredFollowers, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `followers_export_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: `Exported ${filteredFollowers.length} followers to JSON`,
    });
  };

  const startOver = () => {
    setStep(1);
    setImportedFollowers([]);
    setPastedText("");
    setParseStats(null);
    setSearchFilter("");
  };

  const previewFollowers = filteredFollowers.slice(0, 20);

  return (
    <div className="space-y-6" data-testid="follower-wizard">
      <StepIndicator currentStep={step} />

      {/* Step 1: Import */}
      {step === 1 && (
        <div className="space-y-6" data-testid="step-import">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-2xl font-semibold" data-testid="step-import-title">Import Your Follower Data</h2>
            <p className="text-muted-foreground">
              Export followers from LinkedIn Sales Navigator, then upload here.
            </p>
          </div>

          <Tabs defaultValue="upload" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6" data-testid="tabs-import-method">
              <TabsTrigger value="upload" data-testid="tab-upload">
                <Upload className="h-4 w-4 mr-2" />
                Upload CSV
              </TabsTrigger>
              <TabsTrigger value="paste" data-testid="tab-paste">
                <FileText className="h-4 w-4 mr-2" />
                Paste Text
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-6" data-testid="content-upload">
              <div
                ref={dropZoneRef}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}
                onClick={() => fileInputRef.current?.click()}
                data-testid="dropzone-upload"
              >
                <Upload className={`h-12 w-12 mx-auto mb-4 ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
                <p className="text-lg font-medium mb-2">
                  {isDragging ? "Drop your file here" : "Drag & drop your CSV file here"}
                </p>
                <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileInputChange}
                  className="hidden"
                  data-testid="input-file-upload"
                />
                <Button
                  size="lg"
                  disabled={parseMutation.isPending}
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  data-testid="button-upload-csv"
                >
                  {parseMutation.isPending ? "Processing..." : "Upload Follower Export (CSV)"}
                </Button>
              </div>

              <div className="flex items-center justify-center gap-6 text-sm">
                <Button
                  variant="ghost"
                  className="gap-1 text-muted-foreground p-0 h-auto"
                  onClick={downloadSampleCSV}
                  data-testid="link-download-sample"
                >
                  <Download className="h-4 w-4" />
                  Download sample CSV template
                </Button>
                <HelpModal />
              </div>
            </TabsContent>

            <TabsContent value="paste" className="space-y-4" data-testid="content-paste">
              <Textarea
                placeholder="Paste your follower data here...

Example formats:
John Smith, Product Manager, Acme Corp
Jane Doe - Software Engineer at TechStart
Name | Title | Company"
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                className="min-h-[250px] font-mono text-sm"
                data-testid="textarea-paste"
              />
              <Button
                onClick={handlePaste}
                disabled={!pastedText.trim() || parseMutation.isPending}
                className="w-full"
                size="lg"
                data-testid="button-parse-paste"
              >
                {parseMutation.isPending ? "Processing..." : "Import Pasted Data"}
              </Button>
              <div className="flex justify-center">
                <HelpModal />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Step 2: Review */}
      {step === 2 && (
        <div className="space-y-6" data-testid="step-review">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold" data-testid="step-review-title">Review Your Data</h2>
              <p className="text-muted-foreground">
                {parseStats && `${parseStats.total} followers imported`}
                {parseStats && parseStats.duplicatesRemoved > 0 && ` (${parseStats.duplicatesRemoved} duplicates removed)`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={startOver} className="gap-2" data-testid="button-start-over">
                <ArrowLeft className="h-4 w-4" />
                Start Over
              </Button>
              <Button onClick={() => setStep(3)} className="gap-2" data-testid="button-next-export">
                Continue to Export
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3">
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
            {searchFilter && (
              <Button variant="ghost" size="icon" onClick={() => setSearchFilter("")} data-testid="button-clear-filter">
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="text-sm text-muted-foreground">
            Showing {filteredFollowers.length} of {importedFollowers.length} followers
            {searchFilter && " (filtered)"}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block border rounded-md overflow-hidden" data-testid="table-review">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead className="w-[100px]">Profile</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {previewFollowers.map((follower) => (
                  <TableRow key={follower.id} data-testid={`row-follower-${follower.id}`}>
                    <TableCell className="font-medium">{follower.person_name || "-"}</TableCell>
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
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3" data-testid="cards-review-mobile">
            {previewFollowers.map((follower) => (
              <ImportedFollowerCard key={follower.id} follower={follower} />
            ))}
          </div>

          {filteredFollowers.length > 20 && (
            <p className="text-center text-sm text-muted-foreground">
              Showing first 20 of {filteredFollowers.length} followers. Export to see all.
            </p>
          )}
        </div>
      )}

      {/* Step 3: Export */}
      {step === 3 && (
        <div className="space-y-6" data-testid="step-export">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold" data-testid="step-export-title">Export Your Data</h2>
              <p className="text-muted-foreground">
                {filteredFollowers.length} followers ready to export
              </p>
            </div>
            <Button variant="outline" onClick={() => setStep(2)} className="gap-2" data-testid="button-back-review">
              <ArrowLeft className="h-4 w-4" />
              Back to Review
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div
              className="border rounded-lg p-6 hover-elevate cursor-pointer transition-all"
              onClick={exportToCSV}
              data-testid="card-export-csv"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-md bg-primary/10">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Export as CSV</h3>
                  <p className="text-sm text-muted-foreground">Spreadsheet-compatible format</p>
                </div>
              </div>
              <Button className="w-full gap-2" data-testid="button-export-csv">
                <Download className="h-4 w-4" />
                Download CSV
              </Button>
            </div>

            <div
              className="border rounded-lg p-6 hover-elevate cursor-pointer transition-all"
              onClick={exportToJSON}
              data-testid="card-export-json"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-md bg-primary/10">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Export as JSON</h3>
                  <p className="text-sm text-muted-foreground">For developers and integrations</p>
                </div>
              </div>
              <Button variant="outline" className="w-full gap-2" data-testid="button-export-json">
                <Download className="h-4 w-4" />
                Download JSON
              </Button>
            </div>
          </div>

          <div className="text-center pt-4">
            <Button variant="ghost" onClick={startOver} className="text-muted-foreground" data-testid="link-import-more">
              Import more followers
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
