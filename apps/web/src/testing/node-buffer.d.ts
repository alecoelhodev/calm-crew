// Just the piece of Node's types the blob test needs, instead of adding @types/node.
declare module 'node:buffer' {
  export const Blob: typeof globalThis.Blob;
}
