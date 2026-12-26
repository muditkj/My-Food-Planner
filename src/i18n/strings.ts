import type { MealCategory } from '../db/types';
import type { AppLanguage } from './transliteration';

export interface AppStrings {
  appName: string;
  pageTitle: string;
  languageLabel: string;
  switchToHindi: string;
  switchToEnglish: string;

  // Navigation
  navHome: string;
  navPlanner: string;
  navPlannerShort: string;
  navMaster: string;
  navMasterShort: string;
  navUpcoming: string;
  navUpcomingShort: string;
  navSettings: string;
  navToday: string;
  mainNavAria: string;
  mobileNavAria: string;
  back: string;
  close: string;
  cancel: string;
  confirm: string;
  save: string;
  edit: string;
  delete: string;
  add: string;
  clearSearch: string;
  dismissMessage: string;
  offlineBanner: string;

  // Meals
  meals: Record<MealCategory, string>;

  // Common labels
  dateLabel: string;
  today: string;
  tomorrow: string;
  yesterday: string;
  planSaved: string;
  noPlanSaved: string;
  unsavedChanges: string;
  notAvailable: string;
  optional: string;
  originalCategory: string;
  itemsCount: (n: number) => string;
  recipesCount: (n: number) => string;
  categoriesCount: (n: number) => string;

  // Home screen
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImgAlt: string;
  statTotalRecipes: string;
  statCategories: string;
  statSavedPlans: string;
  statUpcomingDays: string;
  homeSearchLabel: string;
  homeSearchPlaceholder: string;
  homeSearchEmpty: (q: string) => string;
  mainMenuTitle: string;
  cardPlannerSub: string;
  cardMasterSub: (cats: number, recs: number) => string;
  cardTodaySubPlanned: (n: number) => string;
  cardTodaySubEmpty: string;
  cardUpcomingSubPlanned: (n: number) => string;
  cardUpcomingSubEmpty: string;
  cardSettingsSub: string;
  todayOverviewTitle: string;
  todayOverviewHint: string;
  changePlan: string;

  // Food planner & calendar
  plannerTitle: string;
  plannerSubtitle: string;
  editPlanMode: string;
  formattedViewMode: string;
  deletePlanBtn: string;
  savePlanBtn: string;
  totalItemsLabel: string;
  addRecipeBtn: string;
  emptyMeal: string;
  nothingSelected: string;
  noRecipesForDate: string;
  archivedRecordHint: string;
  moveUp: string;
  moveDown: string;
  removeItemAria: (name: string) => string;
  calendarToday: string;
  calendarPlus1Yr: string;
  calendarPlus5Yr: string;
  calendarPickDateSr: string;
  calendarPrevMonth: string;
  calendarNextMonth: string;
  calendarSelectMonth: string;
  calendarPrevYear: string;
  calendarNextYear: string;
  calendarYearInputAria: string;
  calendarSavedLegend: string;
  calendarMonthlyCount: (n: number) => string;
  deletePlanTitle: string;
  deletePlanDesc: (dateText: string) => string;
  unsavedTitle: string;
  unsavedDesc: string;
  unsavedConfirm: string;
  unsavedStay: string;

  // Cross-category picker
  pickerTitle: (mealLabel: string) => string;
  pickerSubtitle: string;
  pickerSearchPlaceholder: string;
  pickerAll: (n: number) => string;
  pickerNoMatch: (q: string) => string;
  pickerEmptyCategory: string;
  pickerQuickCreateBtn: string;
  pickerAlreadyAdded: string;
  pickerSelectedCount: (n: number) => string;
  pickerNoneSelected: string;
  pickerAddBtn: (n: number) => string;
  pickerOriginalCatAria: string;
  pickerOriginalCatPrefix: string;

  // Recipe Master
  masterTitle: string;
  masterAllSummary: (cats: number, recs: number) => string;
  masterCatSummary: (n: number) => string;
  masterBackAria: string;
  addCategoryBtn: string;
  newCategoryLabel: string;
  newCategoryPlaceholder: string;
  addRecipeBtnMaster: string;
  searchAllCategoriesPlaceholder: string;
  searchInCategoryPlaceholder: (cat: string) => string;
  searchResultsTitle: (n: number) => string;
  categoryIndexLabel: (idx: number) => string;
  emptyCategoryLabel: string;
  renameLabel: string;
  renameAria: (cat: string) => string;
  deleteCatAria: (cat: string) => string;
  noRecipesInCategory: (cat: string) => string;
  noRecipeMatchInCategory: (q: string) => string;
  addFirstRecipeBtn: string;
  detailsAvailable: string;
  addDetailsHint: string;
  changeCategoryAria: (name: string) => string;
  editRecipeAria: (name: string) => string;
  deleteRecipeAria: (name: string) => string;
  deleteRecipeTitle: string;
  deleteRecipeDesc: (name: string) => string;
  deleteCatTitle: string;
  deleteCatDesc: (name: string) => string;

  // Recipe Form Modal
  formEditTitle: string;
  formAddTitle: string;
  fieldName: string;
  fieldNamePlaceholder: string;
  fieldCategory: string;
  fieldIngredients: string;
  fieldIngredientsPlaceholder: string;
  fieldMethod: string;
  fieldMethodPlaceholder: string;
  fieldYoutube: string;
  fieldRemarks: string;
  fieldRemarksPlaceholder: string;

  // Recipe Detail Screen
  detailUnavailableTitle: string;
  detailUnavailableDesc: string;
  detailEditHeading: string;
  detailEditSub: string;
  detailDeletedBanner: string;
  detailRestoreBtn: string;
  detailLastModified: (dateText: string) => string;
  detailField1: string;
  detailField2: string;
  detailField3: string;
  detailField4: string;
  detailField5: string;
  detailField6: string;
  watchOnYoutube: string;
  invalidYoutubeLink: (url: string) => string;

