/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  FULL_OWNER_PERMISSIONS,
  clearAuthSessionsByTarget,
  matchesPhoneCandidates,
} from './auth.ts';
import {
  applyChanges,
  deleteRecordPhysicallyFromStore,
  getDatabaseAdapter,
  getInternalStoreItem,
  readPrefixFromStore,
  recordChangeLog,
  upsertRecordInStore,
} from './db/store.ts';

export const PRIMARY_PLATFORM_OWNER_PHONE = '07711448594';
export const PRIMARY_PLATFORM_OWNER_TITLE = 'مالك المنصة والمدير العام';
export const PRIMARY_PLATFORM_OWNER_DISPLAY_NAME = 'مدير المنصة';

export const CAP_BURGER_ACCOUNT_ID = 'acc_menu_demo';
export const CAP_BURGER_ACCOUNT_PHONE = '07724799679';
export const CAP_BURGER_ADMIN_TITLE = 'مدير المنصة - كاب برجر';
const CAP_BURGER_INITIAL_PASSWORD_HASH =
  '$scrypt$9639eec1a1b0fd1b14ded94068d64cba$522a76cf896184bceae01be1f81f19b4195079ef96bc8d8eb9c98412237c006e7cb46bc9d24b4bd08975f716fc6cbbed83f3de818187dce23882f6505e800eca';

export const DEMO_TOTERS_RESTAURANT_SEED: Record<string, unknown> = {
  id: 'demo',
  slug: 'cap-burger',
  demoVersion: 'cap_burger_v13',
  n: 'كاب برجر',
  tagline: 'متخصصون بألذ السماش برجر الطازج والدجاج الكريسبي والمشروبات الباردة',
  p: 'باقة الاعمال الشاملة',
  planId: 'vip',
  e: '2030-01-01',
  projectType: 'restaurant',
  a: 1,
  o: 48,
  v: 840,
  done: 1,
  lay: 'list',
  themeShape: 'toters',
  themePreset: 'toters',
  themeMode: 'light',
  h: { m: 'c', f: '10:00', t: '23:59' },
  ph: '07724799679',
  isPaid: true,
  verifiedPartner: true,
  color: '#1B5E4A',
  currency: 'د.ع',
  country: 'العراق',
  region: 'بغداد',
  address: 'بغداد - الكرادة، قرب تقاطع المسبح',
  language: 'ar',
  logo: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=400&q=80',
  coverImages: ['https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80'],
  taxNote: 'الأسعار شاملة الضريبة والتغليف الحراري',
  aboutText:
    'أهلاً بكم في كاب برجر – نُحضر يومياً أشهى وجبات السماش برجر بلحم الأنجوس الطازج، برجر الدجاج الكريسبي المقرمش، والبطاطا بالجبن مع تشكيلة صوصاتنا السرية والمشروبات الباردة.',
  aboutImage: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
  mapUrl: 'https://maps.app.goo.gl/9V6PoRmdn4wCPxpU8',
  googleReviewUrl: 'https://maps.app.goo.gl/9V6PoRmdn4wCPxpU8',
  acceptOrdersWhenClosed: true,
  weeklyHours: {
    sat: { open: true, from: '10:00', to: '23:59' },
    sun: { open: true, from: '10:00', to: '23:59' },
    mon: { open: true, from: '10:00', to: '23:59' },
    tue: { open: true, from: '10:00', to: '23:59' },
    wed: { open: true, from: '10:00', to: '23:59' },
    thu: { open: true, from: '10:00', to: '23:59' },
    fri: { open: true, from: '13:00', to: '23:59' },
  },
  enabledOrderTypes: { delivery: true, pickup: true },
  freeDeliveryMin: 0,
  deliveryZones: [
    {
      area: 'بغداد الرصافة',
      cities: [
        { name: 'الكرادة', fee: 3000, eta: '25 - 35 دقيقة' },
        { name: 'الجادرية', fee: 3000, eta: '20 - 30 دقيقة' },
        { name: 'زيونة', fee: 4000, eta: '30 - 45 دقيقة' },
        { name: 'شارع فلسطين', fee: 4000, eta: '30 - 45 دقيقة' },
      ],
    },
    {
      area: 'بغداد الكرخ',
      cities: [
        { name: 'المنصور', fee: 4000, eta: '30 - 45 دقيقة' },
        { name: 'اليرموك', fee: 4000, eta: '30 - 45 دقيقة' },
        { name: 'الحارثية', fee: 4000, eta: '25 - 40 دقيقة' },
      ],
    },
  ],
  social: {
    facebook: 'https://facebook.com/',
    x: 'https://x.com/',
    instagram: 'https://instagram.com/',
    whatsapp: '9647724799679',
  },
};

