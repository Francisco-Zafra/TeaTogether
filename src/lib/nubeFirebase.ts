import { initializeApp } from 'firebase/app'
import { browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { collection, doc, initializeFirestore, onSnapshot, persistentLocalCache, persistentMultipleTabManager, writeBatch } from 'firebase/firestore'
import type { Nube } from './nube'

// No es un secreto: identifica el proyecto. Quien protege los datos son las reglas.
const app = initializeApp({
  apiKey: 'AIzaSyDEpsP2bvVsqJwAVFIJ-DFFL_5uoCgxteg',
  authDomain: 'teatogether-665a7.firebaseapp.com',
  projectId: 'teatogether-665a7',
  storageBucket: 'teatogether-665a7.firebasestorage.app',
  messagingSenderId: '155970115564',
  appId: '1:155970115564:web:aabefd4d84c6a5f739d2c9',
})
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver })
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }), ignoreUndefinedProperties: true })

export const nubeFirebase: Nube = {
  alCambiarCuenta: cb => {
    onAuthStateChanged(auth, u => cb(u && { uid: u.uid, nombre: (u.displayName ?? '').split(' ')[0] || 'Tú', correo: u.email ?? '', foto: u.photoURL }))
  },
  async entrar() {
    const p = new GoogleAuthProvider()
    p.setCustomParameters({ prompt: 'select_account' })
    await signInWithPopup(auth, p)
  },
  salir: () => signOut(auth),
  doc: (ruta, cb, error) => onSnapshot(doc(db, ruta), s => cb(s.data() ?? null), e => error?.(e.code)),
  col: (ruta, cb, error) => onSnapshot(collection(db, ruta), s => cb(s.docs.map(d => ({ ...d.data(), id: d.id }))), e => error?.(e.code)),
  async escribir(ops) {
    if (!ops.length) return
    const b = writeBatch(db)
    for (const o of ops) {
      const ref = doc(db, o.ruta)
      if (o.op === 'poner') b.set(ref, o.datos)
      else if (o.op === 'actualizar') b.update(ref, { ...o.datos })
      else b.delete(ref)
    }
    await b.commit()
  },
}
