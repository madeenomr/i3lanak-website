import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Archive, ArrowDown, ArrowUp, Check, ImagePlus, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { publicImageUrl, serviceOptions, type PackageItem, type ProductItem, type WorkItem } from "@/lib/catalog";
import { ensureStarterCatalog } from "@/lib/bootstrap-catalog";
import { createContent, deleteContent, listContent, updateContent, type ContentCollection } from "@/lib/firestore-data";

type Tab = "products" | "packages" | "work";
const tabs: { id: Tab; label: string; plural: string; collection: ContentCollection }[] = [
  { id: "products", label: "المنتجات", plural: "المنتجات", collection: "products" },
  { id: "packages", label: "الباقات", plural: "الباقات", collection: "packages" },
  { id: "work", label: "أعمالنا", plural: "الأعمال", collection: "portfolio_work" },
];
const blankProduct = (): Omit<ProductItem, "id"> => ({ name: "", slug: "", description: "", category: "websites", price_label: "السعر حسب الطلب", image_path: null, featured: false, position: 0, is_published: false });
const blankWork = (): Omit<WorkItem, "id"> => ({ title: "", slug: "", summary: "", category: "website", image_path: null, demo_label: "نموذج تجريبي", is_demo: false, is_published: false, position: 0 });
type PackageDraft = { id: string | null; name: string; description: string; price_label: string; cadence: string; featuresText: string; optionsText: string; highlighted: boolean; position: number; is_published: boolean };
const blankPackage = (): PackageDraft => ({ id: null, name: "", description: "", price_label: "السعر حسب الطلب", cadence: "", featuresText: "", optionsText: "", highlighted: false, position: 0, is_published: false });

function slugify(value: string) {
  const valueSlug = value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  return valueSlug || `i3lanak-${Date.now()}`;
}
function lines(value: string) { return value.split("\n").map((line) => line.trim()).filter(Boolean); }
function parseOptions(value: string) { return lines(value).map((line) => { const parts = line.split("="); return { label: parts.shift()?.trim() || "", price: parts.join("=").trim() }; }).filter((item) => item.label && item.price); }
function optionText(options: PackageItem["price_options"]) { return options.map((item) => `${item.label} = ${item.price}`).join("\n"); }

function FeatureToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="admin-check"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /><span>{label}</span></label>;
}

function FormActions({ onCancel, saving }: { onCancel: () => void; saving: boolean }) {
  return <div className="admin-form-actions"><button className="button button-orange" type="submit" disabled={saving}>{saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}<Save size={17} /></button><button type="button" className="button button-soft" onClick={onCancel}><X size={17} /> إلغاء</button></div>;
}

function ImageUrlField({ path, onPathChange, label }: { path: string | null; onPathChange: (path: string | null) => void; label: string }) {
  const image = publicImageUrl(path);
  return (
    <div className="field-wide">
      <label>{label}<input type="url" inputMode="url" placeholder="https://…" value={path ?? ""} onChange={(event) => onPathChange(event.target.value || null)} /></label>
      <small>أدخل رابط HTTPS لصورة عامة متاحة دون تسجيل دخول، أو اتركه فارغًا. لا يوجد رفع ملفات دائم لأن Firebase Storage والفوترة غير مفعّلين.</small>
      {image && <img src={image} alt="معاينة الصورة" loading="lazy" style={{ display: "block", maxWidth: "180px", maxHeight: "120px", objectFit: "cover", marginTop: "0.75rem", borderRadius: "0.75rem" }} />}
    </div>
  );
}

function errorText(reason: unknown, fallback: string) {
  return reason instanceof Error ? reason.message : fallback;
}