export function isPrimaryPlatformOwnerPhone(val: unknown): boolean {
  if (typeof val !== 'string' || !val.trim()) return false;
  return matchesPhoneCandidates(val, PRIMARY_PLATFORM_OWNER_PHONE);
}

export function isCapBurgerAdminPhone(val: unknown): boolean {
  if (typeof val !== 'string' || !val.trim()) return false;
  return matchesPhoneCandidates(val, CAP_BURGER_ACCOUNT_PHONE);
}

export function isProtectedAdminPhone(val: unknown): boolean {
  return isPrimaryPlatformOwnerPhone(val) || isCapBurgerAdminPhone(val);
}

export function accountMatchesPrimaryOwnerPhone(acc: Record<string, unknown> | null | undefined): boolean {
  if (!acc || typeof acc !== 'object') return false;
  return [
    acc.phone,
    acc.ph,
    acc.projectPhone,
    acc.em,
    acc.e,
    acc.u,
    acc.username,
  ].some((cand) => isPrimaryPlatformOwnerPhone(cand));
}

export function accountMatchesCapBurgerPhone(acc: Record<string, unknown> | null | undefined): boolean {
  if (!acc || typeof acc !== 'object') return false;
  return [
    acc.phone,
    acc.ph,
    acc.projectPhone,
    acc.em,
    acc.e,
    acc.u,
    acc.username,
  ].some((cand) => isCapBurgerAdminPhone(cand));
}

function hasFullOwnerPermissions(perms: unknown): boolean {
  if (!perms || typeof perms !== 'object' || Array.isArray(perms)) return false;
  const p = perms as Record<string, unknown>;
  return Object.keys(FULL_OWNER_PERMISSIONS).every((k) => p[k] === true);
}

function isPlaceholderOwnerName(name: unknown): boolean {
  const s = String(name || '').trim();
  if (!s) return true;
  return /^1{5,}$/.test(s) || /^0?7\d{7,}$/.test(s.replace(/\D/g, ''));
}

async function deleteRestaurantFamilyByIds(ridsToRemove: Set<string>): Promise<number> {
  const cleanIds = Array.from(ridsToRemove).filter((rid) => rid && rid !== 'demo');
  if (cleanIds.length === 0) return 0;

  const [restsRes, catsRes, itemsRes, ordersRes, reportsRes, loyaltyRes] = await Promise.all([
    readPrefixFromStore<Record<string, unknown>>('restaurants/', { force: false }).catch(() => ({ items: [] })),
    readPrefixFromStore<Record<string, unknown>>('cats/', { force: false }).catch(() => ({ items: [] })),
    readPrefixFromStore<Record<string, unknown>>('items/', { force: false }).catch(() => ({ items: [] })),
    readPrefixFromStore<Record<string, unknown>>('orders/', { force: false }).catch(() => ({ items: [] })),
    readPrefixFromStore<Record<string, unknown>>('reports/', { force: false }).catch(() => ({ items: [] })),
    readPrefixFromStore<Record<string, unknown>>('loyalty/', { force: false }).catch(() => ({ items: [] })),
  ]);

  const targetRids = new Set<string>(cleanIds);
  for (const r of restsRes.items) {
    const rid = String(r.id || '').trim();
    const parentRid = String(r.parentRid || '').trim();
    if (rid && rid !== 'demo' && parentRid && targetRids.has(parentRid)) {
      targetRids.add(rid);
    }
  }

  const keysToDelete: string[] = [];
  for (const rid of targetRids) {
    if (rid && rid !== 'demo') keysToDelete.push(`restaurants/${rid}`);
  }
  for (const c of catsRes.items) {
    if (c.id && c.rid && targetRids.has(String(c.rid))) keysToDelete.push(`cats/${String(c.id)}`);
  }
  for (const it of itemsRes.items) {
    if (it.id && it.rid && targetRids.has(String(it.rid))) keysToDelete.push(`items/${String(it.id)}`);
  }
  for (const o of ordersRes.items) {
    if (o.id && o.rid && targetRids.has(String(o.rid))) keysToDelete.push(`orders/${String(o.id)}`);
  }
  for (const rep of reportsRes.items) {
    if (rep.id && rep.rid && targetRids.has(String(rep.rid))) keysToDelete.push(`reports/${String(rep.id)}`);
  }
  for (const loy of loyaltyRes.items) {
    if (loy.id && loy.rid && targetRids.has(String(loy.rid))) keysToDelete.push(`loyalty/${String(loy.id)}`);
  }

  await Promise.all([
    ...keysToDelete.map((k) => deleteRecordPhysicallyFromStore(k).catch(() => null)),
    ...Array.from(targetRids).map((rid) => clearAuthSessionsByTarget(rid).catch(() => {})),
  ]);

  return keysToDelete.length;
}

