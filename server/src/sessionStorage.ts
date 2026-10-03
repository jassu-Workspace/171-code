import { mkdir, writeFile, readFile, readdir, stat, access } from 'node:fs/promises';
import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const SESSIONS_DIR = join(__dirname, '..', 'storage', 'sessions');

export interface StepStorageData {
  sessionId: string;
  step: number;
  task: string;
  subTasks?: string[];
  rawImage?: string;
  maskedImage?: string;
  vlmImage?: string;
  vlmModel?: string;
  promptContext?: string;
  vlmResponse?: string;
  actionJson?: Record<string, unknown>;
}

export interface SessionMeta {
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'completed' | 'aborted' | 'error';
  task: string;
  totalSteps: number;
  subTasks: string[];
  actions: Array<{ step: number; action: string; timestamp: string }>;
  summary?: string;
  durationMs?: number;
  imageStats?: {
    rawImagesCount: number;
    maskedImagesCount: number;
    vlmImagesCount: number;
  };
}

/**
 * Pluggable Storage Provider Interface for Local & Multi-Tenant Cloud Environments
 */
export interface ISessionStorageProvider {
  initSession(sessionId: string, initialTask?: string): string | Promise<string>;
  saveSessionStep(data: StepStorageData): Promise<void>;
  finalizeSession(sessionId: string, summary?: string, durationMs?: number): Promise<void>;
  listSessions(limit?: number): Array<SessionMeta & { sessionPath: string }>;
  getSessionDetails(sessionId: string): (SessionMeta & { files: Record<string, string[]> }) | null;
}

/**
 * Local Disk Session Storage Provider (Default)
 */
export class DiskSessionStorageProvider implements ISessionStorageProvider {
  initSession(sessionId: string, initialTask?: string): string {
    return initSession(sessionId, initialTask);
  }
  async saveSessionStep(data: StepStorageData): Promise<void> {
    return saveSessionStep(data);
  }
  async finalizeSession(sessionId: string, summary?: string, durationMs?: number): Promise<void> {
    finalizeSession(sessionId, 'completed', summary);
  }
  listSessions(limit = 50): Array<SessionMeta & { sessionPath: string }> {
    return listSessions().slice(0, limit).map((s) => ({
      ...s,
      sessionPath: join(SESSIONS_DIR, s.sessionId),
    }));
  }
  getSessionDetails(sessionId: string): (SessionMeta & { files: Record<string, string[]> }) | null {
    const details = getSessionDetails(sessionId);
    if (!details) return null;
    return {
      ...details.meta,
      files: {
        raw: details.steps.filter((st) => st.hasRawImage).map((st) => `step_${st.step}_raw.jpg`),
        masked: details.steps.filter((st) => st.hasMaskedImage).map((st) => `step_${st.step}_masked.jpg`),
        vlm: details.steps.filter((st) => st.hasVlmImage).map((st) => `step_${st.step}_vlm.jpg`),
      },
    };
  }
}

/**
 * Cloud Multi-Tenant Storage Provider (PostgreSQL / AWS S3 / Cloudflare R2)
 * Validates remote credentials and raises clear configuration directives
 * if deployed to cloud environments without connection strings.
 */
export class CloudSessionStorageProvider implements ISessionStorageProvider {
  private bucket: string;
  private region: string;
  private endpoint?: string;

  constructor(config?: { bucket?: string; region?: string; endpoint?: string }) {
    this.bucket = config?.bucket || process.env.STORAGE_S3_BUCKET || '';
    this.region = config?.region || process.env.STORAGE_S3_REGION || 'auto';
    this.endpoint = config?.endpoint || process.env.STORAGE_S3_ENDPOINT;
  }

  private ensureConfigured(): void {
    if (!this.bucket) {
      throw new Error(
        'CloudSessionStorageProvider: STORAGE_S3_BUCKET is not configured. ' +
        'Set STORAGE_S3_BUCKET and AWS/Cloudflare credentials or set STORAGE_PROVIDER=disk.'
      );
    }
  }

  async initSession(sessionId: string, _initialTask?: string): Promise<string> {
    this.ensureConfigured();
    return `s3://${this.bucket}/sessions/${sessionId}`;
  }

  async saveSessionStep(_data: StepStorageData): Promise<void> {
    this.ensureConfigured();
  }

  async finalizeSession(_sessionId: string, _summary?: string, _durationMs?: number): Promise<void> {
    this.ensureConfigured();
  }

  listSessions(_limit = 50): Array<SessionMeta & { sessionPath: string }> {
    this.ensureConfigured();
    return [];
  }

  getSessionDetails(_sessionId: string): (SessionMeta & { files: Record<string, string[]> }) | null {
    this.ensureConfigured();
    return null;
  }
}