export function AdminContent() {
  const [tab, setTab] = useState<Tab>("products");
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [work, setWork] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await ensureStarterCatalog();
      const [nextProducts, nextPackages, nextWork] = await Promise.all([
        listContent<ProductItem>("products"),
        listContent<PackageItem>("packages"),
        listContent<WorkItem>("portfolio_work"),
      ]);
      setProducts(nextProducts);
      setPackages(nextPackages);
      setWork(nextWork);
    } catch (reason) {
      setError(errorText(reason, "تعذر تحميل البيانات. تحقق من اتصال Firestore وصلاحيات المدير."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  async function handleRemove(collectionName: ContentCollection, id: string) {
    if (!window.confirm("هل تريد حذف هذا السجل نهائيًا؟")) return;
    setError("");
    setNotice("");
    try {
      await deleteContent(collectionName, id);
      setNotice("تم الحذف.");
      await reload();
    } catch (reason) {
      setError(errorText(reason, "تعذر الحذف."));
    }
  }

  async function togglePublished(collectionName: ContentCollection, row: { id: string; is_published: boolean }) {
    setError("");
    try {
      await updateContent(collectionName, row.id, { is_published: !row.is_published, updated_at: new Date().toISOString() });
      await reload();
    } catch (reason) {
      setError(errorText(reason, "تعذر تحديث حالة النشر."));
    }
  }

  return (
    <section className="wrap admin-content">
      <div className="admin-page-title"><div><p className="section-kicker">لوحة إعلانك</p><h1>إدارة المحتوى</h1><p>تُحفظ التغييرات في Cloud Firestore.</p></div><button type="button" className="button button-soft admin-refresh" onClick={() => void reload()}><Archive size={17} /> تحديث البيانات</button></div>
      <div className="admin-global-notice" role="note">رفع الملفات مؤجل حاليًا؛ يمكن إدخال رابط صورة عامة. لن يُنشأ Firebase Storage أو تُربط الفوترة تلقائيًا.</div>
      <div className="admin-tabs" role="tablist" aria-label="أقسام الإدارة">{tabs.map((item) => <button type="button" role="tab" aria-selected={tab === item.id} className={tab === item.id ? "admin-tab active" : "admin-tab"} onClick={() => setTab(item.id)} key={item.id}>{item.label}<span>{item.id === "products" ? products.length : item.id === "packages" ? packages.length : work.length}</span></button>)}</div>
      {error && <div className="admin-global-error" role="alert"><strong>تعذرت العملية</strong><span>{error}</span></div>}
      {notice && <div className="admin-global-notice" role="status">{notice}</div>}
      {loading ? <div className="admin-loading" aria-busy="true"><span className="loading-dot" /> جارٍ تحميل {tabs.find((item) => item.id === tab)?.plural}…</div> : <div className="admin-panel">
        {tab === "products" && <ProductsPanel items={products} reload={reload} setError={setError} setNotice={setNotice} onDelete={(id) => handleRemove("products", id)} onToggle={(row) => togglePublished("products", row)} />}
        {tab === "packages" && <PackagesPanel items={packages} reload={reload} setError={setError} setNotice={setNotice} onDelete={(id) => handleRemove("packages", id)} onToggle={(row) => togglePublished("packages", row)} />}
        {tab === "work" && <WorkPanel items={work} reload={reload} setError={setError} setNotice={setNotice} onDelete={(id) => handleRemove("portfolio_work", id)} onToggle={(row) => togglePublished("portfolio_work", row)} />}
      </div>}
      <p className="admin-security-note">تسمح قواعد Firestore بقراءة المنشور فقط، وتقيّد القراءة الخاصة والكتابة بحساب المدير الموثّق. هذه الواجهة وحدها ليست طبقة الحماية.</p>
    </section>
  );
}

type PanelActions<T extends { id: string; is_published: boolean }> = {
  items: T[];
  reload: () => Promise<void>;
  setError: (value: string) => void;
  setNotice: (value: string) => void;
  onDelete: (id: string) => Promise<void>;
  onToggle: (row: T) => Promise<void>;
};

function ProductsPanel({ items, reload, setError, setNotice, onDelete, onToggle }: PanelActions<ProductItem>) {
  const [draft, setDraft] = useState<Omit<ProductItem, "id"> & { id?: string }>(blankProduct());
  const [saving, setSaving] = useState(false);
  function edit(item: ProductItem) { setDraft({ ...item }); setError(""); document.getElementById("product-editor")?.scrollIntoView({ behavior: "smooth", block: "start" }); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const { id, ...fields } = { ...draft, slug: slugify(draft.slug || draft.name), updated_at: new Date().toISOString() };
      if (id) await updateContent("products", id, fields);
      else await createContent("products", fields);
      setNotice(id ? "تم تحديث المنتج." : "تمت إضافة المنتج."); setDraft(blankProduct()); await reload();
    } catch (reason) { setError(errorText(reason, "تعذر حفظ المنتج.")); }
    finally { setSaving(false); }
  }
  return <>
    <div className="admin-list-heading"><div><h2>المنتجات</h2><p>المنتجات المنشورة تظهر في الموقع ولها صفحة خاصة ورابط واتساب.</p></div><button className="button button-orange" type="button" onClick={() => { setDraft(blankProduct()); setError(""); }}><Plus size={18} /> إضافة منتج</button></div>
    <form id="product-editor" className="admin-editor" onSubmit={submit}>
      <div className="admin-editor-title"><h3>{draft.id ? "تعديل منتج" : "منتج جديد"}</h3>{draft.id && <button type="button" className="icon-button" onClick={() => setDraft(blankProduct())} aria-label="إلغاء التعديل"><X size={18} /></button>}</div>
      <div className="admin-form-grid">
        <label>اسم المنتج<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
        <label>المعرّف / slug<input placeholder="يُنشأ من الاسم تلقائيًا" value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} /></label>
        <label>القسم<select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value as ProductItem["category"] })}>{serviceOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}</select></label>
        <label>السعر<input required value={draft.price_label} onChange={(event) => setDraft({ ...draft, price_label: event.target.value })} /></label>
        <label className="field-wide">الوصف<textarea rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
        <label>الترتيب<input type="number" value={draft.position} onChange={(event) => setDraft({ ...draft, position: Number(event.target.value) })} /></label>
        <ImageUrlField path={draft.image_path} onPathChange={(image_path) => setDraft({ ...draft, image_path })} label="رابط صورة المنتج (اختياري)" />
        <FeatureToggle label="تمييز المنتج" checked={draft.featured} onChange={(featured) => setDraft({ ...draft, featured })} />
        <FeatureToggle label="نشر المنتج للزوار" checked={draft.is_published} onChange={(is_published) => setDraft({ ...draft, is_published })} />
      </div>
      <FormActions onCancel={() => setDraft(blankProduct())} saving={saving} />
    </form>
    <div className="admin-record-list">{items.length ? items.map((item) => {
      const image = publicImageUrl(item.image_path);
      return <article className="admin-record" key={item.id}><div className="record-thumbnail">{image ? <img src={image} alt="" /> : <ImagePlus size={21} />}</div><div className="record-main"><h3>{item.name}</h3><p>{item.price_label} · {item.is_published ? "منشور" : "مخفي"}{item.featured ? " · مميز" : ""}</p></div><div className="record-actions"><button title={item.is_published ? "إخفاء" : "نشر"} onClick={() => void onToggle(item)} className="icon-button" type="button">{item.is_published ? <Archive size={17} /> : <Check size={17} />}</button><button title="تعديل" onClick={() => edit(item)} className="icon-button" type="button"><Pencil size={17} /></button><button title="حذف" onClick={() => void onDelete(item.id)} className="icon-button icon-danger" type="button"><Trash2 size={17} /></button></div></article>;
    }) : <div className="admin-empty">لا توجد منتجات بعد. أضف منتجًا من النموذج أعلاه.</div>}</div>
  </>;
}

