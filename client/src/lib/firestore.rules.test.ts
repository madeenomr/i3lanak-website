import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

const projectId = "demo-i3lanak-firestore-rules";
let testEnvironment: RulesTestEnvironment;

beforeAll(async () => {
  const rules = readFileSync(new URL("../../../firestore.rules", import.meta.url), "utf8");
  testEnvironment = await initializeTestEnvironment({
    projectId,
    firestore: { host: "127.0.0.1", port: 8080, rules },
  });
  await testEnvironment.clearFirestore();
  await testEnvironment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "products", "published"), { name: "Visible", slug: "visible", is_published: true, position: 1 });
    await setDoc(doc(db, "products", "draft"), { name: "Private", slug: "private", is_published: false, position: 2 });
    await setDoc(doc(db, "admin_meta", "catalog-bootstrap-v1"), { completed_at: "now", seeded_default_content: false });
    await setDoc(doc(db, "admin_meta", "private"), { secret: "owner-only" });
  });
});

afterAll(async () => {
  await testEnvironment.cleanup();
});

describe("Firestore access rules", () => {
  it("allows visitors to query only published content and read only the public bootstrap marker", async () => {
    const visitor = testEnvironment.unauthenticatedContext().firestore();
    const publishedQuery = query(
      collection(visitor, "products"),
      where("is_published", "==", true),
      orderBy("position", "asc"),
    );
    const result = await assertSucceeds(getDocs(publishedQuery));
    expect(result.docs.map((item) => item.id)).toEqual(["published"]);
    await assertFails(getDocs(collection(visitor, "products")));
    await assertFails(getDoc(doc(visitor, "products", "draft")));
    await assertSucceeds(getDoc(doc(visitor, "admin_meta", "catalog-bootstrap-v1")));
    await assertFails(getDoc(doc(visitor, "admin_meta", "private")));
    await assertFails(getDocs(collection(visitor, "admin_meta")));
  });

  it("denies writes to visitors and non-admin accounts while keeping the marker read-only", async () => {
    const visitor = testEnvironment.unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(visitor, "products", "visitor-create"), { is_published: true }));
    await assertFails(updateDoc(doc(visitor, "products", "published"), { name: "Changed" }));
    await assertFails(deleteDoc(doc(visitor, "products", "published")));
    await assertFails(updateDoc(doc(visitor, "admin_meta", "catalog-bootstrap-v1"), { seeded_default_content: true }));

    const otherUser = testEnvironment.authenticatedContext("other-user", {
      email: "someone@example.com",
      email_verified: true,
    }).firestore();
    await assertSucceeds(getDoc(doc(otherUser, "products", "published")));
    await assertFails(getDoc(doc(otherUser, "products", "draft")));
    await assertFails(setDoc(doc(otherUser, "packages", "unauthorized"), { is_published: true }));
    await assertFails(getDoc(doc(otherUser, "admin_meta", "private")));
    await assertFails(setDoc(doc(otherUser, "admin_meta", "catalog-bootstrap-v1"), { completed_at: "forged" }));
  });

  it("requires a verified exact admin email for private access and writes", async () => {
    const unverifiedAdmin = testEnvironment.authenticatedContext("unverified-admin", {
      email: "ilanakmarketing@gmail.com",
      email_verified: false,
    }).firestore();
    await assertFails(getDoc(doc(unverifiedAdmin, "products", "draft")));
    await assertFails(setDoc(doc(unverifiedAdmin, "products", "unverified-create"), { is_published: true }));
    await assertSucceeds(getDoc(doc(unverifiedAdmin, "admin_meta", "catalog-bootstrap-v1")));

    const admin = testEnvironment.authenticatedContext("admin", {
      email: "ilanakmarketing@gmail.com",
      email_verified: true,
    }).firestore();
    await assertSucceeds(getDoc(doc(admin, "products", "draft")));
    await assertSucceeds(setDoc(doc(admin, "products", "admin-create"), { is_published: false, position: 3 }));
    await assertSucceeds(updateDoc(doc(admin, "products", "admin-create"), { is_published: true }));
    await assertSucceeds(deleteDoc(doc(admin, "products", "admin-create")));
    await assertSucceeds(setDoc(doc(admin, "admin_meta", "bootstrap"), { completed_at: "now" }));
  });
});
