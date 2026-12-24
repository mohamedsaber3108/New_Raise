# تقرير محدث لشات السيرفر القديم

## سبب التحديث
التقرير الأول ذكر قاعدة MySQL ومكاناً غير دقيق. التصحيح هنا: قاعدة RAISE القديمة PostgreSQL، ومكان الكود كان داخل مجلد مشترك.

## السيرفر القديم
- الاسم: eusam
- العنوان العام السابق: 13.49.49.246
- المنطقة: eu-north-1
- مكان الكود القديم: `/home/ubuntu/.openclaw/workspace-architect/Raise`
- المجلد الأب `workspace-architect` مشترك، وممنوع حذفه.

## السيرفر الجديد
- Instance: `i-002318fcbe2296f9c`
- Elastic IP: `13.60.131.218`
- الموقع الحالي: `https://raise.usamif.com/en`
- آخر فحص خارجي معروف: HTTP 200

## قرارات التشغيل
- الاسم الافتراضي: `RAISEE.EG`
- الدومين الحالي يظل: `raise.usamif.com`
- قاعدة السيرفر الجديد: MySQL أو MariaDB محلية، منفصلة للمشروع.
- بيع التذاكر مقفول حتى إعلان المواعيد.
- الأسعار المبدئية موجودة في migration الجديدة، ويمكن تعديلها من الأدمن.

## ما أُزيل من القديم
أُزيلت عناصر RAISE فقط بعد تشغيل الموقع الجديد:
- إعداد Nginx الخاص بـ `raise.usamif.com`.
- شهادة Certbot الخاصة بالدومين فقط.
- مجلد `/home/ubuntu/.openclaw/workspace-architect/Raise`.
- مجلد التصدير `/home/ubuntu/raise-export`.

لم تُحذف قاعدة PostgreSQL، ولم تُنفذ أوامر حذف عامة، ولم تُلمس مشاريع أخرى.

## فحص البيانات قبل أي إيقاف أو حذف إضافي
لا توقف أي عملية، ولا تلمس PostgreSQL، قبل إرسال ناتج هذه الأوامر:

```bash
hostname
sudo -u postgres psql -Atqc "SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY datname;"
pm2 list
sudo ss -ltnp
```

بعد معرفة اسم قاعدة RAISE فقط، نفّذ قراءة الأعداد التالية. استبدل الاسم بين القوسين باسم قاعدة RAISE فقط:

```bash
sudo -u postgres psql -d <RAISE_DB_NAME> -c "SELECT to_regclass('public.users') AS users_table, to_regclass('public.orders') AS orders_table, to_regclass('public.companies') AS companies_table;"
sudo -u postgres psql -d <RAISE_DB_NAME> -c "SELECT (SELECT count(*) FROM users) AS users, (SELECT count(*) FROM orders) AS orders, (SELECT count(*) FROM companies) AS companies;"
```

إذا وُجد مستخدمون أو طلبات أو شركات حقيقية، توقف. لا تنقل PostgreSQL إلى MySQL تلقائياً. اكتب خطة تحويل منفصلة، وخذ `pg_dump -Fc`، وراجع الأعداد قبل وبعد النقل.

## ممنوعات
- لا تستخدم `pm2 delete all` أو `pm2 kill`.
- لا تستخدم `redis-cli FLUSHALL` أو `FLUSHDB`.
- لا تمسح `/var/www/html` أو مجلد `workspace-architect`.
- لا تمسح قاعدة PostgreSQL.
- لا توقف خدمة تخص مشروعاً آخر.

## فحص المشاريع الأخرى بعد إزالة RAISE
آخر فحص معروف كان سليماً لـ `edu` و`jobs` و`hub` و`teamx` و`marketplace`. كان `flowly` خارج eusam ويشير إلى `13.53.243.42`، وكان غير متاحاً قبل إزالة RAISE.

## المطلوب من شات السيرفر القديم
1. نفّذ جرد PostgreSQL بالأوامر أعلاه.
2. أرسل أسماء القواعد وأعداد المستخدمين والطلبات والشركات فقط.
3. لا توقف أي خدمة قبل مراجعة الأعداد.
4. لا تلمس أي مشروع آخر.
