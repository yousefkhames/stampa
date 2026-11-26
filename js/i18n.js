(function (root) {
  var D = {
    en: {
      counter: 'Counter', customers: 'Customers', insights: 'Insights', settings: 'Settings',
      findPh: 'Type a code, phone or name', find: 'Find', newCustomer: 'New customer', name: 'Name', phone: 'Phone (optional)', add: 'Add customer', cancel: 'Cancel', save: 'Save',
      noMatch: 'No customer matches. Add them as a new customer?', recent: 'Latest activity', nothingYet: 'Nothing yet. Add your first customer.',
      stampsOf: '{a} of {b}', rewardReady: '{n} reward ready', rewardsReady: '{n} rewards ready', stamp: 'Stamp', stampN: 'Stamp x{n}', customN: 'Custom', amountSpent: 'Amount spent ({c})', stampsFromAmount: '= {n} stamps', stampAmount: 'Stamp from amount',
      redeem: 'Redeem reward', undo: 'Undo last', showCode: 'Show code to scan', shareCard: 'Copy card link', linkCopied: 'Card link copied', print: 'Print card', del: 'Delete customer', confirmDel: 'Delete this customer and all their stamps?',
      history: 'History', hStamp: '+{n} stamp', hStampEarn: '+{n} stamp, reward earned', hRedeem: 'Reward redeemed', noHistory: 'No history yet.', rewardEarned: 'Reward earned!', stamped: 'Stamped', redeemedMsg: 'Reward redeemed', undone: 'Undone', needReward: 'No reward ready yet', added: 'Customer added',
      totalCustomers: 'Customers', totalStamps: 'Stamps given', rewardsRedeemed: 'Rewards redeemed', today: 'Stamps today', open: 'Rewards waiting', sales: 'Sales logged', last14: 'Stamps, last 14 days', top: 'Top customers',
      brand: 'Branding', shopName: 'Shop name', tagline: 'Tagline', logo: 'Logo', uploadLogo: 'Upload logo', removeLogo: 'Remove logo', stampIcon: 'Stamp icon', colors: 'Colors', cPrimary: 'Ink', cAccent: 'Accent', cPaper: 'Paper', presets: 'Palettes',
      program: 'Program', goal: 'Stamps per reward', reward: 'Reward', currency: 'Currency', spend: 'Spend per stamp (0 = off)', terms: 'Card terms', language: 'Language', security: 'Staff PIN', pinHelp: 'Locks stamping on this device. A convenience lock, not strong security.', setPin: 'Set PIN', removePin: 'Remove PIN', pinPh: '4 to 8 digits', unlock: 'Unlock', wrongPin: 'Wrong PIN', lock: 'Lock', enterPin: 'Enter the staff PIN',
      exportBrand: 'Export branding', importBrand: 'Import branding', exportData: 'Backup all data', importData: 'Restore backup', exportCsv: 'Customers CSV', demo: 'Load demo customers', reset: 'Erase everything', confirmReset: 'Erase all customers and settings on this device?', imported: 'Imported', badFile: 'That file could not be read', dataNote: 'Data is stored only in this browser. Export a backup regularly.',
      cardTitle: 'Loyalty card', snapshotNote: 'Snapshot taken {d}. Ask the shop for the current count.', yourCode: 'Your code', close: 'Close', scanHint: 'Show this to the cashier', terms2: 'Terms', yes: 'Yes', arabic: 'العربية', english: 'English', demoAdded: 'Demo customers added', quick: 'Quick stamp', openCard: 'Open', preview: 'Live preview', fullCard: 'Full card!', gift: 'GIFT', sec: 'Security', data: 'Data'
    },
    ar: {
      counter: 'الكاشير', customers: 'العملاء', insights: 'الإحصائيات', settings: 'الإعدادات',
      findPh: 'اكتب الكود أو الهاتف أو الاسم', find: 'بحث', newCustomer: 'عميل جديد', name: 'الاسم', phone: 'الهاتف (اختياري)', add: 'إضافة العميل', cancel: 'إلغاء', save: 'حفظ',
      noMatch: 'لا يوجد عميل مطابق. هل تريد إضافته كعميل جديد؟', recent: 'آخر النشاط', nothingYet: 'لا شيء بعد. أضف أول عميل.',
      stampsOf: '{a} من {b}', rewardReady: 'مكافأة جاهزة: {n}', rewardsReady: 'مكافآت جاهزة: {n}', stamp: 'اختم', stampN: 'اختم ×{n}', customN: 'عدد آخر', amountSpent: 'المبلغ المدفوع ({c})', stampsFromAmount: '= {n} أختام', stampAmount: 'اختم حسب المبلغ',
      redeem: 'صرف المكافأة', undo: 'تراجع عن الأخير', showCode: 'اعرض الكود للمسح', shareCard: 'نسخ رابط البطاقة', linkCopied: 'تم نسخ رابط البطاقة', print: 'اطبع البطاقة', del: 'حذف العميل', confirmDel: 'حذف هذا العميل وكل أختامه؟',
      history: 'السجل', hStamp: '+{n} ختم', hStampEarn: '+{n} ختم، تم كسب مكافأة', hRedeem: 'تم صرف مكافأة', noHistory: 'لا يوجد سجل بعد.', rewardEarned: 'تم كسب مكافأة!', stamped: 'تم الختم', redeemedMsg: 'تم صرف المكافأة', undone: 'تم التراجع', needReward: 'لا توجد مكافأة جاهزة', added: 'تمت إضافة العميل',
      totalCustomers: 'العملاء', totalStamps: 'الأختام الممنوحة', rewardsRedeemed: 'المكافآت المصروفة', today: 'أختام اليوم', open: 'مكافآت في الانتظار', sales: 'المبيعات المسجلة', last14: 'الأختام آخر 14 يوماً', top: 'أفضل العملاء',
      brand: 'الهوية', shopName: 'اسم المحل', tagline: 'شعار نصي', logo: 'الشعار', uploadLogo: 'رفع شعار', removeLogo: 'إزالة الشعار', stampIcon: 'رمز الختم', colors: 'الألوان', cPrimary: 'الحبر', cAccent: 'اللون المميز', cPaper: 'الورق', presets: 'ألوان جاهزة',
      program: 'البرنامج', goal: 'عدد الأختام للمكافأة', reward: 'المكافأة', currency: 'العملة', spend: 'الإنفاق لكل ختم (0 = متوقف)', terms: 'شروط البطاقة', language: 'اللغة', security: 'رمز الموظف', pinHelp: 'يقفل الختم على هذا الجهاز. قفل للتنظيم وليس حماية قوية.', setPin: 'تعيين الرمز', removePin: 'إزالة الرمز', pinPh: '4 إلى 8 أرقام', unlock: 'فتح', wrongPin: 'الرمز خاطئ', lock: 'قفل', enterPin: 'أدخل رمز الموظف',
      exportBrand: 'تصدير الهوية', importBrand: 'استيراد الهوية', exportData: 'نسخة احتياطية كاملة', importData: 'استعادة نسخة', exportCsv: 'ملف العملاء CSV', demo: 'تحميل عملاء تجريبيين', reset: 'مسح كل شيء', confirmReset: 'مسح كل العملاء والإعدادات من هذا الجهاز؟', imported: 'تم الاستيراد', badFile: 'تعذرت قراءة الملف', dataNote: 'البيانات محفوظة في هذا المتصفح فقط. خذ نسخة احتياطية بانتظام.',
      cardTitle: 'بطاقة الولاء', snapshotNote: 'لقطة بتاريخ {d}. اسأل المحل عن العدد الحالي.', yourCode: 'كودك', close: 'إغلاق', scanHint: 'أظهر هذا للكاشير', terms2: 'الشروط', yes: 'نعم', arabic: 'العربية', english: 'English', demoAdded: 'تمت إضافة عملاء تجريبيين', quick: 'ختم سريع', openCard: 'فتح', preview: 'معاينة مباشرة', fullCard: 'بطاقة مكتملة!', gift: 'هدية', sec: 'الأمان', data: 'البيانات'
    }
  };
  root.I18N = D;
})(self);