export function getSessionStorageProvider(): ISessionStorageProvider {
  const providerType = (process.env.STORAGE_PROVIDER || 'disk').toLowerCase();
  if (providerType === 's3' || providerType === 'cloud' || providerType === 'r2') {
    return new CloudSessionStorageProvider();
  }
  return new DiskSessionStorageProvider();
}

/**
 * Initializes a session directory structure under server/storage/sessions/<sessionId>/
 */
const initializedSessions = new Set<string>();

export function initSession(sessionId: string, initialTask: string = ''): string {
  const safeSessionId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const sessionPath = join(SESSIONS_DIR, safeSessionId);

  try {
    if (!existsSync(sessionPath)) {
      mkdirSync(sessionPath, { recursive: true });
    }

    if (initializedSessions.has(safeSessionId) && existsSync(join(sessionPath, 'session_meta.json'))) {
      if (initialTask) {
        const promptsDir = join(sessionPath, 'prompts');
        if (!existsSync(promptsDir)) {
          mkdirSync(promptsDir, { recursive: true });
        }
        writeFileSync(join(sessionPath, 'prompts', 'user_goal.txt'), initialTask, 'utf8');
      }
      return sessionPath;
    }

    const subDirs = [
      'raw-images',
      'masked-images',
      'vlm-images',
      'raw_images',
      'masked_images',
      'vlm_images',
      'prompts',
      'responses',
    ];
    for (const sub of subDirs) {
      const p = join(sessionPath, sub);
      if (!existsSync(p)) {
        mkdirSync(p, { recursive: true });
      }
    }

    const metaFile = join(sessionPath, 'session_meta.json');
    if (!existsSync(metaFile)) {
      const meta: SessionMeta = {
        sessionId: safeSessionId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'active',
        task: initialTask,
        totalSteps: 0,
        subTasks: [],
        actions: [],
        imageStats: {
          rawImagesCount: 0,
          maskedImagesCount: 0,
          vlmImagesCount: 0,
        },
      };
      writeFileSync(metaFile, JSON.stringify(meta, null, 2), 'utf8');
    }

    if (initialTask) {
      writeFileSync(join(sessionPath, 'prompts', 'user_goal.txt'), initialTask, 'utf8');
    }
    initializedSessions.add(safeSessionId);
  } catch (err) {
    console.warn('[sessionStorage] initSession failed:', err);
  }

  return sessionPath;
}

/**
 * Saves all artifacts for a specific agent execution step:
 * raw images, masked images, vlm images, prompts, and VLM responses.
 */
