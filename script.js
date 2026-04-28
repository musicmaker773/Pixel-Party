const currentPath = window.location.pathname.split("/").pop() || "index.html";

document.querySelectorAll("[data-nav-link]").forEach((link) => {
  const target = link.getAttribute("href");
  if (target === currentPath || (currentPath === "" && target === "index.html")) {
    link.setAttribute("aria-current", "page");
  } else {
    link.removeAttribute("aria-current");
  }
});

const navToggle = document.querySelector("[data-nav-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && revealItems.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -60px 0px",
    }
  );

  revealItems.forEach((item, index) => {
    item.style.setProperty("--delay", `${index * 80}ms`);
    observer.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll("[data-game-thumb]").forEach((canvas) => {
  if (!(canvas instanceof HTMLCanvasElement)) return;
  const kind = canvas.dataset.gameThumb || "";
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const px = 6;

  const fill = (x, y, ww, hh, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, ww, hh);
  };

  const rect = (x, y, ww, hh, c) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, ww - 2, hh - 2);
  };

  const glow = (c) => {
    ctx.shadowColor = c;
    ctx.shadowBlur = 18;
  };

  const noGlow = () => {
    ctx.shadowBlur = 0;
  };

  // Background
  fill(0, 0, w, h, "rgba(3,5,4,0.95)");
  ctx.globalAlpha = 0.9;
  for (let y = 0; y < h; y += 12) fill(0, y, w, 1, "rgba(134,255,155,0.06)");
  ctx.globalAlpha = 1;

  // Tiny star pixels
  for (let i = 0; i < 70; i += 1) {
    const x = Math.floor(Math.random() * (w / px)) * px;
    const y = Math.floor(Math.random() * (h / px)) * px;
    fill(x, y, px, px, Math.random() < 0.9 ? "rgba(134,255,155,0.08)" : "rgba(234,255,243,0.08)");
  }

  const frameX = 18;
  const frameY = 18;
  const frameW = w - 36;
  const frameH = h - 36;

  glow("rgba(134,255,155,0.22)");
  rect(frameX, frameY, frameW, frameH, "rgba(134,255,155,0.35)");
  noGlow();

  if (kind === "tetris") {
    // Playfield box
    const boardW = Math.floor(frameW * 0.42);
    const boardH = Math.floor(frameH * 0.8);
    const bx = frameX + 18;
    const by = frameY + 18;
    fill(bx, by, boardW, boardH, "rgba(5,8,7,0.75)");
    rect(bx, by, boardW, boardH, "rgba(134,255,155,0.28)");

    // Blocks
    const colors = ["#86ff9b", "#4cff8c", "#1eff6e", "#eafff3", "#ff4d6d", "#67ffcf", "#b7ff7a"];
    const cell = Math.floor(boardW / 10);
    for (let i = 0; i < 28; i += 1) {
      const x = bx + Math.floor(Math.random() * 10) * cell;
      const y = by + Math.floor(Math.random() * 18) * cell;
      fill(x + 2, y + 2, cell - 4, cell - 4, colors[i % colors.length]);
    }

    // Side mini panels
    const sx = bx + boardW + 18;
    const sw = frameX + frameW - sx - 18;
    fill(sx, by, sw, 70, "rgba(5,8,7,0.6)");
    rect(sx, by, sw, 70, "rgba(134,255,155,0.22)");
    fill(sx, by + 88, sw, 96, "rgba(5,8,7,0.6)");
    rect(sx, by + 88, sw, 96, "rgba(134,255,155,0.22)");

    glow("rgba(134,255,155,0.18)");
    fill(sx + 18, by + 22, 12, 12, "rgba(134,255,155,0.6)");
    fill(sx + 40, by + 22, 12, 12, "rgba(134,255,155,0.32)");
    fill(sx + 18, by + 110, sw - 36, 10, "rgba(134,255,155,0.18)");
    noGlow();
  } else if (kind === "snake") {
    const size = Math.floor(Math.min(frameW, frameH) * 0.78);
    const bx = frameX + Math.floor((frameW - size) / 2);
    const by = frameY + Math.floor((frameH - size) / 2);
    fill(bx, by, size, size, "rgba(5,8,7,0.72)");
    rect(bx, by, size, size, "rgba(134,255,155,0.28)");

    const cell = Math.floor(size / 12);
    ctx.globalAlpha = 0.8;
    for (let i = 1; i < 12; i += 1) {
      fill(bx + i * cell, by, 1, size, "rgba(134,255,155,0.05)");
      fill(bx, by + i * cell, size, 1, "rgba(134,255,155,0.05)");
    }
    ctx.globalAlpha = 1;

    // Snake body
    const segments = [
      { x: 8, y: 6 },
      { x: 7, y: 6 },
      { x: 6, y: 6 },
      { x: 5, y: 6 },
      { x: 5, y: 7 },
      { x: 5, y: 8 },
      { x: 6, y: 8 },
    ];
    glow("rgba(134,255,155,0.18)");
    segments.forEach((s, idx) => {
      const c = idx === 0 ? "#eafff3" : "#86ff9b";
      fill(bx + s.x * cell + 3, by + s.y * cell + 3, cell - 6, cell - 6, c);
    });
    noGlow();

    // Apple
    glow("rgba(255,77,109,0.18)");
    fill(bx + 9 * cell + 4, by + 8 * cell + 4, cell - 8, cell - 8, "#ff4d6d");
    noGlow();
  } else if (kind === "2048") {
    const pad = 18;
    const bx = frameX + pad;
    const by = frameY + pad;
    const size = Math.min(frameW, frameH) - pad * 2;
    fill(bx, by, size, size, "rgba(5,8,7,0.72)");
    rect(bx, by, size, size, "rgba(134,255,155,0.28)");

    const gap = 10;
    const cell = Math.floor((size - gap * 3) / 4);
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 4; x += 1) {
        fill(
          bx + x * (cell + gap),
          by + y * (cell + gap),
          cell,
          cell,
          "rgba(10,16,13,0.55)"
        );
      }
    }

    const tilesToDraw = [
      { x: 0, y: 0, v: 2, c: "rgba(234,255,243,0.08)" },
      { x: 1, y: 0, v: 4, c: "rgba(234,255,243,0.1)" },
      { x: 2, y: 1, v: 16, c: "rgba(134,255,155,0.14)" },
      { x: 3, y: 2, v: 64, c: "rgba(76,255,140,0.16)" },
      { x: 2, y: 3, v: 128, c: "rgba(30,255,110,0.18)" },
    ];
    glow("rgba(134,255,155,0.14)");
    tilesToDraw.forEach((t) => {
      fill(
        bx + t.x * (cell + gap) + 2,
        by + t.y * (cell + gap) + 2,
        cell - 4,
        cell - 4,
        t.c
      );
      fill(
        bx + t.x * (cell + gap) + Math.floor(cell * 0.18),
        by + t.y * (cell + gap) + Math.floor(cell * 0.18),
        Math.floor(cell * 0.12),
        Math.floor(cell * 0.12),
        "rgba(134,255,155,0.22)"
      );
    });
    noGlow();
  }
});

