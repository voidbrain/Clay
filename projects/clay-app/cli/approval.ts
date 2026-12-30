/*
 * The owner's approval of an open mock (F-024-T03). A mock's version is the sha-256 of its file: an approval names the
 * version it was given for, so a later change of the mock shows it as not approved again. The approval is a file beside
 * the mock (`<id>.page.approval.json` or `<id>.board.approval.json`, beside.ts), never part of the spec; its fields are those of a consuming project's mock record:
 * `source` (the mock's file), `approved` (the day) and `by`, with the `hash` it was given for. The remarks of F-024-T02
 * use the same version.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import type { ApprovalState } from '../src/approval.ts';
import { besideMock, oldApprovalPath } from './beside.ts';

/** The largest approval request a page sends: a version and nothing else. */
export const MAX_APPROVAL = 1_000;

export const VERSION = /^[0-9a-f]{64}$/;

/** A mock's version: the hash of its file's text. */
export const mockVersion = (text: string): string =>
  createHash('sha256').update(text).digest('hex');

/**
 * The mock's version now and whether an approval was given for it. Without an approval of its own, one saved under the
 * old name counts when its source is this mock (F-024-T12).
 */
export function approvalState(mock: string): ApprovalState {
  const version = mockVersion(readFileSync(mock, 'utf8'));
  try {
    const own = besideMock(mock, 'approval');
    const path = existsSync(own) ? own : oldApprovalPath(mock);
    const saved = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
    if (
      (path === own || saved['source'] === basename(mock)) &&
      saved['hash'] === version &&
      typeof saved['approved'] === 'string' &&
      typeof saved['by'] === 'string'
    )
      return { approved: true, version, day: saved['approved'], by: saved['by'] };
  } catch {
    // No approval, or one that cannot be read: not approved.
  }
  return { approved: false, version };
}

export type ApproveResult = { ok: true } | { ok: false; status: 400 | 409; reason: string };

/**
 * Approves the mock as `by`, for the version the owner was shown. Refused, with the files untouched, when the request
 * is anything but `{ "version": "<hash>" }` or the mock is no longer that version.
 */
export function approveMock(
  mock: string,
  request: unknown,
  by: string,
  now = new Date(),
): ApproveResult {
  const keys = request && typeof request === 'object' ? Object.keys(request) : [];
  const shown = (request as { version?: unknown } | null)?.version;
  if (keys.length !== 1 || typeof shown !== 'string' || !VERSION.test(shown))
    return {
      ok: false,
      status: 400,
      reason: 'The request holds only a version: the 64-character hash the mock was shown with.',
    };
  if (mockVersion(readFileSync(mock, 'utf8')) !== shown)
    return {
      ok: false,
      status: 409,
      reason: 'The mock changed since it was shown. Reload it and approve what you see.',
    };
  const record = {
    version: 1,
    source: basename(mock),
    approved: now.toISOString().slice(0, 10),
    by,
    hash: shown,
  };
  writeFileSync(besideMock(mock, 'approval'), `${JSON.stringify(record, null, 2)}\n`);
  return { ok: true };
}
