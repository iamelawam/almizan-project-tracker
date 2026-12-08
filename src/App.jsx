import React, { useState, useEffect, useMemo } from 'react';
import {
  Folder, FolderOpen, FileCode, Database,
  CheckCircle2, Clock, Circle, Plus, Edit3, Trash2,
  ChevronDown, Search, RotateCcw,
  Download, Upload, Check, X, AlertTriangle, Layers, Sparkles,
  LayoutDashboard, ArrowRight, FolderTree, Activity, Eye,
  Settings, Copy, ClipboardPaste, Code2, PackageCheck,
  Smartphone, Wifi, WifiOff
} from 'lucide-react';

// ==========================================
// 1. البيانات الأولية للهيكل الشجري (almizan)
// ==========================================
const RAW_TREE_TEXT = `almizan/
├── .env.example # قالب المتغيرات البيئية (Supabase, Cron, Push, AI/OCR إن وُجد)
├── .env.local # المتغيرات البيئية المحلية (غير مرفوعة على Git)
├── .gitignore # استبعاد .next، public/sw.js، public/sw.js.map، .env*
├── next.config.ts # إعدادات Next.js + Serwist PWA + headers الأمان
├── package.json # الاعتماديات وسكربتات build / dev / start / typecheck / lint / test
├── tsconfig.json # إعدادات TypeScript الصارمة ومسارات @/*
├── eslint.config.mjs # ضبط ESLint Flat Config المتوافق مع Next.js
├── vitest.config.ts # إعدادات اختبارات الوحدات والتكامل (إن استُخدم Vitest)
├── public/
│   ├── manifest.json # تعريف PWA (عربي، RTL، start_url، display: standalone)
│   └── icons/
│       ├── icon-192.png # أيقونة PWA 192x192
│       └── icon-512.png # أيقونة PWA 512x512 (maskable)
├── supabase/
│   ├── config.toml # إعدادات Supabase المحلية
│   ├── seed.sql # بيانات أولية: حساب Super Admin، مكتب تجريبي، قوالب إجراءات
│   └── migrations/
│       ├── 0001_offices_and_profiles.sql # المكاتب، الباقات/الاشتراكات، المستخدمون، الأدوار، وحالة الحساب
│       ├── 0002_clients_and_poa.sql # الموكلون، الخصوم، التوكيلات الرسمية والخاصة ومددها
│       ├── 0003_cases_and_hearings.sql # القضايا، الدرجات (جزئي/كلي/استئناف/نقض)، الجلسات، القرارات
│       ├── 0004_deadlines_tasks_records.sql # المواعيد القانونية، المهام، الإنذارات، الإعلانات، المحاضر
│       ├── 0005_finance_and_documents.sql # الأتعاب، الدفعات، المصروفات القضائية، أرشيف المستندات
│       ├── 0006_notifications_and_audit.sql # التنبيهات، سجل التدقيق (Audit Logs)، وطابور/حالة المزامنة
│       └── 0007_rls_policies_and_rpcs.sql # سياسات RLS لكل جدول حسب office_id والدور، ودوال RPC الآمنة
├── tests/
│   ├── legal-engine.test.ts # اختبارات حساب المدد والمواعيد القانونية والعطلات الرسمية المصرية
│   ├── rls-isolation.test.ts # اختبارات عزل البيانات بين المكاتب وصلاحيات الأدوار
│   └── sync-queue.test.ts # اختبارات طابور المزامنة دون اتصال وحل التعارضات
└── src/
    ├── middleware.ts # فحص الجلسة، تحديث الكوكيز، التغيير الإجباري لكلمة المرور، وحراسة المسارات حسب الدور
    ├── types/
    │   ├── database.ts # أنواع جداول ودوال Supabase (Database Types)
    │   ├── domain.ts # نماذج البيانات المجردة وحالات الكيانات في التطبيق
    │   ├── legal.ts # أنواع الدرجات القضائية، المواعيد القانونية، وحساب المدد
    │   └── offline.ts # أنواع جداول Dexie، عمليات الطابور، وحالات المزامنة والتعارض
    ├── lib/
    │   ├── supabase/
    │   │   ├── client.ts # عميل المتصفح (Browser Client)
    │   │   ├── server.ts # عميل الخادم لـ Server Components و Route Handlers
    │   │   └── admin.ts # عميل Service Role للعمليات السيادية على الخادم فقط
    │   ├── auth/
    │   │   ├── session.ts # قراءة المستخدم الحالي، ملفه الشخصي، وصلاحياته الفعالة
    │   │   └── permissions.ts # مصفوفة الصلاحيات (RBAC) لكل دور وزر ومسار
    │   ├── legal/
    │   │   ├── deadlines.ts # محرك حساب المواعيد والمدد القانونية (استئناف، نقض، معارضة، تظلم...)
    │   │   ├── egyptian-holidays.ts # تقويم العطلات الرسمية والمواسم القضائية وأثرها على امتداد المواعيد
    │   │   └── case-rules.ts # قواعد تصنيف القضايا، الدرجات، والبيانات الإلزامية
    │   ├── offline/
    │   │   ├── db.ts # تعريف قاعدة بيانات Dexie وفهارسها حسب office_id
    │   │   ├── sync-engine.ts # محرك المزامنة (Push/Pull)، إعادة المحاولة، وحل التعارضات
    │   │   └── cache-hydration.ts # تحميل البيانات الأساسية للمكتب محلياً عند تسجيل الدخول
    │   ├── notifications/
    │   │   ├── alerts-engine.ts # توليد تنبيهات الجلسات القريبة، فوات المواعيد، وانتهاء التوكيلات
    │   │   └── phone-bridge.ts # ربط التنبيهات بـ Web Notifications / Service Worker / روابط الهاتف
    │   └── utils/
    │       ├── formatters.ts # تنسيق التواريخ الهجرية/الميلادية، الأرقام، والعملات (EGP)
    │       ├── validators.ts # التحقق من المدخلات (الرقم القومي، أرقام القضايا، التوكيلات، المبالغ)
    │       └── audit.ts # توحيد تسجيل العمليات الحساسة في سجل التدقيق
    ├── components/
    │   ├── ui/ # مكونات واجهة قابلة لإعادة الاستخدام (أزرار، جداول، نماذج، شارات، نوافذ)
    │   ├── layout/
    │   │   ├── AppShell.tsx # الإطار العام للصفحة (القائمة، الهيدر، شريط المزامنة، التنبيهات)
    │   │   ├── OfficeNavBar.tsx # شريط/قائمة تنقل المكتب حسب صلاحيات المستخدم
    │   │   ├── AdminNavBar.tsx # قائمة تنقل إدارة المنصة (لـ Super Admin)
    │   │   └── PortalNavBar.tsx # شريط تنقل بوابة الموكل
    │   ├── offline/
    │   │   ├── SyncStatusBar.tsx # مؤشر حالة الاتصال، عدد العمليات المعلقة، وزر المزامنة الفورية
    │   │   └── ConflictResolverModal.tsx # نافذة معالجة تعارض البيانات بين النسخة المحلية والخادم
    │   ├── dashboard/
    │   │   ├── KpiCardsGrid.tsx # بطاقات المؤشرات الرئيسية للمكتب
    │   │   ├── UpcomingHearingsList.tsx # جدول/قائمة الجلسات القادمة والقرارات الأخيرة
    │   │   ├── UrgentDeadlinesPanel.tsx # تنبيهات المواعيد القانونية الحرجة والوشيكة
    │   │   └── DashboardPhoneAlertsBridge.tsx # جسر إشعارات الهاتف والتنبيهات الفورية من لوحة التحكم
    │   ├── cases/
    │   │   ├── CaseForm.tsx # نموذج إنشاء وتعديل القضية
    │   │   ├── CaseHearingsTab.tsx # تبويب جلسات القضية وقراراتها
    │   │   ├── CaseDeadlinesTab.tsx # تبويب المواعيد القانونية المرتبطة بالقضية
    │   │   ├── CaseDocumentsTab.tsx # تبويب مستندات القضية ومرفقاتها
    │   │   └── CaseFinanceTab.tsx # تبويب أتعاب ومصروفات القضية
    │   └── print/
    │       └── CaseBriefPrintView.tsx # عرض طباعي منسق لملف القضية أو كشف الجلسات والمواعيد
    └── app/
        ├── layout.tsx # التخطيط الجذري (RTL، لغة عربية، خط Cairo، مزودات الحالة)
        ├── globals.css # أنماط Tailwind وتنسيقات الطباعة والاتجاه RTL
        ├── sw.ts # منطق Service Worker عبر Serwist
        ├── page.tsx # نقطة الدخول وتوجيه المستخدم حسب الجلسة والدور
        ├── offline/
        │   └── page.tsx # صفحة عند انقطاع الاتصال للمسارات غير المخزنة محلياً
        ├── (auth)/
        │   ├── login/
        │   │   └── page.tsx # تسجيل الدخول
        │   ├── forgot-password/
        │   │   └── page.tsx # استعادة كلمة المرور
        │   └── change-password/
        │       └── page.tsx # تغيير كلمة المرور الإجباري أو الدوري
        ├── (admin)/ # مسارات إدارة المنصة (Super Admin)
        │   └── admin/
        │       ├── page.tsx # لوحة إدارة المنصة وإحصائيات المكاتب
        │       ├── offices/
        │       │   ├── page.tsx # إدارة المكاتب، تفعيل/تعطيل الحسابات، والباقات
        │       │   └── [id]/
        │       │       └── page.tsx # تفاصيل مكتب ومديره ومستخدميه
        │       └── audit/
        │           └── page.tsx # سجل التدقيق على مستوى المنصة
        ├── (office)/ # مسارات عمل المكتب القانوني (محمية بـ office_id والدور)
        │   ├── dashboard/
        │   │   └── page.tsx # لوحة التحكم الرئيسية للمكتب
        │   ├── search/
        │   │   └── page.tsx # البحث الشامل في القضايا والموكلين والخصوم والمستندات
        │   ├── cases/
        │   │   ├── page.tsx # سجل القضايا والبحث والتصفية
        │   │   ├── new/
        │   │   │   └── page.tsx # إضافة قضية جديدة
        │   │   └── [id]/
        │   │       └── page.tsx # ملف القضية الكامل
        │   ├── hearings/
        │   │   └── page.tsx # جدول الجلسات اليومي والأسبوعي والقرارات
        │   ├── deadlines/
        │   │   └── page.tsx # حاسبة ومتابعة المواعيد والمدد القانونية
        │   ├── tasks/
        │   │   └── page.tsx # المهام والتكليفات اليومية للفريق
        │   ├── workspace/
        │   │   └── page.tsx # مساحة العمل وصياغة المذكرات والملاحظات القانونية
        │   ├── clients/
        │   │   ├── page.tsx # سجل الموكلين (أفراد وشركات)
        │   │   └── [id]/
        │   │       └── page.tsx # ملف الموكل وقضاياه وتوكيلاته وحسابه المالي
        │   ├── opponents/
        │   │   └── page.tsx # سجل الخصوم ومحاميهم
        │   ├── powers-of-attorney/
        │   │   └── page.tsx # سجل التوكيلات وتنبيهات الصلاحية والانتهاء
        │   ├── records/
        │   │   └── page.tsx # المحاضر والإنذارات والإعلانات القضائية
        │   ├── finance/
        │   │   └── page.tsx # الإدارة المالية: الأتعاب، التحصيلات، والمصروفات
        │   ├── documents/
        │   │   └── page.tsx # الأرشيف والمستندات القانونية
        │   ├── settings/
        │   │   └── page.tsx # إعدادات المكتب، أعضاء الفريق، والصلاحيات
        │   └── audit-logs/
        │       └── page.tsx # سجل التدقيق الخاص بالمكتب
        ├── (portal)/ # بوابة الموكل (عرض البيانات المسموحة فقط)
        │   └── portal/
        │       ├── page.tsx # ملخص قضايا الموكل وجلساته القادمة
        │       ├── cases/
        │       │   └── [id]/
        │       │       └── page.tsx # متابعة تفاصيل قضية للموكل
        │       └── finance/
        │           └── page.tsx # كشف حساب الأتعاب والدفعات للموكل
        └── api/
            ├── health/
            │   └── route.ts # فحص جاهزية التطبيق والخدمة
            ├── auth/
            │   └── change-password/
            │       └── route.ts # تحديث كلمة المرور وإلغاء علم التغيير الإجباري
            ├── admin/
            │   └── offices/
            │       └── route.ts # إنشاء مكتب جديد وتعيين مديره (عبر Service Role + تحقق Super Admin)
            ├── sync/
            │   └── route.ts # استقبال ودفع العمليات المجمعة لمحرك المزامنة مع التحقق من office_id
            └── notifications/
                └── dispatch/
                    └── route.ts # جدولة أو إرسال التنبيهات الدورية للمواعيد والجلسات والتوكيلات`;

