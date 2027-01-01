import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export type ContentCollection = "products" | "packages" | "portfolio_work";

export async function listContent<T extends { id: string }>(
  collectionName: ContentCollection,
  publishedOnly = false,
): Promise<T[]> {
  const reference = collection(db, collectionName);
  const contentQuery = publishedOnly
    ? query(reference, where("is_published", "==", true), orderBy("position", "asc"))
    : query(reference, orderBy("position", "asc"));
  const snapshot = await getDocs(contentQuery);
  return snapshot.docs.map((item) => ({ ...item.data(), id: item.id }) as T);
}

export async function getPublishedBySlug<T extends { id: string }>(
  collectionName: ContentCollection,
  slug: string,
): Promise<T | null> {
  const contentQuery = query(
    collection(db, collectionName),
    where("slug", "==", slug),
    where("is_published", "==", true),
    limit(1),
  );
  const snapshot = await getDocs(contentQuery);
  const item = snapshot.docs[0];
  return item ? ({ ...item.data(), id: item.id } as T) : null;
}

/** The single public marker distinguishes first-run fallbacks from an intentionally empty catalog. */
export async function hasCatalogBootstrapMarker(): Promise<boolean> {
  const marker = await getDoc(doc(db, "admin_meta", "catalog-bootstrap-v1"));
  return marker.exists();
}

export async function createContent(
  collectionName: ContentCollection,
  fields: DocumentData,
): Promise<string> {
  const created = await addDoc(collection(db, collectionName), fields);
  return created.id;
}

export async function updateContent(
  collectionName: ContentCollection,
  id: string,
  fields: DocumentData,
): Promise<void> {
  await updateDoc(doc(db, collectionName, id), fields);
}

export async function deleteContent(collectionName: ContentCollection, id: string): Promise<void> {
  await deleteDoc(doc(db, collectionName, id));
}
