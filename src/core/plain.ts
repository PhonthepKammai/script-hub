/** Deep-copies JSON-safe data into plain objects (strips Vue proxies) before IndexedDB writes. */
export const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T
