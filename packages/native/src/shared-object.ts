import type {SharedObject} from 'expo'

/**
 * A shared object goes to a native view prop by its id: Fabric cannot carry the JavaScript object, and a prop that got
 * the object itself arrived as nothing.
 */
export const sharedObjectId = (object: InstanceType<SharedObject> | null | undefined): number | null => {
  const id: unknown = object ? Reflect.get(object, '__expo_shared_object_id__') : undefined
  return typeof id === 'number' ? id : null
}