function parseInitialTree() {
  const lines = RAW_TREE_TEXT.trim().split('\n').filter(line => line.trim() !== '');
  const nodes = [];
  const stack = [];
  lines.forEach((rawLine, index) => {
    const hashIndex = rawLine.indexOf('#');
    let pathPart = hashIndex !== -1 ? rawLine.slice(0, hashIndex) : rawLine;
    const description = hashIndex !== -1 ? rawLine.slice(hashIndex + 1).trim() : '';
    const match = pathPart.match(/^([│├└─\s]*)(.+)$/);
    if (!match) return;
    const prefix = match[1];
    let name = match[2].trim();
    const depth = index === 0 ? 0 : Math.floor(prefix.length / 4) + 1;
    const isFolder = name.endsWith('/');
    if (isFolder) {
      name = name.slice(0, -1);
    }
    while (stack.length > 0 && stack[stack.length - 1].depth >= depth) {
      stack.pop();
    }
    const parentId = stack.length > 0 ? stack[stack.length - 1].id : null;
    const id = `node_${index + 1}_${Math.random().toString(36).substr(2, 5)}`;
    const node = {
      id,
      parentId,
      name,
      description: description || (index === 0 ? 'المشروع الجذري: منصة الميزان لإدارة مكاتب المحاماة' : ''),
      type: isFolder ? 'folder' : 'file',
      status: 'not_started',
      code: '',
      createdAt: Date.now() + index,
      order: index
    };
    nodes.push(node);
    stack.push({ id, depth });
  });
  return nodes;
}

// ==========================================
// 2. طبقة قاعدة البيانات المحلية (IndexedDB)
// ==========================================
const DB_NAME = 'AlmizanProjectTrackerDB';
const DB_VERSION = 1;
const STORE_NAME = 'tree_nodes';

const idbHelper = {
  openDB: () => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },
  getAllNodes: async () => {
    const db = await idbHelper.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  },
  saveAllNodes: async (nodes) => {
    const db = await idbHelper.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      nodes.forEach(node => store.put(node));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },
  putNode: async (node) => {
    const db = await idbHelper.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(node);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },
  deleteNodes: async (ids) => {
    const db = await idbHelper.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      ids.forEach(id => store.delete(id));
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }
};

// ==========================================
// 3. الثوابت والتصنيفات البصرية للحالات
// ==========================================
const STATUS_CONFIG = {
  completed: {
    id: 'completed',
    label: 'تم الإنجاز',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-400',
    border: 'border-emerald-500/30',
    dot: 'bg-emerald-400',
    icon: CheckCircle2
  },
  in_progress: {
    id: 'in_progress',
    label: 'تحت التأسيس',
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
    dot: 'bg-amber-400',
    icon: Clock
  },
  not_started: {
    id: 'not_started',
    label: 'لم يتم البدء',
    bg: 'bg-slate-500/15',
    text: 'text-slate-400',
    border: 'border-slate-500/30',
    dot: 'bg-slate-400',
    icon: Circle
  }
};