  // Today Screen
  todayTitle: string;
  todayEditBtn: string;
  todayCreateBtn: string;
  todayEmptyTitle: string;
  todayEmptyDesc: string;
  todayEmptyCta: string;
  todayMealEmpty: string;

  // Upcoming Screen
  upcomingTitle: string;
  upcomingSubtitle: string;
  upcomingAddNew: string;
  tabUpcoming: (n: number) => string;
  tabPast: (n: number) => string;
  tabAll: (n: number) => string;
  upcomingSearchPlaceholder: string;
  upcomingEmptySearch: string;
  upcomingEmptyList: string;
  pastEmptyList: string;
  allEmptyList: string;
  deleteDatePlanAria: (dateText: string) => string;

  // Settings Screen
  settingsTitle: string;
  settingsSubtitle: string;
  backupTitle: string;
  backupDesc: string;
  backupDownloadBtn: string;
  backupCopyBtn: string;
  backupCopiedBtn: string;
  restoreTitle: string;
  restoreDesc: string;
  restoreSelectFileBtn: string;
  restoreInvalidFile: string;
  restoreReadError: string;
  restoreConfirmTitle: string;
  restoreConfirmDesc: (cats: number, active: number, plans: number) => string;
  restoreConfirmBtn: string;
  dataInfoTitle: string;
  dataCategories: string;
  dataActiveRecipes: string;
  dataWithDetails: string;
  dataFoodPlans: string;
  dataPlannedItems: string;
  dataArchivedRecipes: string;
  dataPlanRange: (start: string, end: string) => string;
  dataNoPlans: string;
  aboutTitle: string;
  aboutDesc: string;
  aboutVersion: string;
  installHomeBtn: string;
  iosGuideTitle: string;
  iosGuideDesc: string;
  iosGuideConfirm: string;
  languageSectionTitle: string;
  languageSectionDesc: string;

  // Toast & Validation messages
  dbOpenError: string;
  dbErrorHeading: string;
  msgCatNameRequired: string;
  msgCatExists: string;
  msgCatAdded: string;
  msgCatSaveError: string;
  msgCatNotFound: string;
  msgCatUpdated: string;
  msgCatUpdateError: string;
  msgCatNotEmpty: string;
  msgCatDeleted: string;
  msgCatDeleteError: string;
  msgRecipeNameRequired: string;
  msgRecipeExists: (name: string) => string;
  msgRecipeNotFound: string;
  msgRecipeAdded: string;
  msgRecipeSaved: string;
  msgRecipeSaveError: string;
  msgRecipeDeleted: string;
  msgRecipeDeleteError: string;
  msgRecipeRestored: string;
  msgRecipeRestoreError: string;
  msgCategoryMoved: string;
  msgCategoryMoveError: string;
  msgPlanSaved: string;
  msgPlanCleared: string;
  msgPlanSaveError: string;
  msgPlanDeleted: string;
  msgPlanDeleteError: string;
  msgBackupDownloaded: string;
  msgBackupCopied: string;
  msgCopyFailed: string;
  msgRestoreSuccess: string;
  msgRestoreError: string;
}

