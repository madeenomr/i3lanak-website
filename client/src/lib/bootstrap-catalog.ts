import { collection, doc, getDoc, getDocs, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { defaultPackages, defaultWork } from "@/lib/catalog";

const bootstrapMarker = doc(db, "admin_meta", "catalog-bootstrap-v1");

/**
 * Preserve the content already shown by the public website by copying its
 * supplied defaults into Firestore once, on the first authenticated admin
 * visit. If any content already exists, this records that bootstrap was
 * skipped rather than overwriting or mixing with owner data.
 */
export async function ensureStarterCatalog(): Promise<void> {
  if ((await getDoc(bootstrapMarker)).exists()) return;

  const [products, packages, portfolio] = await Promise.all([
    getDocs(collection(db, "products")),
    getDocs(collection(db, "packages")),
    getDocs(collection(db, "portfolio_work")),
  ]);
  const databaseIsEmpty = products.empty && packages.empty && portfolio.empty;
  const batch = writeBatch(db);

  if (databaseIsEmpty) {
    for (const item of defaultPackages) {
      const { id, ...fields } = item;
      batch.set(doc(db, "packages", id), fields);
    }
    for (const item of defaultWork) {
      const { id, ...fields } = item;
      batch.set(doc(db, "portfolio_work", id), fields);
    }
  }

  batch.set(bootstrapMarker, {
    completed_at: new Date().toISOString(),
    seeded_default_content: databaseIsEmpty,
  });
  await batch.commit();
}
