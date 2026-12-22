import { describe, expect, it } from 'vitest';
import { campusSignal, screenshots as campusSignalShots } from './campussignal';
import { dataSentry, screenshots as dataSentryShots } from './datasentry';
import { flowCast, features as flowCastFeatures, results, screenshots as flowCastShots } from './flowcast';
import {
  campusSignalRepo,
  catalogue,
  dataSentryRepo,
  flowCastPath,
  flowCastRepo,
  nextProject,
  profile,
  projectOrder,
  scamuraiiRepo,
  skills,
  tndRepo,
} from './site';
import { projectSummaryText } from './summary';
import { inkshift, inkshiftNpm, inkshiftRepo, screenshot as inkshiftShot } from './inkshift';
import { scamuraii, screenshots as scamuraiiShots } from './scamuraii';
import { edges, screenshots as tndShots, stages, tnd } from './tnd';
import { projects, usedIn } from './showcase';
import { fullProjects } from './resumeFull';
import { resumeProjects } from './resume';

// Every source file, read raw, so the exclusion and honesty checks cover
// components and pages as well as content.
const sources = import.meta.glob(['/src/**/*.{ts,tsx,css}', '/index.html', '/work/*/index.html', '/resume/**/index.html', '/public/art/*.svg'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

// Paths of the images shipped in public/, for checking screenshot references.
const publicImages = Object.keys(import.meta.glob('/public/**/*.png'));

describe('content integrity', () => {
  it('scans the whole source tree (guards against a vacuous pass)', () => {
    const files = Object.keys(sources);
    expect(files.length).toBeGreaterThan(12);
    expect(files).toContain('/src/pages/Home.tsx');
    expect(files).toContain('/work/tnd/index.html');
    expect(files).toContain('/work/datasentry/index.html');
    expect(files).toContain('/work/flowcast/index.html');
    expect(files).toContain('/work/campussignal/index.html');
    expect(files).toContain('/work/scamuraii/index.html');
  });

  it('links CampusSignal only through its current repository, never the older one', () => {
    for (const [file, text] of Object.entries(sources)) {
      if (/\.test\.tsx?$/.test(file)) continue;
      for (const url of text.match(/github\.com\/lloydaq\/campussignal[\w-]*/gi) ?? []) {
        expect(url, file).toBe('github.com/lloydaq/CampusSignal-pro');
      }
    }
  });

  it('never claims a database TND does not have', () => {
    for (const [file, text] of Object.entries(sources)) {
      if (/\.test\.tsx?$/.test(file)) continue;
      expect(text, file).not.toMatch(/sqlite/i);
    }
  });

  it('spells the name as the owner does: Lloyd Dsouza', () => {
    expect(profile.name).toBe('Lloyd Dsouza');
    for (const [file, text] of Object.entries(sources)) {
      if (/\.test\.tsx?$/.test(file)) continue;
      expect(text, file).not.toMatch(/D['’]Souza|DSouza/);
    }
  });

  it('uses the confirmed contact details', () => {
    expect(profile.email).toBe('lloyd25dsouza@gmail.com');
    expect(profile.github).toBe('https://github.com/lloydaq');
    expect(profile.linkedin).toBe('https://www.linkedin.com/in/lloyddso');
    expect(tndRepo).toBe('https://github.com/lloydaq/TND-The-News-Detector');
    expect(dataSentryRepo).toBe('https://github.com/lloydaq/DataSentry');
    expect(flowCastRepo).toBe('https://github.com/lloydaq/flowcast');
    expect(campusSignalRepo).toBe('https://github.com/lloydaq/CampusSignal-pro');
    expect(scamuraiiRepo).toBe('https://github.com/lloydaq/Scamuraii');
  });

  it('uses the canonical TND name', () => {
    expect(tnd.name).toBe('Trustworthy News Detector');
  });

  it('has no skill scores or percentages', () => {
    for (const group of skills) {
      for (const item of group.items) expect(item.name).not.toMatch(/\d+\s*%|★|\/10/);
    }
  });

  it('has a diagram edge only between real stages, and every stage is connected', () => {
    const ids = new Set(stages.map((s) => s.id));
    for (const edge of edges) {
      expect(ids.has(edge.from)).toBe(true);
      expect(ids.has(edge.to)).toBe(true);
    }
    for (const stage of stages) {
      expect(edges.some((e) => e.from === stage.id || e.to === stage.id), stage.id).toBe(true);
    }
  });

  it('points every stage at at least one TND source file', () => {
    for (const stage of stages) {
      expect(stage.files.length).toBeGreaterThan(0);
      for (const file of stage.files) expect(file).toMatch(/^(backend\/app|frontend)\//);
    }
  });

  it('gives every project screenshot a distinct, existing file for each theme', () => {
    for (const shot of [...tndShots, ...dataSentryShots, ...flowCastShots, ...campusSignalShots, ...scamuraiiShots, inkshiftShot]) {
      expect(shot.light, shot.alt).not.toBe(shot.dark);
      for (const src of [shot.light, shot.dark]) {
        expect(publicImages, src).toContain(`/public${src}`);
      }
      expect(shot.alt).not.toMatch(/\b(dark|light) mode\b/i);
    }
  });

  it('reports FlowCast errors that are ordered as its metrics say', () => {
    // Error grows with the horizon for the learned models, and DCRNN is lowest at each one.
    const mae = (model: string) => results.find(([m]) => m === model)!.slice(1).map(Number);
    for (const model of ['LightGBM', 'DCRNN']) {
      const row = mae(model);
      for (let i = 1; i < row.length; i++) expect(row[i]!).toBeGreaterThan(row[i - 1]!);
    }
    for (let h = 0; h < 4; h++) {
      const best = Math.min(...results.map(([, ...r]) => Number(r[h])));
      expect(mae('DCRNN')[h]).toBe(best);
    }
  });
});

describe('project order and summaries', () => {
  it('lists each project once, with the tagline its content file uses', () => {
    expect(projectOrder.map((p) => p.id)).toEqual(['tnd', 'datasentry', 'flowcast', 'campussignal', 'scamuraii']);
    expect(projectOrder.map((p) => p.tagline)).toEqual([
      tnd.tagline,
      dataSentry.tagline,
      flowCast.tagline,
      campusSignal.tagline,
      scamuraii.tagline,
    ]);
  });

  it('links each case study to the next project, wrapping at the end', () => {
    expect(projectOrder.map((p) => nextProject(p.id).id)).toEqual(['datasentry', 'flowcast', 'campussignal', 'scamuraii', 'tnd']);
  });

  it('builds a plain-text summary with absolute links and no invented fields', () => {
    const text = projectSummaryText(
      {
        title: flowCast.name,
        summary: flowCast.summary,
        features: flowCastFeatures,
        caseStudy: flowCastPath,
        repo: flowCastRepo,
        demo: flowCast.demo,
      },
      'https://example.test',
    );
    expect(text.split('\n')[0]).toBe('FlowCast');
    expect(text).toContain(`Stack: ${flowCast.stack}`);
    expect(text).toContain('Status: Release v1.0.0');
    expect(text).toContain('Case study: https://example.test/work/flowcast/');
    expect(text).toContain(`Code: ${flowCastRepo}`);
    expect(text).toContain(`Live demo: ${flowCast.demo}`);
    expect(text).toContain(profile.email);
  });
});

describe('approved projects only (owner, 2026-12-11)', () => {
  it('showcases exactly the approved projects (Scamuraii added back the same day)', () => {
    expect(projects.map((p) => p.id)).toEqual(['tnd', 'datasentry', 'flowcast', 'campussignal', 'scamuraii', 'inkshift']);
    expect(resumeProjects.map((p) => p.id)).toEqual(['scamuraii', 'tnd', 'datasentry', 'flowcast', 'campussignal']);
    // The six approved works, and nothing else (owner, 2026-12-22).
    expect(fullProjects.map((p) => p.id).sort()).toEqual(projects.map((p) => p.id).sort());
  });

  it('never mentions an excluded project anywhere in the site', () => {
    for (const [file, text] of Object.entries(sources)) {
      if (/\.test\.tsx?$/.test(file)) continue;
      expect(text, file).not.toMatch(/jal\s*setu|focus\s*cut/i);
    }
  });

  it('gives each work its own catalogue number, and a repository on GitHub', () => {
    expect(projects.map((p) => catalogue[p.id].no)).toEqual(['01', '02', '03', '04', '05', '06']);
    for (const p of projects) expect(p.repo).toMatch(/^https:\/\/github\.com\/lloydaq\//);
  });
});

describe('Scamuraii', () => {
  it('says the AI keys have expired, and points its video only at a file that exists', () => {
    expect(scamuraii.disclaimer).toMatch(/expired/);
    const videos = Object.keys(import.meta.glob('/public/**/*.{mp4,webm}'));
    if (scamuraii.video) expect(videos).toContain(`/public${scamuraii.video}`);
  });

  it('says on the home page that the live site plays ready-made calls', () => {
    const p = projects.find((x) => x.id === 'scamuraii')!;
    expect(p.demo).toBe(scamuraii.site);
    expect(`${catalogue.scamuraii.status} ${catalogue.scamuraii.caveat}`).toMatch(/ready-made/);
    expect(catalogue.scamuraii.caveat).toMatch(/expired on 6 December 2026/);
    expect(catalogue.scamuraii.caveat).toContain('Om Patkar');
  });

  it('says how many teams were shortlisted, and never when', () => {
    for (const [file, text] of Object.entries(sources)) {
      if (/\.test\.tsx?$/.test(file)) continue;
      expect(text, file).not.toMatch(/shortlisted[^.]{0,40}\b(in|on|by|before|during)\b[^.]{0,20}(november|december|week|day)/i);
    }
  });
});

describe('Wall labels', () => {
  it('says beside every work that is not deployed that it is not', () => {
    for (const id of ['tnd', 'datasentry', 'campussignal'] as const) expect(catalogue[id].caveat).toMatch(/not deployed/i);
  });

  it('names a work beside a skill only if the skill is not from the résumé alone', () => {
    const all = skills.flatMap((g) => g.items);
    expect(usedIn(all.find((s) => s.name === 'Java')!)).toEqual([]);
    const ids = (name: string) => usedIn(all.find((s) => s.name === name)!).map((p) => p.id);
    expect(ids('pytest')).toEqual(['tnd', 'datasentry', 'flowcast', 'campussignal']);
    expect(ids('Playwright')).toEqual(['tnd', 'flowcast', 'campussignal']);
    expect(ids('GitHub Actions')).toEqual(['tnd']);
    expect(usedIn(all.find((s) => s.name === 'PyTorch')!).map((p) => p.id)).toEqual(['flowcast']);
    // Nothing in the index goes unexplained.
    for (const s of all) expect(usedIn(s).length > 0 || s.portfolio || s.source === 'resume', s.name).toBe(true);
  });
});

describe('Inkshift', () => {
  it('links the repository and npm package, and claims only the version published on npm', () => {
    expect(inkshiftRepo).toBe('https://github.com/lloydaq/inkshift');
    expect(inkshiftNpm).toBe('https://www.npmjs.com/package/inkshift');
    expect(inkshift.npmVersion).toBe('0.1.0');
    expect(inkshift.status).toContain('not yet on npm');
  });
});
