import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, it } from 'vitest'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore'

let t: RulesTestEnvironment
const db = (uid: string, email: string, email_verified = true) => t.authenticatedContext(uid, { email, email_verified }).firestore()
const COLECCIONES = ['tes', 'versiones', 'fotos', 'ajustes']

beforeAll(async () => {
  t = await initializeTestEnvironment({ projectId: 'demo-teatogether', firestore: { rules: readFileSync('firestore.rules', 'utf8') } })
})
afterAll(() => t.cleanup())

describe('Firestore', () => {
  it('los dos leen, escriben y borran lo mismo', async () => {
    const f = db('f', 'CORREO_FRAN'), e = db('e', 'CORREO_ELENA')
    for (const c of COLECCIONES) {
      await assertSucceeds(setDoc(doc(f, c, 'x'), { a: 1 }))
      await assertSucceeds(getDocs(collection(e, c)))
      await assertSucceeds(setDoc(doc(e, c, 'x'), { a: 2 }))
      await assertSucceeds(deleteDoc(doc(f, c, 'x')))
    }
  })
  it('otra cuenta, correo sin verificar o sin sesión: nada', async () => {
    for (const d of [db('x', 'otro@ejemplo.com'), db('f', 'CORREO_FRAN', false), t.unauthenticatedContext().firestore()]) for (const c of COLECCIONES) {
      await assertFails(getDoc(doc(d, c, 'x')))
      await assertFails(getDocs(collection(d, c)))
      await assertFails(setDoc(doc(d, c, 'x'), { a: 1 }))
    }
  })
  it('lo que no está previsto queda cerrado', () => assertFails(setDoc(doc(db('f', 'CORREO_FRAN'), 'otra/x'), { a: 1 })))
})