function PackagesPanel({ items, reload, setError, setNotice, onDelete, onToggle }: PanelActions<PackageItem>) {
  const [draft, setDraft] = useState<PackageDraft>(blankPackage());
  const [saving, setSaving] = useState(false);
  function edit(item: PackageItem) { setDraft({ id: item.id, name: item.name, description: item.description, price_label: item.price_label, cadence: item.cadence, featuresText: item.features.join("\n"), optionsText: optionText(item.price_options), highlighted: item.highlighted, position: item.position, is_published: item.is_published }); setError(""); document.getElementById("package-editor")?.scrollIntoView({ behavior: "smooth", block: "start" }); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    const payload = { name: draft.name, description: draft.description, price_label: draft.price_label, cadence: draft.cadence, features: lines(draft.featuresText), price_options: parseOptions(draft.optionsText), highlighted: draft.highlighted, position: draft.position, is_published: draft.is_published, updated_at: new Date().toISOString() };
    try {
      if (draft.id) await updateContent("packages", draft.id, payload);
      else await createContent("packages", payload);
      setNotice(draft.id ? "تم تحديث الباقة." : "تمت إضافة الباقة."); setDraft(blankPackage()); await reload();
    } catch (reason) { setError(errorText(reason, "تعذر حفظ الباقة.")); }
    finally { setSaving(false); }
  }
  return <>
    <div className="admin-list-heading"><div><h2>الباقات</h2><p>الميزات والأسعار تظهر مباشرة بعد النشر.</p></div><button className="button button-orange" type="button" onClick={() => { setDraft(blankPackage()); setError(""); }}><Plus size={18} /> إضافة باقة</button></div>
    <form id="package-editor" className="admin-editor" onSubmit={submit}><div className="admin-editor-title"><h3>{draft.id ? "تعديل باقة" : "باقة جديدة"}</h3>{draft.id && <button type="button" className="icon-button" onClick={() => setDraft(blankPackage())} aria-label="إلغاء التعديل"><X size={18} /></button>}</div>
      <div className="admin-form-grid"><label>اسم الباقة<input required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label><label>السعر الرئيسي<input required value={draft.price_label} onChange={(event) => setDraft({ ...draft, price_label: event.target.value })} /></label><label>الفترة أو الالتزام<input value={draft.cadence} onChange={(event) => setDraft({ ...draft, cadence: event.target.value })} /></label><label>الترتيب<input type="number" value={draft.position} onChange={(event) => setDraft({ ...draft, position: Number(event.target.value) })} /></label>
        <label className="field-wide">وصف الباقة<textarea rows={2} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label><label className="field-wide">المميزات (ميزة واحدة في كل سطر)<textarea rows={4} value={draft.featuresText} onChange={(event) => setDraft({ ...draft, featuresText: event.target.value })} /></label>
        <label className="field-wide">خيارات الأسعار (سطر بالشكل: المدة = السعر)<textarea rows={4} placeholder={'5 أيام = 725 أوقية\nشهر = 1850 أوقية'} value={draft.optionsText} onChange={(event) => setDraft({ ...draft, optionsText: event.target.value })} /></label><FeatureToggle label="إبراز الباقة" checked={draft.highlighted} onChange={(highlighted) => setDraft({ ...draft, highlighted })} /><FeatureToggle label="نشر الباقة للزوار" checked={draft.is_published} onChange={(is_published) => setDraft({ ...draft, is_published })} />
      </div><FormActions onCancel={() => setDraft(blankPackage())} saving={saving} />
    </form>
    <div className="admin-record-list">{items.length ? items.map((item) => <article className="admin-record" key={item.id}><div className="record-thumbnail package-record-icon"><Check size={21} /></div><div className="record-main"><h3>{item.name}</h3><p>{item.price_label}{item.cadence ? ` · ${item.cadence}` : ""} · {item.is_published ? "منشورة" : "مخفية"}</p></div><div className="record-actions"><button title={item.is_published ? "إخفاء" : "نشر"} onClick={() => void onToggle(item)} className="icon-button" type="button">{item.is_published ? <Archive size={17} /> : <Check size={17} />}</button><button title="تعديل" onClick={() => edit(item)} className="icon-button" type="button"><Pencil size={17} /></button><button title="حذف" onClick={() => void onDelete(item.id)} className="icon-button icon-danger" type="button"><Trash2 size={17} /></button></div></article>) : <div className="admin-empty">لا توجد باقات. أضفها من النموذج أعلاه.</div>}</div>
  </>;
}