let inFlightPromote: Promise<{ promotedCount: number; matchedIds: string[] }> | null = null;

export async function ensurePrimaryPlatformOwnerAccount(options?: {
  forceRead?: boolean;
}): Promise<{ promotedCount: number; matchedIds: string[] }> {
  if (inFlightPromote) return inFlightPromote;

  inFlightPromote = (async () => {
    try {
      const [accountsRes, restsRes] = await Promise.all([
        readPrefixFromStore<Record<string, unknown>>('accounts/', {
          force: options?.forceRead !== false,
        }),
        readPrefixFromStore<Record<string, unknown>>('restaurants/', {
          force: options?.forceRead !== false,
        }),
      ]);

      const matched = accountsRes.items.filter(
        (acc) => acc.id === 'acc_admin_owner' || accountMatchesPrimaryOwnerPhone(acc)
      );
      if (matched.length === 0) {
        return { promotedCount: 0, matchedIds: [] };
      }

      // Rids owned by non-owner accounts must never be touched
      const ridsOwnedByOthers = new Set<string>();
      for (const acc of accountsRes.items) {
        const isPrimaryAcc = acc.id === 'acc_admin_owner' || accountMatchesPrimaryOwnerPhone(acc);
        if (isPrimaryAcc) continue;
        if (acc.rid) ridsOwnedByOthers.add(String(acc.rid).trim());
        if (Array.isArray(acc.extraRids)) {
          for (const er of acc.extraRids) {
            if (er) ridsOwnedByOthers.add(String(er).trim());
          }
        }
      }

      const ownerRidsToRemove = new Set<string>();
      const matchedIds: string[] = [];
      let promotedCount = 0;

      for (const acc of matched) {
        const accId = String(acc.id || '').trim();
        if (!accId) continue;
        matchedIds.push(accId);

        const accRid = String(acc.rid || '').trim();
        if (accRid && accRid !== 'demo' && !ridsOwnedByOthers.has(accRid)) {
          ownerRidsToRemove.add(accRid);
        }
        if (Array.isArray(acc.extraRids)) {
          for (const er of acc.extraRids) {
            const cleanEr = String(er || '').trim();
            if (cleanEr && cleanEr !== 'demo' && !ridsOwnedByOthers.has(cleanEr)) {
              ownerRidsToRemove.add(cleanEr);
            }
          }
        }

        const hasStrayMenu =
          Boolean(acc.rid) ||
          (Array.isArray(acc.extraRids) && acc.extraRids.length > 0) ||
          Boolean(acc.projectType) ||
          isPlaceholderOwnerName(acc.n) ||
          isPlaceholderOwnerName(acc.projectName);

        const alreadyCleanOwner =
          !hasStrayMenu &&
          acc.admin === true &&
          acc.isProtected === true &&
          String(acc.r || '').trim().toLowerCase() === 'admin' &&
          String(acc.role || '').trim().toLowerCase() === 'owner' &&
          acc.active !== false &&
          acc.roleTitle === PRIMARY_PLATFORM_OWNER_TITLE &&
          acc.projectName === 'إدارة المنصة' &&
          hasFullOwnerPermissions(acc.permissions);

        if (alreadyCleanOwner) continue;

        const promotedPayload: Record<string, unknown> = {
          ...acc,
          id: accId,
          n: isPlaceholderOwnerName(acc.n) ? PRIMARY_PLATFORM_OWNER_DISPLAY_NAME : String(acc.n).trim(),
          projectName: 'إدارة المنصة',
          r: 'admin',
          role: 'owner',
          admin: true,
          active: true,
          isActive: true,
          isProtected: true,
          roleTitle: PRIMARY_PLATFORM_OWNER_TITLE,
          permissions: { ...FULL_OWNER_PERMISSIONS },
          updatedAt: new Date().toISOString(),
        };
        delete promotedPayload.rid;
        delete promotedPayload.extraRids;
        delete promotedPayload.projectType;

        const res = await upsertRecordInStore(`accounts/${accId}`, promotedPayload);
        if (res.ok) {
          promotedCount += 1;
          console.log(
            `[PlatformOwner] Standardized menu-free owner account accounts/${accId} (${PRIMARY_PLATFORM_OWNER_PHONE}) (source=${res.source}, persisted=${res.persisted}).`
          );
          await recordChangeLog({
            action: 'تحديث حساب مالك المنصة بدون منيو',
            entityType: 'accounts',
            entityId: accId,
            actor: PRIMARY_PLATFORM_OWNER_PHONE,
            details: `تعيين الحساب ${PRIMARY_PLATFORM_OWNER_PHONE} كمدير ومالك للمنصة فقط بدون أي منيو`,
            type: 'auth',
          }).catch(() => {});
        } else {
          console.warn(
            `[PlatformOwner] Failed to persist owner update for accounts/${accId}:`,
            res.error || 'unknown error'
          );
        }
      }

      for (const r of restsRes.items) {
        const rid = String(r.id || '').trim();
        if (!rid || rid === 'demo' || ridsOwnedByOthers.has(rid)) continue;
        if (isPrimaryPlatformOwnerPhone(r.ph) || isPrimaryPlatformOwnerPhone(r.ow)) {
          ownerRidsToRemove.add(rid);
        }
      }

      if (ownerRidsToRemove.size > 0) {
        const deletedKeys = await deleteRestaurantFamilyByIds(ownerRidsToRemove);
        console.log(
          `[PlatformOwner] Removed ${ownerRidsToRemove.size} menu(s) (${deletedKeys} records) previously linked to ${PRIMARY_PLATFORM_OWNER_PHONE}.`
        );
      }

      return { promotedCount, matchedIds };
    } catch (err) {
      console.warn('[PlatformOwner] ensurePrimaryPlatformOwnerAccount error:', err);
      return { promotedCount: 0, matchedIds: [] };
    } finally {
      inFlightPromote = null;
    }
  })();

  return inFlightPromote;
}

