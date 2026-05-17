// Tiny i18n surface — enough to demo BN/EN toggle without
// pulling in i18next. Real app would use a proper library.

export type Lang = "bn" | "en";

export const strings = {
  // navigation
  navHome: { bn: "হোম", en: "Home" },
  navInventory: { bn: "ইনভেন্টরি", en: "Inventory" },
  navSearch: { bn: "খুঁজুন", en: "Search" },
  navSync: { bn: "সিঙ্ক", en: "Sync" },
  navSettings: { bn: "সেটিংস", en: "Settings" },

  // home
  homeGreeting: { bn: "স্বাগতম", en: "Welcome" },
  homeTotalProducts: { bn: "মোট পণ্য", en: "Total products" },
  homeLowStock: { bn: "কম স্টক", en: "Low stock" },
  homeTodaySales: { bn: "আজকের বিক্রয়", en: "Today's sales" },
  homeStockValue: { bn: "মজুদের মূল্য", en: "Stock value" },
  homeQuickActions: { bn: "দ্রুত কাজ", en: "Quick actions" },
  homeAddProduct: { bn: "পণ্য যোগ", en: "Add product" },
  homeRecordSale: { bn: "বিক্রয় লিখুন", en: "Record sale" },
  homeReceiveStock: { bn: "স্টক গ্রহণ", en: "Receive stock" },
  homeRecentActivity: { bn: "সাম্প্রতিক কার্যকলাপ", en: "Recent activity" },
  homeLowStockAlert: { bn: "কম স্টকের সতর্কতা", en: "Low stock alerts" },
  homeSeeAll: { bn: "সব দেখুন", en: "See all" },

  // inventory
  inventoryTitle: { bn: "সব পণ্য", en: "All Products" },
  inventorySearch: { bn: "পণ্য খুঁজুন...", en: "Search products..." },
  inventoryAll: { bn: "সব", en: "All" },
  inventoryEmpty: { bn: "কোনো পণ্য নেই", en: "No products yet" },
  inventoryAddFirst: { bn: "প্রথম পণ্য যোগ করুন", en: "Add first product" },

  // search
  searchTitle: { bn: "স্মার্ট সার্চ", en: "Smart Search" },
  searchPlaceholder: { bn: "চাল, kacca moris, দুধ...", en: "rice, kacca moris, milk..." },
  searchHint: {
    bn: "বাংলা, English, Banglish সবই কাজ করবে",
    en: "Bangla, English, Banglish all supported"
  },
  searchListening: { bn: "শুনছি...", en: "Listening..." },
  searchTryThese: { bn: "চেষ্টা করুন", en: "Try these" },
  searchNoResults: { bn: "কিছু পাওয়া যায়নি", en: "No matches found" },
  searchDidYouMean: { bn: "আপনি কি বলতে চেয়েছেন", en: "Did you mean" },

  // product detail
  pdTabDetails: { bn: "বিস্তারিত", en: "Details" },
  pdTabStock: { bn: "স্টক", en: "Stock" },
  pdTabHistory: { bn: "ইতিহাস", en: "History" },
  pdSku: { bn: "SKU", en: "SKU" },
  pdCategory: { bn: "শ্রেণি", en: "Category" },
  pdUnit: { bn: "একক", en: "Unit" },
  pdSellingPrice: { bn: "বিক্রয় মূল্য", en: "Selling price" },
  pdCostPrice: { bn: "ক্রয় মূল্য", en: "Cost price" },
  pdReorderLevel: { bn: "রিঅর্ডার লেভেল", en: "Reorder level" },
  pdAliases: { bn: "অন্যান্য নাম", en: "Aliases" },
  pdCurrentStock: { bn: "বর্তমান স্টক", en: "Current stock" },
  pdAdjustStock: { bn: "স্টক পরিবর্তন", en: "Adjust stock" },
  pdEditProduct: { bn: "এডিট", en: "Edit" },

  // movement
  mvSale: { bn: "বিক্রয়", en: "Sale" },
  mvPurchase: { bn: "ক্রয়", en: "Purchase" },
  mvAdjustment: { bn: "সমন্বয়", en: "Adjustment" },
  mvWastage: { bn: "অপচয়", en: "Wastage" },
  mvReturn: { bn: "ফেরত", en: "Return" },
  mvQuantity: { bn: "পরিমাণ", en: "Quantity" },
  mvNote: { bn: "মন্তব্য (ঐচ্ছিক)", en: "Note (optional)" },
  mvSave: { bn: "সংরক্ষণ", en: "Save" },
  mvCancel: { bn: "বাতিল", en: "Cancel" },

  // add/edit product
  apTitleAdd: { bn: "নতুন পণ্য", en: "New Product" },
  apTitleEdit: { bn: "পণ্য এডিট", en: "Edit Product" },
  apNameBn: { bn: "বাংলা নাম", en: "Bangla name" },
  apNameEn: { bn: "ইংরেজি নাম", en: "English name" },
  apAliasesLabel: { bn: "অন্যান্য নাম", en: "Aliases" },
  apAliasesHint: {
    bn: "কমা দিয়ে আলাদা করুন (যেমন: morich, chili)",
    en: "Comma separated (e.g. morich, chili)"
  },

  // sync
  syncTitle: { bn: "সংযোগ ও সিঙ্ক", en: "Connection & Sync" },
  syncHostBadge: { bn: "এই ডিভাইস হোস্ট", en: "This device is host" },
  syncClientBadge: { bn: "ক্লায়েন্ট মোড", en: "Client mode" },
  syncConnectedTo: { bn: "সংযুক্ত আছেন", en: "Connected to" },
  syncDevicesOnline: { bn: "অনলাইন ডিভাইস", en: "Online devices" },
  syncStatus: { bn: "সিঙ্ক স্ট্যাটাস", en: "Sync status" },
  syncStateSynced: { bn: "সব আপডেটেড", en: "All caught up" },
  syncStateSyncing: { bn: "সিঙ্ক হচ্ছে...", en: "Syncing..." },
  syncStateOffline: { bn: "অফলাইন", en: "Offline" },
  syncJoinHost: { bn: "হোস্টে যোগ দিন", en: "Join host" },
  syncShareCode: { bn: "শেয়ার কোড", en: "Share code" },

  // settings
  setTitle: { bn: "সেটিংস", en: "Settings" },
  setLanguage: { bn: "ভাষা", en: "Language" },
  setDeviceRole: { bn: "ডিভাইসের ভূমিকা", en: "Device role" },
  setHostMode: { bn: "হোস্ট মোড", en: "Host mode" },
  setHostHint: {
    bn: "এই ডিভাইসকে অন্যদের জন্য সার্ভার বানান",
    en: "Make this device the LAN server for others"
  },
  setStorage: { bn: "স্টোরেজ", en: "Storage" },
  setVoice: { bn: "ভয়েস ইনপুট", en: "Voice input" },
  setAbout: { bn: "অ্যাপ সম্পর্কে", en: "About" },

  // generic
  add: { bn: "যোগ করুন", en: "Add" },
  save: { bn: "সংরক্ষণ", en: "Save" },
  cancel: { bn: "বাতিল", en: "Cancel" },
  delete: { bn: "মুছুন", en: "Delete" },
  edit: { bn: "এডিট", en: "Edit" }
} as const;

export type StringKey = keyof typeof strings;
