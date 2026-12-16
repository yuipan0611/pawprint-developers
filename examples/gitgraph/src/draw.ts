// Adapted from the public Pawprint GitGraph v0.1.1. Only calculated
// geometry and palette constants enter SVG. Labels are set via textContent.
import * as GG from './graph.ts';
const round = (n: number) => Math.round(n * 100) / 100;
const PAW_FILL = 'M-11 9C-15 5-16-6-10.5-11.5C-6-16 6-16 10.5-11.5C16-6 15 5 11 9L11 16L-11 16Z';
const PAW_LINE = 'M-11 9C-15 5-16-6-10.5-11.5C-6-16 6-16 10.5-11.5C16-6 15 5 11 9';
const PADS =
  '<ellipse cx="-8" cy="-5.5" rx="2.3" ry="2.9"/><ellipse cx="-3" cy="-9.6" rx="2.4" ry="3"/>' +
  '<ellipse cx="3" cy="-9.6" rx="2.4" ry="3"/><ellipse cx="8" cy="-5.5" rx="2.3" ry="2.9"/>' +
  '<path d="M0 -2.6C3.6 -2.6 6.4 1 6.2 3.6C6 6.4 2.6 6 0 6C-2.6 6 -6 6.4 -6.2 3.6C-6.4 1 -3.6 -2.6 0 -2.6Z"/>';

/**
 * The graph's SVG content: links, arms with their coats and markings, commit dots and paws.
 * `path` highlights one path and dims the rest; `row` marks one commit. A dense graph is drawn
 * flat: no grain, no pencil wobble, smaller dots. Coats and markings stay the same.
 */
export function graphMarkup(
  graph: GG.GitLayout,
  options: {
    path?: number;
    row?: number;
    dense?: boolean;
  } = {},
): string {
  const { path: selectedPath, row: selectedRow, dense = false } = options;

  const dim = (pathIndex: number) => (selectedPath !== undefined && selectedPath !== pathIndex ? ' dim' : '');

  const parts: string[] = ['<g class="links">'];
  for (const link of graph.links) {
    const lit = selectedPath === undefined || link.paths.includes(selectedPath);
    parts.push(`<path class="link${lit ? '' : ' dim'}" d="${GG.linkPath(link, graph)}"/>`);
  }
  parts.push('</g><g class="arms">');
  for (const path of graph.paths) {
    const coat = GG.COATS[path.coat];
    const { top, bottom } = GG.armSpan(path, graph);
    const x = GG.colX(path.col) - GG.ARM_W / 2;
    const rect = `x="${x}" y="${top}" width="${GG.ARM_W}" height="${bottom - top}" rx="${GG.ARM_W / 2}"`;
    parts.push(`<g class="arm${dim(path.index)}" data-path="${path.index}" data-coat="${coat.id}">`);
    parts.push(`<clipPath id="pbg-clip-${path.index}"><rect ${rect}/></clipPath>`);
    parts.push(`<g clip-path="url(#pbg-clip-${path.index})"><rect ${rect} fill="${coat.base}"/>`);
    if (coat.id === 'tuxedo') {
      parts.push(
        `<ellipse cx="${GG.colX(path.col)}" cy="${top + 14}" rx="${GG.ARM_W * 0.8}" ry="20" fill="${coat.marks[0]}"/>`,
      );
    }
    for (const { segment, top: segmentTop } of GG.armSegments(path, graph)) {
      for (const mark of GG.segmentMarks(path.coat, path.key, segment)) {
        const cx = round(GG.colX(path.col) + mark.x);
        const cy = round(segmentTop + mark.y);
        const turn = mark.angle ? ` transform="rotate(${mark.angle} ${cx} ${cy})"` : '';
        parts.push(
          mark.kind === 'stripe'
            ? `<rect data-seg="${segment}" x="${round(cx - mark.w / 2)}" y="${round(cy - mark.h / 2)}" width="${round(mark.w)}" height="${round(mark.h)}" rx="${round(mark.h / 2)}" fill="${mark.color}"${turn}/>`
            : `<ellipse data-seg="${segment}" cx="${cx}" cy="${cy}" rx="${round(mark.w / 2)}" ry="${round(mark.h / 2)}" fill="${mark.color}"${turn}/>`,
        );
      }
    }
    parts.push(`</g><rect class="line" ${rect}/></g>`);
  }
  parts.push('</g><g class="dots">');
  graph.cells.forEach((cell, row) => {
    const on = row === selectedRow ? ' on' : '';
    parts.push(
      `<circle class="dot${dim(cell.path)}${on}" data-row="${row}" cx="${GG.colX(cell.col)}" cy="${GG.rowY(row)}" r="${on ? 6 : dense ? 3.6 : 4.6}"/>`,
    );
  });
  parts.push('</g><g class="paws">');
  for (const path of graph.paths) {
    const coat = GG.COATS[path.coat];
    const on = selectedPath === path.index;
    parts.push(
      `<g class="paw${dim(path.index)}${on ? ' on' : ''}" data-path="${path.index}" transform="translate(${GG.colX(path.col)} ${GG.pawY(path.rows[0])})">` +
        `<path d="${PAW_FILL}" fill="${coat.paw}"/>` +
        `<path class="line" d="${PAW_LINE}"/>` +
        `<g fill="${coat.pads}">${PADS}</g>` +
        (on ? '<circle class="ring" r="18.5"/>' : '') +
        `</g>`,
    );
  }
  parts.push('</g>');
  return parts.join('');
}