let inFlightCapBurgerSync: Promise<boolean> | null = null;

export async function ensureCapBurgerAdminAccount(options?: {
  forceRead?: boolean;
}): Promise<boolean> {
  if (inFlightCapBurgerSync) return inFlightCapBurgerSync;

  inFlightCapBurgerSync = (async () => {
    try {
      const accountsRes = await readPrefixFromStore<Record<string, unknown>>('accounts/', {
        force: options?.forceRead !== false,
      });

      const existingCanonical = accountsRes.items.find((a) => a.id === CAP_BURGER_ACCOUNT_ID);
      const duplicateMatches = accountsRes.items.filter(
        (a) =>
          a.id !== CAP_BURGER_ACCOUNT_ID &&
          a.id !== 'acc_admin_owner' &&
          !accountMatchesPrimaryOwnerPhone(a) &&
          accountMatchesCapBurgerPhone(a)
      );
      const donor = duplicateMatches[0];
      const existing = existingCanonical || donor;
      const existingName = String(existing?.n || '').trim();
      const preservedName =
        existingName && !isPlaceholderOwnerName(existingName) ? existingName : 'كاب برجر';

      const alreadySynced =
        Boolean(existingCanonical) &&
        duplicateMatches.length === 0 &&
        accountMatchesCapBurgerPhone(existingCanonical) &&
        existingCanonical!.rid === 'demo' &&
        existingCanonical!.admin === true &&
        existingCanonical!.isProtected === true &&
        existingCanonical!.active !== false &&
        existingCanonical!.isActive !== false &&
        String(existingCanonical!.r || '').trim().toLowerCase() === 'admin' &&
        String(existingCanonical!.role || '').trim().toLowerCase() === 'owner' &&
        existingCanonical!.roleTitle === CAP_BURGER_ADMIN_TITLE &&
        Boolean(existingCanonical!.pw || existingCanonical!.passwordHash) &&
        hasFullOwnerPermissions(existingCanonical!.permissions);

      if (alreadySynced) return false;

      const nowIso = new Date().toISOString();
      const todayStr = nowIso.slice(0, 10);
      const existingPw =
        existingCanonical?.pw ||
        existingCanonical?.passwordHash ||
        donor?.pw ||
        donor?.passwordHash;

      const capPayload: Record<string, unknown> = {
        ...(existing || {}),
        id: CAP_BURGER_ACCOUNT_ID,
        u: CAP_BURGER_ACCOUNT_PHONE,
        username: CAP_BURGER_ACCOUNT_PHONE,
        phone: CAP_BURGER_ACCOUNT_PHONE,
        ph: CAP_BURGER_ACCOUNT_PHONE,
        projectPhone: CAP_BURGER_ACCOUNT_PHONE,
        em: CAP_BURGER_ACCOUNT_PHONE,
        e: CAP_BURGER_ACCOUNT_PHONE,
        n: preservedName,
        projectName: 'كاب برجر',
        projectType: 'restaurant',
        rid: 'demo',
        r: 'admin',
        role: 'owner',
        admin: true,
        active: true,
        isActive: true,
        isProtected: true,
        roleTitle: CAP_BURGER_ADMIN_TITLE,
        permissions: { ...FULL_OWNER_PERMISSIONS },
        authMethod: String(existing?.authMethod || 'admin'),
        at: existing?.at || todayStr,
        created: existing?.created || todayStr,
        updatedAt: nowIso,
      };

      const effectivePwHash = existingPw || CAP_BURGER_INITIAL_PASSWORD_HASH;
      capPayload.pw = effectivePwHash;
      capPayload.passwordHash = effectivePwHash;

      const saveRes = await upsertRecordInStore(`accounts/${CAP_BURGER_ACCOUNT_ID}`, capPayload);
      for (const dup of duplicateMatches) {
        if (dup.id) {
          await deleteRecordPhysicallyFromStore(`accounts/${String(dup.id)}`).catch(() => null);
        }
      }

      if (saveRes.ok) {
        console.log(
          `[CapBurgerAdmin] Synced protected admin account accounts/${CAP_BURGER_ACCOUNT_ID} (${CAP_BURGER_ACCOUNT_PHONE}) -> restaurants/demo (source=${saveRes.source}, persisted=${saveRes.persisted}).`
        );
      }
      return saveRes.ok;
    } catch (err) {
      console.warn('[CapBurgerAdmin] ensureCapBurgerAdminAccount error:', err);
      return false;
    } finally {
      inFlightCapBurgerSync = null;
    }
  })();

  return inFlightCapBurgerSync;
}

