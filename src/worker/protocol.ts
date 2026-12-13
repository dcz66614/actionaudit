// Worker protocol (T010).
//
// Deviation from Plan §4.3: the AUDIT payload carries the original file
// bytes instead of a parsed AuditInput. PriceRow/CorporateAction hold
// Decimal and bigint values, which structured-clone cannot transport
// faithfully (Decimal methods are lost, bigint needs special handling),
// and parsing inside the worker keeps the SHA-256 manifest anchored to the
// untouched source bytes. The RESULT additionally carries a JSON-safe
// timeline projection (decimal values as strings) so the UI can draw the
// price/volume charts without re-parsing on the main thread. AuditReport
// itself is JSON-safe and clones directly.
import {
  FILE_ROLES,
  validateAuditConfigShape,
  validateAuditReportShape,
  type AuditConfig,
  type AuditReport,
  type ColumnMapping,
  type FileRole,
} from '../core/types';

export interface WorkerFilePayload {
  role: FileRole;
  fileName: string;
  bytes: ArrayBuffer;
}

export interface TimelinePoint {
  /** YYYY-MM-DD */
  date: string;
  /** Decimal close serialized with decimalToString; the UI converts for drawing only. */
  close: string;
  adjClose?: string;
}

export interface TimelineVolume {
  /** YYYY-MM-DD */
  date: string;
  /** Non-negative integer volume serialized as a decimal string. */
  volume: string;
}

export interface TimelineSeries {
  symbol: string;
  points: TimelinePoint[];
  volumes: TimelineVolume[];
}

export type WorkerRequest =
  | {
      type: 'AUDIT';
      requestId: string;
      files: WorkerFilePayload[];
      mappings?: Partial<Record<FileRole, ColumnMapping>>;
      defaultSymbol?: string;
      config: AuditConfig;
    }
  | { type: 'CANCEL'; requestId: string; files?: never };

export type WorkerResponse =
  | { type: 'PROGRESS'; requestId: string; percent: number; stage: string }
  | { type: 'RESULT'; requestId: string; report: AuditReport; timeline: TimelineSeries[] }
  | { type: 'ERROR'; requestId: string; code: string; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFileRole(value: unknown): value is FileRole {
  return FILE_ROLES.some((role) => role === value);
}

function isWorkerFilePayload(value: unknown): value is WorkerFilePayload {
  return isRecord(value)
    && isFileRole(value.role)
    && typeof value.fileName === 'string'
    && value.bytes instanceof ArrayBuffer;
}

function isMappings(value: unknown): boolean {
  if (value === undefined) return true;
  if (!isRecord(value)) return false;
  return Object.entries(value).every(([role, mapping]) => {
    if (!isFileRole(role) || !isRecord(mapping)) return false;
    return Object.values(mapping).every((header) => typeof header === 'string');
  });
}

export function isWorkerRequest(value: unknown): value is WorkerRequest {
  if (!isRecord(value) || typeof value.requestId !== 'string') return false;
  if (value.type === 'CANCEL') return true;
  if (value.type !== 'AUDIT') return false;
  return Array.isArray(value.files)
    && value.files.every(isWorkerFilePayload)
    && isMappings(value.mappings)
    && (value.defaultSymbol === undefined || typeof value.defaultSymbol === 'string')
    && validateAuditConfigShape(value.config).length === 0;
}

function isTimeline(value: unknown): value is TimelineSeries[] {
  if (!Array.isArray(value)) return false;
  return value.every((series) => {
    if (!isRecord(series) || typeof series.symbol !== 'string') return false;
    if (!Array.isArray(series.points) || !Array.isArray(series.volumes)) return false;
    const pointsOk = series.points.every((point) => isRecord(point)
      && typeof point.date === 'string'
      && typeof point.close === 'string'
      && (point.adjClose === undefined || typeof point.adjClose === 'string'));
    const volumesOk = series.volumes.every((volume) => isRecord(volume)
      && typeof volume.date === 'string'
      && typeof volume.volume === 'string');
    return pointsOk && volumesOk;
  });
}

export function isWorkerResponse(value: unknown): value is WorkerResponse {
  if (!isRecord(value) || typeof value.requestId !== 'string') return false;

  switch (value.type) {
    case 'PROGRESS':
      return typeof value.percent === 'number' && Number.isFinite(value.percent) && typeof value.stage === 'string';
    case 'RESULT':
      return validateAuditReportShape(value.report).length === 0 && isTimeline(value.timeline);
    case 'ERROR':
      return typeof value.code === 'string' && typeof value.message === 'string';
    default:
      return false;
  }
}
