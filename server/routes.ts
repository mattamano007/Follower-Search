import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { connectionCredentialsSchema, searchRequestSchema, parseRequestSchema, icpCriteriaSchema, type Follower, type ImportedFollower } from "@shared/schema";
import { parseCSV, parsePastedText } from "./parseFollowers";
import { scoreAllLeads, identifyHighIntentLeads, getLeadStats } from "./icp-scorer";
import { icpTemplates } from "@shared/icp-templates";

// Mock data generator
function generateMockFollowers(companyName: string): Follower[] {
  const titles = [
    "CEO", "CFO", "CTO", "VP Sales", "VP Finance", "Director of Finance",
    "Head of Marketing", "Senior Accountant", "Financial Analyst",
    "Product Manager", "Operations Manager", "Controller", "Treasurer",
    "Chief Accountant", "Bookkeeper", "Finance Director"
  ];
  
  const companies = [
    "Tech Startup Inc", "Finance Corp", "Marketing Agency", "Consulting Group",
    "Software Solutions", "Digital Ventures", "Cloud Systems", "Data Analytics Co"
  ];
  
  const locations = [
    "San Francisco, CA", "New York, NY", "Austin, TX", "Seattle, WA",
    "Boston, MA", "Chicago, IL", "Los Angeles, CA", "Denver, CO"
  ];
  
  const industries = ["Technology", "Finance", "Marketing", "Consulting", "SaaS", "E-commerce"];
  
  const firstNames = [
    "James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda",
    "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica",
    "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Nancy", "Daniel", "Lisa"
  ];
  
  const lastNames = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
    "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
    "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White"
  ];
  
  const connectionDegrees: Array<"1st" | "2nd" | "3rd"> = ["1st", "2nd", "3rd"];

  return Array.from({ length: 50 }, (_, i) => {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const fullName = `${firstName} ${lastName}`;
    
    return {
      id: `follower_${i + 1}`,
      name: fullName,
      title: titles[Math.floor(Math.random() * titles.length)],
      company: companies[Math.floor(Math.random() * companies.length)],
      location: locations[Math.floor(Math.random() * locations.length)],
      connectionDegree: connectionDegrees[Math.floor(Math.random() * 3)],
      industry: industries[Math.floor(Math.random() * industries.length)],
      followingCompany: companyName,
      profileUrl: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}-${i + 1}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`
    };
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Connection endpoint (mock)
  app.post("/api/connect", async (req, res) => {
    try {
      const result = connectionCredentialsSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid credentials format" 
        });
      }

      // Simulate connection delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real implementation, this would validate with LinkedIn API
      return res.json({ 
        success: true, 
        message: "Connected to LinkedIn Sales Navigator" 
      });
    } catch (error) {
      return res.status(500).json({ 
        success: false, 
        message: "Failed to connect" 
      });
    }
  });

  // Search followers endpoint
  app.post("/api/search", async (req, res) => {
    try {
      const result = searchRequestSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid search request",
          errors: result.error.flatten()
        });
      }

      const { companyName } = result.data;
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Generate mock followers
      const followers = generateMockFollowers(companyName);
      
      return res.json({ 
        success: true, 
        followers,
        total: followers.length 
      });
    } catch (error) {
      return res.status(500).json({ 
        success: false, 
        message: "Failed to search followers" 
      });
    }
  });

  // Disconnect endpoint
  app.post("/api/disconnect", async (_req, res) => {
    return res.json({ 
      success: true, 
      message: "Disconnected from LinkedIn Sales Navigator" 
    });
  });

  // Get ICP templates
  app.get("/api/icp-templates", async (_req, res) => {
    return res.json({ templates: icpTemplates });
  });

  // Score leads with ICP criteria
  app.post("/api/score-leads", async (req, res) => {
    try {
      const { leads, icpId, customCriteria } = req.body;
      
      if (!leads || !Array.isArray(leads)) {
        return res.status(400).json({ 
          success: false, 
          message: "leads array is required" 
        });
      }

      let criteria;
      if (customCriteria) {
        const result = icpCriteriaSchema.safeParse(customCriteria);
        if (!result.success) {
          return res.status(400).json({ 
            success: false, 
            message: "Invalid custom ICP criteria" 
          });
        }
        criteria = result.data;
      } else if (icpId) {
        criteria = icpTemplates.find(t => t.id === icpId);
        if (!criteria) {
          return res.status(400).json({ 
            success: false, 
            message: `ICP template "${icpId}" not found` 
          });
        }
      } else {
        return res.status(400).json({ 
          success: false, 
          message: "icpId or customCriteria is required" 
        });
      }

      let scoredLeads = scoreAllLeads(leads as ImportedFollower[], criteria);
      scoredLeads = identifyHighIntentLeads(scoredLeads);
      const stats = getLeadStats(scoredLeads);

      return res.json({
        success: true,
        leads: scoredLeads,
        stats,
      });
    } catch (error) {
      return res.status(500).json({ 
        success: false, 
        message: "Failed to score leads" 
      });
    }
  });

  // Parse followers from CSV or pasted text
  app.post("/api/parse", async (req, res) => {
    try {
      const result = parseRequestSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ 
          success: false, 
          followers: [],
          total: 0,
          duplicatesRemoved: 0,
          errors: ["Invalid request format"]
        });
      }

      const { content, source } = result.data;
      
      let parseResult;
      if (source === "salesnav_export_csv") {
        parseResult = parseCSV(content);
      } else {
        parseResult = parsePastedText(content);
      }

      const uniqueCompanies = new Set(parseResult.followers.map(f => f.company_name.toLowerCase())).size;
      const withProfileUrl = parseResult.followers.filter(f => f.profile_url).length;
      const withTitle = parseResult.followers.filter(f => f.title).length;
      const incompleteProfiles = parseResult.followers.filter(f => !f.person_name || !f.title || !f.profile_url).length;

      const warnings: string[] = [];
      if (incompleteProfiles > 0) {
        warnings.push(`${incompleteProfiles} profiles are missing some information (name, title, or profile URL)`);
      }

      return res.json({
        success: parseResult.errors.length === 0 || parseResult.followers.length > 0,
        followers: parseResult.followers,
        total: parseResult.followers.length,
        duplicatesRemoved: parseResult.duplicatesRemoved,
        errors: parseResult.errors.length > 0 ? parseResult.errors : undefined,
        warnings: warnings.length > 0 ? warnings : undefined,
        stats: {
          uniqueCompanies,
          withProfileUrl,
          withTitle,
          incompleteProfiles,
        }
      });
    } catch (error) {
      return res.status(500).json({ 
        success: false, 
        followers: [],
        total: 0,
        duplicatesRemoved: 0,
        errors: ["Failed to parse content"]
      });
    }
  });

  return httpServer;
}