const DEMO_TOTERS_MIGRATION_KEY = 'migrations/demo_toters_default_v1';

export async function ensureDemoTotersDefaultInStore(): Promise<boolean> {
  try {
    const isDbDriver = getDatabaseAdapter().driver === 'database';
    const existingDemo = await getInternalStoreItem<Record<string, unknown>>('restaurants/demo', {
      force: isDbDriver,
    });
    const migrationFlag = await getInternalStoreItem(DEMO_TOTERS_MIGRATION_KEY, {
      force: isDbDriver,
    });

    if (!existingDemo) {
      const putPayload: Record<string, unknown> = {
        'restaurants/demo': { ...DEMO_TOTERS_RESTAURANT_SEED },
      };
      if (isDbDriver) {
        putPayload[DEMO_TOTERS_MIGRATION_KEY] = { appliedAt: Date.now(), version: 1 };
      }
      const res = await applyChanges({ put: putPayload }, true);
      return !isDbDriver || res.persisted;
    }

    if (!migrationFlag) {
      const needsTotersUpdate =
        existingDemo.themeShape !== 'toters' ||
        existingDemo.themePreset !== 'toters' ||
        existingDemo.themeMode !== 'light';

      const putPayload: Record<string, unknown> = {};
      if (isDbDriver) {
        putPayload[DEMO_TOTERS_MIGRATION_KEY] = { appliedAt: Date.now(), version: 1 };
      }

      if (needsTotersUpdate) {
        putPayload['restaurants/demo'] = {
          ...existingDemo,
          id: 'demo',
          themeShape: 'toters',
          themePreset: 'toters',
          themeMode: 'light',
          lay: existingDemo.lay || 'list',
        };
      }

      if (Object.keys(putPayload).length > 0) {
        await applyChanges({ put: putPayload }, true);
      }
      return needsTotersUpdate;
    }

    return false;
  } catch (err) {
    console.warn('[Bootstrap] ensureDemoTotersDefaultInStore error:', err);
    return false;
  }
}

export async function ensurePlatformDataPersistedToMysql(options?: {
  forceRead?: boolean;
}): Promise<{
  owner: { promotedCount: number; matchedIds: string[] };
  demoUpdated: boolean;
  capBurgerAdminSynced: boolean;
  hmoSeededCount: number;
}> {
  const demoUpdated = await ensureDemoTotersDefaultInStore();
  const owner = await ensurePrimaryPlatformOwnerAccount({ forceRead: options?.forceRead });
  const capBurgerAdminSynced = await ensureCapBurgerAdminAccount({ forceRead: options?.forceRead });
  return { owner, demoUpdated, capBurgerAdminSynced, hmoSeededCount: 0 };
}