const NODE_TYPES = {
  folder: { label: 'مجلد', icon: Folder, color: 'text-amber-400' },
  file: { label: 'ملف برمجي', icon: FileCode, color: 'text-sky-400' },
  task: { label: 'مهمة فرعية', icon: Sparkles, color: 'text-purple-400' }
};

// ==========================================
// 4. المكون الرئيسي للتطبيق
// ==========================================
export default function App() {
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('dashboard');
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [projectTitle, setProjectTitle] = useState(() => localStorage.getItem('almizan_project_title') || 'مشروع الميزان');
  const [projectSlug, setProjectSlug] = useState(() => localStorage.getItem('almizan_project_slug') || 'almizan');
  const [titleInput, setTitleInput] = useState(() => localStorage.getItem('almizan_project_title') || 'مشروع الميزان');
  const [slugInput, setSlugInput] = useState(() => localStorage.getItem('almizan_project_slug') || 'almizan');

  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'add',
    targetNode: null,
  });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'task',
    status: 'not_started'
  });
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null
  });
  const [codeEditorModal, setCodeEditorModal] = useState({
    isOpen: false,
    node: null,
    code: ''
  });
  const [exportZipModal, setExportZipModal] = useState({
    isOpen: false,
    fileName: '',
    saveMode: 'zip',
    dirHandle: null,
    dirName: ''
  });

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalledPWA, setIsInstalledPWA] = useState(false);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [swReady, setSwReady] = useState(false);
  const [iosInstallGuideOpen, setIosInstallGuideOpen] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
      setIsInstalledPWA(standalone);
    };
    checkStandalone();

    const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#0d9488"/></linearGradient></defs><rect width="512" height="512" rx="112" fill="url(#bg)"/><g fill="none" stroke="#ffffff" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"><polygon points="256 112 112 184 256 256 400 184 256 112"/><polyline points="112 256 256 328 400 256"/><polyline points="112 328 256 400 400 328"/></g></svg>`;
    const iconUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgIcon)}`;

    const ensureMeta = (name, content) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };
    ensureMeta('theme-color', '#020617');
    ensureMeta('apple-mobile-web-app-capable', 'yes');
    ensureMeta('apple-mobile-web-app-status-bar-style', 'black-translucent');
    ensureMeta('apple-mobile-web-app-title', projectTitle || 'مشروع الميزان');

    let appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (!appleIcon) {
      appleIcon = document.createElement('link');
      appleIcon.setAttribute('rel', 'apple-touch-icon');
      document.head.appendChild(appleIcon);
    }
    appleIcon.setAttribute('href', iconUrl);

    const manifestObj = {
      name: projectTitle || 'إدارة مهام مشروع الميزان',
      short_name: projectSlug || 'الميزان',
      description: 'نظام متابعة وإدارة ملفات ومهام وأكواد المشروع مع الحفظ المحلي الكامل',
      start_url: window.location.pathname || '/',
      scope: '/',
      display: 'standalone',
      orientation: 'portrait',
      dir: 'rtl',
      lang: 'ar',
      background_color: '#020617',
      theme_color: '#020617',
      icons: [
        { src: iconUrl, sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
        { src: iconUrl, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }
      ]
    };
    const manifestBlob = new Blob([JSON.stringify(manifestObj)], { type: 'application/manifest+json' });
    const manifestUrl = URL.createObjectURL(manifestBlob);
    let manifestLink = document.querySelector('link[rel="manifest"]');
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.setAttribute('rel', 'manifest');
      document.head.appendChild(manifestLink);
    }
    manifestLink.setAttribute('href', manifestUrl);

    if ('serviceWorker' in navigator) {
      const swCode = `
        const CACHE_NAME = 'almizan-pwa-v1';
        self.addEventListener('install', (event) => { self.skipWaiting(); });
        self.addEventListener('activate', (event) => {
          event.waitUntil(
            caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())
          );
        });
        self.addEventListener('fetch', (event) => {
          if (event.request.method !== 'GET') return;
          event.respondWith(
            caches.match(event.request).then((cached) => {
              const networkFetch = fetch(event.request)
                .then((response) => {
                  if (response && response.status === 200) {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                  }
                  return response;
                })
                .catch(() => cached);
              return cached || networkFetch;
            })
          );
        });
      `;
      const swBlob = new Blob([swCode], { type: 'application/javascript' });
      const swUrl = URL.createObjectURL(swBlob);
      navigator.serviceWorker
        .register(swUrl)
        .then(() => setSwReady(true))
        .catch(() => {
          setSwReady(false);
        });
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsInstalledPWA(true);
      setDeferredPrompt(null);
      showToast('تم تثبيت التطبيق على جهازك بنجاح!');
    };
    const handleOnline = () => {
      setIsOnline(true);
      showToast('تمت استعادة الاتصال بالإنترنت');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('أنت الآن في وضع عدم الاتصال (Offline) - بياناتك محفوظة محلياً', 'error');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      URL.revokeObjectURL(manifestUrl);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [projectTitle, projectSlug]);

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsInstalledPWA(true);
      }
      return;
    }
    setIosInstallGuideOpen(true);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        let savedNodes = await idbHelper.getAllNodes();
        if (!savedNodes || savedNodes.length === 0) {
          savedNodes = parseInitialTree();
          await idbHelper.saveAllNodes(savedNodes);
        }
        savedNodes.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setNodes(savedNodes);

        const initialExpanded = new Set();
        savedNodes.forEach(n => {
          if (n.parentId === null || savedNodes.find(p => p.id === n.parentId)?.parentId === null) {
            initialExpanded.add(n.id);
          }
        });
        setExpandedIds(initialExpanded);
      } catch (err) {
        console.error('Error loading IndexedDB:', err);
        showToast('حدث خطأ أثناء تحميل قاعدة البيانات المحلية', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const childrenMap = useMemo(() => {
    const map = new Map();
    nodes.forEach(node => {
      const pid = node.parentId || 'ROOT';
      if (!map.has(pid)) map.set(pid, []);
      map.get(pid).push(node);
    });
    return map;
  }, [nodes]);

  const getDescendantIds = React.useCallback((rootId) => {
    const ids = [rootId];
    const queue = [rootId];
    while (queue.length > 0) {
      const currId = queue.shift();
      const children = childrenMap.get(currId) || [];
      children.forEach(c => {
        ids.push(c.id);
        queue.push(c.id);
      });
    }
    return ids;
  }, [childrenMap]);

  const getSubtreeProgress = React.useCallback((nodeId) => {
    const descendants = getDescendantIds(nodeId).filter(id => id !== nodeId);
    if (descendants.length === 0) return null;
    const descActionableNodes = nodes.filter(n => descendants.includes(n.id) && n.type !== 'folder');
    if (descActionableNodes.length === 0) return null;
    const comp = descActionableNodes.filter(n => n.status === 'completed').length;
    const inProg = descActionableNodes.filter(n => n.status === 'in_progress').length;
    const notSt = descActionableNodes.filter(n => n.status === 'not_started').length;
    return {
      completed: comp,
      inProgress: inProg,
      notStarted: notSt,
      total: descActionableNodes.length,
      percent: Math.round((comp / descActionableNodes.length) * 100)
    };
  }, [nodes, getDescendantIds]);

  const effectiveStatusMap = useMemo(() => {
    const statusMap = new Map();

    const computeStatus = (node) => {
      if (statusMap.has(node.id)) return statusMap.get(node.id);

      const children = childrenMap.get(node.id) || [];
      if (node.type !== 'folder') {
        statusMap.set(node.id, node.status);
        return node.status;
      }

      if (children.length === 0) {
        statusMap.set(node.id, 'not_started');
        return 'not_started';
      }

      const childStatuses = children.map(child => computeStatus(child));
      const allCompleted = childStatuses.every(st => st === 'completed');
      const allNotStarted = childStatuses.every(st => st === 'not_started');

      let computed = 'in_progress';
      if (allCompleted) {
        computed = 'completed';
      } else if (allNotStarted) {
        computed = 'not_started';
      }

      statusMap.set(node.id, computed);
      return computed;
    };

    nodes.forEach(node => computeStatus(node));
    return statusMap;
  }, [nodes, childrenMap]);

  const stats = useMemo(() => {
    const actionableNodes = nodes.filter(n => n.type !== 'folder');
    const total = actionableNodes.length;
    const completed = actionableNodes.filter(n => n.status === 'completed').length;
    const inProgress = actionableNodes.filter(n => n.status === 'in_progress').length;
    const notStarted = actionableNodes.filter(n => n.status === 'not_started').length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, inProgress, notStarted, percentage };
  }, [nodes]);

  const allFoldersStats = useMemo(() => {
    const map = new Map();
    nodes
      .filter(n => n.type === 'folder')
      .forEach(folder => {
        const progress = getSubtreeProgress(folder.id) || { completed: 0, inProgress: 0, notStarted: 0, total: 0, percent: 0 };
        const status = effectiveStatusMap.get(folder.id) || folder.status;
        map.set(folder.id, { ...folder, progress, effectiveStatus: status });
      });
    return map;
  }, [nodes, effectiveStatusMap, getSubtreeProgress]);

  const toggleExpand = (id) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    const allFolderIds = new Set(nodes.filter(n => n.type === 'folder').map(n => n.id));
    setExpandedIds(allFolderIds);
  };

  const collapseAll = () => {
    const rootNode = nodes.find(n => n.parentId === null);
    setExpandedIds(rootNode ? new Set([rootNode.id]) : new Set());
  };

  const navigateToReadOnlyTree = (filterStatus) => {
    setStatusFilter(filterStatus);
    setSearchQuery('');
    expandAll();
    setActiveView('readonly_tree');
  };

  const handleStatusChange = async (node, newStatus) => {
    if (node.type === 'folder') return;
    const updatedNode = { ...node, status: newStatus };
    setNodes(prev => prev.map(n => (n.id === node.id ? updatedNode : n)));
    await idbHelper.putNode(updatedNode);
    showToast(`تم تحديث الحالة إلى: ${STATUS_CONFIG[newStatus].label}`);
  };

  const openCodeEditor = (node) => {
    setCodeEditorModal({
      isOpen: true,
      node,
      code: node.code || ''
    });
  };

  const handleCodeChange = async (newCode) => {
    if (!codeEditorModal.node) return;
    const updatedNode = { ...codeEditorModal.node, code: newCode };
    setCodeEditorModal(prev => ({ ...prev, node: updatedNode, code: newCode }));
    setNodes(prev => prev.map(n => (n.id === updatedNode.id ? updatedNode : n)));
    await idbHelper.putNode(updatedNode);
  };

  const handleCopyCode = () => {
    if (!codeEditorModal.code) {
      showToast('لا يوجد كود لنسخه', 'error');
      return;
    }
    const textArea = document.createElement('textarea');
    textArea.value = codeEditorModal.code;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      showToast('تم نسخ الكود البرمجي بنجاح');
    } catch (err) {
      showToast('تعذر نسخ الكود', 'error');
    }
    document.body.removeChild(textArea);
  };

  const handlePasteCode = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          await handleCodeChange(text);
          showToast('تم لصق الكود بنجاح');
        } else {
          showToast('الحافظة فارغة', 'error');
        }
      } else {
        showToast('يرجى استخدام اللصق اليدوي (Ctrl+V)', 'error');
      }
    } catch (err) {
      showToast('يرجى السماح بالوصول للحافظة أو اللصق يدوياً', 'error');
    }
  };

  const handleClearCode = async () => {
    await handleCodeChange('');
    showToast('تم حذف الكود البرمجي');
  };

  const openAddModal = (parentNode) => {
    setFormData({
      name: '',
      description: '',
      type: 'file',
      status: 'not_started'
    });
    setModalState({
      isOpen: true,
      mode: 'add',
      targetNode: parentNode
    });
  };

  const openEditModal = (node) => {
    setFormData({
      name: node.name,
      description: node.description || '',
      type: node.type,
      status: node.status
    });
    setModalState({
      isOpen: true,
      mode: 'edit',
      targetNode: node
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (modalState.mode === 'add') {
      const newNode = {
        id: `node_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        parentId: modalState.targetNode?.id || null,
        name: formData.name.trim(),
        description: formData.description.trim(),
        type: formData.type,
        status: formData.type === 'folder' ? 'not_started' : formData.status,
        code: '',
        createdAt: Date.now(),
        order: nodes.length
      };
      const updated = [...nodes, newNode];
      setNodes(updated);
      await idbHelper.putNode(newNode);
      if (modalState.targetNode) {
        setExpandedIds(prev => new Set([...prev, modalState.targetNode.id]));
      }
      showToast('تمت إضافة العنصر بنجاح');
    } else if (modalState.mode === 'edit' && modalState.targetNode) {
      const updatedNode = {
        ...modalState.targetNode,
        name: formData.name.trim(),
        description: formData.description.trim(),
        type: formData.type,
        status: formData.type === 'folder' ? 'not_started' : formData.status
      };
      setNodes(prev => prev.map(n => (n.id === updatedNode.id ? updatedNode : n)));
      await idbHelper.putNode(updatedNode);
      showToast('تم حفظ التعديلات بنجاح');
    }

    setModalState({ isOpen: false, mode: 'add', targetNode: null });
  };

  const requestDeleteNode = (node) => {
    const idsToDelete = getDescendantIds(node.id);
    setConfirmModal({
      isOpen: true,
      title: `حذف: ${node.name}`,
      message:
        idsToDelete.length > 1
          ? `سيتم حذف هذا العنصر وجميع العناصر المتفرعة تحته (${idsToDelete.length} عنصر). هل أنت متأكد؟`
          : 'هل أنت متأكد من حذف هذا العنصر نهائياً؟',
      onConfirm: async () => {
        const remaining = nodes.filter(n => !idsToDelete.includes(n.id));
        setNodes(remaining);
        await idbHelper.deleteNodes(idsToDelete);
        setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
        showToast('تم الحذف بنجاح');
      }
    });
  };

  const handleSaveProjectInfo = async (e) => {
    e.preventDefault();
    const newTitle = titleInput.trim() || 'مشروع الميزان';
    const newSlug = slugInput.trim() || 'almizan';

    setProjectTitle(newTitle);
    setProjectSlug(newSlug);
    localStorage.setItem('almizan_project_title', newTitle);
    localStorage.setItem('almizan_project_slug', newSlug);

    const rootNode = nodes.find(n => n.parentId === null);
    if (rootNode) {
      const updatedRoot = { ...rootNode, name: newSlug };
      setNodes(prev => prev.map(n => (n.id === rootNode.id ? updatedRoot : n)));
      await idbHelper.putNode(updatedRoot);
    }

    showToast('تم تحديث اسم وهوية المشروع بنجاح');
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify({ projectTitle, projectSlug, nodes }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectSlug || 'almizan'}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير النسخة الاحتياطية');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const importedNodes = Array.isArray(parsed) ? parsed : parsed.nodes;
        if (!Array.isArray(importedNodes)) throw new Error('Invalid format');
        setNodes(importedNodes);
        await idbHelper.saveAllNodes(importedNodes);
        if (parsed.projectTitle) {
          setProjectTitle(parsed.projectTitle);
          setTitleInput(parsed.projectTitle);
          localStorage.setItem('almizan_project_title', parsed.projectTitle);
        }
        if (parsed.projectSlug) {
          setProjectSlug(parsed.projectSlug);
          setSlugInput(parsed.projectSlug);
          localStorage.setItem('almizan_project_slug', parsed.projectSlug);
        }
        showToast('تم استيراد البيانات بنجاح');
      } catch (err) {
        showToast('ملف النسخة الاحتياطية غير صالح', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const buildProjectZipBlob = () => {
    const encoder = new TextEncoder();
    const crcTable = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      crcTable[i] = c;
    }
    const crc32 = (bytes) => {
      let crc = 0xffffffff;
      for (let i = 0; i < bytes.length; i++) {
        crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 0xff];
      }
      return (crc ^ 0xffffffff) >>> 0;
    };

    const zipEntries = [];
    const addZipEntry = (path, contentBytes, isDir) => {
      const nameBytes = encoder.encode(path);
      const crc = isDir ? 0 : crc32(contentBytes);
      const size = isDir ? 0 : contentBytes.length;
      zipEntries.push({ nameBytes, contentBytes, crc, size, isDir, offset: 0 });
    };

    const traverseForZip = (parentId, currentPath) => {
      const children = childrenMap.get(parentId) || [];
      children.forEach((node) => {
        const safeName = node.name.replace(/[\/:*?"<>|]/g, '_');
        if (node.type === 'folder') {
          const dirPath = `${currentPath}${safeName}/`;
          addZipEntry(dirPath, new Uint8Array(0), true);
          traverseForZip(node.id, dirPath);
        } else {
          const filePath = `${currentPath}${safeName}`;
          const defaultComment = node.description ? `// ${node.description}
` : '';
          const content = node.code && node.code.trim().length > 0 ? node.code : defaultComment;
          addZipEntry(filePath, encoder.encode(content), false);
        }
      });
    };

    const rootNode = nodes.find((n) => n.parentId === null);
    const baseFolder = (projectSlug || rootNode?.name || 'project').replace(/[\/:*?"<>|]/g, '_');
    if (rootNode) {
      addZipEntry(`${baseFolder}/`, new Uint8Array(0), true);
      traverseForZip(rootNode.id, `${baseFolder}/`);
    } else {
      traverseForZip('ROOT', '');
    }

    const localChunks = [];
    const centralChunks = [];
    let currentOffset = 0;

    const now = new Date();
    const dosTime =
      ((now.getHours() & 0x1f) << 11) |
      ((now.getMinutes() & 0x3f) << 5) |
      ((now.getSeconds() >> 1) & 0x1f);
    const dosDate =
      (((now.getFullYear() - 1980) & 0x7f) << 9) |
      (((now.getMonth() + 1) & 0x0f) << 5) |
      (now.getDate() & 0x1f);

    zipEntries.forEach((entry) => {
      entry.offset = currentOffset;
      const localHeader = new Uint8Array(30 + entry.nameBytes.length);
      const lView = new DataView(localHeader.buffer);
      lView.setUint32(0, 0x04034b50, true);
      lView.setUint16(4, 20, true);
      lView.setUint16(6, 0x0800, true);
      lView.setUint16(8, 0, true);
      lView.setUint16(10, dosTime, true);
      lView.setUint16(12, dosDate, true);
      lView.setUint32(14, entry.crc, true);
      lView.setUint32(18, entry.size, true);
      lView.setUint32(22, entry.size, true);
      lView.setUint16(26, entry.nameBytes.length, true);
      lView.setUint16(28, 0, true);
      localHeader.set(entry.nameBytes, 30);

      localChunks.push(localHeader);
      currentOffset += localHeader.length;

      if (!entry.isDir && entry.size > 0) {
        localChunks.push(entry.contentBytes);
        currentOffset += entry.size;
      }

      const centralHeader = new Uint8Array(46 + entry.nameBytes.length);
      const cView = new DataView(centralHeader.buffer);
      cView.setUint32(0, 0x02014b50, true);
      cView.setUint16(4, 20, true);
      cView.setUint16(6, 20, true);
      cView.setUint16(8, 0x0800, true);
      cView.setUint16(10, 0, true);
      cView.setUint16(12, dosTime, true);
      cView.setUint16(14, dosDate, true);
      cView.setUint32(16, entry.crc, true);
      cView.setUint32(20, entry.size, true);
      cView.setUint32(24, entry.size, true);
      cView.setUint16(28, entry.nameBytes.length, true);
      cView.setUint16(30, 0, true);
      cView.setUint16(32, 0, true);
      cView.setUint16(34, 0, true);
      cView.setUint16(36, 0, true);
      cView.setUint32(38, entry.isDir ? 0x10 : 0x20, true);
      cView.setUint32(42, entry.offset, true);
      centralHeader.set(entry.nameBytes, 46);
      centralChunks.push(centralHeader);
    });

    const centralDirSize = centralChunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const eocd = new Uint8Array(22);
    const eView = new DataView(eocd.buffer);
    eView.setUint32(0, 0x06054b50, true);
    eView.setUint16(4, 0, true);
    eView.setUint16(6, 0, true);
    eView.setUint16(8, zipEntries.length, true);
    eView.setUint16(10, zipEntries.length, true);
    eView.setUint32(12, centralDirSize, true);
    eView.setUint32(16, currentOffset, true);
    eView.setUint16(20, 0, true);

    return new Blob([...localChunks, ...centralChunks, eocd], { type: 'application/zip' });
  };

  const openExportZipModal = () => {
    const defaultName = (projectSlug || projectTitle || 'project').trim().replace(/[\/:*?"<>|]/g, '_');
    setExportZipModal({
      isOpen: true,
      fileName: defaultName,
      saveMode: 'zip',
      dirHandle: null,
      dirName: ''
    });
  };

  const handlePickSaveFolder = async () => {
    try {
      if (typeof window.showDirectoryPicker === 'function') {
        const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
        setExportZipModal(prev => ({
          ...prev,
          saveMode: 'directory',
          dirHandle: handle,
          dirName: handle.name
        }));
        showToast(`تم اختيار مجلد الحفظ: ${handle.name}`);
      } else {
        showToast('متصفحك سيفتح نافذة اختيار المسار عند الضغط على تأكيد الحفظ', 'success');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast('تعذر الوصول للمجلد، سيتم الحفظ عبر نافذة التنزيل', 'error');
      }
    }
  };

  const handleConfirmProjectExport = async () => {
    try {
      const cleanName = (exportZipModal.fileName || projectSlug || projectTitle || 'project')
        .trim()
        .replace(/\.zip$/i, '')
        .replace(/[\/:*?"<>|]/g, '_');
      const fullZipName = `${cleanName}.zip`;
      const zipBlob = buildProjectZipBlob();

      if (exportZipModal.dirHandle) {
        const fileHandle = await exportZipModal.dirHandle.getFileHandle(fullZipName, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(zipBlob);
        await writable.close();
        setExportZipModal(prev => ({ ...prev, isOpen: false }));
        showToast(`تم حفظ ${fullZipName} داخل (${exportZipModal.dirName}) بنجاح`);
        return;
      }

      if (typeof window.showSaveFilePicker === 'function') {
        try {
          const fileHandle = await window.showSaveFilePicker({
            suggestedName: fullZipName,
            types: [
              {
                description: 'ملف مشروع مضغوط (ZIP)',
                accept: { 'application/zip': ['.zip'] }
              }
            ]
          });
          const writable = await fileHandle.createWritable();
          await writable.write(zipBlob);
          await writable.close();
          setExportZipModal(prev => ({ ...prev, isOpen: false }));
          showToast(`تم حفظ المشروع في المسار المحدد: ${fileHandle.name}`);
          return;
        } catch (pickerErr) {
          if (pickerErr?.name === 'AbortError') {
            return;
          }
        }
      }

      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fullZipName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportZipModal(prev => ({ ...prev, isOpen: false }));
      showToast(`تم تأكيد وحفظ ملف المشروع: ${fullZipName}`);
    } catch (err) {
      console.error('Error exporting project ZIP:', err);
      showToast('حدث خطأ أثناء حفظ ملف المشروع المضغوط', 'error');
    }
  };

  const requestResetTree = () => {
    setConfirmModal({
      isOpen: true,
      title: 'إعادة ضبط الهيكل الأصلي',
      message: 'سيتم استعادة الهيكل الشجري الافتراضي وحذف التعديلات والأكواد المحفوظة. هل تريد المتابعة؟',
      onConfirm: async () => {
        const freshNodes = parseInitialTree();
        setNodes(freshNodes);
        await idbHelper.saveAllNodes(freshNodes);
        setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
        showToast('تمت إعادة ضبط الهيكل الأصلي');
      }
    });
  };

  const renderDashboardFoldersTree = (parentId = 'ROOT', depth = 0) => {
    const children = (childrenMap.get(parentId) || []).filter(n => n.type === 'folder');
    if (children.length === 0) return null;

    return (
      <div dir="ltr" className="text-left">
        {children.map((folder, idx) => {
          const isLast = idx === children.length - 1;
          const info = allFoldersStats.get(folder.id);
          const percent = info?.progress?.percent ?? 0;
          const hasSubFolders = (childrenMap.get(folder.id) || []).some(n => n.type === 'folder');

          return (
            <div key={folder.id} className="relative">
              {depth > 0 && (
                <div
                  className={`absolute left-3 top-0 w-0.5 bg-slate-600/80 ${
                    isLast ? 'h-5' : 'h-full'
                  }`}
                />
              )}

              <div className="flex items-center pb-2">
                {depth > 0 && (
                  <div className="relative w-7 h-9 shrink-0">
                    <div className="absolute left-3 top-5 w-4 h-0.5 bg-slate-600/80" />
                  </div>
                )}

                <div className="flex-1 flex items-center justify-between gap-2 bg-slate-950/85 border border-slate-800/90 rounded-xl px-3.5 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Folder className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="font-mono text-xs sm:text-sm font-bold text-slate-100 truncate">
                      {folder.name}/
                    </span>
                  </div>
                  <span
                    className={`text-xs font-extrabold px-2.5 py-0.5 rounded-lg border shrink-0 ${
                      percent === 100
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                        : percent > 0
                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                        : 'bg-sky-500/10 text-sky-400 border-sky-500/25'
                    }`}
                  >
                    {percent}%
                  </span>
                </div>
              </div>

              {hasSubFolders && (
                <div className={depth > 0 ? 'pl-7' : 'pl-3'}>
                  {renderDashboardFoldersTree(folder.id, depth + 1)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const visibleNodeIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const hasFilter = q !== '' || statusFilter !== 'all';
    if (!hasFilter) return null;

    const matchingIds = new Set();
    const parentLookup = new Map(nodes.map(n => [n.id, n.parentId]));

    nodes.forEach(node => {
      const effStatus = effectiveStatusMap.get(node.id) || node.status;
      const matchesStatus = statusFilter === 'all' || effStatus === statusFilter;
      const matchesQuery =
        q === '' ||
        node.name.toLowerCase().includes(q) ||
        (node.description && node.description.toLowerCase().includes(q));

      if (matchesStatus && matchesQuery) {
        matchingIds.add(node.id);
        let currParent = parentLookup.get(node.id);
        while (currParent) {
          matchingIds.add(currParent);
          currParent = parentLookup.get(currParent);
        }
      }
    });

    return matchingIds;
  }, [nodes, searchQuery, statusFilter, effectiveStatusMap]);

  const renderTreeNodes = (parentId = 'ROOT', depth = 0, readOnly = false) => {
    const children = (childrenMap.get(parentId) || []).filter(
      n => !visibleNodeIds || visibleNodeIds.has(n.id)
    );
    if (children.length === 0) return null;

    return (
      <div>
        {children.map((node, idx) => {
          const isLast = idx === children.length - 1;
          const isFolder = node.type === 'folder';
          const isExpanded = visibleNodeIds ? true : expandedIds.has(node.id);
          const effStatus = effectiveStatusMap.get(node.id) || node.status;
          const statusInfo = STATUS_CONFIG[effStatus] || STATUS_CONFIG.not_started;
          const TypeIcon = isFolder ? (isExpanded ? FolderOpen : Folder) : NODE_TYPES[node.type]?.icon || FileCode;
          const subProgress = isFolder ? getSubtreeProgress(node.id) : null;
          const hasCode = !isFolder && node.code && node.code.trim().length > 0;

          return (
            <div key={node.id} className="relative select-none">
              {depth > 0 && (
                <div
                  className={`absolute right-3 top-0 w-0.5 bg-slate-700/85 ${
                    isLast ? 'h-6' : 'h-full'
                  }`}
                />
              )}

              <div className="flex items-stretch pb-2">
                {depth > 0 && (
                  <div className="relative w-7 shrink-0">
                    <div className="absolute right-3 top-6 w-4 h-0.5 bg-slate-700/85" />
                  </div>
                )}

                <div
                  onClick={() => {
                    if (isFolder) {
                      toggleExpand(node.id);
                    } else if (!readOnly) {
                      openCodeEditor(node);
                    }
                  }}
                  className={`flex-1 min-w-0 group flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl border transition-all ${
                    isFolder
                      ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700 cursor-pointer'
                      : readOnly
                      ? 'bg-slate-900/50 border-slate-800/80'
                      : 'bg-slate-900/60 hover:bg-slate-900 border-slate-800/80 hover:border-sky-500/40 cursor-pointer'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    {isFolder ? (
                      <span className="mt-0.5 text-slate-400">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4 rotate-90" />
                        )}
                      </span>
                    ) : (
                      <span className="w-4 shrink-0" />
                    )}

                    <TypeIcon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        isFolder ? 'text-amber-400' : NODE_TYPES[node.type]?.color || 'text-sky-400'
                      }`}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          dir="ltr"
                          className={`font-mono text-xs sm:text-sm font-bold truncate ${
                            isFolder ? 'text-white' : 'text-slate-100'
                          }`}
                        >
                          {node.name}
                          {isFolder ? '/' : ''}
                        </span>

                        {subProgress && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-950 text-slate-300 border border-slate-800">
                            {subProgress.percent}% ({subProgress.completed}/{subProgress.total})
                          </span>
                        )}

                        {hasCode && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30">
                            <Code2 className="w-3 h-3" />
                            <span>كود محفوظ</span>
                          </span>
                        )}
                      </div>

                      {node.description && (
                        <p className="text-[11px] sm:text-xs text-slate-400 mt-1 leading-relaxed">
                          {node.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center justify-end gap-1.5 flex-wrap shrink-0"
                  >
                    {isFolder || readOnly ? (
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${statusInfo.bg} ${statusInfo.text} ${statusInfo.border}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                        <span>{statusInfo.label}</span>
                      </span>
                    ) : (
                      <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                        {[
                          { id: 'completed', label: 'تم', activeClass: 'bg-emerald-600 text-white' },
                          { id: 'in_progress', label: 'جاري', activeClass: 'bg-amber-600 text-white' },
                          { id: 'not_started', label: 'لم يتم', activeClass: 'bg-slate-700 text-white' }
                        ].map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleStatusChange(node, st.id)}
                            className={`px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all ${
                              node.status === st.id ? st.activeClass : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {!readOnly && (
                      <div className="flex items-center gap-1">
                        {!isFolder && (
                          <button
                            type="button"
                            onClick={() => openCodeEditor(node)}
                            className="p-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/25"
                            title="فتح محرر الكود"
                          >
                            <Code2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {isFolder && (
                          <button
                            type="button"
                            onClick={() => openAddModal(node)}
                            className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25"
                            title="إضافة عنصر فرعي"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(node)}
                          className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300"
                          title="تعديل"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {node.parentId !== null && (
                          <button
                            type="button"
                            onClick={() => requestDeleteNode(node)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {isFolder && isExpanded && (
                <div className={depth > 0 ? 'pr-7' : 'pr-3'}>
                  {renderTreeNodes(node.id, depth + 1, readOnly)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-sm text-slate-400">جاري تحميل بيانات المشروع...</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      <header className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-extrabold text-white truncate">
                {projectTitle}
              </h1>
              <p className="text-[11px] text-slate-400 truncate">
                متابعة المهام والملفات والأكواد
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isInstalledPWA && (
              <button
                type="button"
                onClick={handleInstallPWA}
                className="inline-flex items-center gap-1.5 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all"
                title="تثبيت التطبيق على الجهاز"
              >
                <Smartphone className="w-3.5 h-3.5 text-sky-400" />
                <span className="hidden sm:inline">تثبيت التطبيق</span>
                <span className="sm:hidden">تثبيت</span>
              </button>
            )}

            <div
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 border ${
                isOnline
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
              }`}
              title={isOnline ? 'متصل بالإنترنت - حفظ تلقائي' : 'وضع عدم الاتصال (Offline)'}
            >
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
              )}
              <div className="text-right leading-tight">
                <div className="text-[10px] font-bold">
                  {isOnline ? 'PWA جاهز' : 'وضع Offline'}
                </div>
                <div dir="ltr" className="text-[9px] font-mono opacity-80">
                  IndexedDB
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-5">
        {activeView === 'dashboard' && (
          <div className="space-y-5">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between gap-4 mb-3">
                <div>
                  <span className="text-xs font-medium text-slate-400">نسبة الإنجاز الإجمالية للمشروع</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-black text-white">{stats.percentage}%</span>
                    <span className="text-xs text-slate-400">
                      ({stats.completed} من أصل {stats.total} ملف ومهمة)
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <Activity className="w-6 h-6" />
                </div>
              </div>
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-l from-emerald-400 to-teal-500 transition-all duration-500 rounded-full"
                  style={{ width: `${stats.percentage}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div
                onClick={() => navigateToReadOnlyTree('all')}
                className="bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-sky-500/40 rounded-2xl p-4 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-400">إجمالي المدخلات</span>
                  <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400 group-hover:scale-105 transition-transform">
                    <FileCode className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-white">{stats.total}</div>
                <div className="text-[11px] text-sky-400/80 mt-1 flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  <span>عرض الكل</span>
                </div>
              </div>

              <div
                onClick={() => navigateToReadOnlyTree('completed')}
                className="bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-4 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-400">تم الإنجاز</span>
                  <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 group-hover:scale-105 transition-transform">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-emerald-400">{stats.completed}</div>
                <div className="text-[11px] text-emerald-400/80 mt-1 flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  <span>عرض المكتمل</span>
                </div>
              </div>

              <div
                onClick={() => navigateToReadOnlyTree('in_progress')}
                className="bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-4 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-400">تحت التأسيس</span>
                  <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 group-hover:scale-105 transition-transform">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-amber-400">{stats.inProgress}</div>
                <div className="text-[11px] text-amber-400/80 mt-1 flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  <span>عرض الجاري</span>
                </div>
              </div>

              <div
                onClick={() => navigateToReadOnlyTree('not_started')}
                className="bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-2xl p-4 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-400">لم يتم البدء</span>
                  <div className="p-2 rounded-xl bg-slate-800 text-slate-300 group-hover:scale-105 transition-transform">
                    <Circle className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-slate-300">{stats.notStarted}</div>
                <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  <span>عرض المتبقي</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <FolderTree className="w-5 h-5 text-amber-400" />
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    تقدم الوحدات والمجلدات الرئيسية
                  </h2>
                </div>
                <span className="text-[11px] text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                  {allFoldersStats.size} مجلد
                </span>
              </div>
              <div className="overflow-x-auto pb-1">
                {renderDashboardFoldersTree('ROOT', 0)}
              </div>
            </div>
          </div>
        )}

        {activeView === 'tree_inputs' && (
          <div className="space-y-4">
            <div className="sticky top-[65px] z-20 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-2xl p-3 shadow-xl space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم الملف أو المجلد أو التوصيف..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pr-10 pl-9 py-2 text-xs sm:text-sm text-white placeholder-slate-500 outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1 flex-1 min-w-0">
                  {[
                    { id: 'all', label: 'الكل' },
                    { id: 'completed', label: 'تم' },
                    { id: 'in_progress', label: 'جاري' },
                    { id: 'not_started', label: 'لم يتم' }
                  ].map((tab) => {
                    const isActive = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setStatusFilter(tab.id)}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all ${
                          isActive
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={expandAll}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-950 hover:bg-slate-800 text-emerald-400 border border-slate-800 font-bold text-sm"
                    title="توسيع الكل"
                  >
                    +
                  </button>
                  <button
                    onClick={collapseAll}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-950 hover:bg-slate-800 text-amber-400 border border-slate-800 font-bold text-sm"
                    title="طي الكل"
                  >
                    -
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1">
              <button
                type="button"
                onClick={openExportZipModal}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-950/50 transition-all active:scale-[0.99]"
              >
                <PackageCheck className="w-4 h-4 shrink-0" />
                <span>توليد المشروع ({projectSlug || projectTitle}.zip)</span>
              </button>

              <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Code2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>اضغط على أي كارت ملف لكتابة أو نسخ الكود البرمجي بداخله</span>
              </span>
            </div>

            <div className="bg-slate-950/40 rounded-2xl">
              {renderTreeNodes('ROOT', 0, false)}
            </div>
          </div>
        )}

        {activeView === 'readonly_tree' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-sky-400" />
                <span className="text-xs sm:text-sm font-bold text-white">
                  عرض: {statusFilter === 'all' ? 'كافة العناصر' : STATUS_CONFIG[statusFilter]?.label}
                </span>
              </div>
              <button
                onClick={() => setActiveView('dashboard')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>العودة للوحة التحكم</span>
              </button>
            </div>
            <div>{renderTreeNodes('ROOT', 0, true)}</div>
          </div>
        )}

        {activeView === 'settings' && (
          <div className="space-y-5 max-w-2xl mx-auto">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-sky-400" />
                  <h2 className="text-base font-bold text-white">تطبيق الويب التقدمي (PWA) والعمل دون إنترنت</h2>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                    isInstalledPWA
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                  }`}
                >
                  {isInstalledPWA ? 'مثبّت كتطبيق مستقل' : 'جاهز للتثبيت'}
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                يعمل التطبيق بتقنية <span className="text-slate-200 font-semibold">PWA</span> مع تخزين محلي كامل في{' '}
                <span className="font-mono text-emerald-400">IndexedDB</span> و{' '}
                <span className="font-mono text-sky-400">Cache API</span>، مما يتيح لك تثبيته على شاشة الهاتف أو سطح المكتب واستخدامه بدون إنترنت.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                    {isOnline ? 'متصل بالشبكة' : 'يعمل دون إنترنت (Offline)'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${swReady ? 'bg-emerald-400' : 'bg-sky-400'}`} />
                    {swReady ? 'Service Worker نشط' : 'التخزين المحلي نشط'}
                  </span>
                </div>

                {!isInstalledPWA && (
                  <button
                    type="button"
                    onClick={handleInstallPWA}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-950/50"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>تثبيت التطبيق على الجهاز</span>
                  </button>
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveProjectInfo}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                <Edit3 className="w-5 h-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">هوية واسم المشروع</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    اسم المشروع الرئيسي
                  </label>
                  <input
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="مشروع الميزان"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    الاسم المختصر / المجلد الجذري (Slug)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={slugInput}
                    onChange={(e) => setSlugInput(e.target.value)}
                    placeholder="almizan"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 font-mono text-sm text-emerald-400 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50"
                >
                  <Check className="w-4 h-4" />
                  <span>حفظ اسم المشروع</span>
                </button>
              </div>
            </form>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                <Database className="w-5 h-5 text-sky-400" />
                <h2 className="text-base font-bold text-white">النسخ الاحتياطي وإدارة البيانات</h2>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                يتم حفظ جميع حالات الملفات والمهام والأكواد البرمجية تلقائياً داخل متصفحك عبر تقنية IndexedDB. يمكنك تصدير نسخة احتياطية أو استعادتها في أي وقت.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30"
                >
                  <Download className="w-4 h-4" />
                  <span>تصدير نسخة احتياطية (JSON)</span>
                </button>

                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>استيراد نسخة احتياطية</span>
                  <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={requestResetTree}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>إعادة ضبط الهيكل الأصلي</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur-md border-t border-slate-800 px-4 py-2">
        <div className="max-w-md mx-auto flex items-center justify-around gap-2">
          <button
            onClick={() => setActiveView('dashboard')}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 px-4 rounded-2xl transition-all ${
              activeView === 'dashboard' || activeView === 'readonly_tree'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[11px] font-bold">لوحة التحكم</span>
          </button>

          <button
            onClick={() => setActiveView('tree_inputs')}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 px-4 rounded-2xl transition-all ${
              activeView === 'tree_inputs'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FolderTree className="w-5 h-5" />
            <span className="text-[11px] font-bold">إدارة المدخلات</span>
          </button>

          <button
            onClick={() => setActiveView('settings')}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 px-4 rounded-2xl transition-all ${
              activeView === 'settings'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/60'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[11px] font-bold">الإعدادات</span>
          </button>
        </div>
      </nav>

      {codeEditorModal.isOpen && codeEditorModal.node && (
        <div
          onClick={() => setCodeEditorModal({ isOpen: false, node: null, code: '' })}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-800 bg-slate-950/60">
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30 shrink-0 mt-0.5">
                  <FileCode className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 dir="ltr" className="font-mono text-base font-bold text-white truncate text-right">
                    {codeEditorModal.node.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {codeEditorModal.node.description || 'لا يوجد توصيف مسجل لهذا الملف'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCodeEditorModal({ isOpen: false, node: null, code: '' })}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 flex-1 overflow-y-auto">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-emerald-400" />
                  <span>الكود البرمجي للملف</span>
                </span>
                <span className="text-[11px] text-emerald-400/80">حفظ تلقائي</span>
              </div>
              <textarea
                dir="ltr"
                rows={13}
                value={codeEditorModal.code}
                onChange={(e) => handleCodeChange(e.target.value)}
                placeholder="// اكتب أو الصق الكود البرمجي هنا..."
                spellCheck={false}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl p-4 font-mono text-xs sm:text-sm text-emerald-300 placeholder-slate-600 outline-none resize-y leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-t border-slate-800 bg-slate-950/60">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ الكود</span>
                </button>
                <button
                  type="button"
                  onClick={handlePasteCode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>لصق كود</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearCode}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setCodeEditorModal({ isOpen: false, node: null, code: '' })}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {modalState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                {modalState.mode === 'add' ? (
                  <Plus className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Edit3 className="w-5 h-5 text-sky-400" />
                )}
                <h3 className="font-bold text-base text-white">
                  {modalState.mode === 'add'
                    ? `إضافة عنصر فرعي تحت: ${modalState.targetNode?.name}`
                    : `تعديل: ${modalState.targetNode?.name}`}
                </h3>
              </div>
              <button
                onClick={() => setModalState({ isOpen: false, mode: 'add', targetNode: null })}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">نوع العنصر</label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(NODE_TYPES).map(([key, info]) => {
                    const Icon = info.icon;
                    const isSelected = formData.type === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, type: key }))}
                        className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
                          isSelected
                            ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{info.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  الاسم (ملف، مجلد، أو عنوان مهمة)
                </label>
                <input
                  type="text"
                  required
                  dir="auto"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="مثال: route.ts أو إعداد صلاحيات المكتب"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  الوصف الوظيفي / الملاحظات
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="اكتب وصفاً مختصراً لوظيفة هذا الملف أو تفاصيل المهمة..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none resize-none"
                />
              </div>

              {formData.type !== 'folder' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">حالة التنفيذ</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(STATUS_CONFIG).map((st) => {
                      const Icon = st.icon;
                      const isSelected = formData.status === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, status: st.id }))}
                          className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-medium transition-all ${
                            isSelected
                              ? `${st.bg} ${st.border} ${st.text}`
                              : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{st.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-400">
                  تُحسب حالة المجلد تلقائياً بناءً على حالة الملفات والمهام الموجودة بداخله.
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalState({ isOpen: false, mode: 'add', targetNode: null })}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50"
                >
                  {modalState.mode === 'add' ? 'إضافة وحفظ' : 'حفظ التعديلات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {exportZipModal.isOpen && (
        <div
          onClick={() => setExportZipModal(prev => ({ ...prev, isOpen: false }))}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-white">توليد وحفظ المشروع</h3>
                  <p className="text-[11px] text-slate-400">حدد مسار الحفظ على جهازك ثم اضغط تأكيد</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExportZipModal(prev => ({ ...prev, isOpen: false }))}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  اسم الملف المضغوط
                </label>
                <div dir="ltr" className="flex items-center bg-slate-950 border border-slate-800 focus-within:border-emerald-500 rounded-xl overflow-hidden">
                  <input
                    type="text"
                    value={exportZipModal.fileName}
                    onChange={(e) => setExportZipModal(prev => ({ ...prev, fileName: e.target.value }))}
                    placeholder="almizan"
                    className="flex-1 bg-transparent px-3.5 py-2.5 font-mono text-sm text-white outline-none"
                  />
                  <span className="px-3 py-2.5 font-mono text-xs font-bold text-emerald-400 bg-slate-900 border-l border-slate-800">
                    .zip
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  مسار الحفظ على الجهاز
                </label>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FolderOpen className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-xs text-slate-300 truncate">
                      {exportZipModal.dirName
                        ? `المجلد المحدد: ${exportZipModal.dirName}/`
                        : 'سيتم فتح نافذة اختيار المسار أو مجلد التنزيلات'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handlePickSaveFolder}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 shrink-0"
                  >
                    اختيار مجلد...
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-800 bg-slate-950/60">
              <button
                type="button"
                onClick={() => setExportZipModal(prev => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmProjectExport}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50"
              >
                <Check className="w-4 h-4" />
                <span>تأكيد الحفظ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">{confirmModal.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{confirmModal.message}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-slate-800">
              <button
                onClick={() => setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null })}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                تراجع
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white"
              >
                نعم، تأكيد التنفيذ
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 left-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl border bg-slate-900 border-slate-700 text-sm text-white">
          <span className={`w-2.5 h-2.5 rounded-full ${toast.type === 'error' ? 'bg-rose-500' : 'bg-emerald-400'}`} />
          <span>{toast.message}</span>
        </div>
      )}

      {iosInstallGuideOpen && (
        <div
          onClick={() => setIosInstallGuideOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-white">تثبيت التطبيق على جهازك (PWA)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIosInstallGuideOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-bold text-emerald-400">على هواتف أندرويد (Chrome / Edge):</div>
                <p className="text-slate-400">
                  افتح قائمة المتصفح (النقاط الثلاث أعلى اليسار) ثم اختر{' '}
                  <span className="text-white font-semibold">"تثبيت التطبيق"</span> أو{' '}
                  <span className="text-white font-semibold">"الإضافة إلى الشاشة الرئيسية"</span>.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="font-bold text-sky-400">على هواتف آيفون وآيباد (Safari):</div>
                <p className="text-slate-400">
                  اضغط على زر المشاركة <span className="text-white font-semibold">(Share)</span> في شريط المتصفح السفلي، ثم اختر{' '}
                  <span className="text-white font-semibold">"إضافة إلى الصفحة الرئيسية" (Add to Home Screen)</span>.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIosInstallGuideOpen(false)}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                فهمت
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
