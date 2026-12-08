/**
 * Asks the browser not to evict saved pins when the device is low on space.
 * Call after the user saves something: some browsers ask for permission.
 */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (!(await navigator.storage?.persisted?.())) await navigator.storage?.persist?.()
  } catch {
    /* unsupported or refused: storage stays best-effort */
  }
}