export const STRINGS: Record<AppLanguage, AppStrings> = {
  en: {
    appName: 'Mera Bhojan Planner',
    pageTitle: 'Mera Bhojan Planner',
    languageLabel: 'Language',
    switchToHindi: 'हिन्दी',
    switchToEnglish: 'English',

    navHome: 'Home',
    navPlanner: 'Food Planner',
    navPlannerShort: 'Planner',
    navMaster: 'Recipe Master',
    navMasterShort: 'Recipes',
    navUpcoming: 'Upcoming Plans',
    navUpcomingShort: 'Upcoming',
    navSettings: 'Settings',
    navToday: "Today's Food",
    mainNavAria: 'Main navigation',
    mobileNavAria: 'Mobile navigation',
    back: 'Back',
    close: 'Close',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    clearSearch: 'Clear search',
    dismissMessage: 'Dismiss message',
    offlineBanner: 'Offline mode — all recipes and meal plans work without internet.',

    meals: {
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      dinner: 'Dinner',
      snacks: 'Snacks',
    },

    dateLabel: 'Date',
    today: 'Today',
    tomorrow: 'Tomorrow',
    yesterday: 'Yesterday',
    planSaved: 'Plan saved',
    noPlanSaved: 'No plan saved yet',
    unsavedChanges: 'Unsaved changes',
    notAvailable: 'Information not available',
    optional: 'Optional',
    originalCategory: 'Original Category',
    itemsCount: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
    recipesCount: (n) => `${n} ${n === 1 ? 'recipe' : 'recipes'}`,
    categoriesCount: (n) => `${n} ${n === 1 ? 'category' : 'categories'}`,

    heroTitle: 'Simple, fast planning for everyday home meals',
    heroSubtitle:
      'Keep all your recipes organized in one place, plan menus for any future date or year without limits, and open recipe details instantly.',
    heroPrimaryCta: 'Create Food Plan',
    heroSecondaryCta: 'Open Recipe Master',
    heroImgAlt: 'Traditional Indian home-cooked meal with dal, sabzi, poha, chutney and roti',
    statTotalRecipes: 'Total Recipes',
    statCategories: 'Categories',
    statSavedPlans: 'Saved Plans',
    statUpcomingDays: 'Upcoming Planned',
    homeSearchLabel: 'Search recipes across all categories',
    homeSearchPlaceholder: 'Example: Poha, Chole, Kela, Dhaniya, Barfi...',
    homeSearchEmpty: (q) => `No recipe found matching "${q}".`,
    mainMenuTitle: 'Main Menu',
    cardPlannerSub: 'Plan meals for any date, month, or future year',
    cardMasterSub: (cats, recs) => `${cats} categories · ${recs} recipes`,
    cardTodaySubPlanned: (n) => `${n} ${n === 1 ? 'dish' : 'dishes'} planned`,
    cardTodaySubEmpty: 'No plan created yet',
    cardUpcomingSubPlanned: (n) => `${n} ${n === 1 ? 'day' : 'days'} planned ahead`,
    cardUpcomingSubEmpty: 'View upcoming saved meal plans',
    cardSettingsSub: 'Language, backup, restore, and data info',
    todayOverviewTitle: "Today's Planned Food",
    todayOverviewHint: 'Click any recipe to open its full details',
    changePlan: 'Edit Plan',

    plannerTitle: 'Food Planner',
    plannerSubtitle: 'Plan food for any date, next month, or any future year with no limits',
    editPlanMode: 'Edit Plan',
    formattedViewMode: 'Clean View',
    deletePlanBtn: 'Delete Plan',
    savePlanBtn: 'Save Food Plan',
    totalItemsLabel: 'Total items',
    addRecipeBtn: 'Add Recipe',
    emptyMeal: 'Empty',
    nothingSelected: '— Nothing selected',
    noRecipesForDate: 'No recipes have been added for this date yet.',
    archivedRecordHint: 'Removed from Master (preserved in history)',
    moveUp: 'Move up',
    moveDown: 'Move down',
    removeItemAria: (name) => `Remove ${name}`,
    calendarToday: 'Today',
    calendarPlus1Yr: '+1 Year',
    calendarPlus5Yr: '+5 Years',
    calendarPickDateSr: 'Pick date directly',
    calendarPrevMonth: 'Previous month',
    calendarNextMonth: 'Next month',
    calendarSelectMonth: 'Select month',
    calendarPrevYear: 'Previous year',
    calendarNextYear: 'Next year',
    calendarYearInputAria: 'Enter year',
    calendarSavedLegend: 'Plan saved',
    calendarMonthlyCount: (n) => `This month: ${n} planned ${n === 1 ? 'day' : 'days'}`,
    deletePlanTitle: 'Delete Food Plan?',
    deletePlanDesc: (dateText) =>
      `Are you sure you want to delete the saved food plan for ${dateText}?`,
    unsavedTitle: 'Unsaved Changes',
    unsavedDesc:
      'You have unsaved changes for this date. Switch to the other date without saving?',
    unsavedConfirm: 'Switch Date',
    unsavedStay: 'Stay Here',

    pickerTitle: (mealLabel) => `Add Recipes to ${mealLabel}`,
    pickerSubtitle:
      'Select one or more recipes from any category. Original Recipe Master category will not change.',
    pickerSearchPlaceholder: 'Type a recipe name to search instantly...',
    pickerAll: (n) => `All (${n})`,
    pickerNoMatch: (q) => `No recipe found matching "${q}".`,
    pickerEmptyCategory: 'No recipes in this category yet.',
    pickerQuickCreateBtn: 'Add & Select',
    pickerAlreadyAdded: 'Already added',
    pickerSelectedCount: (n) => `${n} ${n === 1 ? 'recipe' : 'recipes'} selected`,
    pickerNoneSelected: 'No recipe selected',
    pickerAddBtn: (n) => `Add (${n})`,
    pickerOriginalCatAria: 'Select original category',
    pickerOriginalCatPrefix: 'Category: ',

    masterTitle: 'Recipe Master',
    masterAllSummary: (cats, recs) => `${cats} categories · ${recs} total recipes`,
    masterCatSummary: (n) => `${n} ${n === 1 ? 'recipe' : 'recipes'} saved`,
    masterBackAria: 'Back to all categories',
    addCategoryBtn: 'Add Category',
    newCategoryLabel: 'Enter new category name',
    newCategoryPlaceholder: 'Example: Soup, Paratha, Drinks...',
    addRecipeBtnMaster: 'Add Recipe',
    searchAllCategoriesPlaceholder: 'Search recipe name across all categories...',
    searchInCategoryPlaceholder: (cat) => `Search recipes in ${cat}...`,
    searchResultsTitle: (n) => `Search results (${n})`,
    categoryIndexLabel: (idx) => `Category ${idx}`,
    emptyCategoryLabel: 'Empty (0 recipes)',
    renameLabel: 'Rename',
    renameAria: (cat) => `Rename ${cat}`,
    deleteCatAria: (cat) => `Delete ${cat} category`,
    noRecipesInCategory: (cat) => `No recipes added under ${cat} yet.`,
    noRecipeMatchInCategory: (q) => `No recipe matching "${q}" in this category.`,
    addFirstRecipeBtn: 'Add First Recipe',
    detailsAvailable: 'Details saved',
    addDetailsHint: 'Add details',
    changeCategoryAria: (name) => `Change original category for ${name}`,
    editRecipeAria: (name) => `Edit ${name}`,
    deleteRecipeAria: (name) => `Delete ${name}`,
    deleteRecipeTitle: 'Delete Recipe?',
    deleteRecipeDesc: (name) =>
      `Are you sure you want to delete "${name}" from Recipe Master? Past and saved food plans will keep its record safely.`,
    deleteCatTitle: 'Delete Category?',
    deleteCatDesc: (name) => `Are you sure you want to delete the "${name}" category?`,

    formEditTitle: 'Edit Recipe',
    formAddTitle: 'Add New Recipe',
    fieldName: 'Recipe Name',
    fieldNamePlaceholder: 'Example: Paneer Bhurji',
    fieldCategory: 'Original Category',
    fieldIngredients: 'Ingredients',
    fieldIngredientsPlaceholder: 'List required ingredients here...',
    fieldMethod: 'Preparation Method',
    fieldMethodPlaceholder: 'Write step-by-step preparation method...',
    fieldYoutube: 'YouTube Video Link',
    fieldRemarks: 'Remarks',
    fieldRemarksPlaceholder: 'Any special notes or family preferences...',

    detailUnavailableTitle: 'Recipe not available',
    detailUnavailableDesc:
      'This recipe is not currently in Recipe Master, but its name is safely preserved in your saved food plan.',
    detailEditHeading: 'Edit Recipe',
    detailEditSub: 'Changes are saved immediately to your local database',
    detailDeletedBanner:
      'This recipe was removed from Recipe Master, but its record remains preserved in saved food plans.',
    detailRestoreBtn: 'Restore Recipe',
    detailLastModified: (dateText) => `Last updated: ${dateText}`,
    detailField1: '1. Recipe Name',
    detailField2: '2. Original Category',
    detailField3: '3. Preparation Method',
    detailField4: '4. YouTube Video Link',
    detailField5: '5. Ingredients',
    detailField6: '6. Remarks',
    watchOnYoutube: 'Watch on YouTube',
    invalidYoutubeLink: (url) => `Link does not look valid: ${url}`,

    todayTitle: "Today's Food",
    todayEditBtn: 'Edit Plan',
    todayCreateBtn: "Plan Today's Food",
    todayEmptyTitle: 'No food plan saved for today',
    todayEmptyDesc:
      'Select recipes for Breakfast, Lunch, Dinner, and Snacks and save your plan instantly.',
    todayEmptyCta: "Create Today's Plan",
    todayMealEmpty: '— Nothing planned',

    upcomingTitle: 'Upcoming Plans',
    upcomingSubtitle: 'View all saved food plans for any future date or year',
    upcomingAddNew: 'New Plan',
    tabUpcoming: (n) => `Upcoming (${n})`,
    tabPast: (n) => `Past (${n})`,
    tabAll: (n) => `All (${n})`,
    upcomingSearchPlaceholder: 'Search by date, year, or recipe...',
    upcomingEmptySearch: 'No food plan matches your search',
    upcomingEmptyList: 'No upcoming food plans saved yet',
    pastEmptyList: 'No past food plans recorded yet',
    allEmptyList: 'No food plans created yet',
    deleteDatePlanAria: (dateText) => `Delete plan for ${dateText}`,

    settingsTitle: 'Settings',
    settingsSubtitle: 'Language preference, app info, local backup, restore, and data summary',
    languageSectionTitle: 'App Language',
    languageSectionDesc:
      'Switch menus between English and Hindi. In English mode, recipe names are written in English letters without translation (e.g. Poha, Kela, Dhaniya).',
    backupTitle: 'Database Backup',
    backupDesc:
      'Export all categories, recipes (including method, ingredients, YouTube link, remarks), and food plans as a portable JSON file.',
    backupDownloadBtn: 'Download Backup',
    backupCopyBtn: 'Copy JSON',
    backupCopiedBtn: 'Copied',
    restoreTitle: 'Database Restore',
    restoreDesc:
      'Select a previously saved JSON backup file to restore all your data. You will be asked to confirm before overwriting.',
    restoreSelectFileBtn: 'Select Backup File',
    restoreInvalidFile: 'This is not a valid Mera Bhojan Planner backup file. Please choose a valid .json file.',
    restoreReadError: 'Could not read the selected file. Please try a valid JSON backup.',
    restoreConfirmTitle: 'Restore Backup?',
    restoreConfirmDesc: (cats, active, plans) =>
      `This file contains ${cats} categories, ${active} active recipes, and ${plans} food plans. Restoring will replace your current local data.`,
    restoreConfirmBtn: 'Yes, Restore',
    dataInfoTitle: 'Data Information',
    dataCategories: 'Recipe Categories',
    dataActiveRecipes: 'Active Recipes',
    dataWithDetails: 'With Details',
    dataFoodPlans: 'Saved Food Plans',
    dataPlannedItems: 'Planned Meal Items',
    dataArchivedRecipes: 'Archived Recipes',
    dataPlanRange: (start, end) =>
      `Planned range: ${start} to ${end} (unlimited future date support)`,
    dataNoPlans: 'No food plans saved yet.',
    aboutTitle: 'About App',
    aboutDesc:
      'A fast, offline-first food planning app. All your recipes, methods, ingredients, and meal plans stay permanently inside your device database — no internet is needed for daily use.',
    aboutVersion: 'Version 1.0 · Local database storage',
    installHomeBtn: 'Add to Home Screen',
    iosGuideTitle: 'Install on iPhone / iPad',
    iosGuideDesc:
      "Tap the Share button in Safari, then choose 'Add to Home Screen' to open this app offline.",
    iosGuideConfirm: 'Got it',

    dbOpenError: 'Could not open local database.',
    dbErrorHeading: 'Database Error',
    msgCatNameRequired: 'Please enter a category name.',
    msgCatExists: 'This category already exists.',
    msgCatAdded: 'New category added',
    msgCatSaveError: 'Failed to save category.',
    msgCatNotFound: 'Category not found.',
    msgCatUpdated: 'Category renamed',
    msgCatUpdateError: 'Failed to update category.',
    msgCatNotEmpty: 'This category has recipes. Move or delete them first.',
    msgCatDeleted: 'Category deleted',
    msgCatDeleteError: 'Failed to delete category.',
    msgRecipeNameRequired: 'Please enter a recipe name.',
    msgRecipeExists: (name) => `"${name}" already exists in Recipe Master.`,
    msgRecipeNotFound: 'Recipe not found.',
    msgRecipeAdded: 'New recipe added',
    msgRecipeSaved: 'Recipe saved',
    msgRecipeSaveError: 'Failed to save recipe.',
    msgRecipeDeleted: 'Recipe removed (saved food plans are safe)',
    msgRecipeDeleteError: 'Failed to delete recipe.',
    msgRecipeRestored: 'Recipe restored to Master',
    msgRecipeRestoreError: 'Failed to restore recipe.',
    msgCategoryMoved: 'Original category updated',
    msgCategoryMoveError: 'Failed to change category.',
    msgPlanSaved: 'Food plan saved successfully',
    msgPlanCleared: 'Empty food plan removed',
    msgPlanSaveError: 'Failed to save food plan.',
    msgPlanDeleted: 'Food plan deleted',
    msgPlanDeleteError: 'Failed to delete food plan.',
    msgBackupDownloaded: 'Backup file downloaded',
    msgBackupCopied: 'Backup JSON copied',
    msgCopyFailed: 'Could not copy to clipboard',
    msgRestoreSuccess: 'Database restored successfully',
    msgRestoreError: 'Failed to restore backup.',
  },

  hi: {
    appName: 'मेरा भोजन प्लानर',
    pageTitle: 'मेरा भोजन प्लानर (Mera Bhojan Planner)',
    languageLabel: 'भाषा',
    switchToHindi: 'हिन्दी',
    switchToEnglish: 'English',

    navHome: 'होम',
    navPlanner: 'भोजन योजना',
    navPlannerShort: 'योजना',
    navMaster: 'रेसिपी मास्टर',
    navMasterShort: 'रेसिपी',
    navUpcoming: 'आगामी योजना',
    navUpcomingShort: 'आगामी',
    navSettings: 'सेटिंग्स',
    navToday: 'आज का भोजन',
    mainNavAria: 'मुख्य नेविगेशन',
    mobileNavAria: 'मोबाइल नेविगेशन',
    back: 'वापस',
    close: 'बंद करें',
    cancel: 'रद्द करें',
    confirm: 'पुष्टि करें',
    save: 'सुरक्षित करें',
    edit: 'संपादित करें',
    delete: 'हटाएं',
    add: 'जोड़ें',
    clearSearch: 'खोज साफ करें',
    dismissMessage: 'संदेश बंद करें',
    offlineBanner: 'ऑफ़लाइन मोड — आपकी सभी रेसिपी और योजनाएं बिना इंटरनेट के काम कर रही हैं।',

    meals: {
      breakfast: 'नाश्ता',
      lunch: 'दोपहर का भोजन',
      dinner: 'रात्रि का भोजन',
      snacks: 'स्नैक्स',
    },

    dateLabel: 'तारीख',
    today: 'आज',
    tomorrow: 'कल',
    yesterday: 'बीता कल',
    planSaved: 'योजना सुरक्षित है',
    noPlanSaved: 'अभी कोई योजना सुरक्षित नहीं है',
    unsavedChanges: 'बदलाव सहेजना बाकी है',
    notAvailable: 'जानकारी उपलब्ध नहीं है',
    optional: 'वैकल्पिक',
    originalCategory: 'मूल श्रेणी',
    itemsCount: (n) => `${n} व्यंजन`,
    recipesCount: (n) => `${n} रेसिपी`,
    categoriesCount: (n) => `${n} श्रेणियां`,

    heroTitle: 'घर के रोज़ के भोजन की साफ़ और आसान योजना',
    heroSubtitle:
      'सभी श्रेणियों की रेसिपी एक जगह रखें, बिना किसी सीमा के किसी भी भविष्य की तारीख का मेनू बनाएं और हर व्यंजन की विधि तुरंत देखें।',
    heroPrimaryCta: 'भोजन योजना बनाएं',
    heroSecondaryCta: 'रेसिपी मास्टर खोलें',
    heroImgAlt: 'पारंपरिक भारतीय घर का बना भोजन: दाल, सब्जी, पोहा, चटनी और रोटी',
    statTotalRecipes: 'कुल रेसिपी',
    statCategories: 'रेसिपी श्रेणियां',
    statSavedPlans: 'सुरक्षित योजनाएं',
    statUpcomingDays: 'आगामी दिन तय',
    homeSearchLabel: 'सभी श्रेणियों में रेसिपी खोजें',
    homeSearchPlaceholder: 'जैसे: पोहा, छोले, आंवला, बर्फी...',
    homeSearchEmpty: (q) => `"${q}" से मेल खाती कोई रेसिपी नहीं मिली।`,
    mainMenuTitle: 'मुख्य विकल्प',
    cardPlannerSub: 'किसी भी तारीख या भविष्य के वर्ष के लिए भोजन तय करें',
    cardMasterSub: (cats, recs) => `${cats} श्रेणियां · ${recs} रेसिपी`,
    cardTodaySubPlanned: (n) => `${n} व्यंजन तय हैं`,
    cardTodaySubEmpty: 'अभी योजना नहीं बनी है',
    cardUpcomingSubPlanned: (n) => `${n} दिनों की योजना सुरक्षित`,
    cardUpcomingSubEmpty: 'आने वाली तारीखों की योजना देखें',
    cardSettingsSub: 'भाषा, बैकअप, रीस्टोर और डेटा जानकारी',
    todayOverviewTitle: 'आज का तय भोजन',
    todayOverviewHint: 'किसी भी रेसिपी पर क्लिक करके उसका विवरण देखें',
    changePlan: 'योजना बदलें',

    plannerTitle: 'भोजन योजना',
    plannerSubtitle: 'किसी भी तारीख, अगले महीने या आने वाले किसी भी वर्ष की योजना बनाएं',
    editPlanMode: 'योजना संपादित करें',
    formattedViewMode: 'स्पष्ट सारांश',
    deletePlanBtn: 'योजना हटाएं',
    savePlanBtn: 'योजना सुरक्षित करें',
    totalItemsLabel: 'कुल व्यंजन',
    addRecipeBtn: 'रेसिपी जोड़ें',
    emptyMeal: 'अभी खाली है',
    nothingSelected: '— कुछ नहीं चुना गया',
    noRecipesForDate: 'इस तारीख के लिए अभी कोई रेसिपी नहीं जोड़ी गई है।',
    archivedRecordHint: 'मास्टर से हटाई गई (सुरक्षित रिकॉर्ड)',
    moveUp: 'ऊपर ले जाएं',
    moveDown: 'नीचे ले जाएं',
    removeItemAria: (name) => `${name} हटाएं`,
    calendarToday: 'आज',
    calendarPlus1Yr: '+1 साल आगे',
    calendarPlus5Yr: '+5 साल आगे',
    calendarPickDateSr: 'सीधे तारीख चुनें',
    calendarPrevMonth: 'पिछला महीना',
    calendarNextMonth: 'अगला महीना',
    calendarSelectMonth: 'महीना चुनें',
    calendarPrevYear: 'पिछला वर्ष',
    calendarNextYear: 'अगला वर्ष',
    calendarYearInputAria: 'वर्ष दर्ज करें',
    calendarSavedLegend: 'योजना सुरक्षित है',
    calendarMonthlyCount: (n) => `इस महीने: ${n} दिन की योजना`,
    deletePlanTitle: 'भोजन योजना हटाएं?',
    deletePlanDesc: (dateText) =>
      `क्या आप वाकई ${dateText} की सुरक्षित भोजन योजना को हटाना चाहते हैं?`,
    unsavedTitle: 'बदलाव सुरक्षित नहीं हैं',
    unsavedDesc:
      'आपने इस तारीख की योजना में बदलाव किए हैं जो अभी सहेजे नहीं गए हैं। क्या बिना सहेजे दूसरी तारीख खोलना चाहते हैं?',
    unsavedConfirm: 'हाँ, तारीख बदलें',
    unsavedStay: 'यहीं रुकें',

    pickerTitle: (mealLabel) => `${mealLabel} के लिए रेसिपी जोड़ें`,
    pickerSubtitle: 'सभी श्रेणियों में से एक या अधिक रेसिपी चुनें। मूल श्रेणी नहीं बदलेगी।',
    pickerSearchPlaceholder: 'रेसिपी का नाम लिखकर तुरंत खोजें...',
    pickerAll: (n) => `सभी (${n})`,
    pickerNoMatch: (q) => `"${q}" नाम की कोई रेसिपी नहीं मिली।`,
    pickerEmptyCategory: 'इस श्रेणी में अभी कोई रेसिपी नहीं है।',
    pickerQuickCreateBtn: 'मास्टर में जोड़कर चुनें',
    pickerAlreadyAdded: 'पहले से जुड़ी है',
    pickerSelectedCount: (n) => `${n} रेसिपी चुनी गई`,
    pickerNoneSelected: 'कोई रेसिपी नहीं चुनी गई',
    pickerAddBtn: (n) => `जोड़ें (${n})`,
    pickerOriginalCatAria: 'मूल श्रेणी चुनें',
    pickerOriginalCatPrefix: 'मूल श्रेणी: ',

    masterTitle: 'रेसिपी मास्टर',
    masterAllSummary: (cats, recs) => `${cats} श्रेणियां · कुल ${recs} रेसिपी`,
    masterCatSummary: (n) => `${n} रेसिपी दर्ज हैं`,
    masterBackAria: 'सभी श्रेणियों पर वापस जाएं',
    addCategoryBtn: 'नई श्रेणी जोड़ें',
    newCategoryLabel: 'नई रेसिपी श्रेणी का नाम लिखें',
    newCategoryPlaceholder: 'उदाहरण: सूप, पराठा, पेय...',
    addRecipeBtnMaster: 'नई रेसिपी जोड़ें',
    searchAllCategoriesPlaceholder: 'सभी श्रेणियों में रेसिपी का नाम खोजें...',
    searchInCategoryPlaceholder: (cat) => `${cat} में रेसिपी खोजें...`,
    searchResultsTitle: (n) => `खोज परिणाम (${n})`,
    categoryIndexLabel: (idx) => `श्रेणी ${idx}`,
    emptyCategoryLabel: 'अभी खाली है (0 रेसिपी)',
    renameLabel: 'नाम बदलें',
    renameAria: (cat) => `${cat} का नाम बदलें`,
    deleteCatAria: (cat) => `${cat} श्रेणी हटाएं`,
    noRecipesInCategory: (cat) => `${cat} श्रेणी में अभी कोई रेसिपी नहीं जोड़ी गई है।`,
    noRecipeMatchInCategory: (q) => `"${q}" नाम की कोई रेसिपी इस श्रेणी में नहीं मिली।`,
    addFirstRecipeBtn: 'पहली रेसिपी जोड़ें',
    detailsAvailable: 'विवरण उपलब्ध',
    addDetailsHint: 'विवरण जोड़ें',
    changeCategoryAria: (name) => `${name} की मूल श्रेणी बदलें`,
    editRecipeAria: (name) => `${name} संपादित करें`,
    deleteRecipeAria: (name) => `${name} हटाएं`,
    deleteRecipeTitle: 'रेसिपी हटाएं?',
    deleteRecipeDesc: (name) =>
      `क्या आप वाकई "${name}" को रेसिपी मास्टर से हटाना चाहते हैं? पहले से सुरक्षित भोजन योजनाओं में इसका रिकॉर्ड सुरक्षित रहेगा।`,
    deleteCatTitle: 'श्रेणी हटाएं?',
    deleteCatDesc: (name) => `क्या आप वाकई "${name}" श्रेणी को हटाना चाहते हैं?`,

    formEditTitle: 'रेसिपी संपादित करें',
    formAddTitle: 'नई रेसिपी जोड़ें',
    fieldName: 'रेसिपी का नाम',
    fieldNamePlaceholder: 'उदाहरण: पनीर भुर्जी',
    fieldCategory: 'मूल श्रेणी',
    fieldIngredients: 'आवश्यक सामग्री',
    fieldIngredientsPlaceholder: 'सामग्री यहाँ लिखें...',
    fieldMethod: 'बनाने की विधि',
    fieldMethodPlaceholder: 'विधि यहाँ हिंदी में लिखें...',
    fieldYoutube: 'YouTube वीडियो लिंक',
    fieldRemarks: 'विशेष टिप्पणी',
    fieldRemarksPlaceholder: 'कोई खास बात या सुझाव...',

    detailUnavailableTitle: 'रेसिपी उपलब्ध नहीं है',
    detailUnavailableDesc:
      'यह रेसिपी वर्तमान में रेसिपी मास्टर में उपलब्ध नहीं है, परंतु आपकी पुरानी भोजन योजना में इसका नाम सुरक्षित है।',
    detailEditHeading: 'रेसिपी संपादित करें',
    detailEditSub: 'सभी बदलाव तुरंत आपके स्थानीय डेटाबेस में सहेजे जाएंगे',
    detailDeletedBanner:
      'यह रेसिपी रेसिपी मास्टर से हटाई जा चुकी है, परंतु पुरानी भोजन योजनाओं में इसका रिकॉर्ड सुरक्षित है।',
    detailRestoreBtn: 'रेसिपी वापस लाएं',
    detailLastModified: (dateText) => `अंतिम बदलाव: ${dateText}`,
    detailField1: '1. रेसिपी का नाम',
    detailField2: '2. मूल श्रेणी',
    detailField3: '3. बनाने की विधि',
    detailField4: '4. YouTube वीडियो लिंक',
    detailField5: '5. आवश्यक सामग्री',
    detailField6: '6. विशेष टिप्पणी',
    watchOnYoutube: 'YouTube पर वीडियो देखें',
    invalidYoutubeLink: (url) => `दिया गया लिंक सही नहीं लग रहा है: ${url}`,

    todayTitle: 'आज का भोजन',
    todayEditBtn: 'योजना संपादित करें',
    todayCreateBtn: 'आज का भोजन तय करें',
    todayEmptyTitle: 'आज की भोजन योजना अभी नहीं बनी है',
    todayEmptyDesc:
      'नाश्ता, दोपहर का भोजन, रात्रि का भोजन और स्नैक्स के लिए रेसिपी चुनकर अपनी योजना तुरंत सुरक्षित करें।',
    todayEmptyCta: 'आज की योजना बनाएं',
    todayMealEmpty: '— कोई रेसिपी तय नहीं',

    upcomingTitle: 'आगामी भोजन योजना',
    upcomingSubtitle: 'भविष्य की किसी भी तारीख या वर्ष की सभी सुरक्षित योजनाएं एक स्थान पर देखें',
    upcomingAddNew: 'नई योजना जोड़ें',
    tabUpcoming: (n) => `आगामी (${n})`,
    tabPast: (n) => `पिछली (${n})`,
    tabAll: (n) => `सभी (${n})`,
    upcomingSearchPlaceholder: 'तारीख, वर्ष या रेसिपी खोजें...',
    upcomingEmptySearch: 'खोज के अनुसार कोई योजना नहीं मिली',
    upcomingEmptyList: 'अभी कोई आगामी भोजन योजना सुरक्षित नहीं है',
    pastEmptyList: 'अभी कोई पिछली योजना दर्ज नहीं है',
    allEmptyList: 'अभी कोई भोजन योजना नहीं बनाई गई है',
    deleteDatePlanAria: (dateText) => `${dateText} की योजना हटाएं`,

    settingsTitle: 'सेटिंग्स',
    settingsSubtitle: 'भाषा विकल्प, ऐप जानकारी, स्थानीय डेटा का बैकअप, रीस्टोर और विवरण',
    languageSectionTitle: 'ऐप की भाषा',
    languageSectionDesc:
      'मेनू को English या हिन्दी में बदलें। English में रेसिपी के नाम का अनुवाद नहीं होगा (जैसे: Poha, Kela, Dhaniya)।',
    backupTitle: 'डेटाबेस बैकअप',
    backupDesc:
      'अपनी सभी श्रेणियों, रेसिपी (विधि, सामग्री, YouTube लिंक, टिप्पणी सहित) और सभी भोजन योजनाओं को सुरक्षित JSON फ़ाइल के रूप में सहेजें।',
    backupDownloadBtn: 'बैकअप डाउनलोड करें',
    backupCopyBtn: 'JSON कॉपी करें',
    backupCopiedBtn: 'कॉपी हो गया',
    restoreTitle: 'डेटाबेस रीस्टोर',
    restoreDesc:
      'पहले से सुरक्षित बैकअप फ़ाइल चुनकर पूरा डेटा वापस लाएं। रीस्टोर करने से पहले आपसे पुष्टि मांगी जाएगी।',
    restoreSelectFileBtn: 'बैकअप फ़ाइल चुनें',
    restoreInvalidFile:
      'यह वैध "मेरा भोजन प्लानर" बैकअप फ़ाइल नहीं है। कृपया सही .json फ़ाइल चुनें।',
    restoreReadError: 'फ़ाइल पढ़ी नहीं जा सकी। कृपया सही JSON बैकअप फ़ाइल चुनें।',
    restoreConfirmTitle: 'बैकअप रीस्टोर करें?',
    restoreConfirmDesc: (cats, active, plans) =>
      `इस फ़ाइल में ${cats} श्रेणियां, ${active} सक्रिय रेसिपी और ${plans} भोजन योजनाएं हैं। रीस्टोर करने पर वर्तमान डेटा इस बैकअप से बदल जाएगा।`,
    restoreConfirmBtn: 'हाँ, रीस्टोर करें',
    dataInfoTitle: 'सभी डेटा की जानकारी',
    dataCategories: 'रेसिपी श्रेणियां',
    dataActiveRecipes: 'सक्रिय रेसिपी',
    dataWithDetails: 'विवरण सहित रेसिपी',
    dataFoodPlans: 'सुरक्षित भोजन योजनाएं',
    dataPlannedItems: 'कुल निर्धारित व्यंजन',
    dataArchivedRecipes: 'पुरानी हटाई गई रेसिपी',
    dataPlanRange: (start, end) =>
      `योजना सीमा: ${start} से ${end} तक (असीमित भविष्य तिथि समर्थन)`,
    dataNoPlans: 'अभी कोई भोजन योजना सुरक्षित नहीं की गई है।',
    aboutTitle: 'ऐप की जानकारी',
    aboutDesc:
      'यह तेज़ और ऑफ़लाइन भोजन योजना ऐप है। आपकी सभी रेसिपी, विधि, सामग्री और भोजन योजनाएं सीधे आपके इसी डिवाइस के स्थानीय डेटाबेस में सुरक्षित रहती हैं — सामान्य उपयोग के लिए इंटरनेट की आवश्यकता नहीं है।',
    aboutVersion: 'संस्करण 1.0 · स्थानीय डेटाबेस सुरक्षित',
    installHomeBtn: 'फ़ोन की होम स्क्रीन पर जोड़ें',
    iosGuideTitle: 'iPhone / iPad पर इंस्टॉल करें',
    iosGuideDesc:
      "Safari में नीचे Share बटन दबाएं, फिर 'Add to Home Screen' चुनें ताकि यह ऐप बिना इंटरनेट के भी सीधे खुल सके।",
    iosGuideConfirm: 'समझ गया',

    dbOpenError: 'डेटाबेस खोलने में समस्या आई।',
    dbErrorHeading: 'डेटाबेस त्रुटि',
    msgCatNameRequired: 'कृपया श्रेणी का नाम लिखें।',
    msgCatExists: 'यह श्रेणी पहले से मौजूद है।',
    msgCatAdded: 'नई श्रेणी सफलतापूर्वक जोड़ी गई',
    msgCatSaveError: 'श्रेणी सहेजने में समस्या आई।',
    msgCatNotFound: 'श्रेणी नहीं मिली।',
    msgCatUpdated: 'श्रेणी का नाम अपडेट हुआ',
    msgCatUpdateError: 'श्रेणी अपडेट करने में समस्या आई।',
    msgCatNotEmpty: 'इस श्रेणी में रेसिपी मौजूद हैं। पहले उन्हें किसी अन्य श्रेणी में ले जाएं या हटाएं।',
    msgCatDeleted: 'श्रेणी हटाई गई',
    msgCatDeleteError: 'श्रेणी हटाने में समस्या आई।',
    msgRecipeNameRequired: 'कृपया रेसिपी का नाम लिखें।',
    msgRecipeExists: (name) => `"${name}" पहले से रेसिपी मास्टर में मौजूद है।`,
    msgRecipeNotFound: 'रेसिपी नहीं मिली।',
    msgRecipeAdded: 'नई रेसिपी जोड़ी गई',
    msgRecipeSaved: 'रेसिपी सुरक्षित हो गई',
    msgRecipeSaveError: 'रेसिपी सहेजने में समस्या आई।',
    msgRecipeDeleted: 'रेसिपी मास्टर से हटाई गई (पुरानी योजनाएं सुरक्षित हैं)',
    msgRecipeDeleteError: 'रेसिपी हटाने में समस्या आई।',
    msgRecipeRestored: 'रेसिपी फिर से मास्टर में वापस आ गई',
    msgRecipeRestoreError: 'रेसिपी वापस लाने में समस्या आई।',
    msgCategoryMoved: 'मूल श्रेणी बदल दी गई',
    msgCategoryMoveError: 'श्रेणी बदलने में समस्या आई।',
    msgPlanSaved: 'भोजन योजना सफलतापूर्वक सुरक्षित हो गई',
    msgPlanCleared: 'खाली भोजन योजना हटाई गई',
    msgPlanSaveError: 'भोजन योजना सहेजने में समस्या आई।',
    msgPlanDeleted: 'भोजन योजना हटाई गई',
    msgPlanDeleteError: 'भोजन योजना हटाने में समस्या आई।',
    msgBackupDownloaded: 'बैकअप फ़ाइल डाउनलोड हो गई',
    msgBackupCopied: 'बैकअप डेटा कॉपी हो गया',
    msgCopyFailed: 'क्लिपबोर्ड पर कॉपी नहीं हो सका',
    msgRestoreSuccess: 'डेटाबेस सफलतापूर्वक रीस्टोर हो गया',
    msgRestoreError: 'बैकअप रीस्टोर करने में समस्या आई।',
  },
};
