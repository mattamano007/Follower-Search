import { useState, useRef, useCallback, useMemo } from "react";
import { Upload, FileText, Download, Search, CheckCircle, HelpCircle, ArrowRight, ArrowLeft, X, ExternalLink, Users, Building2, AlertTriangle, Check, Flame, Thermometer, Snowflake, Target, Zap, Mail, Linkedin, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ImportedFollower, ParseResponse, ICPCriteria } from "@shared/schema";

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
      <div className="flex items-center justify-center p-4 mb-6 rounded-lg border border-border bg-card">
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  if (data?.authenticated && data.user) {
    return (
      <div className="flex items-center justify-between p-4 mb-6 rounded-lg border border-green-500/30 bg-green-500/5" data-testid="linkedin-connected">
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
    <div className="flex flex-col sm:flex-row items-center justify-between p-4 mb-6 rounded-lg border border-border bg-card gap-4" data-testid="linkedin-connect">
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

type WizardStep = 1 | 2 | 3;

interface ParseStats {
  total: number;
  duplicatesRemoved: number;
  uniqueCompanies: number;
  withProfileUrl: number;
  withTitle: number;
  incompleteProfiles: number;
}

interface ICPStats {
  total: number;
  hotLeads: number;
  warmLeads: number;
  coldLeads: number;
  highIntentLeads: number;
  withEmail: number;
}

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

function StatCard({ icon: Icon, label, value, variant = "default" }: { 
  icon: React.ElementType; 
  label: string; 
  value: number | string;
  variant?: "default" | "warning";
}) {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-md border ${
      variant === "warning" ? "border-yellow-500/30 bg-yellow-500/5" : "border-border bg-card"
    }`}>
      <div className={`p-2 rounded-md ${
        variant === "warning" ? "bg-yellow-500/10" : "bg-primary/10"
      }`}>
        <Icon className={`h-4 w-4 ${variant === "warning" ? "text-yellow-500" : "text-primary"}`} />
      </div>
      <div>
        <p className="text-lg font-semibold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function ImportedFollowerCard({ 
  follower, 
  isSelected, 
  onToggle,
  isIncomplete 
}: { 
  follower: ImportedFollower; 
  isSelected: boolean;
  onToggle: () => void;
  isIncomplete: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-md border space-y-3 transition-colors ${
        isSelected ? "border-border bg-card" : "border-border/50 bg-muted/30 opacity-60"
      }`}
      data-testid={`import-card-${follower.id}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          <Checkbox 
            checked={isSelected} 
            onCheckedChange={onToggle}
            data-testid={`checkbox-card-${follower.id}`}
          />
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              {follower.person_name ? (
                <p className="font-medium truncate" data-testid={`import-text-name-${follower.id}`}>
                  {follower.person_name}
                </p>
              ) : (
                <p className="text-muted-foreground italic">No name</p>
              )}
              {isIncomplete && (
                <Tooltip>
                  <TooltipTrigger>
                    <AlertTriangle className="h-3 w-3 text-yellow-500" />
                  </TooltipTrigger>
                  <TooltipContent>Incomplete profile</TooltipContent>
                </Tooltip>
              )}
            </div>
            {follower.title && (
              <p className="text-sm text-muted-foreground truncate" data-testid={`import-text-title-${follower.id}`}>
                {follower.title}
              </p>
            )}
          </div>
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
      <div className="space-y-1 pl-7">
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
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchFilter, setSearchFilter] = useState("");
  const [parseStats, setParseStats] = useState<ParseStats | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [selectedIcpId, setSelectedIcpId] = useState<string>("");
  const [icpStats, setIcpStats] = useState<ICPStats | null>(null);
  const [exportFormat, setExportFormat] = useState<string>("csv");
  const [exportSegment, setExportSegment] = useState<string>("all");

  const { data: templatesData } = useQuery<{ templates: ICPCriteria[] }>({
    queryKey: ["/api/icp-templates"],
  });

  const icpTemplates = templatesData?.templates || [];

  const scoreMutation = useMutation({
    mutationFn: async (data: { leads: ImportedFollower[]; icpId: string }) => {
      const res = await apiRequest("POST", "/api/score-leads", data);
      return res.json() as Promise<{ success: boolean; leads: ImportedFollower[]; stats: ICPStats }>;
    },
    onSuccess: (data) => {
      setImportedFollowers(data.leads);
      setIcpStats(data.stats);
      toast({
        title: "Leads Scored",
        description: `${data.stats.hotLeads} hot leads, ${data.stats.warmLeads} warm leads found`,
      });
    },
    onError: () => {
      toast({
        title: "Scoring Failed",
        description: "Failed to score leads. Please try again.",
        variant: "destructive",
      });
    },
  });

  const parseMutation = useMutation({
    mutationFn: async (data: { content: string; source: "salesnav_export_csv" | "pasted_text" }) => {
      const res = await apiRequest("POST", "/api/parse", data);
      return res.json() as Promise<ParseResponse>;
    },
    onSuccess: (data) => {
      setImportedFollowers(data.followers);
      setSelectedIds(new Set(data.followers.map(f => f.id)));
      setWarnings(data.warnings || []);
      setSelectedIcpId("");
      setIcpStats(null);
      setExportSegment("all");
      
      if (data.stats) {
        setParseStats({
          total: data.total,
          duplicatesRemoved: data.duplicatesRemoved,
          uniqueCompanies: data.stats.uniqueCompanies,
          withProfileUrl: data.stats.withProfileUrl,
          withTitle: data.stats.withTitle,
          incompleteProfiles: data.stats.incompleteProfiles,
        });
      } else {
        setParseStats({
          total: data.total,
          duplicatesRemoved: data.duplicatesRemoved,
          uniqueCompanies: 0,
          withProfileUrl: 0,
          withTitle: 0,
          incompleteProfiles: 0,
        });
      }
      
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
    const sampleData = `Name,Title,Company,Company URL,Profile URL,Location
John Smith,Product Manager,Acme Corp,https://linkedin.com/company/acme,https://linkedin.com/in/johnsmith,San Francisco CA
Jane Doe,Software Engineer,TechStart Inc,https://linkedin.com/company/techstart,https://linkedin.com/in/janedoe,New York NY
Mike Johnson,VP of Sales,Global Solutions,https://linkedin.com/company/globalsolutions,https://linkedin.com/in/mikejohnson,Austin TX
Sarah Williams,Marketing Director,Digital Ventures,https://linkedin.com/company/digitalventures,https://linkedin.com/in/sarahwilliams,Seattle WA
Alex Chen,CTO,Startup Labs,https://linkedin.com/company/startuplabs,https://linkedin.com/in/alexchen,Boston MA`;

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

  const exportData = selectedFollowers;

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
    const currentFiltered = importedFollowers.filter((follower) => {
      if (!searchFilter) return true;
      const search = searchFilter.toLowerCase();
      return (
        follower.company_name.toLowerCase().includes(search) ||
        follower.person_name?.toLowerCase().includes(search) ||
        follower.title?.toLowerCase().includes(search)
      );
    });
    
    const allCurrentlySelected = currentFiltered.every(f => selectedIds.has(f.id));
    if (allCurrentlySelected && currentFiltered.length > 0) {
      const newSet = new Set(selectedIds);
      currentFiltered.forEach(f => newSet.delete(f.id));
      setSelectedIds(newSet);
    } else {
      const newSet = new Set(selectedIds);
      currentFiltered.forEach(f => newSet.add(f.id));
      setSelectedIds(newSet);
    }
  }, [importedFollowers, searchFilter, selectedIds]);

  const exportToCSV = () => {
    const headers = ["Person Name", "Title", "Company Name", "Company URL", "Profile URL"];
    const csvContent = [
      headers.join(","),
      ...exportData.map((f) =>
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
      description: `Exported ${exportData.length} followers to CSV`,
    });
  };

  const exportToJSON = () => {
    const jsonContent = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `followers_export_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: `Exported ${exportData.length} followers to JSON`,
    });
  };

  const getSegmentedData = useCallback(() => {
    let data = exportData;
    if (icpStats && exportSegment !== "all") {
      if (exportSegment === "hot") {
        data = exportData.filter(f => f.icpTier === "hot");
      } else if (exportSegment === "warm") {
        data = exportData.filter(f => f.icpTier === "hot" || f.icpTier === "warm");
      } else if (exportSegment === "highintent") {
        data = exportData.filter(f => f.isHighIntent);
      }
    }
    return data;
  }, [exportData, exportSegment, icpStats]);

  const getExportCount = useCallback(() => {
    return getSegmentedData().length;
  }, [getSegmentedData]);

  const splitName = (fullName: string | undefined) => {
    if (!fullName) return { firstName: "", lastName: "" };
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) {
      return { firstName: parts[0], lastName: "" };
    }
    return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
  };

  const exportToHubSpot = (data: ImportedFollower[]) => {
    const headers = ["Email", "First Name", "Last Name", "Company Name", "Job Title", "LinkedIn URL", "ICP Score", "High Intent", "Lead Source"];
    const csvContent = [
      headers.join(","),
      ...data.map((f) => {
        const { firstName, lastName } = splitName(f.person_name);
        return [
          f.email || "", firstName, lastName, f.company_name,
          f.title || "", f.profile_url || "", f.icpScore?.toString() || "",
          f.isHighIntent ? "Yes" : "No", "Competitor Follower Import"
        ].map((field) => `"${String(field).replace(/"/g, '""')}"`).join(",");
      }),
    ].join("\n");
    return csvContent;
  };

  const exportToApollo = (data: ImportedFollower[]) => {
    const headers = ["First Name", "Last Name", "Title", "Email", "Company", "Company Domain", "LinkedIn URL", "ICP Score"];
    const csvContent = [
      headers.join(","),
      ...data.map((f) => {
        const { firstName, lastName } = splitName(f.person_name);
        const domain = f.company_url?.replace(/https?:\/\/(www\.)?/, "").split("/")[0] || "";
        return [
          firstName, lastName, f.title || "", f.email || "",
          f.company_name, domain, f.profile_url || "", f.icpScore?.toString() || ""
        ].map((field) => `"${String(field).replace(/"/g, '""')}"`).join(",");
      }),
    ].join("\n");
    return csvContent;
  };

  const handleExport = () => {
    const data = getSegmentedData();
    let content: string;
    let filename: string;
    let mimeType: string;

    const dateStr = new Date().toISOString().split("T")[0];

    if (exportFormat === "json") {
      content = JSON.stringify(data, null, 2);
      filename = `followers_export_${dateStr}.json`;
      mimeType = "application/json";
    } else if (exportFormat === "hubspot") {
      content = exportToHubSpot(data);
      filename = `followers_hubspot_${dateStr}.csv`;
      mimeType = "text/csv";
    } else if (exportFormat === "apollo") {
      content = exportToApollo(data);
      filename = `followers_apollo_${dateStr}.csv`;
      mimeType = "text/csv";
    } else {
      const headers = ["Person Name", "Title", "Company Name", "Company URL", "Profile URL", "ICP Score", "ICP Tier", "High Intent"];
      content = [
        headers.join(","),
        ...data.map((f) =>
          [f.person_name || "", f.title || "", f.company_name, f.company_url || "", f.profile_url || "",
           f.icpScore?.toString() || "", f.icpTier || "", f.isHighIntent ? "Yes" : "No"]
            .map((field) => `"${String(field).replace(/"/g, '""')}"`)
            .join(",")
        ),
      ].join("\n");
      filename = `followers_export_${dateStr}.csv`;
      mimeType = "text/csv";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: `Exported ${data.length} leads to ${exportFormat.toUpperCase()}`,
    });
  };

  const startOver = () => {
    setStep(1);
    setImportedFollowers([]);
    setSelectedIds(new Set());
    setPastedText("");
    setParseStats(null);
    setSearchFilter("");
    setWarnings([]);
    setSelectedIcpId("");
    setIcpStats(null);
    setExportFormat("csv");
    setExportSegment("all");
  };

  const previewFollowers = filteredFollowers.slice(0, 50);
  const allFilteredSelected = filteredFollowers.length > 0 && filteredFollowers.every(f => selectedIds.has(f.id));

  return (
    <div className="space-y-6" data-testid="follower-wizard">
      <LinkedInConnect />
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

              <div className="p-4 rounded-md bg-muted/30 border border-border text-sm">
                <p className="font-medium mb-2">Expected CSV columns:</p>
                <p className="text-muted-foreground text-xs">
                  Name, Title, Company, Profile URL, Company URL (and variations like "Full Name", "Job Title", etc.)
                </p>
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
                Select the followers you want to export
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={startOver} className="gap-2" data-testid="button-start-over">
                <ArrowLeft className="h-4 w-4" />
                Start Over
              </Button>
              <Button 
                onClick={() => setStep(3)} 
                className="gap-2" 
                disabled={selectedIds.size === 0}
                data-testid="button-next-export"
              >
                Continue to Export
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Statistics */}
          {parseStats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="stats-container">
              <StatCard 
                icon={Users} 
                label="Total Followers" 
                value={parseStats.total} 
              />
              <StatCard 
                icon={Building2} 
                label="Unique Companies" 
                value={parseStats.uniqueCompanies} 
              />
              <StatCard 
                icon={CheckCircle} 
                label="With Profile URL" 
                value={parseStats.withProfileUrl} 
              />
              {parseStats.incompleteProfiles > 0 && (
                <StatCard 
                  icon={AlertTriangle} 
                  label="Incomplete Profiles" 
                  value={parseStats.incompleteProfiles}
                  variant="warning"
                />
              )}
            </div>
          )}

          {/* ICP Scoring Section */}
          <div className="p-4 rounded-md border bg-card space-y-4" data-testid="icp-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Lead Scoring (ICP)</h3>
              </div>
              <div className="flex items-center gap-2">
                <Select value={selectedIcpId} onValueChange={setSelectedIcpId}>
                  <SelectTrigger className="w-[220px]" data-testid="select-icp">
                    <SelectValue placeholder="Select ICP profile..." />
                  </SelectTrigger>
                  <SelectContent>
                    {icpTemplates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={() => selectedIcpId && scoreMutation.mutate({ leads: importedFollowers, icpId: selectedIcpId })}
                  disabled={!selectedIcpId || scoreMutation.isPending}
                  data-testid="button-score-leads"
                >
                  {scoreMutation.isPending ? "Scoring..." : "Score Leads"}
                </Button>
              </div>
            </div>

            {icpStats && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="icp-stats">
                <div className="flex items-center gap-2 p-3 rounded-md border border-red-500/30 bg-red-500/5">
                  <Flame className="h-4 w-4 text-red-500" />
                  <div>
                    <p className="text-lg font-semibold">{icpStats.hotLeads}</p>
                    <p className="text-xs text-muted-foreground">Hot Leads (80+)</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-md border border-orange-500/30 bg-orange-500/5">
                  <Thermometer className="h-4 w-4 text-orange-500" />
                  <div>
                    <p className="text-lg font-semibold">{icpStats.warmLeads}</p>
                    <p className="text-xs text-muted-foreground">Warm Leads (60-79)</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-md border border-blue-500/30 bg-blue-500/5">
                  <Snowflake className="h-4 w-4 text-blue-500" />
                  <div>
                    <p className="text-lg font-semibold">{icpStats.coldLeads}</p>
                    <p className="text-xs text-muted-foreground">Cold Leads (0-59)</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-md border border-purple-500/30 bg-purple-500/5">
                  <Zap className="h-4 w-4 text-purple-500" />
                  <div>
                    <p className="text-lg font-semibold">{icpStats.highIntentLeads}</p>
                    <p className="text-xs text-muted-foreground">High Intent</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="p-3 rounded-md bg-yellow-500/10 border border-yellow-500/30 text-sm" data-testid="warnings-container">
              <div className="flex items-center gap-2 text-yellow-500 font-medium mb-1">
                <AlertTriangle className="h-4 w-4" />
                Data Quality Notice
              </div>
              {warnings.map((warning, i) => (
                <p key={i} className="text-muted-foreground">{warning}</p>
              ))}
            </div>
          )}

          {/* Filter and Selection Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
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
            <Button 
              variant="outline" 
              onClick={toggleAll}
              className="gap-2"
              data-testid="button-toggle-all"
            >
              {allFilteredSelected ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
              {allFilteredSelected ? "Deselect All" : "Select All"}
            </Button>
          </div>

          <div className="text-sm text-muted-foreground flex items-center justify-between">
            <span>
              {selectedIds.size} of {filteredFollowers.length} selected
              {searchFilter && " (filtered)"}
            </span>
            {parseStats && parseStats.duplicatesRemoved > 0 && (
              <Badge variant="secondary">{parseStats.duplicatesRemoved} duplicates removed</Badge>
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block border rounded-md overflow-hidden" data-testid="table-review">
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
                  {icpStats && <TableHead className="w-[80px]">ICP Score</TableHead>}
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
                      {icpStats && (
                        <TableCell>
                          {follower.icpScore !== undefined ? (
                            <Badge 
                              variant={follower.icpTier === "hot" ? "default" : "secondary"}
                              className={
                                follower.icpTier === "hot" 
                                  ? "bg-red-500/20 text-red-400 border-red-500/30" 
                                  : follower.icpTier === "warm"
                                  ? "bg-orange-500/20 text-orange-400 border-orange-500/30"
                                  : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                              }
                            >
                              {follower.icpScore}
                            </Badge>
                          ) : "-"}
                        </TableCell>
                      )}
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
          <div className="md:hidden space-y-3" data-testid="cards-review-mobile">
            {previewFollowers.map((follower) => (
              <ImportedFollowerCard 
                key={follower.id} 
                follower={follower}
                isSelected={selectedIds.has(follower.id)}
                onToggle={() => toggleFollower(follower.id)}
                isIncomplete={isIncomplete(follower)}
              />
            ))}
          </div>

          {filteredFollowers.length > 50 && (
            <p className="text-center text-sm text-muted-foreground">
              Showing first 50 of {filteredFollowers.length} followers. All selected items will be exported.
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
                {exportData.length} followers ready to export
              </p>
            </div>
            <Button variant="outline" onClick={() => setStep(2)} className="gap-2" data-testid="button-back-review">
              <ArrowLeft className="h-4 w-4" />
              Back to Review
            </Button>
          </div>

          {/* Export Summary */}
          <div className="p-4 rounded-md border bg-card" data-testid="export-summary">
            <h3 className="font-semibold mb-3">Export Summary</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Total Selected</p>
                <p className="text-lg font-semibold">{exportData.length}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Companies</p>
                <p className="text-lg font-semibold">
                  {new Set(exportData.map(f => f.company_name.toLowerCase())).size}
                </p>
              </div>
              {icpStats && (
                <>
                  <div>
                    <p className="text-muted-foreground">Hot Leads</p>
                    <p className="text-lg font-semibold text-red-400">
                      {exportData.filter(f => f.icpTier === "hot").length}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Warm Leads</p>
                    <p className="text-lg font-semibold text-orange-400">
                      {exportData.filter(f => f.icpTier === "warm").length}
                    </p>
                  </div>
                </>
              )}
              {!icpStats && (
                <>
                  <div>
                    <p className="text-muted-foreground">With Profile URL</p>
                    <p className="text-lg font-semibold">
                      {exportData.filter(f => f.profile_url).length}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Complete Profiles</p>
                    <p className="text-lg font-semibold">
                      {exportData.filter(f => f.person_name && f.title && f.profile_url).length}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Segmentation */}
          {icpStats && (
            <div className="p-4 rounded-md border bg-card space-y-3" data-testid="export-segmentation">
              <h3 className="font-semibold">Export Segment</h3>
              <div className="flex flex-wrap gap-2">
                <Button 
                  variant={exportSegment === "all" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setExportSegment("all")}
                  data-testid="segment-all"
                >
                  All Leads ({exportData.length})
                </Button>
                <Button 
                  variant={exportSegment === "hot" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setExportSegment("hot")}
                  data-testid="segment-hot"
                >
                  <Flame className="h-3 w-3 mr-1" />
                  Hot Only ({exportData.filter(f => f.icpTier === "hot").length})
                </Button>
                <Button 
                  variant={exportSegment === "warm" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setExportSegment("warm")}
                  data-testid="segment-warm"
                >
                  <Thermometer className="h-3 w-3 mr-1" />
                  Warm+ ({exportData.filter(f => f.icpTier === "hot" || f.icpTier === "warm").length})
                </Button>
                <Button 
                  variant={exportSegment === "highintent" ? "default" : "outline"} 
                  size="sm"
                  onClick={() => setExportSegment("highintent")}
                  data-testid="segment-highintent"
                >
                  <Zap className="h-3 w-3 mr-1" />
                  High Intent ({exportData.filter(f => f.isHighIntent).length})
                </Button>
              </div>
            </div>
          )}

          {/* Export Format Selection */}
          <div className="p-4 rounded-md border bg-card space-y-3" data-testid="export-format">
            <h3 className="font-semibold">Export Format</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <Button 
                variant={exportFormat === "csv" ? "default" : "outline"} 
                size="sm"
                onClick={() => setExportFormat("csv")}
                data-testid="format-csv"
              >
                Generic CSV
              </Button>
              <Button 
                variant={exportFormat === "hubspot" ? "default" : "outline"} 
                size="sm"
                onClick={() => setExportFormat("hubspot")}
                data-testid="format-hubspot"
              >
                HubSpot CSV
              </Button>
              <Button 
                variant={exportFormat === "apollo" ? "default" : "outline"} 
                size="sm"
                onClick={() => setExportFormat("apollo")}
                data-testid="format-apollo"
              >
                Apollo.io CSV
              </Button>
              <Button 
                variant={exportFormat === "json" ? "default" : "outline"} 
                size="sm"
                onClick={() => setExportFormat("json")}
                data-testid="format-json"
              >
                JSON
              </Button>
            </div>
          </div>

          {/* Download Button */}
          <Button 
            className="w-full gap-2" 
            size="lg"
            onClick={handleExport}
            data-testid="button-download"
          >
            <Download className="h-5 w-5" />
            Download {exportFormat.toUpperCase()} ({getExportCount()} leads)
          </Button>

          <div className="text-center">
            <Button variant="ghost" onClick={startOver} className="text-muted-foreground" data-testid="link-import-more">
              Import more followers
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