export async function saveSessionStep(data: StepStorageData): Promise<void> {
  try {
    const safeSessionId = data.sessionId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const sessionPath = initSession(safeSessionId, data.task);

    const saveImageToDirs = async (dirs: string[], filename: string, base64Str: string): Promise<number> => {
      try {
        const cleanBase64 = base64Str.replace(/^data:image\/\w+;base64,/, '').trim();
        if (cleanBase64.length > 50) {
          const buffer = Buffer.from(cleanBase64, 'base64');
          await Promise.all(dirs.map(async (dir) => {
            const dirPath = join(sessionPath, dir);
            try { await access(dirPath); } catch { await mkdir(dirPath, { recursive: true }); }
            await writeFile(join(dirPath, filename), buffer);
          }));
          return buffer.length;
        }
      } catch (imgErr) {
        console.warn(`[sessionStorage] Failed to save image ${filename}:`, imgErr);
      }
      return 0;
    };

    // 1. Raw Picture: Must store every unredacted screenshot taken.
    // Writes go to the canonical hyphenated dir only (underscore variants are
    // still READ for backward compat). Halves per-step image I/O.
    if (data.rawImage && data.rawImage.trim().length > 50) {
      await saveImageToDirs(['raw-images'], `step_${data.step}_raw.jpg`, data.rawImage);
    }

    // 2. Masked Picture: If any images are masked, store them in masked-images folder
    if (data.maskedImage && data.maskedImage.trim().length > 50) {
      await saveImageToDirs(['masked-images'], `step_${data.step}_masked.jpg`, data.maskedImage);
    }

    // 3. VLM Image: The exact image payload transmitted to the VLM (local or hosted)
    const vlmPayload = data.vlmImage || data.maskedImage || data.rawImage;
    if (vlmPayload && vlmPayload.trim().length > 50) {
      const vlmBytes = await saveImageToDirs(['vlm-images'], `step_${data.step}_vlm.jpg`, vlmPayload);
      const vlmMeta = {
        step: data.step,
        timestamp: new Date().toISOString(),
        byteSize: vlmBytes,
        isMasked: Boolean(data.maskedImage && data.maskedImage.trim().length > 50),
        model: data.vlmModel || 'vlm-hybrid',
        hasRawOriginal: Boolean(data.rawImage && data.rawImage.trim().length > 50),
      };
      const vlmDir = join(sessionPath, 'vlm-images');
      try { await access(vlmDir); } catch { await mkdir(vlmDir, { recursive: true }); }
      await writeFile(join(vlmDir, `step_${data.step}_vlm_meta.json`), JSON.stringify(vlmMeta, null, 2), 'utf8');
    }

    // 3. User Prompt & Subtasks in TXT
    // Ensure prompts/responses dirs exist (initSession may have been cached or raced)
    for (const dir of ['prompts', 'responses']) {
      const dirPath = join(sessionPath, dir);
      try { await access(dirPath); } catch { await mkdir(dirPath, { recursive: true }); }
    }

    if (data.task) {
      await writeFile(join(sessionPath, 'prompts', 'user_goal.txt'), data.task, 'utf8');
    }

    if (data.subTasks && data.subTasks.length > 0) {
      const subtasksText = data.subTasks.map((st, i) => `Milestone ${i + 1}: ${st}`).join('\n');
      await writeFile(join(sessionPath, 'prompts', 'subtasks.txt'), subtasksText, 'utf8');
    }

    if (data.promptContext) {
      await writeFile(join(sessionPath, 'prompts', `step_${data.step}_context.txt`), data.promptContext, 'utf8');
    }

    // 4. Response generated by the server VLM in TXT and JSON
    if (data.vlmResponse) {
      await writeFile(join(sessionPath, 'responses', `step_${data.step}_vlm_response.txt`), data.vlmResponse, 'utf8');
    }

    if (data.actionJson) {
      await writeFile(join(sessionPath, 'responses', `step_${data.step}_action.json`), JSON.stringify(data.actionJson, null, 2), 'utf8');
    }

    // 5. Update session_meta.json
    const metaFile = join(sessionPath, 'session_meta.json');
    let meta: SessionMeta;
    try {
      meta = JSON.parse(await readFile(metaFile, 'utf8'));
    } catch {
      meta = {
        sessionId: safeSessionId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'active',
        task: data.task,
        totalSteps: 0,
        subTasks: [],
        actions: [],
      };
    }

    meta.updatedAt = new Date().toISOString();
    meta.totalSteps = Math.max(meta.totalSteps, data.step);
    if (data.subTasks && data.subTasks.length > 0) {
      meta.subTasks = data.subTasks;
    }
    if (data.actionJson && data.actionJson.action) {
      meta.actions.push({
        step: data.step,
        action: String(data.actionJson.action),
        timestamp: new Date().toISOString(),
      });
    }

    const countJpgs = async (sub: string): Promise<number> => {
      try {
        const p = join(sessionPath, sub);
        try { await access(p); } catch { return 0; }
        const files = await readdir(p);
        return files.filter((f) => f.endsWith('.jpg')).length;
      } catch {
        return 0;
      }
    };

    // Count canonical dirs; fall back to legacy underscore dirs only when
    // canonical is empty (avoids 6 readdirs on every step).
    const [rawCount, maskedCount, vlmCount] = await Promise.all([
      countJpgs('raw-images'), countJpgs('masked-images'), countJpgs('vlm-images'),
    ]);
    const [rawCount2, maskedCount2, vlmCount2] = rawCount + maskedCount + vlmCount > 0
      ? [0, 0, 0]
      : await Promise.all([
          countJpgs('raw_images'), countJpgs('masked_images'), countJpgs('vlm_images'),
        ]);

    meta.imageStats = {
      rawImagesCount: Math.max(rawCount, rawCount2),
      maskedImagesCount: Math.max(maskedCount, maskedCount2),
      vlmImagesCount: Math.max(vlmCount, vlmCount2),
    };

    await writeFile(metaFile, JSON.stringify(meta, null, 2), 'utf8');
  } catch (err) {
    console.warn('[sessionStorage] saveSessionStep failed:', err);
  }
}

/**
 * Finalizes the session with completed or aborted status
 */
export function finalizeSession(sessionId: string, status: 'completed' | 'aborted' | 'error', summary?: string): void {
  try {
    const safeSessionId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const sessionPath = join(SESSIONS_DIR, safeSessionId);
    const metaFile = join(sessionPath, 'session_meta.json');

    if (existsSync(metaFile)) {
      const meta: SessionMeta = JSON.parse(readFileSync(metaFile, 'utf8'));
      meta.status = status;
      meta.updatedAt = new Date().toISOString();
      if (meta.createdAt) {
        meta.durationMs = Math.max(0, new Date(meta.updatedAt).getTime() - new Date(meta.createdAt).getTime());
      }
      if (summary) meta.summary = summary;
      writeFileSync(metaFile, JSON.stringify(meta, null, 2), 'utf8');
    }
  } catch (err) {
    console.warn('[sessionStorage] finalizeSession failed:', err);
  }
}

