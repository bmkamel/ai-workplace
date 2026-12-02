export interface VirtualFile {
  id: string;
  name: string;
  path: string;
  type: "document" | "spreadsheet" | "presentation" | "pdf" | "image" | "folder";
  size_bytes: number;
  created_at: string;
  updated_at: string;
  owner: string;
  shared_with: string[];
  version: number;
}

export function createFile(params: Omit<VirtualFile, "id" | "created_at" | "updated_at" | "version">): VirtualFile {
  const now = new Date().toISOString();
  return { ...params, id: `file-${Date.now()}`, created_at: now, updated_at: now, version: 1 };
}

export function listDirectory(files: VirtualFile[], path: string): VirtualFile[] {
  return files.filter(f => {
    const dir = f.path.substring(0, f.path.lastIndexOf("/")) || "/";
    return dir === path;
  });
}

export function searchFiles(files: VirtualFile[], query: string): VirtualFile[] {
  const q = query.toLowerCase();
  return files.filter(f => f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q));
}

export function computeStorageUsage(files: VirtualFile[]): { total_bytes: number; by_type: Record<string, number> } {
  const byType: Record<string, number> = {};
  let total = 0;
  for (const f of files) {
    total += f.size_bytes;
    byType[f.type] = (byType[f.type] ?? 0) + f.size_bytes;
  }
  return { total_bytes: total, by_type: byType };
}
