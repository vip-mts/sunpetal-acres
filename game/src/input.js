// Sunpetal Acres — input: mouse on the garden canvas, keyboard shortcuts.
// Converts a click into the tool action for the bed under the cursor.
import { CROP_ORDER } from './crops.js';
import { bedAtPoint } from './render.js';

/**
 * Wire up the canvas and the keyboard.
 * `actions` carries one callback per thing the player can do:
 * useTool(bedIndex), selectTool(name), selectSeed(id), endDay(),
 * toggleSound(), toggleHelp(), restart().
 */
export function bindInput(canvas, state, actions) {
  let hoverBed = -1;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    hoverBed = bedAtPoint(point.x, point.y);
    canvas.style.cursor = hoverBed >= 0 ? 'pointer' : 'crosshair';
  });
  canvas.addEventListener('mouseleave', () => { hoverBed = -1; });
  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(event);
    const bed = bedAtPoint(point.x, point.y);
    if (bed >= 0) actions.useTool(bed);
  });

  document.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '5') {
      actions.selectSeed(CROP_ORDER[Number(key) - 1]);
    } else if (key === 'w') {
      actions.selectTool('can');
    } else if (key === 't') {
      actions.selectTool('trowel');
    } else if (key === 'b') {
      actions.selectTool('basket');
    } else if (key === ' ') {
      event.preventDefault();
      actions.endDay();
    } else if (key === 'm') {
      actions.toggleSound();
    } else if (key === 'h') {
      actions.toggleHelp();
    } else if (key === 'r' && state.gameOver) {
      actions.restart();
    } else if (key === 'escape') {
      actions.closeHelp();
    }
  });

  return {
    getHoverBed() { return hoverBed; },
  };
}
