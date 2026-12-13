import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_AUDIT_CONFIG,
  validateAuditConfigShape,
  type AuditConfig,
  type AuditReport,
  type FileRole,
} from '../core/types';
import {
  isWorkerResponse,
  type TimelineSeries,
  type WorkerFilePayload,
  type WorkerRequest,
} from '../worker/protocol';
import demoActionsCsv from '../data/demo-aa05-actions.csv?raw';
import demoPricesCsv from '../data/demo-aa05-prices.csv?raw';
import EvidenceInspector from './EvidenceInspector';
import ExportPanel from './ExportPanel';
import Findings from './Findings';
import ImportWizard, { missingRequiredFields, slotFromFile, type ImportSlots } from './ImportWizard';
import Overview from './Overview';
import ProfilePanel from './ProfilePanel';
import Timeline from './Timeline';

type Stage = 'import' | 'profile' | 'running' | 'results';

const FILE_ROLES: FileRole[] = ['prices', 'actions', 'intraday'];

function newRequestId(): string {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `req-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

export default function App() {
  const [stage, setStage] = useState<Stage>('import');
  const [slots, setSlots] = useState<ImportSlots>({});
  // R-21: roles whose file is still being read; Continue/Run stay
  // disabled until every pending read has landed.
  const [loadingRoles, setLoadingRoles] = useState<ReadonlySet<FileRole>>(new Set());
  const [defaultSymbol, setDefaultSymbol] = useState('');
  const [config, setConfig] = useState<AuditConfig>({ ...DEFAULT_AUDIT_CONFIG });
  const [progress, setProgress] = useState<{ percent: number; stage: string }>({ percent: 0, stage: '' });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [timeline, setTimeline] = useState<TimelineSeries[]>([]);
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const currentRequestIdRef = useRef<string>('');
  // R-20: bumped on every Run click and on cancel/start-over. A run
  // whose file reads finish after its generation was superseded must
  // never reach the worker.
  const runGenerationRef = useRef(0);

  const handleLoadingChange = useCallback((role: FileRole, loading: boolean) => {
    setLoadingRoles((previous) => {
      const next = new Set(previous);
      if (loading) next.add(role);
      else next.delete(role);
      return next;
    });
  }, []);

  // Fix-2 N-10: one per-role load generation shared by every entry
  // point that changes a slot — manual file selection, slot removal,
  // and the demo loader. A read finishing after a newer selection for
  // the same role is stale and dropped, whichever entry started it,
  // and the loading flag clears only for the current generation.
  const loadSeqRef = useRef<Record<FileRole, number>>({ prices: 0, actions: 0, intraday: 0 });
  const beginLoad = useCallback((role: FileRole): number => {
    const seq = ++loadSeqRef.current[role];
    handleLoadingChange(role, true);
    return seq;
  }, [handleLoadingChange]);
  const isLoadCurrent = useCallback(
    (role: FileRole, seq: number): boolean => loadSeqRef.current[role] === seq,
    [],
  );
  const endLoad = useCallback((role: FileRole, seq: number) => {
    if (loadSeqRef.current[role] === seq) handleLoadingChange(role, false);
  }, [handleLoadingChange]);
  const invalidateLoad = useCallback((role: FileRole) => {
    loadSeqRef.current[role] += 1;
    handleLoadingChange(role, false);
  }, [handleLoadingChange]);

  const createWorker = useCallback((): Worker => {
    const worker = new Worker(new URL('../worker/audit.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<unknown>) => {
      if (!isWorkerResponse(event.data)) return;
      const response = event.data;
      // Stale responses from a superseded or cancelled run never touch state.
      if (response.requestId !== currentRequestIdRef.current) return;
      if (response.type === 'PROGRESS') {
        setProgress({ percent: response.percent, stage: response.stage });
      } else if (response.type === 'RESULT') {
        setReport(response.report);
        setTimeline(response.timeline);
        const firstDated = response.report.findings.find(
          (finding) => finding.eventDate !== undefined && finding.category !== 'VALIDATION',
        );
        setSelectedFindingId(firstDated?.id ?? response.report.findings[0]?.id ?? null);
        setStage('results');
      } else {
        setErrorMessage(`${response.code}: ${response.message}`);
        setStage('profile');
      }
    };
    worker.onerror = () => {
      setErrorMessage('WORKER_ERROR: the audit worker failed unexpectedly. Please run the audit again.');
      setStage('profile');
    };
    return worker;
  }, []);

  useEffect(() => {
    workerRef.current = createWorker();
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, [createWorker]);

  const importReady = useMemo(
    () => slots.prices !== undefined
      && FILE_ROLES.every((role) => missingRequiredFields(role, slots[role], defaultSymbol).length === 0),
    [slots, defaultSymbol],
  );
  const configReady = validateAuditConfigShape(config).length === 0;

  const loadDemo = useCallback(async () => {
    const prices = new File([demoPricesCsv], 'demo-aa05-prices.csv', { type: 'text/csv' });
    const actions = new File([demoActionsCsv], 'demo-aa05-actions.csv', { type: 'text/csv' });
    // Fix-2 N-10: the demo load takes the same per-role generations as
    // a manual selection, so whichever the user chose last wins per
    // role and a stale demo read can never clobber a manual pick (or
    // clear its loading flag early).
    const pricesSeq = beginLoad('prices');
    const actionsSeq = beginLoad('actions');
    try {
      const [pricesSlot, actionsSlot] = await Promise.all([
        slotFromFile('prices', prices),
        slotFromFile('actions', actions),
      ]);
      setSlots((previous) => ({
        ...previous,
        ...(isLoadCurrent('prices', pricesSeq) ? { prices: pricesSlot } : {}),
        ...(isLoadCurrent('actions', actionsSeq) ? { actions: actionsSlot } : {}),
      }));
      setErrorMessage(null);
    } finally {
      endLoad('prices', pricesSeq);
      endLoad('actions', actionsSeq);
    }
  }, [beginLoad, endLoad, isLoadCurrent]);

  const runAudit = useCallback(async () => {
    // R-20: allocate the generation/requestId and enter the running
    // state synchronously on click, before any file read. A second
    // click (or a cancel) supersedes this generation, and the reads
    // below re-check it before anything is posted to the worker — so
    // the last click's configuration is always the one that runs.
    const generation = ++runGenerationRef.current;
    const requestId = newRequestId();
    currentRequestIdRef.current = requestId;
    const snapshotSlots = slots;
    const snapshotConfig = { ...config };
    const snapshotDefaultSymbol = defaultSymbol;
    setErrorMessage(null);
    setProgress({ percent: 0, stage: 'Reading files' });
    setStage('running');

    const files: WorkerFilePayload[] = [];
    const transfers: ArrayBuffer[] = [];
    for (const role of FILE_ROLES) {
      const slot = snapshotSlots[role];
      if (!slot) continue;
      const bytes = await slot.file.arrayBuffer();
      files.push({ role, fileName: slot.file.name, bytes });
      transfers.push(bytes);
    }
    if (runGenerationRef.current !== generation) return;

    const mappings: Partial<Record<FileRole, Record<string, string>>> = {};
    for (const role of FILE_ROLES) {
      const slot = snapshotSlots[role];
      if (slot && Object.keys(slot.mapping).length > 0) mappings[role] = { ...slot.mapping };
    }
    const request: WorkerRequest = {
      type: 'AUDIT',
      requestId,
      files,
      mappings,
      defaultSymbol: snapshotDefaultSymbol.trim() === '' ? undefined : snapshotDefaultSymbol.trim(),
      config: snapshotConfig,
    };
    const worker = workerRef.current ?? createWorker();
    workerRef.current = worker;
    setProgress({ percent: 0, stage: 'Starting audit' });
    worker.postMessage(request, transfers);
  }, [slots, defaultSymbol, config, createWorker]);

  const cancelAudit = useCallback(() => {
    // R-20: invalidate the generation first so a run still reading its
    // files can never post after the cancel.
    runGenerationRef.current += 1;
    const worker = workerRef.current;
    if (worker) {
      const cancel: WorkerRequest = { type: 'CANCEL', requestId: currentRequestIdRef.current };
      worker.postMessage(cancel);
      worker.terminate();
    }
    // Invalidate the requestId so no late message can land, then rebuild.
    currentRequestIdRef.current = '';
    workerRef.current = createWorker();
    setProgress({ percent: 0, stage: '' });
    setStage('profile');
  }, [createWorker]);

  const startOver = useCallback(() => {
    runGenerationRef.current += 1;
    currentRequestIdRef.current = '';
    setReport(null);
    setTimeline([]);
    setSelectedFindingId(null);
    setErrorMessage(null);
    setStage('import');
  }, []);

  return (
    <main className="app">
      <header className="app-header">
        <h1>ActionAudit</h1>
        <p className="tagline">
          A local corporate-action audit workbench. It audits historical price data against splits,
          distributions, and session labels — and never repairs or rewrites your files.
        </p>
        <ol className="stage-steps" aria-label="Progress">
          {(['import', 'profile', 'running', 'results'] as Stage[]).map((step) => (
            <li key={step} className={step === stage ? 'step step-active' : 'step'}>
              {step === 'import' ? 'Import' : step === 'profile' ? 'Profile' : step === 'running' ? 'Running' : 'Results'}
            </li>
          ))}
        </ol>
      </header>

      {errorMessage ? (
        <div className="error-box" role="alert" data-testid="error-box">{errorMessage}</div>
      ) : null}

      {stage === 'import' ? (
        <>
          <ImportWizard
            slots={slots}
            onSlotsChange={setSlots}
            loadingRoles={loadingRoles}
            beginLoad={beginLoad}
            isLoadCurrent={isLoadCurrent}
            endLoad={endLoad}
            invalidateLoad={invalidateLoad}
            defaultSymbol={defaultSymbol}
            onDefaultSymbolChange={setDefaultSymbol}
            onLoadDemo={() => void loadDemo()}
          />
          <div className="actions-bar">
            <button
              type="button"
              className="btn btn-primary"
              data-testid="continue-profile"
              disabled={!importReady || loadingRoles.size > 0}
              onClick={() => setStage('profile')}
            >
              Continue to profile
            </button>
            {!importReady ? (
              <span className="muted">Add a prices file and map every required column to continue.</span>
            ) : null}
          </div>
        </>
      ) : null}

      {stage === 'profile' ? (
        <>
          <ProfilePanel config={config} onChange={setConfig} />
          <div className="actions-bar">
            <button type="button" className="btn btn-secondary" onClick={() => setStage('import')}>
              Back to import
            </button>
            <button
              type="button"
              className="btn btn-primary"
              data-testid="run-audit"
              disabled={!importReady || !configReady || loadingRoles.size > 0}
              onClick={() => void runAudit()}
            >
              Run audit
            </button>
          </div>
        </>
      ) : null}

      {stage === 'running' ? (
        <section className="card" aria-label="Running audit">
          <h2>Running audit…</h2>
          <div className="progress-track" role="progressbar" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
          </div>
          <p data-testid="progress-stage">{progress.stage} — {progress.percent}%</p>
          <p className="muted">Parsing and auditing happen in a local Web Worker; this page stays responsive.</p>
          <button type="button" className="btn btn-secondary" data-testid="cancel-audit" onClick={cancelAudit}>
            Cancel audit
          </button>
        </section>
      ) : null}

      {stage === 'results' && report ? (
        <>
          <Overview report={report} symbolCount={timeline.length} />
          <Timeline
            timeline={timeline}
            findings={report.findings}
            selectedFindingId={selectedFindingId}
            onSelectFinding={setSelectedFindingId}
          />
          <div className="findings-layout">
            <Findings
              findings={report.findings}
              selectedFindingId={selectedFindingId}
              onSelectFinding={setSelectedFindingId}
            />
            <EvidenceInspector
              finding={report.findings.find((finding) => finding.id === selectedFindingId) ?? null}
            />
          </div>
          <ExportPanel report={report} />
          <div className="actions-bar">
            <button type="button" className="btn btn-secondary" onClick={() => setStage('profile')}>
              Re-run with a different profile
            </button>
            <button type="button" className="btn btn-primary" data-testid="new-audit" onClick={startOver}>
              Start a new audit
            </button>
          </div>
        </>
      ) : null}

      <footer className="app-footer">
        <p>
          ActionAudit runs entirely in your browser: no uploads, no telemetry, no external requests.
          It does not provide investment advice and does not modify your source data.
        </p>
      </footer>
    </main>
  );
}
