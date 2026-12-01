export type Delivery = 'saved' | 'cancelled' | 'needsTap';

/**
 * Hands the file to the parent: the share sheet where the browser can share it (iPhone: "Guardar
 * en Archivos"), a download otherwise. Sharing needs a recent tap; after a slow export it may not
 * count any more, and the caller asks for one more tap (`needsTap`).
 */
export async function deliverFile(file: File): Promise<Delivery> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'saved';
    } catch (error) {
      const name = (error as DOMException).name;
      if (name === 'AbortError') return 'cancelled';
      if (name === 'NotAllowedError') return 'needsTap';
      throw error;
    }
  }
  const url = URL.createObjectURL(file);
  const link = Object.assign(document.createElement('a'), { href: url, download: file.name });
  link.click();
  // Safari starts the download after this task; revoking at once can cancel it.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'saved';
}
