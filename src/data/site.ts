export const NAV_LINKS = [
  { href: "/search", label: "Search" },
  { href: "/price-check", label: "Price Check" },
  { href: "/location-score", label: "Location Score" },
  { href: "/area-comparison", label: "Compare Areas" },
  { href: "/investment", label: "Invest" },
  { href: "/development", label: "Development" },
] as const;

export const TOOLS = [
  { href: "/price-check", icon: "Scale", title: "Price Check", text: "Fair range and verdict for an asking price." },
  { href: "/location-score", icon: "MapPinned", title: "Location Score", text: "Six factors scored per neighbourhood." },
  { href: "/area-comparison", icon: "GitCompare", title: "Area Comparison", text: "Side by side, metric by metric." },
  { href: "/forecast", icon: "TrendingUp", title: "Price Forecast", text: "1, 3 and 5-year scenarios." },
  { href: "/investment", icon: "Calculator", title: "Investment", text: "Rental yield and ROI calculator." },
  { href: "#chat", icon: "MessageCircle", title: "Assistant", text: "Ask about areas, buying and renting." },
  { href: "/development", icon: "Building2", title: "Development", text: "Infrastructure and growth outlook." },
  { href: "/search", icon: "Search", title: "Smart Search", text: "Filter by area, budget and size." },
] as const;

export const DEMO_NOTICE = "Sample data: figures are illustrative and are not verified market prices.";
