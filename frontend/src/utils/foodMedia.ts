export interface FoodVisual {
  url: string;
  gradient: string;
  label: string;
}

const CUISINE_MEDIA: { keywords: string[]; url: string; gradient: string; label: string }[] = [
  {
    keywords: ["biryani", "hyderabadi", "pulao", "rice", "dum"],
    url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#F5F5F4] via-[#E7E5E4] to-[#D6D3D1]",
    label: "Biryani",
  },
  {
    keywords: ["jain", "thali", "satvik"],
    url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#ECFDF5] via-[#D1FAE5] to-[#A7F3D0]",
    label: "Jain Thali",
  },
  {
    keywords: ["north indian", "paneer", "butter", "tikka", "naan", "dal", "curry", "tandoor", "punjabi", "spice"],
    url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#FEF3C7] via-[#FDE68A] to-[#FCD34D]",
    label: "North Indian",
  },
  {
    keywords: ["south indian", "dosa", "idli", "vada", "uttapam", "sambar", "udupi", "karnataka"],
    url: "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#ECFDF5] via-[#D1FAE5] to-[#A7F3D0]",
    label: "South Indian",
  },
  {
    keywords: ["chinese", "noodles", "fried rice", "manchurian", "momos", "asian", "thai", "wok", "hakka"],
    url: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#FFF1F2] via-[#FFE4E6] to-[#FECDD3]",
    label: "Asian & Chinese",
  },
  {
    keywords: ["pizza", "italian", "pasta", "margherita", "risotto", "garlic bread"],
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#FEF2F2] via-[#FEE2E2] to-[#FECACA]",
    label: "Pizza & Italian",
  },
  {
    keywords: ["mexican", "taco", "burrito", "quesadilla", "nachos", "salsa"],
    url: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A]",
    label: "Mexican",
  },
  {
    keywords: ["burger", "sandwich", "fries", "wrap", "fast food", "cafe"],
    url: "https://images.unsplash.com/photo-1568901346375-23c9452c58cd?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A]",
    label: "Burgers & Cafe",
  },
  {
    keywords: ["dessert", "sweet", "cake", "ice cream", "gulab", "jamun", "halwa", "brownie", "pastry", "bakery"],
    url: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#FDF2F8] via-[#FCE7F3] to-[#FBCFE8]",
    label: "Desserts",
  },
  {
    keywords: ["salad", "healthy", "bowl", "quinoa", "smoothie", "vegan", "under"],
    url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=640&q=80",
    gradient: "from-[#F0FDF4] via-[#DCFCE7] to-[#BBF7D0]",
    label: "Fresh & Value",
  },
];

const FALLBACK_VISUAL: FoodVisual = {
  url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=640&q=80",
  gradient: "from-[#F5F5F4] via-[#E7E5E4] to-[#D6D3D1]",
  label: "Chef's Kitchen",
};

export function getFoodVisual(query: string): FoodVisual {
  const q = (query || "").toLowerCase();
  for (const item of CUISINE_MEDIA) {
    if (item.keywords.some((kw) => q.includes(kw))) {
      return { url: item.url, gradient: item.gradient, label: item.label };
    }
  }
  return FALLBACK_VISUAL;
}
