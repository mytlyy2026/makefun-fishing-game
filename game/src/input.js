// Input: keyboard and mouse together. Hold SPACE (or hold the mouse) to
// charge a cast and to reel; tap to strike at a bite. Arrow keys or A/D
// choose the spot, clicking a spot aims there, S opens the shop.

export function createInput(canvas) {
  const input = {
    held: false,
    pressed: false,
    leftPressed: false,
    rightPressed: false,
    enterPressed: false,
    shopPressed: false,
    mutePressed: false,
    clickedSpot: null,
    clickedShopButton: null,
    mouseX: 0,
    mouseY: 0,
  };
  const down = new Set();

  function press(action) {
    if (action === 'act') { input.held = true; input.pressed = true; }
    if (action === 'left') input.leftPressed = true;
    if (action === 'right') input.rightPressed = true;
    if (action === 'enter') input.enterPressed = true;
    if (action === 'shop') input.shopPressed = true;
    if (action === 'mute') input.mutePressed = true;
  }

  function keyAction(code) {
    if (code === 'Space' || code === 'KeyJ') return 'act';
    if (code === 'ArrowLeft' || code === 'KeyA') return 'left';
    if (code === 'ArrowRight' || code === 'KeyD') return 'right';
    if (code === 'Enter') return 'enter';
    if (code === 'KeyS' || code === 'KeyB') return 'shop';
    if (code === 'KeyM') return 'mute';
    return null;
  }

  addEventListener('keydown', (e) => {
    const action = keyAction(e.code);
    if (!action) return;
    e.preventDefault();
    if (!down.has(e.code)) press(action);
    down.add(e.code);
    if (action === 'act') input.held = true;
  });
  addEventListener('keyup', (e) => {
    down.delete(e.code);
    if (keyAction(e.code) === 'act' && ![...down].some((c) => keyAction(c) === 'act')) input.held = false;
  });

  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    input.mouseX = p.x; input.mouseY = p.y;
    input.clickedShopButton = shopButtonAt(p.x, p.y);
    input.clickedSpot = spotIndexAt(p.x, p.y);
    if (!input.clickedShopButton) press('act');
  });
  canvas.addEventListener('pointerup', () => { input.held = false; });
  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    input.mouseX = p.x; input.mouseY = p.y;
  });

  return input;
}

// Click targets, shared with the renderer so what you see is what you click.
export const SHOP_BUTTONS = [
  { id: 'sell', x: 968, y: 560, w: 132, h: 34, label: 'Sell all fish' },
  { id: 'rod', x: 1112, y: 560, w: 150, h: 34, label: 'Buy next rod' },
  { id: 'bait1', x: 968, y: 604, w: 94, h: 30, label: 'Worms' },
  { id: 'bait2', x: 1070, y: 604, w: 94, h: 30, label: 'Corn $15' },
  { id: 'bait3', x: 1172, y: 604, w: 90, h: 30, label: 'Lure $35' },
];

export function shopButtonAt(x, y) {
  for (const b of SHOP_BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

export function spotIndexAt(x, y) {
  if (y < 200 || y > 340) return null;
  if (x > 350 && x < 540) return 0;
  if (x > 560 && x < 760) return 1;
  if (x > 790 && x < 950) return 2;
  return null;
}

export function clearFrameInput(input) {
  input.pressed = false;
  input.leftPressed = false;
  input.rightPressed = false;
  input.enterPressed = false;
  input.shopPressed = false;
  input.mutePressed = false;
  input.clickedSpot = null;
  input.clickedShopButton = null;
}
