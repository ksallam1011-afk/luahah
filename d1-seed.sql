INSERT OR IGNORE INTO admins (username, password_hash) VALUES ('admin', 'pbkdf2$100000$3f47f16e6b39bd1eec57b2868b9abe58$6eb751911e95798e1cb42949d23e3fe86f7c766fb500da25618bcaeed1c1ca3e');

INSERT OR IGNORE INTO sections (slug, name, description, icon, display_mode, parent, order_index, active) VALUES
('transport', 'لوحات النقل', 'نقل فردي وثنائي وثلاثي ورباعي', 'truck', 'grid', '', 1, 1),
('transport-single', 'نقل فردي', 'لوحات نقل فردي', 'car', 'grid', 'transport', 1, 1),
('transport-double', 'نقل ثنائي', 'لوحات نقل ثنائي', 'cars', 'grid', 'transport', 2, 1),
('transport-triple', 'نقل ثلاثي', 'لوحات نقل ثلاثي', 'truck', 'grid', 'transport', 3, 1),
('transport-quad', 'نقل رباعي', 'لوحات نقل رباعي', 'truck', 'grid', 'transport', 4, 1),
('private', 'لوحات خصوصي', 'لوحات خصوصي عريضة ومربعة', 'plate', 'grid', '', 2, 1),
('private-wide', 'خصوصي عريضة', 'لوحات خصوصي عريضة', 'wide', 'wide', 'private', 1, 1),
('private-square', 'خصوصي مربعة', 'لوحات خصوصي مربعة', 'square', 'square', 'private', 2, 1);

INSERT OR IGNORE INTO settings (key, value) VALUES
('site_name', 'لوحات مميزة'),
('brand', 'luahah.sa'),
('tagline', 'مجموعة من لوحات المنصة المميزة'),
('hero_title', 'لوحات مميزة'),
('hero_subtitle', 'مجموعة من لوحات المنصة المميزة'),
('marquee', 'تابع حساباتنا عشان ما تفوتك اللوحات المميزة!'),
('about_title', 'من نحن'),
('about_text', 'منصة luahah.sa سوق متخصص في عرض وبيع اللوحات المميزة. نتيح لكل شخص إضافة لوحته بسهولة، ونراجع كل إعلان قبل نشره لضمان الجودة والمصداقية.'),
('whatsapp_number', '966500000000'),
('whatsapp_message', 'السلام عليكم، أريد الاستفسار عن اللوحة'),
('whatsapp_group', ''),
('instagram', 'https://instagram.com/luahah.sa'),
('snapchat', 'https://snapchat.com/add/luahah.sa'),
('tiktok', 'https://www.tiktok.com/@luahah.sa'),
('qr_image', ''),
('commission_note', 'دفع العمولة بعد إتمام البيع'),
('privacy_text', 'نحن نحترم خصوصيتك. رقم الجوال وصور الاستمارات ومستندات إثبات الملكية تُحفظ في قسم خاص بالمشرفين ولا تُعرض للعامة إطلاقاً. يمكنك حذف إعلانك في أي وقت من رابط الإدارة الخاص بك.'),
('terms_text', 'بإضافة لوحة فإنك تقر بأنك مالكها أو مفوض ببيعها، وأن البيانات المقدمة صحيحة. تُعرض الإعلانات بعد موافقة المشرف. المنصة ليست طرفاً في البيع ولا تضمن المبالغ المدفوعة خارجها.'),
('faq_json', '[["كيف أضيف لوحتي؟","من صفحة أضف لوحتك تعبئ البيانات وتُرفق صور الملكية، ثم يراجع المشرف الإعلان قبل نشره."],["متى يظهر إعلاني؟","بعد مراجعة المشرف والموافقة عليه، عادة خلال يوم عمل."],["هل تظهر بياناتي الخاصة؟","لا. رقم الجوال والاستمارة ومستندات الملكية لا تظهر للعامة أبداً."],["كيف أحذف إعلاني؟","ستجد رابط إدارة إعلاني بعد الإضافة، ومنه تحذف الإعلان وكل مستنداته."]]'),
('theme_default', 'light');
