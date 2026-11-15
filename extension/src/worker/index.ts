/// <reference lib="webworker" />
import { NerModel } from '../pii/ner';
import { FaceDetector } from '../vision/faces';
import { Ocr } from '../vision/ocr';
import { configureOrt } from '../vision/runtime';
import { findSpans, type Models } from './analyze';
import type { WorkerReply, WorkerRequest } from './protocol';

let models: Models | null = null;
const reply = (m: WorkerReply) => postMessage(m);
const message = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

// Requests are handled one at a time: the panel never has two steps in flight.
let queue: Promise<void> = Promise.resolve();

addEventListener('message', (ev: MessageEvent<WorkerRequest>) => {
  const req = ev.data;
  queue = queue.then(async () => {
    try {
      if (req.kind === 'init') {
        configureOrt(req.ortBase, req.wasmOnly === true);
        const [faces, ocr, ner] = await Promise.all([FaceDetector.load(req.modelBase), Ocr.load(req.modelBase), NerModel.load(req.modelBase)]);
        models = { faces, ocr, ner };
        reply({
          kind: 'ready',
          ep: { faces: faces.ep, ocrDet: ocr.ep.det, ocrRec: ocr.ep.rec, ner: ner.ep },
          modelBytes: faces.bytes + ocr.bytes + ner.bytes,
        });
      } else {
        if (!models) throw new Error('worker not initialised');
        try {
          reply({ kind: 'spans', stage: await findSpans(req.frame, req.snap, req.goal, models, req.vault) });
        } finally {
          req.frame.close();
        }
      }
    } catch (e) {
      reply({ kind: 'error', message: message(e) });
    }
  });
});
