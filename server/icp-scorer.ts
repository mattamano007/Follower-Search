import type { ImportedFollower, ICPCriteria } from "@shared/schema";

export function scoreLeadICP(lead: ImportedFollower, criteria: ICPCriteria): number {
  let score = 0;

  const titleLower = (lead.title || "").toLowerCase();
  const headlineLower = (lead.headline || "").toLowerCase();
  const industryLower = (lead.industry || "").toLowerCase();
  const locationLower = (lead.location || "").toLowerCase();
  const companySizeLower = (lead.company_size || "").toLowerCase();

  if (criteria.targetTitles && criteria.targetTitles.length > 0) {
    const matchesTitle = criteria.targetTitles.some(targetTitle => {
      const target = targetTitle.toLowerCase();
      return titleLower.includes(target) || headlineLower.includes(target);
    });
    if (matchesTitle) {
      score += criteria.titleWeight;
    }
  }

  if (criteria.companySizes && criteria.companySizes.length > 0 && companySizeLower) {
    const matchesSize = criteria.companySizes.some(size => 
      companySizeLower.includes(size.toLowerCase())
    );
    if (matchesSize) {
      score += criteria.companySizeWeight;
    }
  }

  if (criteria.industries && criteria.industries.length > 0 && industryLower) {
    const matchesIndustry = criteria.industries.some(ind => 
      industryLower.includes(ind.toLowerCase())
    );
    if (matchesIndustry) {
      score += criteria.industryWeight;
    }
  }

  if (criteria.locations && criteria.locations.length > 0 && locationLower) {
    const matchesLocation = criteria.locations.some(loc => 
      locationLower.includes(loc.toLowerCase())
    );
    if (matchesLocation) {
      score += criteria.locationWeight || 0;
    }
  }

  if (criteria.keywords && criteria.keywords.length > 0) {
    const textToSearch = `${titleLower} ${headlineLower}`;
    const matchesKeyword = criteria.keywords.some(keyword => 
      textToSearch.includes(keyword.toLowerCase())
    );
    if (matchesKeyword) {
      score += criteria.keywordWeight || 0;
    }
  }

  return Math.min(100, Math.max(0, score));
}

export function getICPTier(score: number): "hot" | "warm" | "cold" {
  if (score >= 80) return "hot";
  if (score >= 60) return "warm";
  return "cold";
}

export function scoreAllLeads(leads: ImportedFollower[], criteria: ICPCriteria): ImportedFollower[] {
  return leads.map(lead => {
    const icpScore = scoreLeadICP(lead, criteria);
    const icpTier = getICPTier(icpScore);
    return {
      ...lead,
      icpScore,
      icpTier,
    };
  });
}

export function identifyHighIntentLeads(leads: ImportedFollower[]): ImportedFollower[] {
  return leads.map(lead => {
    const isHighIntent = (lead.competitors?.length || 0) >= 2;
    return {
      ...lead,
      isHighIntent,
    };
  });
}

export function getLeadStats(leads: ImportedFollower[]) {
  const hotLeads = leads.filter(l => l.icpTier === "hot").length;
  const warmLeads = leads.filter(l => l.icpTier === "warm").length;
  const coldLeads = leads.filter(l => l.icpTier === "cold").length;
  const highIntentLeads = leads.filter(l => l.isHighIntent).length;
  const withEmail = leads.filter(l => l.email).length;
  
  return {
    total: leads.length,
    hotLeads,
    warmLeads,
    coldLeads,
    highIntentLeads,
    withEmail,
  };
}
