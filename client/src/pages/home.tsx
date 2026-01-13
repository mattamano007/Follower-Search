import heroBackground from "@assets/hero-background.png";
import FollowerWizard from "@/components/FollowerWizard";

export default function Home() {
  return (
    <div className="min-h-screen bg-background" data-testid="page-home">
      {/* Hero Section */}
      <div className="border-b border-border relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroBackground})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
        <div className="relative max-w-4xl mx-auto px-4 md:px-6 py-12 md:py-16">
          <div className="flex flex-col items-center text-center gap-4">
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight" data-testid="text-page-title">
              <span className="text-foreground">
                Competitor Follower
              </span>
              <br />
              <span className="text-gradient">
                Search
              </span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl" data-testid="text-page-description">
              Import follower lists, extract companies, and export clean data.
            </p>
          </div>
        </div>
      </div>

      {/* Wizard Container */}
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <FollowerWizard />
      </div>
    </div>
  );
}