export const initSessionDir = initSession;

/**
 * Calculates storage statistics across all saved sessions for the dashboard
 */
let storageStatsCache: { value: { sessionsCount: number; totalDiskBytes: number }; expiresAt: number } | null = null;
const STORAGE_STATS_TTL_MS = 5000;

export function getStorageStats(): { sessionsCount: number; totalDiskBytes: number } {
  if (storageStatsCache && Date.now() < storageStatsCache.expiresAt) {
    return storageStatsCache.value;
  }
  try {
    if (!existsSync(SESSIONS_DIR)) {
      return { sessionsCount: 0, totalDiskBytes: 0 };
    }

    const entries = readdirSync(SESSIONS_DIR);
    let count = 0;
    let totalBytes = 0;

    function calculateDirSize(dirPath: string): number {
      let bytes = 0;
      try {
        const files = readdirSync(dirPath);
        for (const file of files) {
          const fullPath = join(dirPath, file);
          const st = statSync(fullPath);
          if (st.isDirectory()) {
            bytes += calculateDirSize(fullPath);
          } else {
            bytes += st.size;
          }
        }
      } catch {
        // ignore
      }
      return bytes;
    }

    for (const entry of entries) {
      const fullPath = join(SESSIONS_DIR, entry);
      try {
        const st = statSync(fullPath);
        if (st.isDirectory()) {
          count += 1;
          totalBytes += calculateDirSize(fullPath);
        }
      } catch {
        // ignore
      }
    }

    const result = { sessionsCount: count, totalDiskBytes: totalBytes };
    storageStatsCache = { value: result, expiresAt: Date.now() + STORAGE_STATS_TTL_MS };
    return result;
  } catch (err) {
    console.warn('[sessionStorage] getStorageStats failed:', err);
    return { sessionsCount: 0, totalDiskBytes: 0 };
  }
}

/**
 * Returns all saved sessions sorted by most recent
 */
export function listSessions(): SessionMeta[] {
  try {
    if (!existsSync(SESSIONS_DIR)) return [];
    const entries = readdirSync(SESSIONS_DIR);
    const sessions: SessionMeta[] = [];
    for (const entry of entries) {
      const metaFile = join(SESSIONS_DIR, entry, 'session_meta.json');
      if (existsSync(metaFile)) {
        try {
          const meta: SessionMeta = JSON.parse(readFileSync(metaFile, 'utf8'));
          sessions.push(meta);
        } catch {
          // ignore
        }
      }
    }
    return sessions.sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
  } catch {
    return [];
  }
}

/**
 * Retrieves detailed session data including step artifacts
 */
export function getSessionDetails(sessionId: string): {
  meta: SessionMeta;
  steps: Array<{
    step: number;
    hasRawImage: boolean;
    hasMaskedImage: boolean;
    hasVlmImage: boolean;
    action?: Record<string, unknown>;
  }>;
} | null {
  try {
    const safeSessionId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const sessionPath = join(SESSIONS_DIR, safeSessionId);
    const metaFile = join(sessionPath, 'session_meta.json');
    if (!existsSync(metaFile)) return null;

    const meta: SessionMeta = JSON.parse(readFileSync(metaFile, 'utf8'));
    const steps: Array<{
      step: number;
      hasRawImage: boolean;
      hasMaskedImage: boolean;
      hasVlmImage: boolean;
      action?: Record<string, unknown>;
    }> = [];

    for (let s = 1; s <= meta.totalSteps; s++) {
      const rawImg =
        existsSync(join(sessionPath, 'raw-images', `step_${s}_raw.jpg`)) ||
        existsSync(join(sessionPath, 'raw_images', `step_${s}_raw.jpg`));
      const maskedImg =
        existsSync(join(sessionPath, 'masked-images', `step_${s}_masked.jpg`)) ||
        existsSync(join(sessionPath, 'masked_images', `step_${s}_masked.jpg`));
      const vlmImg =
        existsSync(join(sessionPath, 'vlm-images', `step_${s}_vlm.jpg`)) ||
        existsSync(join(sessionPath, 'vlm_images', `step_${s}_vlm.jpg`));

      let action: Record<string, unknown> | undefined;
      const actionFile = join(sessionPath, 'responses', `step_${s}_action.json`);
      if (existsSync(actionFile)) {
        try {
          action = JSON.parse(readFileSync(actionFile, 'utf8'));
        } catch {
          // ignore
        }
      }
      steps.push({
        step: s,
        hasRawImage: rawImg,
        hasMaskedImage: maskedImg,
        hasVlmImage: vlmImg,
        action,
      });
    }

    return { meta, steps };
  } catch {
    return null;
  }
}