const skyCanvas = document.querySelector("[data-pixel-sky]");

if (skyCanvas instanceof HTMLCanvasElement) {
  const ctx = skyCanvas.getContext("2d");

  if (ctx) {
    const pixels = [];
    let lastTime = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const makePixel = () => {
      const size = Math.random() < 0.75 ? 2 : 3;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.035,
        vy: 0.04 + Math.random() * 0.12,
        size,
        hue: Math.random() < 0.92 ? "green" : "danger",
        life: 1200 + Math.random() * 1800,
      };
    };

    const resize = () => {
      dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      width = Math.floor(window.innerWidth);
      height = Math.floor(window.innerHeight);
      skyCanvas.width = Math.floor(width * dpr);
      skyCanvas.height = Math.floor(height * dpr);
      skyCanvas.style.width = `${width}px`;
      skyCanvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.floor((width * height) / 26000);
      while (pixels.length < targetCount) pixels.push(makePixel());
      while (pixels.length > targetCount) pixels.pop();
    };

    const draw = (time) => {
      const dt = Math.min(34, time - lastTime || 16);
      lastTime = time;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < pixels.length; i += 1) {
        const p = pixels[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.y > height + 20 || p.x < -20 || p.x > width + 20 || p.life <= 0) {
          pixels[i] = makePixel();
          pixels[i].y = -10;
          continue;
        }

        ctx.fillStyle = p.hue === "danger" ? "rgba(255,77,109,0.22)" : "rgba(134,255,155,0.14)";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }

      ctx.globalCompositeOperation = "source-over";
      requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    requestAnimationFrame(draw);
  }
}

const snakeCanvas = document.querySelector("[data-snake-canvas]");