function WorkPanel({ items, reload, setError, setNotice, onDelete, onToggle }: PanelActions<WorkItem>) {
  const [draft, setDraft] = useState<Omit<WorkItem, "id"> & { id?: string }>(blankWork());
  const [saving, setSaving] = useState(false);
  function edit(item: WorkItem) { setDraft({ ...item }); setError(""); document.getElementById("work-editor")?.scrollIntoView({ behavior: "smooth", block: "start" }); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const { id, ...fields } = { ...draft, slug: slugify(draft.slug || draft.title), updated_at: new Date().toISOString() };
      if (id) await updateContent("portfolio_work", id, fields);
      else await createContent("portfolio_work", fields);
      setNotice(id ? "تم تحديث العمل." : "تمت إضافة العمل."); setDraft(blankWork()); await reload();
    } catch (reason) { setError(errorText(reason, "تعذر حفظ العمل.")); }
    finally { setSaving(false); }
  }
  async function move(item: WorkItem, offset: number) {
    setError("");
    try { await updateContent("portfolio_work", item.id, { position: item.position + offset, updated_at: new Date().toISOString() }); await reload(); }
    catch (reason) { setError(errorText(reason, "تعذر تغيير الترتيب.")); }
  }
  return <>
    <div className="admin-list-heading"><div><h2>أعمالنا</h2><p>يمكن وضع رابط صورة عامة؛ رفع الملفات مؤجل.</p></div><button className="button button-orange" type="button" onClick={() => { setDraft(blankWork()); setError(""); }}><Plus size={18} /> إضافة عمل</button></div>
    <form id="work-editor" className="admin-editor" onSubmit={submit}><div className="admin-editor-title"><h3>{draft.id ? "تعديل عمل" : "عمل جديد"}</h3>{draft.id && <button type="button" className="icon-button" onClick={() => setDraft(blankWork())} aria-label="إلغاء التعديل"><X size={18} /></button>}</div>
      <div className="admin-form-grid"><label>عنوان العمل<input required value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label><label>المعرّف / slug<input placeholder="يُنشأ من العنوان تلقائيًا" value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} /></label><label>نوع العمل<select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}><option value="website">متجر إلكتروني</option><option value="3d">ثلاثي الأبعاد</option><option value="design">تصميم</option><option value="marketing">تسويق</option><option value="apps">تطبيق</option></select></label><label>ترتيب العرض<input type="number" value={draft.position} onChange={(event) => setDraft({ ...draft, position: Number(event.target.value) })} /></label><label className="field-wide">الوصف المختصر<textarea rows={3} value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} /></label><ImageUrlField path={draft.image_path} onPathChange={(image_path) => setDraft({ ...draft, image_path })} label="رابط صورة العمل (اختياري)" /><label>نص الشارة<input value={draft.demo_label} onChange={(event) => setDraft({ ...draft, demo_label: event.target.value })} /></label><FeatureToggle label="موسوم كنموذج تجريبي" checked={draft.is_demo} onChange={(is_demo) => setDraft({ ...draft, is_demo })} /><FeatureToggle label="نشر العمل للزوار" checked={draft.is_published} onChange={(is_published) => setDraft({ ...draft, is_published })} /></div><FormActions onCancel={() => setDraft(blankWork())} saving={saving} />
    </form>
    <div className="admin-record-list">{items.length ? items.map((item) => {
      const image = publicImageUrl(item.image_path);
      return <article className="admin-record" key={item.id}><div className="record-thumbnail">{image ? <img src={image} alt="" /> : <ImagePlus size={21} />}</div><div className="record-main"><h3>{item.title}</h3><p>{item.is_demo ? `${item.demo_label} · ` : ""}{item.is_published ? "منشور" : "مخفي"} · {item.position}</p></div><div className="record-actions"><button title="تحريك للأعلى" className="icon-button" type="button" onClick={() => void move(item, -1)}><ArrowUp size={17} /></button><button title="تحريك للأسفل" className="icon-button" type="button" onClick={() => void move(item, 1)}><ArrowDown size={17} /></button><button title={item.is_published ? "إخفاء" : "نشر"} onClick={() => void onToggle(item)} className="icon-button" type="button">{item.is_published ? <Archive size={17} /> : <Check size={17} />}</button><button title="تعديل" onClick={() => edit(item)} className="icon-button" type="button"><Pencil size={17} /></button><button title="حذف" onClick={() => void onDelete(item.id)} className="icon-button icon-danger" type="button"><Trash2 size={17} /></button></div></article>;
    }) : <div className="admin-empty">لا توجد أعمال بعد. أضف عملًا من النموذج أعلاه.</div>}</div>
  </>;
}
