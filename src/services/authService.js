import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "../lib/firebase";

export const ROLES = {
  CLIENTE: "cliente",
  ADMINISTRADOR: "administrador",
  DESARROLLADOR: "desarrollador",
};

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export async function ensureUserProfile(user) {
  if (!isFirebaseConfigured || !db || !user) return ROLES.CLIENTE;

  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    const data = userSnap.data();
    return data.active !== false ? data.role || ROLES.CLIENTE : ROLES.CLIENTE;
  }

  // Compatibilidad con colección legacy admins/{uid}
  let initialRole = ROLES.CLIENTE;
  try {
    const legacyAdminSnap = await getDoc(doc(db, "admins", user.uid));
    if (legacyAdminSnap.exists() && legacyAdminSnap.data()?.active === true) {
      initialRole = ROLES.ADMINISTRADOR;
    }
  } catch {
    // Ignorar si no existe
  }

  if (initialRole === ROLES.CLIENTE) {
    await setDoc(userRef, {
      uid: user.uid,
      email: (user.email || "").toLowerCase(),
      displayName: user.displayName || "Cliente Terránea",
      photoURL: user.photoURL || null,
      role: ROLES.CLIENTE,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  return initialRole;
}

export async function getUserRole(uid) {
  if (!isFirebaseConfigured || !db || !uid) return ROLES.CLIENTE;

  try {
    const userSnap = await getDoc(doc(db, "users", uid));
    if (userSnap.exists()) {
      const data = userSnap.data();
      if (data.active === false) return ROLES.CLIENTE;
      if (
        data.role === ROLES.DESARROLLADOR ||
        data.role === ROLES.ADMINISTRADOR ||
        data.role === "admin"
      ) {
        return data.role === "admin" ? ROLES.ADMINISTRADOR : data.role;
      }
      return ROLES.CLIENTE;
    }
  } catch {
    // Continuar con fallback legacy
  }

  try {
    const adminSnap = await getDoc(doc(db, "admins", uid));
    if (adminSnap.exists() && adminSnap.data()?.active === true) {
      return ROLES.ADMINISTRADOR;
    }
  } catch {
    // Sin permisos
  }

  return ROLES.CLIENTE;
}

export async function signInWithGoogle() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("Firebase no está configurado en este entorno.");
  }
  const result = await signInWithPopup(auth, googleProvider);
  await ensureUserProfile(result.user);
  return result.user;
}

export async function registerUserWithEmail(email, password, displayName) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("Firebase no está configurado en este entorno.");
  }
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  if (displayName?.trim()) {
    await updateProfile(credential.user, { displayName: displayName.trim() });
  }
  await ensureUserProfile(credential.user);
  return credential.user;
}

export async function loginUserWithEmail(email, password) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("Firebase no está configurado en este entorno.");
  }
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  await ensureUserProfile(credential.user);
  return credential.user;
}

export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) return;
  await signOut(auth);
}

export function subscribeUserAuth(callback) {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function loginAdmin(email, password) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("Firebase no está configurado en este entorno.");
  }

  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  const role = await getUserRole(credential.user.uid);
  const allowed =
    role === ROLES.ADMINISTRADOR || role === ROLES.DESARROLLADOR;

  if (!allowed) {
    await signOut(auth);
    throw new Error(
      "Tu cuenta tiene rol 'cliente'. Solo 'administrador' o 'desarrollador' pueden acceder al panel."
    );
  }

  return { user: credential.user, role };
}

export async function loginAdminWithGoogle() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("Firebase no está configurado en este entorno.");
  }

  const result = await signInWithPopup(auth, googleProvider);
  await ensureUserProfile(result.user);
  const role = await getUserRole(result.user.uid);
  const allowed =
    role === ROLES.ADMINISTRADOR || role === ROLES.DESARROLLADOR;

  if (!allowed) {
    throw new Error(
      `Tu cuenta (${result.user.email}) tiene rol '${role}'. Pide al desarrollador que te asigne rol 'administrador' o 'desarrollador' en Firestore (users/${result.user.uid}).`
    );
  }

  return { user: result.user, role };
}

export async function logoutAdmin() {
  return logoutUser();
}

export function subscribeAdminAuth(callback) {
  if (!isFirebaseConfigured || !auth) {
    callback({
      user: null,
      role: ROLES.CLIENTE,
      isAdmin: false,
      isDeveloper: false,
      loading: false,
    });
    return () => {};
  }

  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback({
        user: null,
        role: ROLES.CLIENTE,
        isAdmin: false,
        isDeveloper: false,
        loading: false,
      });
      return;
    }

    const role = await getUserRole(user.uid);
    const isDeveloper = role === ROLES.DESARROLLADOR;
    const isAdmin = isDeveloper || role === ROLES.ADMINISTRADOR;

    callback({
      user,
      role,
      isAdmin,
      isDeveloper,
      loading: false,
    });
  });
}

export function subscribeAllUsers(onData, onError) {
  if (!isFirebaseConfigured || !db) {
    onData([]);
    return () => {};
  }

  const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function updateUserRole(targetUid, newRole, active = true) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }
  await updateDoc(doc(db, "users", targetUid), {
    role: newRole,
    active: Boolean(active),
    updatedAt: serverTimestamp(),
  });
}