if (snakeCanvas instanceof HTMLCanvasElement) {
  const ctx = snakeCanvas.getContext("2d");
  const scoreOutput = document.querySelector("[data-snake-score]");
  const statusOutput = document.querySelector("[data-snake-status]");
  const overlay = document.querySelector("[data-snake-overlay]");
  const overlayText = document.querySelector("[data-snake-overlay-text]");
  const restartButtons = document.querySelectorAll("[data-snake-restart]");
  const startButton = document.querySelector("[data-snake-start]");

  if (ctx && scoreOutput && statusOutput && overlay && overlayText) {
    const gridSize = 20;
    const tileSize = snakeCanvas.width / gridSize;
    const tickRate = 110;

    let snake = [];
    let direction = { x: 1, y: 0 };
    let queuedDirection = { x: 1, y: 0 };
    let apple = { x: 0, y: 0 };
    let score = 0;
    let hasStarted = false;
    let isGameOver = false;
    let lastTick = 0;

    const randomCell = () => ({
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    });

    const positionsMatch = (a, b) => a.x === b.x && a.y === b.y;

    const spawnApple = () => {
      let nextApple = randomCell();

      while (snake.some((segment) => positionsMatch(segment, nextApple))) {
        nextApple = randomCell();
      }

      apple = nextApple;
    };

    const updateHud = () => {
      scoreOutput.textContent = `${score} ${score === 1 ? "apple" : "apples"}`;
      statusOutput.textContent = isGameOver
        ? "Run over"
        : hasStarted
          ? "Live run"
          : "Waiting";
    };

    const showOverlay = (message, buttonLabel) => {
      overlay.hidden = false;
      overlayText.textContent = message;
      restartButtons.forEach((button) => {
        button.textContent = buttonLabel;
      });
    };

    const hideOverlay = () => {
      overlay.hidden = true;
    };

    const startGame = () => {
      if (isGameOver) {
        return;
      }

      hasStarted = true;
      updateHud();
      hideOverlay();
    };

    const resetGame = () => {
      snake = [
        { x: 8, y: 10 },
        { x: 7, y: 10 },
        { x: 6, y: 10 },
      ];
      direction = { x: 1, y: 0 };
      queuedDirection = { x: 1, y: 0 };
      score = 0;
      hasStarted = false;
      isGameOver = false;
      lastTick = 0;
      spawnApple();
      updateHud();
      showOverlay("Press an arrow key or WASD to begin.", "Start game");
      draw();
    };

    const endGame = () => {
      isGameOver = true;
      updateHud();
      showOverlay(`Game over. You ate ${score} ${score === 1 ? "apple" : "apples"}.`, "Try again");
    };

    const queueDirection = (nextDirection) => {
      if (nextDirection.x === -direction.x && nextDirection.y === -direction.y) {
        return;
      }

      queuedDirection = nextDirection;
    };

    const drawCell = (x, y, color, inset = 2) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        x * tileSize + inset,
        y * tileSize + inset,
        tileSize - inset * 2,
        tileSize - inset * 2
      );
    };

    const draw = () => {
      ctx.clearRect(0, 0, snakeCanvas.width, snakeCanvas.height);

      ctx.fillStyle = "#060907";
      ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

      ctx.strokeStyle = "rgba(134, 255, 155, 0.14)";
      ctx.lineWidth = 1;

      for (let i = 0; i <= gridSize; i += 1) {
        const offset = i * tileSize;
        ctx.beginPath();
        ctx.moveTo(offset, 0);
        ctx.lineTo(offset, snakeCanvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, offset);
        ctx.lineTo(snakeCanvas.width, offset);
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(134, 255, 155, 0.55)";
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, snakeCanvas.width - 3, snakeCanvas.height - 3);

      drawCell(apple.x, apple.y, "#ff5c5c", 3);

      snake.forEach((segment, index) => {
        const color = index === 0 ? "#eafff3" : "#86ff9b";
        drawCell(segment.x, segment.y, color, 2);
      });
    };

    const tick = (timestamp) => {
      if (!hasStarted || isGameOver) {
        draw();
        requestAnimationFrame(tick);
        return;
      }

      if (timestamp - lastTick < tickRate) {
        requestAnimationFrame(tick);
        return;
      }

      lastTick = timestamp;
      direction = queuedDirection;

      const nextHead = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y,
      };

      const hitWall =
        nextHead.x < 0 ||
        nextHead.x >= gridSize ||
        nextHead.y < 0 ||
        nextHead.y >= gridSize;

      const bodyToCheck = positionsMatch(nextHead, apple) ? snake : snake.slice(0, -1);
      const hitSelf = bodyToCheck.some((segment) => positionsMatch(segment, nextHead));

      if (hitWall || hitSelf) {
        endGame();
        draw();
        requestAnimationFrame(tick);
        return;
      }

      snake.unshift(nextHead);

      if (positionsMatch(nextHead, apple)) {
        score += 1;
        spawnApple();
      } else {
        snake.pop();
      }

      updateHud();
      draw();
      requestAnimationFrame(tick);
    };

    document.addEventListener("keydown", (event) => {
      const movementMap = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },
        w: { x: 0, y: -1 },
        s: { x: 0, y: 1 },
        a: { x: -1, y: 0 },
        d: { x: 1, y: 0 },
        W: { x: 0, y: -1 },
        S: { x: 0, y: 1 },
        A: { x: -1, y: 0 },
        D: { x: 1, y: 0 },
      };

      const nextDirection = movementMap[event.key];

      if (!nextDirection) {
        return;
      }

      event.preventDefault();

      if (isGameOver) {
        return;
      }

      if (!hasStarted) {
        startGame();
      }

      queueDirection(nextDirection);
    });

    restartButtons.forEach((button) => {
      button.addEventListener("click", () => {
        resetGame();
      });
    });

    if (startButton instanceof HTMLButtonElement) {
      startButton.addEventListener("click", () => {
        resetGame();
        startGame();
      });
    }

    resetGame();
    requestAnimationFrame(tick);
  }
}

const tetrisCanvas = document.querySelector("[data-tetris-canvas]");

