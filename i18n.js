/* MIT · Copyright (c) 2026 Yousef Khames · UI strings as [Arabic, English]. */
(function (root) {
  'use strict';
  Object.assign(root.Kit.dict, {
    title: ['ستامبا', 'stampa'], card: ['بطاقتي', 'My card'], owner: ['صاحب المحل', 'Owner'], lang: ['EN', 'عربي'],
    demoBanner: ['وضع تجريبي: الأكواد غير موقعة والبطاقة تجريبية.', 'Demo mode: codes are not signed and the card is demo.'], demoTag: ['تجريبي', 'Demo'],
    progress: ['{n} من {m} ختم', '{n} of {m} stamps'], rewardReady: ['المكافأة جاهزة: {r}. اطلب كود المكافأة من المحل.', 'Reward ready: {r}. Ask the shop for a reward code.'], rewardIs: ['المكافأة: {r}', 'Reward: {r}'],
    redeemed: ['مكافآت تم استلامها على هذا الجهاز: {n}', 'Rewards redeemed on this device: {n}'], howTo: ['للحصول على ختم، امسح كود QR الذي يعرضه المحل بكاميرا هاتفك.', 'To get a stamp, scan the QR code the shop shows with your phone camera.'],
    pasteCode: ['أو الصق رابط أو كود الختم هنا', 'Or paste the stamp link or code here'], apply: ['تطبيق', 'Apply'],
    r_ok_s: ['تمت إضافة ختم', 'Stamp added'], r_ok_r: ['تم استلام المكافأة', 'Reward redeemed'], r_format: ['كود غير صالح', 'Invalid code'], r_shop: ['الكود لمحل آخر', 'Code is for a different shop'],
    r_expired: ['انتهت صلاحية الكود (10 دقائق) أو ساعة الجهاز غير مضبوطة', 'Code expired (10 minutes) or the device clock is off'], r_unsigned: ['كود تجريبي غير مقبول في الوضع الفعلي', 'Demo code not accepted in live mode'],
    r_nokey: ['المحل لم يضبط مفتاح التحقق بعد', 'The shop has not set its verification key yet'], r_signature: ['التوقيع غير صحيح', 'Signature check failed'], r_dup: ['هذا الكود استُخدم من قبل على هذه البطاقة', 'This code was already used on this card'],
    r_full: ['البطاقة مكتملة. استلم المكافأة أولًا', 'Card is full. Redeem the reward first'], r_notfull: ['البطاقة غير مكتملة بعد', 'Card is not full yet'],
    history: ['السجل على هذا الجهاز', 'History on this device'], k_s: ['ختم', 'Stamp'], k_r: ['مكافأة', 'Reward'], noHistory: ['لا يوجد سجل.', 'No history.'],
    backup: ['نسخ بيانات البطاقة', 'Copy card data'], restore: ['استعادة بطاقة', 'Restore card'], restorePaste: ['الصق بيانات البطاقة', 'Paste card data'], restored: ['تمت الاستعادة', 'Restored'], restoreFail: ['بيانات غير صالحة', 'Invalid data'], copied: ['تم النسخ', 'Copied'],
    resetCard: ['مسح البطاقة', 'Erase card'], confirmReset: ['سيتم حذف الأختام على هذا الجهاز. متابعة؟', 'This deletes the stamps on this device. Continue?'],
    cardNote: ['البطاقة محفوظة في متصفحك فقط. مسح بيانات الموقع يحذفها، ولا يستطيع المحل رؤيتها.', 'The card lives in your browser only. Clearing site data deletes it, and the shop cannot see it.'],
    /* owner */
    ownerTitle: ['شاشة المالك', 'Owner screen'], mode: ['الوضع', 'Mode'], modeDemo: ['تجريبي (أكواد غير موقعة)', 'Demo (unsigned codes)'], modeLive: ['فعلي (أكواد موقعة)', 'Live (signed codes)'], needKeyLive: ['الوضع الفعلي يحتاج مفتاحًا: أنشئه في الإعداد ثم ضعه في config.js', 'Live mode needs a key: generate it in Setup and put it in config.js'],
    newStamp: ['كود ختم جديد', 'New stamp code'], newReward: ['كود مكافأة جديد', 'New reward code'], codeFor: ['كود {k}: صالح 10 دقائق، حتى {t}', '{k} code: valid 10 minutes, until {t}'], scanThis: ['اعرض هذا الكود للعميل ليمسحه', 'Show this to the customer to scan'],
    copyLink: ['نسخ الرابط', 'Copy link'], issued: ['أكواد صدرت من هذا الجهاز (وليست عدد المسح): ختم {s}، مكافأة {r}', 'Codes issued from this device (not scan counts): stamp {s}, reward {r}'],
    localLink: ['هذه الصفحة محلية. الأكواد لن تعمل على هواتف العملاء. افتح الصفحة المنشورة.', 'This page is local. Codes will not work on customer phones. Open the published page.'],
    setup: ['الإعداد: مفاتيح التوقيع', 'Setup: signing keys'], setupHelp: ['أنشئ زوج مفاتيح على جهاز المالك. المفتاح الخاص يبقى هنا ولا يُنشر. انسخ المفتاح العام إلى publicKey في config.js ثم اجعل demo:false وانشر.', 'Generate a key pair on the owner device. The private key stays here and is never published. Copy the public key into publicKey in config.js, set demo:false and publish.'],
    genKeys: ['إنشاء مفاتيح', 'Generate keys'], confirmGen: ['يوجد مفتاح خاص بالفعل. إنشاء مفتاح جديد يبطل الأكواد القديمة ويتطلب نشر مفتاح عام جديد. متابعة؟', 'A private key already exists. A new one invalidates old codes and needs a new public key published. Continue?'],
    pubKey: ['المفتاح العام (آمن للنشر)', 'Public key (safe to publish)'], useTest: ['استخدمه للتجربة على هذا الجهاز', 'Use it for testing on this device'], testOn: ['مفتاح تجريبي محلي مفعل على هذا الجهاز', 'Local test key active on this device'],
    exportPriv: ['حفظ المفتاح الخاص احتياطيًا', 'Back up private key'], privWarn: ['المفتاح الخاص يسمح بإصدار أختام. احفظه في مكان خاص ولا تنشره. فقدانه يعني إنشاء مفتاح جديد.', 'The private key can issue stamps. Keep it private and never publish it. Losing it means generating a new key.'], importPriv: ['استعادة مفتاح خاص', 'Restore private key'],
    noPriv: ['لا يوجد مفتاح خاص على هذا الجهاز.', 'No private key on this device.'], keyNeeded: ['أنشئ مفتاحًا أولًا', 'Generate a key first'], limits: ['الأكواد تردع الغش البسيط فقط: يمكن مشاركة صورة الكود خلال 10 دقائق، ويعتمد على ساعة الجهاز. ليست حماية قوية.', 'Codes deter casual cheating only: a photo of a code can be shared within 10 minutes, and it depends on the device clock. This is not strong anti-fraud.'],
    blocked: ['البيانات المخزنة غير قابلة للقراءة ولن يتم الكتابة فوقها حتى تمسحها.', 'Stored data is unreadable and will not be overwritten until you erase it.'], close: ['إغلاق', 'Close']
  });
})(globalThis);