if (tetrisCanvas instanceof HTMLCanvasElement) {
  const ctx = tetrisCanvas.getContext("2d");
  const previewCanvas = document.querySelector("[data-tetris-preview]");
  const previewCtx = previewCanvas instanceof HTMLCanvasElement ? previewCanvas.getContext("2d") : null;

  const scoreEl = document.querySelector("[data-tetris-score]");
  const linesEl = document.querySelector("[data-tetris-lines]");
  const levelEl = document.querySelector("[data-tetris-level]");
  const statusEl = document.querySelector("[data-tetris-status]");

  const overlay = document.querySelector("[data-tetris-overlay]");
  const overlayText = document.querySelector("[data-tetris-overlay-text]");
  const startBtn = document.querySelector("[data-tetris-start]");
  const pauseBtn = document.querySelector("[data-tetris-pause]");
  const restartBtn = document.querySelector("[data-tetris-restart]");

  if (ctx && scoreEl && linesEl && levelEl && statusEl && overlay && overlayText) {
    const COLS = 10;
    const ROWS = 20;
    const BLOCK = Math.floor(tetrisCanvas.width / COLS);

    const COLORS = {
      I: "#86ff9b",
      O: "#eafff3",
      T: "#4cff8c",
      S: "#1eff6e",
      Z: "#ff4d6d",
      J: "#67ffcf",
      L: "#b7ff7a",
      GHOST: "rgba(134,255,155,0.18)",
      GRID: "rgba(134,255,155,0.12)",
      BORDER: "rgba(134,255,155,0.55)",
      BG: "rgba(3,5,4,0.9)",
    };

    const SHAPES = {
      I: [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      O: [
        [1, 1],
        [1, 1],
      ],
      T: [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0],
      ],
      S: [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0],
      ],
      Z: [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0],
      ],
      J: [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      ],
      L: [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0],
      ],
    };

    const makeBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(""));

    const cloneMatrix = (m) => m.map((row) => row.slice());

    const rotateCW = (m) => {
      const n = m.length;
      const res = Array.from({ length: n }, () => Array(n).fill(0));
      for (let y = 0; y < n; y += 1) {
        for (let x = 0; x < n; x += 1) {
          res[x][n - 1 - y] = m[y][x];
        }
      }
      return res;
    };

    const fits = (board, piece, ox, oy, shape) => {
      for (let y = 0; y < shape.length; y += 1) {
        for (let x = 0; x < shape[y].length; x += 1) {
          if (!shape[y][x]) continue;
          const px = ox + x;
          const py = oy + y;
          if (px < 0 || px >= COLS || py >= ROWS) return false;
          if (py >= 0 && board[py][px]) return false;
        }
      }
      return true;
    };

    const stamp = (board, piece) => {
      let placedAboveTop = false;
      for (let y = 0; y < piece.shape.length; y += 1) {
        for (let x = 0; x < piece.shape[y].length; x += 1) {
          if (!piece.shape[y][x]) continue;
          const px = piece.x + x;
          const py = piece.y + y;
          if (py < 0) {
            placedAboveTop = true;
          }
          if (py >= 0 && py < ROWS && px >= 0 && px < COLS) {
            board[py][px] = piece.type;
          }
        }
      }
      return placedAboveTop;
    };

    const findFullRows = (board) => {
      const rows = [];
      for (let y = 0; y < ROWS; y += 1) {
        if (board[y].every(Boolean)) rows.push(y);
      }
      return rows;
    };

    const applyRowClears = (board, rows) => {
      let cleared = 0;
      for (let i = rows.length - 1; i >= 0; i -= 1) {
        const y = rows[i];
        board.splice(y, 1);
        board.unshift(Array(COLS).fill(""));
        cleared += 1;
      }
      return cleared;
    };

    const BAG = ["I", "O", "T", "S", "Z", "J", "L"];
    let bag = [];

    const nextFromBag = () => {
      if (bag.length === 0) {
        bag = BAG.slice();
        for (let i = bag.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
      }
      return bag.pop();
    };

    const makePiece = (type) => {
      const shape = cloneMatrix(SHAPES[type]);
      const spawnX = Math.floor((COLS - shape[0].length) / 2);
      return { type, shape, x: spawnX, y: -2 };
    };

    let board = makeBoard();
    let current = makePiece("T");
    let next = makePiece(nextFromBag());
    let running = false;
    let paused = false;
    let gameOver = false;
    let clearingRows = [];
    let clearStartTime = 0;
    let score = 0;
    let lines = 0;
    let level = 1;
    let lastDrop = 0;
    const clearDurationMs = 260;
    const stageWrap =
      tetrisCanvas instanceof HTMLCanvasElement ? tetrisCanvas.closest(".tetris-stage-wrap") : null;

    const dropInterval = () => Math.max(95, 650 - (level - 1) * 55);

    const updateHud = () => {
      scoreEl.textContent = String(score);
      linesEl.textContent = String(lines);
      levelEl.textContent = String(level);
      statusEl.textContent = gameOver ? "Game over" : paused ? "Paused" : running ? "Running" : "Ready";
    };

    const showOverlay = (message) => {
      overlay.hidden = false;
      overlayText.textContent = message;
    };

    const hideOverlay = () => {
      overlay.hidden = true;
    };

    const setStartWrapVisible = (visible) => {
      if (!(overlay instanceof HTMLElement)) return;
      const startWrap = overlay.querySelector("[data-tetris-start-wrap]");
      if (startWrap instanceof HTMLElement) {
        startWrap.hidden = !visible;
      }
    };

    const setStartButtonLabel = (label) => {
      if (startBtn instanceof HTMLButtonElement) {
        startBtn.textContent = label;
      }
    };

    const reset = () => {
      board = makeBoard();
      bag = [];
      current = makePiece(nextFromBag());
      next = makePiece(nextFromBag());
      running = false;
      paused = false;
      gameOver = false;
      clearingRows = [];
      clearStartTime = 0;
      score = 0;
      lines = 0;
      level = 1;
      lastDrop = 0;
      updateHud();
      showOverlay("Press Start to begin.");
      setStartWrapVisible(true);
      setStartButtonLabel("Start");
      draw();
      drawPreview();
    };

    const hardDrop = () => {
      if (!running || paused || gameOver || clearingRows.length > 0) return;
      while (fits(board, current, current.x, current.y + 1, current.shape)) {
        current.y += 1;
        score += 1;
      }
      lockPiece();
    };

    const startLineClear = (rows) => {
      clearingRows = rows.slice().sort((a, b) => a - b);
      clearStartTime = performance.now();
      if (stageWrap instanceof HTMLElement) {
        stageWrap.classList.remove("shake");
        void stageWrap.offsetWidth;
        stageWrap.classList.add("shake");
      }
    };

    const scoreForClears = (clearedCount) => {
      const table = [0, 100, 300, 500, 800];
      return (table[clearedCount] || 0) * level;
    };

    const finishLineClear = () => {
      const clearedCount = applyRowClears(board, clearingRows);
      clearingRows = [];
      clearStartTime = 0;

      if (clearedCount > 0) {
        score += scoreForClears(clearedCount);
        lines += clearedCount;
        level = Math.floor(lines / 10) + 1;
      }

      current = next;
      next = makePiece(nextFromBag());
      drawPreview();

      if (!fits(board, current, current.x, current.y, current.shape)) {
        gameOver = true;
        running = false;
        paused = false;
        updateHud();
        showOverlay("Game over. Restart?");
        setStartWrapVisible(true);
        setStartButtonLabel("Restart");
        if (pauseBtn instanceof HTMLButtonElement) pauseBtn.textContent = "Pause";
      }
    };

    const lockPiece = () => {
      const toppedOut = stamp(board, current);
      if (toppedOut) {
        gameOver = true;
        running = false;
        paused = false;
        clearingRows = [];
        clearStartTime = 0;
        updateHud();
        showOverlay("Game over. You topped out.");
        setStartWrapVisible(true);
        setStartButtonLabel("Restart");
        if (pauseBtn instanceof HTMLButtonElement) pauseBtn.textContent = "Pause";
        draw();
        return;
      }
      const fullRows = findFullRows(board);
      if (fullRows.length > 0) {
        startLineClear(fullRows);
        updateHud();
        draw();
        return;
      }

      current = next;
      next = makePiece(nextFromBag());
      drawPreview();
      if (!fits(board, current, current.x, current.y, current.shape)) {
        gameOver = true;
        running = false;
        paused = false;
        updateHud();
        showOverlay("Game over. Restart?");
        setStartWrapVisible(true);
        setStartButtonLabel("Restart");
        if (pauseBtn instanceof HTMLButtonElement) pauseBtn.textContent = "Pause";
      }
    };

    const move = (dx, dy) => {
      if (!running || paused || gameOver || clearingRows.length > 0) return;
      if (fits(board, current, current.x + dx, current.y + dy, current.shape)) {
        current.x += dx;
        current.y += dy;
        draw();
      } else if (dy === 1) {
        lockPiece();
        updateHud();
        draw();
      }
    };

    const rotate = () => {
      if (!running || paused || gameOver || clearingRows.length > 0) return;
      const rotated = rotateCW(current.shape);
      const kicks = [0, -1, 1, -2, 2];
      for (let i = 0; i < kicks.length; i += 1) {
        const k = kicks[i];
        if (fits(board, current, current.x + k, current.y, rotated)) {
          current.shape = rotated;
          current.x += k;
          draw();
          return;
        }
      }
    };

    const ghostY = () => {
      let y = current.y;
      while (fits(board, current, current.x, y + 1, current.shape)) y += 1;
      return y;
    };

    const drawCell = (x, y, fill, inset = 1) => {
      ctx.fillStyle = fill;
      ctx.fillRect(x * BLOCK + inset, y * BLOCK + inset, BLOCK - inset * 2, BLOCK - inset * 2);
    };

    const drawGrid = () => {
      ctx.strokeStyle = COLORS.GRID;
      ctx.lineWidth = 1;
      for (let x = 0; x <= COLS; x += 1) {
        ctx.beginPath();
        ctx.moveTo(x * BLOCK + 0.5, 0);
        ctx.lineTo(x * BLOCK + 0.5, ROWS * BLOCK);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y += 1) {
        ctx.beginPath();
        ctx.moveTo(0, y * BLOCK + 0.5);
        ctx.lineTo(COLS * BLOCK, y * BLOCK + 0.5);
        ctx.stroke();
      }
      ctx.strokeStyle = COLORS.BORDER;
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, COLS * BLOCK - 3, ROWS * BLOCK - 3);
    };

    const draw = () => {
      ctx.clearRect(0, 0, tetrisCanvas.width, tetrisCanvas.height);
      ctx.fillStyle = COLORS.BG;
      ctx.fillRect(0, 0, tetrisCanvas.width, tetrisCanvas.height);

      drawGrid();

      for (let y = 0; y < ROWS; y += 1) {
        for (let x = 0; x < COLS; x += 1) {
          const v = board[y][x];
          if (v) drawCell(x, y, COLORS[v] || COLORS.I, 2);
        }
      }

      if (clearingRows.length > 0) {
        const now = performance.now();
        const p = Math.min(1, Math.max(0, (now - clearStartTime) / clearDurationMs));
        const pulse = 0.35 + 0.65 * Math.sin(p * Math.PI * 4);
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (let i = 0; i < clearingRows.length; i += 1) {
          const ry = clearingRows[i];
          for (let x = 0; x < COLS; x += 1) {
            const a = (x % 2 === 0 ? 0.2 : 0.34) + pulse * 0.22;
            ctx.fillStyle = x % 3 === 0 ? `rgba(234,255,243,${a})` : `rgba(134,255,155,${a})`;
            ctx.fillRect(x * BLOCK + 2, ry * BLOCK + 2, BLOCK - 4, BLOCK - 4);
          }
          ctx.fillStyle = `rgba(134,255,155,${0.08 + (1 - p) * 0.22})`;
          ctx.fillRect(0, ry * BLOCK, COLS * BLOCK, BLOCK);
        }
        ctx.restore();
      }

      if (!running) return;

      const gy = ghostY();
      for (let y = 0; y < current.shape.length; y += 1) {
        for (let x = 0; x < current.shape[y].length; x += 1) {
          if (!current.shape[y][x]) continue;
          const px = current.x + x;
          const py = gy + y;
          if (py >= 0) drawCell(px, py, COLORS.GHOST, 2);
        }
      }

      for (let y = 0; y < current.shape.length; y += 1) {
        for (let x = 0; x < current.shape[y].length; x += 1) {
          if (!current.shape[y][x]) continue;
          const px = current.x + x;
          const py = current.y + y;
          if (py >= 0) drawCell(px, py, COLORS[current.type] || COLORS.I, 2);
        }
      }
    };

    const drawPreview = () => {
      if (!previewCtx || !(previewCanvas instanceof HTMLCanvasElement)) return;
      const size = previewCanvas.width;
      previewCtx.clearRect(0, 0, size, size);
      previewCtx.fillStyle = "rgba(3,5,4,0.9)";
      previewCtx.fillRect(0, 0, size, size);

      const shape = next.shape;
      const cell = Math.floor(size / 6);
      const offsetX = Math.floor((size - shape[0].length * cell) / 2);
      const offsetY = Math.floor((size - shape.length * cell) / 2);
      for (let y = 0; y < shape.length; y += 1) {
        for (let x = 0; x < shape[y].length; x += 1) {
          if (!shape[y][x]) continue;
          previewCtx.fillStyle = COLORS[next.type] || COLORS.I;
          previewCtx.fillRect(offsetX + x * cell + 2, offsetY + y * cell + 2, cell - 4, cell - 4);
        }
      }
    };

    const start = () => {
      running = true;
      paused = false;
      hideOverlay();
      setStartWrapVisible(true);
      if (pauseBtn instanceof HTMLButtonElement) pauseBtn.textContent = "Pause";
      updateHud();
      draw();
    };

    const startOrRestart = () => {
      if (gameOver) {
        reset();
      }
      start();
    };

    const togglePause = () => {
      if (!running || gameOver) return;
      paused = !paused;
      updateHud();
      if (pauseBtn instanceof HTMLButtonElement) pauseBtn.textContent = paused ? "Resume" : "Pause";
      if (paused) {
        showOverlay("Paused. Press P to resume.");
        setStartWrapVisible(false);
      } else {
        hideOverlay();
        setStartWrapVisible(true);
      }
    };

    const loop = (time) => {
      if (clearingRows.length > 0) {
        if (time - clearStartTime >= clearDurationMs) {
          finishLineClear();
          updateHud();
        }
        draw();
        requestAnimationFrame(loop);
        return;
      }

      if (!running || paused || gameOver) {
        requestAnimationFrame(loop);
        return;
      }

      if (time - lastDrop >= dropInterval()) {
        lastDrop = time;
        move(0, 1);
        updateHud();
      }

      requestAnimationFrame(loop);
    };

    document.addEventListener("keydown", (event) => {
      if (!running && (event.key === " " || event.key === "Enter")) {
        event.preventDefault();
        startOrRestart();
        return;
      }

      const key = event.key;
      const isArrow = key.startsWith("Arrow");
      if (isArrow || key === " " || key === "p" || key === "P" || key === "x" || key === "X") {
        event.preventDefault();
      }

      if (key === "p" || key === "P") {
        togglePause();
        return;
      }

      if (!running || paused || gameOver) return;

      if (key === "ArrowLeft" || key === "a" || key === "A") move(-1, 0);
      else if (key === "ArrowRight" || key === "d" || key === "D") move(1, 0);
      else if (key === "ArrowDown" || key === "s" || key === "S") move(0, 1);
      else if (key === "ArrowUp" || key === "x" || key === "X" || key === "w" || key === "W") rotate();
      else if (key === " ") hardDrop();
    });

    if (startBtn instanceof HTMLButtonElement) startBtn.addEventListener("click", () => startOrRestart());
    if (pauseBtn instanceof HTMLButtonElement) pauseBtn.addEventListener("click", () => togglePause());
    if (restartBtn instanceof HTMLButtonElement) restartBtn.addEventListener("click", () => reset());

    reset();
    requestAnimationFrame(loop);
  }
}

const board2048 = document.querySelector("[data-2048-board]");

if (board2048 instanceof HTMLElement) {
  const tilesLayer = document.querySelector("[data-2048-tiles]");
  const overlay = document.querySelector("[data-2048-overlay]");
  const overlayText = document.querySelector("[data-2048-overlay-text]");
  const startBtn = document.querySelector("[data-2048-start]");
  const restartBtn = document.querySelector("[data-2048-restart]");
  const scoreEl = document.querySelector("[data-2048-score]");
  const bestEl = document.querySelector("[data-2048-best]");

  if (tilesLayer instanceof HTMLElement && overlay instanceof HTMLElement && overlayText && scoreEl && bestEl) {
    const SIZE = 4;
    const STORAGE_KEY = "pixelparty_2048_best";
    const bestInitial = Number.parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10) || 0;
    let best = bestInitial;

    let grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0)); // stores tile ids
    const tiles = new Map(); // id -> { id, x, y, value, el }
    let nextTileId = 1;
    let score = 0;
    let running = false;
    let gameOver = false;
    let isAnimating = false;
    let layout = { tile: 0, gap: 12 };

    const updateHud = () => {
      scoreEl.textContent = String(score);
      bestEl.textContent = String(best);
    };

    const showOverlay = (msg) => {
      overlay.hidden = false;
      overlayText.textContent = msg;
    };

    const hideOverlay = () => {
      overlay.hidden = true;
    };

    const emptyCells = () => {
      const cells = [];
      for (let y = 0; y < SIZE; y += 1) {
        for (let x = 0; x < SIZE; x += 1) {
          if (grid[y][x] === 0) cells.push({ x, y });
        }
      }
      return cells;
    };

    const measureLayout = () => {
      const rect = board2048.getBoundingClientRect();
      const pad = 14;
      const gap = 12;
      const inner = Math.min(rect.width, rect.height) - pad * 2;
      const tile = (inner - gap * 3) / 4;
      layout = { tile, gap };
    };

    const txFor = (x) => `${x * (layout.tile + layout.gap)}px`;
    const tyFor = (y) => `${y * (layout.tile + layout.gap)}px`;

    const tileColor = (value) => {
      if (value <= 4) return "rgba(234,255,243,0.08)";
      if (value <= 16) return "rgba(134,255,155,0.12)";
      if (value <= 64) return "rgba(76,255,140,0.16)";
      if (value <= 256) return "rgba(30,255,110,0.2)";
      if (value <= 1024) return "rgba(134,255,155,0.24)";
      return "rgba(255,77,109,0.18)";
    };

    const styleTileEl = (tile) => {
      tile.el.textContent = String(tile.value);
      tile.el.style.setProperty("--tx", txFor(tile.x));
      tile.el.style.setProperty("--ty", tyFor(tile.y));
      tile.el.style.backgroundColor = tileColor(tile.value);
      tile.el.style.borderColor = tile.value >= 128 ? "rgba(134,255,155,0.5)" : "rgba(134,255,155,0.22)";
      tile.el.style.fontSize = tile.value < 100 ? "1.6rem" : tile.value < 1000 ? "1.35rem" : "1.05rem";
    };

    const createTile = (x, y, value, animateNew) => {
      const id = nextTileId++;
      const el = document.createElement("div");
      el.className = "tile-2048";
      el.dataset.tileId = String(id);
      const tile = { id, x, y, value, el };
      tiles.set(id, tile);
      styleTileEl(tile);
      if (animateNew) el.classList.add("pop");
      tilesLayer.appendChild(el);
      return tile;
    };

    const spawn = (animateNew) => {
      const empties = emptyCells();
      if (empties.length === 0) return false;
      const pick = empties[Math.floor(Math.random() * empties.length)];
      const value = Math.random() < 0.9 ? 2 : 4;
      const tile = createTile(pick.x, pick.y, value, animateNew);
      grid[pick.y][pick.x] = tile.id;
      return true;
    };

    const canMove = () => {
      if (emptyCells().length > 0) return true;
      for (let y = 0; y < SIZE; y += 1) {
        for (let x = 0; x < SIZE; x += 1) {
          const id = grid[y][x];
          const t = tiles.get(id);
          if (!t) continue;
          const v = t.value;
          const rId = x + 1 < SIZE ? grid[y][x + 1] : 0;
          const dId = y + 1 < SIZE ? grid[y + 1][x] : 0;
          const r = tiles.get(rId);
          const d = tiles.get(dId);
          if (r && r.value === v) return true;
          if (d && d.value === v) return true;
        }
      }
      return false;
    };

    const move = (dir) => {
      if (!running || gameOver || isAnimating) return;
      const before = grid.map((r) => r.slice());
      const mergedIdsToRemove = [];
      const mergedIdsToBump = new Set();
      let gained = 0;

      const travelCoord = (i, k) => {
        if (dir === "left") return { x: k, y: i };
        if (dir === "right") return { x: SIZE - 1 - k, y: i };
        if (dir === "up") return { x: i, y: k };
        return { x: i, y: SIZE - 1 - k };
      };

      const lineIds = (i) => {
        const ids = [];
        for (let k = 0; k < SIZE; k += 1) {
          const { x, y } = travelCoord(i, k);
          ids.push(grid[y][x]);
        }
        return ids;
      };

      const setLineIds = (i, ids) => {
        for (let k = 0; k < SIZE; k += 1) {
          const { x, y } = travelCoord(i, k);
          grid[y][x] = ids[k];
        }
      };

      const moves = []; // { id, toX, toY }

      for (let i = 0; i < SIZE; i += 1) {
        const ids = lineIds(i);
        const filtered = ids.filter((id) => id !== 0);
        const out = [];

        for (let j = 0; j < filtered.length; j += 1) {
          const id = filtered[j];
          const tile = tiles.get(id);
          if (!tile) continue;
          const nextId = filtered[j + 1] || 0;
          const nextTile = tiles.get(nextId);

          if (nextTile && nextTile.value === tile.value) {
            const { x: tx, y: ty } = travelCoord(i, out.length);
            // Carrier tile becomes merged tile.
            out.push(id);
            moves.push({ id, toX: tx, toY: ty });
            moves.push({ id: nextId, toX: tx, toY: ty });
            tile.value *= 2;
            gained += tile.value;
            mergedIdsToRemove.push(nextId);
            mergedIdsToBump.add(id);
            j += 1;
          } else {
            const { x: tx, y: ty } = travelCoord(i, out.length);
            out.push(id);
            moves.push({ id, toX: tx, toY: ty });
          }
        }

        while (out.length < SIZE) out.push(0);
        setLineIds(i, out);
      }

      const changed = before.some((row, y) => row.some((v, x) => v !== grid[y][x]));
      if (!changed) return;

      score += gained;
      if (score > best) {
        best = score;
        localStorage.setItem(STORAGE_KEY, String(best));
      }

      updateHud();
      isAnimating = true;

      // Animate movement.
      for (let idx = 0; idx < moves.length; idx += 1) {
        const m = moves[idx];
        const tile = tiles.get(m.id);
        if (!tile) continue;
        tile.x = m.toX;
        tile.y = m.toY;
        tile.el.classList.remove("pop");
        tile.el.classList.remove("merging");
        styleTileEl(tile);
      }

      // Remove merged-away tiles after they slide in.
      for (let i = 0; i < mergedIdsToRemove.length; i += 1) {
        const id = mergedIdsToRemove[i];
        const t = tiles.get(id);
        if (!t) continue;
        t.el.classList.add("vanish");
      }

      window.setTimeout(() => {
        for (let i = 0; i < mergedIdsToRemove.length; i += 1) {
          const id = mergedIdsToRemove[i];
          const t = tiles.get(id);
          if (!t) continue;
          t.el.remove();
          tiles.delete(id);
        }

        // Spawn a new tile after movement settles.
        spawn(true);
        updateHud();

        // Pop merged carrier tiles.
        mergedIdsToBump.forEach((id) => {
          const t = tiles.get(id);
          if (!t) return;
          styleTileEl(t);
          t.el.classList.remove("merging");
          void t.el.offsetWidth;
          t.el.classList.add("merging");
        });

        if (!canMove()) {
          gameOver = true;
          showOverlay("No moves. Restart?");
        }

        isAnimating = false;
      }, 170);
    };

    const reset = () => {
      grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
      tilesLayer.innerHTML = "";
      tiles.clear();
      nextTileId = 1;
      score = 0;
      running = false;
      gameOver = false;
      isAnimating = false;
      updateHud();
      showOverlay("Press Start to spawn your first tiles.");
    };

    const start = () => {
      if (running) return;
      running = true;
      gameOver = false;
      hideOverlay();
      measureLayout();
      if (emptyCells().length === SIZE * SIZE) {
        spawn(true);
        spawn(true);
      }
      updateHud();
    };

    const keyToDir = (key) => {
      const map = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down",
        a: "left",
        d: "right",
        w: "up",
        s: "down",
        A: "left",
        D: "right",
        W: "up",
        S: "down",
      };
      return map[key] || "";
    };

    document.addEventListener("keydown", (event) => {
      const dir = keyToDir(event.key);
      if (!dir) return;
      event.preventDefault();
      if (!running) start();
      move(dir);
    });

    let pointerStart = null;
    board2048.addEventListener(
      "pointerdown",
      (e) => {
        pointerStart = { x: e.clientX, y: e.clientY };
      },
      { passive: true }
    );

    board2048.addEventListener(
      "pointerup",
      (e) => {
        if (!pointerStart) return;
        const dx = e.clientX - pointerStart.x;
        const dy = e.clientY - pointerStart.y;
        pointerStart = null;
        if (Math.hypot(dx, dy) < 26) return;
        const dir =
          Math.abs(dx) > Math.abs(dy)
            ? dx > 0
              ? "right"
              : "left"
            : dy > 0
              ? "down"
              : "up";
        if (!running) start();
        move(dir);
      },
      { passive: true }
    );

    if (startBtn instanceof HTMLButtonElement) startBtn.addEventListener("click", () => start());
    if (restartBtn instanceof HTMLButtonElement) restartBtn.addEventListener("click", () => reset());

    updateHud();
    measureLayout();
    reset();
    window.addEventListener(
      "resize",
      () => {
        measureLayout();
        tiles.forEach((tile) => styleTileEl(tile));
      },
      { passive: true }
    );
  }
}
