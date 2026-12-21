import React, { useEffect, useRef } from 'react';
import { GameState, BirdSkinId } from '../types/game';
import { BIRD_SKINS } from '../data/skins';
import { sound } from '../utils/audio';

interface FlappyCanvasProps {
  gameState: GameState;
  skinId: BirdSkinId;
  onReachGate: () => void;
  triggerFlapRef?: React.MutableRefObject<(() => void) | null>;
  isPaused: boolean;
  score: number;
  onCollectStar?: () => void;
  onProgressChange?: (progress: number) => void;
  resumeFlightToken?: number;
  difficulty?: 'santai' | 'mencabar';
  onHitObstacle?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape?: 'star' | 'circle' | 'sparkle' | 'sweat' | 'confetti';
}

interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
}

interface Hill {
  x: number;
  width: number;
  height: number;
  color: string;
}

interface PipeObstacle {
  id: number;
  x: number;
  width: number;
  gapY: number;
  gapSize: number;
  passed: boolean;
  hasStar: boolean;
  starCollected: boolean;
  colorTheme: number;
  isMoving?: boolean;
  baseGapY?: number;
  moveSpeed?: number;
  moveRange?: number;
}

// Background Night Star
interface NightStar {
  x: number;
  y: number;
  size: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

export const FlappyCanvas: React.FC<FlappyCanvasProps> = ({
  gameState,
  skinId,
  onReachGate,
  triggerFlapRef,
  isPaused,
  score,
  onCollectStar,
  onProgressChange,
  resumeFlightToken = 0,
  difficulty = 'santai',
  onHitObstacle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Bird physics and animation state
  const birdRef = useRef({
    x: 160,
    y: 220,
    vy: 0,
    width: 44,
    height: 34,
    rotation: 0,
    wingAngle: 0,
    flapTimer: 0,
    isBouncing: false,
    bounceTimer: 0,
    hitCooldown: 0,
    // Emotion states
    emotion: 'normal' as 'normal' | 'happy' | 'sweating',
    emotionTimer: 0, // seconds remaining for current emotion
    flipAngle: 0, // for 360 degree acrobatic front-flip
    isFlipping: false,
  });

  // Environment state
  const envRef = useRef({
    worldX: 0,
    speed: 3.2,
    gravity: 0.38,
    jumpForce: -7.5,
    flightDistance: 0,
    flightTargetDistance: 1400,
    gateActive: false,
    gateX: -999,
    gateWidth: 80,
    gateTriggered: false,
    pipes: [] as PipeObstacle[],
    particles: [] as Particle[],
    clouds: [] as Cloud[],
    hills: [] as Hill[],
    nightStars: [] as NightStar[],
    shakeDuration: 0,
    shakeIntensity: 0,
    lastToken: -1,
  });

  const difficultyRef = useRef(difficulty);
  difficultyRef.current = difficulty;

  const scoreRef = useRef(score);
  scoreRef.current = score;

  const onHitObstacleRef = useRef(onHitObstacle);
  onHitObstacleRef.current = onHitObstacle;

  // Setup flight stretch
  const setupFlightLeg = (isFirstStart: boolean = false) => {
    const env = envRef.current;
    const b = birdRef.current;
    const isHard = difficultyRef.current === 'mencabar';
    const currentScore = scoreRef.current;

    // Progressive speed scaling in Mencabar mode (Pakej B + C)
    env.speed = isHard ? Math.min(4.8, 3.4 + Math.min(currentScore, 14) * 0.1) : 3.2;

    env.flightDistance = 0;
    env.flightTargetDistance = isFirstStart ? 1200 : 1450;
    env.gateActive = false;
    env.gateTriggered = false;
    env.gateX = -999;

    const canvasH = canvasRef.current?.clientHeight || 450;
    const playableEstH = Math.max(260, canvasH - 70);
    const centerPlayableY = playableEstH * 0.48;

    if (isFirstStart) {
      b.x = 140;
      b.y = Math.min(centerPlayableY, 200);
      b.vy = 0;
      b.rotation = 0;
      b.hitCooldown = 1.0; // Grace period at the beginning
    } else {
      b.vy = -5.8;
      if (b.y > playableEstH - 60) {
        b.y = centerPlayableY;
      }
      b.hitCooldown = 0.5;
    }

    const newPipes: PipeObstacle[] = [];
    const baseOffset = isFirstStart ? 750 : 620;
    // Spacing between pipes narrows as score increases in hard mode
    const pipeSpacing = isHard ? Math.max(310, 360 - Math.min(currentScore, 10) * 5) : 420;
    const numPipes = isHard ? 4 : 3;

    const gapVariation = Math.min(50, playableEstH * 0.14);
    const calculatedGapSize = isHard 
      ? Math.max(140, Math.min(160, playableEstH * 0.42))
      : Math.max(160, Math.min(195, playableEstH * 0.52));

    for (let i = 0; i < numPipes; i++) {
      const gapY = centerPlayableY + Math.sin((i + 1) * 2.2) * gapVariation;
      // Moving pipes activate in hard mode when score >= 2 (Pakej B)
      const shouldMove = isHard && currentScore >= 2 && (i % 2 === 1 || currentScore >= 6);

      newPipes.push({
        id: Date.now() + i,
        x: baseOffset + i * pipeSpacing,
        width: 58,
        gapY: Math.max(calculatedGapSize / 2 + 20, Math.min(playableEstH - calculatedGapSize / 2 - 20, gapY)),
        gapSize: calculatedGapSize,
        passed: false,
        hasStar: true,
        starCollected: false,
        colorTheme: i % 3,
        isMoving: shouldMove,
        baseGapY: gapY,
        moveSpeed: 0.0032 + (i % 2) * 0.0012,
        moveRange: Math.min(26, playableEstH * 0.08),
      });
    }

    env.pipes = newPipes;
    const gateTargetX = baseOffset + (numPipes - 1) * pipeSpacing + 420;
    env.gateX = gateTargetX;
    env.flightTargetDistance = gateTargetX + 200;
    env.gateActive = true;
  };

  useEffect(() => {
    if (gameState === 'PLAYING') {
      if (envRef.current.lastToken !== resumeFlightToken) {
        envRef.current.lastToken = resumeFlightToken;
        setupFlightLeg(resumeFlightToken === 0);
      }
    }
  }, [resumeFlightToken, gameState]);

  // Init environment decorations once
  useEffect(() => {
    const clouds: Cloud[] = [];
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: Math.random() * 1200,
        y: 40 + Math.random() * 140,
        scale: 0.7 + Math.random() * 0.8,
        speed: 0.4 + Math.random() * 0.5,
      });
    }

    const hills: Hill[] = [];
    for (let i = 0; i < 15; i++) {
      hills.push({
        x: i * 180,
        width: 220,
        height: 70 + Math.sin(i * 1.5) * 40,
        color: i % 2 === 0 ? '#86efac' : '#4ade80',
      });
    }

    const nightStars: NightStar[] = [];
    for (let i = 0; i < 50; i++) {
      nightStars.push({
        x: Math.random() * 1400,
        y: Math.random() * 320,
        size: 1 + Math.random() * 2.5,
        twinkleSpeed: 1 + Math.random() * 3,
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }

    envRef.current.clouds = clouds;
    envRef.current.hills = hills;
    envRef.current.nightStars = nightStars;
    setupFlightLeg(true);
  }, []);

  // Flap action
  const flap = () => {
    if (gameState !== 'PLAYING' || isPaused) return;
    const b = birdRef.current;
    b.vy = envRef.current.jumpForce;
    b.flapTimer = 15;
    sound.playFlap();

    for (let i = 0; i < 4; i++) {
      envRef.current.particles.push({
        x: b.x - 15,
        y: b.y + 10 + (Math.random() - 0.5) * 12,
        vx: -2 - Math.random() * 2,
        vy: (Math.random() - 0.5) * 2,
        size: 3 + Math.random() * 3,
        color: '#ffffff',
        alpha: 0.8,
        life: 0,
        maxLife: 20,
        shape: 'circle',
      });
    }
  };

  if (triggerFlapRef) {
    triggerFlapRef.current = flap;
  }

  const handleCanvasClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    flap();
  };

  // Main Game Loop using requestAnimationFrame
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const resizeCanvas = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const render = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const rect = canvas.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      const groundH = 70;
      const playableH = H - groundH;

      const b = birdRef.current;
      const env = envRef.current;
      const currentSkin = BIRD_SKINS[skinId] || BIRD_SKINS.yellow;

      // Update Bird Emotion & 360 Flip Timers
      if (b.emotionTimer > 0) {
        b.emotionTimer -= dt;
        if (b.emotionTimer <= 0) {
          b.emotion = 'normal';
          b.isFlipping = false;
          b.flipAngle = 0;
        }
      }

      if (b.isFlipping) {
        // Complete full 360 rotation smoothly
        b.flipAngle += dt * Math.PI * 4; // 2 revolutions per second
        if (b.flipAngle >= Math.PI * 2) {
          b.flipAngle = Math.PI * 2;
          b.isFlipping = false;
        }
      } else {
        b.flipAngle = 0;
      }

      // Screen Shake handling
      let shakeX = 0;
      let shakeY = 0;
      if (env.shakeDuration > 0) {
        env.shakeDuration -= dt;
        shakeX = (Math.random() - 0.5) * env.shakeIntensity;
        shakeY = (Math.random() - 0.5) * env.shakeIntensity;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // =========================================================================
      // 1. DYNAMIC WORLD THEME & SKY GRADIENT
      // Score 0-4: Pagi Cerah Ceria 🌤️
      // Score 5-9: Waktu Senja Oren Keemasan 🌇
      // Score 10+: Dunia Malam Berbintang Neon / Candy Land 🌌
      // =========================================================================
      const isDay = score < 5;
      const isSunset = score >= 5 && score < 10;
      const isNight = score >= 10;

      const skyGrad = ctx.createLinearGradient(0, 0, 0, playableH);
      if (isDay) {
        // Morning sunny sky
        skyGrad.addColorStop(0, '#38BDF8'); // sky-400
        skyGrad.addColorStop(0.55, '#7DD3FC'); // sky-300
        skyGrad.addColorStop(1, '#E0F2FE'); // sky-100
      } else if (isSunset) {
        // Sunset golden-orange sky
        skyGrad.addColorStop(0, '#7C3AED'); // violet-600
        skyGrad.addColorStop(0.35, '#F97316'); // orange-500
        skyGrad.addColorStop(0.7, '#FBBF24'); // amber-400
        skyGrad.addColorStop(1, '#FED7AA'); // orange-200
      } else {
        // Neon night / Candy Land sky
        skyGrad.addColorStop(0, '#0F172A'); // slate-900
        skyGrad.addColorStop(0.4, '#1E1B4B'); // indigo-950
        skyGrad.addColorStop(0.75, '#4C1D95'); // violet-900
        skyGrad.addColorStop(1, '#831843'); // pink-900
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // SUN OR MOON
      if (isDay) {
        // Bright Morning Sun
        ctx.save();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(W - 90, 70, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.beginPath();
        ctx.arc(W - 90, 70, 54, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (isSunset) {
        // Golden Giant Sunset Sun
        ctx.save();
        ctx.fillStyle = '#FFEDD5';
        ctx.beginPath();
        ctx.arc(W - 100, 110, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
        ctx.beginPath();
        ctx.arc(W - 100, 110, 70, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Glowing Crescent Moon & Twinkling Neon Stars
        ctx.save();
        // Moon
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(W - 90, 65, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A'; // Shadow of crescent
        ctx.beginPath();
        ctx.arc(W - 78, 60, 26, 0, Math.PI * 2);
        ctx.fill();

        // Moon Glow
        ctx.fillStyle = 'rgba(254, 240, 138, 0.15)';
        ctx.beginPath();
        ctx.arc(W - 90, 65, 48, 0, Math.PI * 2);
        ctx.fill();

        // Twinkling Stars
        env.nightStars.forEach((star) => {
          const twinkle = Math.sin(time * 0.003 * star.twinkleSpeed + star.twinkleOffset);
          const starAlpha = 0.4 + 0.6 * Math.max(0, twinkle);
          ctx.fillStyle = `rgba(255, 255, 255, ${starAlpha})`;
          ctx.beginPath();
          ctx.arc(star.x % W, star.y, star.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      // =========================================================================
      // 2. CLOUDS (Parallax layer 1)
      // =========================================================================
      if (gameState === 'PLAYING' && !isPaused) {
        env.clouds.forEach(cloud => {
          cloud.x -= cloud.speed;
          if (cloud.x < -150) cloud.x = W + 100;
        });
      }

      env.clouds.forEach(cloud => {
        ctx.save();
        const cloudAlpha = isNight ? 0.25 : 0.85;
        ctx.fillStyle = isSunset ? 'rgba(254, 215, 170, 0.7)' : `rgba(255, 255, 255, ${cloudAlpha})`;
        const cx = cloud.x;
        const cy = cloud.y;
        const s = cloud.scale;
        ctx.beginPath();
        ctx.arc(cx, cy, 22 * s, 0, Math.PI * 2);
        ctx.arc(cx + 25 * s, cy - 10 * s, 26 * s, 0, Math.PI * 2);
        ctx.arc(cx + 55 * s, cy - 5 * s, 22 * s, 0, Math.PI * 2);
        ctx.arc(cx + 80 * s, cy + 2 * s, 18 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // =========================================================================
      // 3. DISTANT HILLS (Parallax layer 2)
      // =========================================================================
      ctx.save();
      ctx.fillStyle = isDay ? '#99f6e4' : isSunset ? '#C084FC' : '#312E81';
      ctx.beginPath();
      ctx.moveTo(0, playableH);
      for (let i = 0; i <= W; i += 40) {
        const hY = playableH - 60 - Math.sin((i + env.worldX * 0.2) * 0.006) * 35;
        ctx.lineTo(i, hY);
      }
      ctx.lineTo(W, playableH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // =========================================================================
      // 4. ROLLING HILLS (Parallax layer 3)
      // =========================================================================
      ctx.save();
      ctx.fillStyle = isDay ? '#4ade80' : isSunset ? '#F59E0B' : '#6B21A8';
      ctx.beginPath();
      ctx.moveTo(0, playableH);
      for (let i = 0; i <= W; i += 30) {
        const hillY = playableH - 35 - Math.sin((i + env.worldX * 0.6) * 0.01) * 25;
        ctx.lineTo(i, hillY);
      }
      ctx.lineTo(W, playableH);
      ctx.closePath();
      ctx.fill();

      // Flowers or Glowing Mushrooms on hills
      for (let f = 20; f < W; f += 90) {
        const fx = (f - (env.worldX * 0.6) % 90 + W) % W;
        const fy = playableH - 35 - Math.sin((fx + env.worldX * 0.6) * 0.01) * 25;
        ctx.fillStyle = isNight ? '#F472B6' : (f % 180 === 0 ? '#F43F5E' : '#FBBF24');
        ctx.beginPath();
        ctx.arc(fx, fy + 8, isNight ? 5 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(fx, fy + 8, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // =========================================================================
      // 5. UPDATE WORLD, PIPES & GATE
      // =========================================================================
      if (gameState === 'PLAYING' && !isPaused) {
        env.worldX += env.speed;
        env.flightDistance += env.speed;

        if (b.hitCooldown > 0) {
          b.hitCooldown -= dt;
        }

        // Move and update Pipes
        env.pipes.forEach((pipe) => {
          pipe.x -= env.speed;

          // Vertical oscillation for moving pipes in Mencabar mode (Pakej B)
          if (pipe.isMoving && pipe.baseGapY !== undefined && pipe.moveRange) {
            const halfGap = pipe.gapSize / 2;
            const osc = Math.sin(time * (pipe.moveSpeed || 0.0032)) * pipe.moveRange;
            const targetGapY = pipe.baseGapY + osc;
            pipe.gapY = Math.max(halfGap + 20, Math.min(playableH - halfGap - 20, targetGapY));
          }

          // Check if bird collected star in the pipe gap
          if (pipe.hasStar && !pipe.starCollected) {
            const starX = pipe.x + pipe.width / 2;
            const starY = pipe.gapY + Math.sin(time * 0.006) * 8;
            const distToStar = Math.hypot(b.x - starX, b.y - starY);

            if (distToStar < 36) {
              pipe.starCollected = true;
              sound.playStarCollect();
              onCollectStar?.();

              for (let s = 0; s < 10; s++) {
                const angle = (s / 10) * Math.PI * 2;
                env.particles.push({
                  x: starX,
                  y: starY,
                  vx: Math.cos(angle) * (2 + Math.random() * 3),
                  vy: Math.sin(angle) * (2 + Math.random() * 3),
                  size: 4 + Math.random() * 4,
                  color: '#FDE047',
                  alpha: 1,
                  life: 0,
                  maxLife: 25,
                  shape: 'star',
                });
              }
            }
          }

          // Obstacle Collisions
          if (b.hitCooldown <= 0 && pipe.x < b.x + b.width / 2 && pipe.x + pipe.width > b.x - b.width / 2) {
            const halfGap = pipe.gapSize / 2;
            const topPipeBottom = pipe.gapY - halfGap;
            const bottomPipeTop = pipe.gapY + halfGap;
            const isHard = difficultyRef.current === 'mencabar';

            let collided = false;
            if (b.y - b.height / 2 < topPipeBottom) {
              b.y = topPipeBottom + b.height / 2 + 4;
              b.vy = 3.5;
              b.hitCooldown = isHard ? 0.75 : 0.4;
              collided = true;
            } else if (b.y + b.height / 2 > bottomPipeTop) {
              b.y = bottomPipeTop - b.height / 2 - 4;
              b.vy = -6.0;
              b.hitCooldown = isHard ? 0.75 : 0.4;
              collided = true;
            }

            if (collided) {
              if (isHard) {
                sound.playObstacleHit();
                env.shakeDuration = 0.35;
                env.shakeIntensity = 9;
                b.emotion = 'sweating';
                b.emotionTimer = 1.2;

                // Burst sweat/spark particles
                for (let p = 0; p < 8; p++) {
                  env.particles.push({
                    x: b.x,
                    y: b.y,
                    vx: (Math.random() - 0.5) * 6,
                    vy: (Math.random() - 0.5) * 6,
                    size: 4 + Math.random() * 4,
                    color: '#F43F5E',
                    alpha: 1,
                    life: 0,
                    maxLife: 20,
                    shape: 'circle',
                  });
                }

                // Call life loss callback
                onHitObstacleRef.current?.();
              } else {
                sound.playBounce();
                env.shakeDuration = 0.2;
                env.shakeIntensity = 5;
              }
            }
          }
        });

        env.pipes = env.pipes.filter((p) => p.x > -150);

        // Move Math Gate
        if (env.gateActive) {
          env.gateX -= env.speed;

          if (env.gateX < b.x + 220 && !env.gateTriggered) {
            sound.playGateArrive();
            env.gateTriggered = true;
          }

          if (env.gateX <= b.x + 25) {
            env.gateActive = false;
            env.gateX = -999;
            env.gateTriggered = false;
            onReachGate();
          }
        }

        if (onProgressChange) {
          const progress = Math.min(1, Math.max(0, env.flightDistance / env.flightTargetDistance));
          onProgressChange(progress);
        }
      }

      // =========================================================================
      // 6. DRAW CANDY PIPES
      // =========================================================================
      env.pipes.forEach((pipe) => {
        if (pipe.x < -100 || pipe.x > W + 100) return;

        const px = pipe.x;
        const pw = pipe.width;
        const halfGap = pipe.gapSize / 2;
        const topH = pipe.gapY - halfGap;
        const bottomY = pipe.gapY + halfGap;
        const bottomH = playableH - bottomY;

        ctx.save();

        const pipeGradients = isNight
          ? [
              { main: '#E879F9', stripe: '#C026D3', cap: '#F5D0FE', border: '#A21CAF' }, // Neon purple
              { main: '#38BDF8', stripe: '#0284C7', cap: '#BAE6FD', border: '#0369A1' }, // Cyan
              { main: '#34D399', stripe: '#059669', cap: '#A7F3D0', border: '#047857' }, // Emerald
            ]
          : [
              { main: '#38BDF8', stripe: '#0284C7', cap: '#BAE6FD', border: '#0369A1' }, // sky blue
              { main: '#A78BFA', stripe: '#7C3AED', cap: '#DDD6FE', border: '#6D28D9' }, // lavender
              { main: '#F472B6', stripe: '#DB2777', cap: '#FCE7F3', border: '#BE185D' }, // candy pink
            ];

        const theme = pipeGradients[pipe.colorTheme % pipeGradients.length];

        // Top Pipe
        ctx.fillStyle = theme.main;
        ctx.beginPath();
        ctx.roundRect(px, 0, pw, topH, [0, 0, 10, 10]);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = theme.border;
        ctx.stroke();

        ctx.fillStyle = theme.stripe;
        for (let y = 15; y < topH - 12; y += 32) {
          ctx.beginPath();
          ctx.roundRect(px + 4, y, pw - 8, 14, 4);
          ctx.fill();
        }

        ctx.fillStyle = theme.cap;
        ctx.beginPath();
        ctx.roundRect(px - 5, topH - 22, pw + 10, 22, 8);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = theme.border;
        ctx.stroke();

        // Bottom Pipe
        ctx.fillStyle = theme.main;
        ctx.beginPath();
        ctx.roundRect(px, bottomY, pw, bottomH, [10, 10, 0, 0]);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = theme.border;
        ctx.stroke();

        ctx.fillStyle = theme.stripe;
        for (let y = bottomY + 30; y < playableH - 10; y += 32) {
          ctx.beginPath();
          ctx.roundRect(px + 4, y, pw - 8, 14, 4);
          ctx.fill();
        }

        ctx.fillStyle = theme.cap;
        ctx.beginPath();
        ctx.roundRect(px - 5, bottomY, pw + 10, 22, 8);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = theme.border;
        ctx.stroke();

        // Golden Star
        if (pipe.hasStar && !pipe.starCollected) {
          const starX = px + pw / 2;
          const starY = pipe.gapY + Math.sin(time * 0.006 + pipe.id) * 8;

          ctx.fillStyle = 'rgba(253, 224, 71, 0.4)';
          ctx.beginPath();
          ctx.arc(starX, starY, 18, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          const r = 13;
          for (let s = 0; s < 5; s++) {
            ctx.lineTo(
              starX + Math.cos(((18 + s * 72) * Math.PI) / 180) * r,
              starY - Math.sin(((18 + s * 72) * Math.PI) / 180) * r
            );
            ctx.lineTo(
              starX + Math.cos(((54 + s * 72) * Math.PI) / 180) * (r * 0.45),
              starY - Math.sin(((54 + s * 72) * Math.PI) / 180) * (r * 0.45)
            );
          }
          ctx.closePath();
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#CA8A04';
          ctx.stroke();
        }

        ctx.restore();
      });

      // =========================================================================
      // 7. DRAW MATH GATE (Pintu Sifir)
      // =========================================================================
      if (env.gateActive && env.gateX > -200 && env.gateX < W + 300) {
        const gx = env.gateX;
        const gateTop = 20;
        const gateBottom = playableH;
        const gateH = gateBottom - gateTop;
        const isMobileScreen = W < 640 || playableH < 380;

        ctx.save();

        if (isMobileScreen) {
          // ==============================================================
          // MOBILE VIEW: Sleek Luminous Ring (Tidak menghalang pandangan burung)
          // ==============================================================
          const portalCenterX = gx + 30;
          const portalCenterY = playableH * 0.48;
          const radiusX = 22;
          const radiusY = Math.min(130, playableH * 0.45);

          // Soft translucent aura inside portal
          ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
          ctx.beginPath();
          ctx.ellipse(portalCenterX, portalCenterY, radiusX, radiusY, 0, 0, Math.PI * 2);
          ctx.fill();

          // Outer glowing rainbow border
          const portalGrad = ctx.createLinearGradient(
            portalCenterX - radiusX,
            portalCenterY - radiusY,
            portalCenterX + radiusX,
            portalCenterY + radiusY
          );
          portalGrad.addColorStop(0, '#EC4899');
          portalGrad.addColorStop(0.5, '#F59E0B');
          portalGrad.addColorStop(1, '#38BDF8');

          ctx.lineWidth = 3.5;
          ctx.strokeStyle = portalGrad;
          ctx.beginPath();
          ctx.ellipse(portalCenterX, portalCenterY, radiusX, radiusY, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Subtle dashed ring inside for high-tech portal effect
          ctx.save();
          ctx.setLineDash([6, 6]);
          ctx.lineWidth = 2;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.beginPath();
          ctx.ellipse(portalCenterX, portalCenterY, radiusX - 4, radiusY - 4, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Compact floating pill badge at top edge (above bird flight path, does not block view)
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.beginPath();
          ctx.roundRect(portalCenterX - 34, 8, 68, 20, 10);
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#FDE047';
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11px "Fredoka", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🚪 SIFIR', portalCenterX, 22);
        } else {
          // DESKTOP VIEW: Full Temple Arch
          const pillarW = 24;

          ctx.fillStyle = 'rgba(0,0,0,0.12)';
          ctx.fillRect(gx - 4, gateBottom - 6, pillarW + 8, 10);
          ctx.fillRect(gx + env.gateWidth - 4, gateBottom - 6, pillarW + 8, 10);

          for (let y = gateTop + 60; y < gateBottom; y += 22) {
            ctx.fillStyle = Math.floor(y / 22) % 2 === 0 ? '#38BDF8' : '#F43F5E';
            ctx.beginPath();
            ctx.roundRect(gx, y, pillarW, 20, 4);
            ctx.fill();
          }

          for (let y = gateTop + 60; y < gateBottom; y += 22) {
            ctx.fillStyle = Math.floor(y / 22) % 2 === 0 ? '#FBBF24' : '#8B5CF6';
            ctx.beginPath();
            ctx.roundRect(gx + env.gateWidth, y, pillarW, 20, 4);
            ctx.fill();
          }

          const archGrad = ctx.createLinearGradient(gx - 10, gateTop, gx + env.gateWidth + pillarW + 10, gateTop + 50);
          archGrad.addColorStop(0, '#EC4899');
          archGrad.addColorStop(0.5, '#F59E0B');
          archGrad.addColorStop(1, '#3B82F6');

          ctx.fillStyle = archGrad;
          ctx.beginPath();
          ctx.roundRect(gx - 8, gateTop + 15, env.gateWidth + pillarW * 2 + 16, 50, 16);
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 18px "Fredoka", "Nunito", sans-serif';
          ctx.textAlign = 'center';
          ctx.shadowColor = 'rgba(0,0,0,0.3)';
          ctx.shadowBlur = 4;
          ctx.fillText('⭐ PINTU SIFIR ⭐', gx + env.gateWidth / 2 + pillarW / 2, gateTop + 46);
          ctx.shadowBlur = 0;

          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.arc(gx + env.gateWidth / 2 + pillarW / 2, gateTop + 10, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#CA8A04';
          ctx.font = '14px sans-serif';
          ctx.fillText('✨', gx + env.gateWidth / 2 + pillarW / 2, gateTop + 15);

          const fieldGrad = ctx.createLinearGradient(gx + pillarW, 0, gx + env.gateWidth, 0);
          fieldGrad.addColorStop(0, 'rgba(255, 235, 59, 0.15)');
          fieldGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.28)');
          fieldGrad.addColorStop(1, 'rgba(255, 235, 59, 0.15)');
          ctx.fillStyle = fieldGrad;
          ctx.fillRect(gx + pillarW, gateTop + 65, env.gateWidth - pillarW, gateH - 65);
        }

        ctx.restore();
      }

      // =========================================================================
      // 8. BIRD PHYSICS & ANIMATION
      // =========================================================================
      if (gameState === 'PLAYING' && !isPaused) {
        b.vy += env.gravity;
        if (b.vy > 9.5) b.vy = 9.5;
        b.y += b.vy;

        if (b.y < 35) {
          b.y = 35;
          b.vy = 2.0;
        }

        if (b.y > playableH - b.height / 2 - 2) {
          b.y = playableH - b.height / 2 - 2;
          b.vy = -6.2;
          b.isBouncing = true;
          b.bounceTimer = 15;
          sound.playBounce();

          for (let p = 0; p < 6; p++) {
            env.particles.push({
              x: b.x + (Math.random() - 0.5) * 20,
              y: playableH - 4,
              vx: (Math.random() - 0.5) * 4,
              vy: -1.5 - Math.random() * 2,
              size: 4 + Math.random() * 3,
              color: '#FEF08A',
              alpha: 0.8,
              life: 0,
              maxLife: 18,
              shape: 'circle',
            });
          }
        }

        const targetRotation = Math.max(-0.4, Math.min(0.6, b.vy * 0.055));
        b.rotation += (targetRotation - b.rotation) * 0.2;

        if (b.flapTimer > 0) {
          b.flapTimer--;
          b.wingAngle = Math.sin(b.flapTimer * 0.6) * 0.7;
        } else {
          b.wingAngle = Math.sin(time * 0.008) * 0.25;
        }
      } else if (gameState === 'QUESTION_PAUSE') {
        b.y = b.y + Math.sin(time * 0.005) * 0.6;
        b.rotation = Math.sin(time * 0.003) * 0.08;
        b.wingAngle = Math.sin(time * 0.01) * 0.4;
      } else if (gameState === 'START_MENU') {
        b.x = W * 0.28;
        b.y = H * 0.45 + Math.sin(time * 0.004) * 14;
        b.rotation = Math.sin(time * 0.003) * 0.12;
        b.wingAngle = Math.sin(time * 0.009) * 0.45;
      }

      // =========================================================================
      // 9. DRAW BIRD (With Acrobatic 360 Front-Flip & Cute Emotions ^_^ / o_o;)
      // =========================================================================
      ctx.save();
      ctx.translate(b.x, b.y);

      // Apply Acrobatic 360-degree front-flip when happy, otherwise standard pitch tilt
      const totalRotation = b.isFlipping ? b.flipAngle : b.rotation;
      ctx.rotate(totalRotation);

      // Bird Shadow on ground
      const distToGround = playableH - b.y;
      if (distToGround < 220) {
        ctx.save();
        const shadowScale = Math.max(0.3, 1 - distToGround / 220);
        ctx.fillStyle = `rgba(0, 0, 0, ${0.18 * shadowScale})`;
        ctx.beginPath();
        ctx.ellipse(0, distToGround, 22 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Bird Body (Oval)
      ctx.fillStyle = currentSkin.bodyColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.width / 2, b.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#334155';
      ctx.stroke();

      // Bird Belly
      ctx.fillStyle = currentSkin.bellyColor;
      ctx.beginPath();
      ctx.ellipse(4, 5, b.width * 0.3, b.height * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      // =======================================================================
      // BIRD EYE & EMOTIONS:
      // - 'happy': Joyful curved smiling arch ( ^_^ )
      // - 'sweating': Wide worried pupil with cute sweat drop ( o_o; )
      // - 'normal': Standard friendly bright cartoon eye
      // =======================================================================
      const eyeX = 10;
      const eyeY = -6;

      if (b.emotion === 'happy') {
        // Joyful smiling eyes (^_^)
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(eyeX + 2, eyeY + 1, 6, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else if (b.emotion === 'sweating') {
        // Concerned wide eye (o_o;)
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY, 8.5, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#334155';
        ctx.stroke();

        // Shivering tiny pupil
        const pupilShift = Math.sin(time * 0.02) * 1.2;
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(eyeX + 1 + pupilShift, eyeY, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Cute anime sweat drop beside forehead (💧)
        ctx.save();
        const sweatY = eyeY - 14 + Math.sin(time * 0.015) * 2;
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.moveTo(eyeX - 8, sweatY);
        ctx.bezierCurveTo(eyeX - 12, sweatY + 6, eyeX - 4, sweatY + 6, eyeX - 8, sweatY);
        ctx.fill();
        ctx.fillStyle = '#BAE6FD';
        ctx.beginPath();
        ctx.arc(eyeX - 8, sweatY + 3, 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Normal cheerful eye
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY, 8, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#334155';
        ctx.stroke();

        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(eyeX + 2, eyeY, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(eyeX + 3.5, eyeY - 2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rosy Cheek (Pipi Comel)
      ctx.fillStyle = b.emotion === 'happy' ? 'rgba(244, 63, 94, 0.75)' : 'rgba(244, 63, 94, 0.45)';
      ctx.beginPath();
      ctx.ellipse(6, 4, 5.5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute Party / Confetti Hat when Happy
      if (b.emotion === 'happy') {
        ctx.save();
        ctx.fillStyle = '#F59E0B'; // Gold hat
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(-10, -28);
        ctx.lineTo(8, -26);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#D97706';
        ctx.stroke();

        // Hat Pom-pom
        ctx.fillStyle = '#EC4899';
        ctx.beginPath();
        ctx.arc(-1, -29, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Beak
      ctx.fillStyle = currentSkin.beakColor;
      ctx.beginPath();
      ctx.moveTo(17, -4);
      ctx.lineTo(29, 0);
      ctx.lineTo(17, 7);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#334155';
      ctx.stroke();

      // Wing
      ctx.save();
      ctx.translate(-8, 3);
      ctx.rotate(b.wingAngle);
      ctx.fillStyle = currentSkin.wingColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 9, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#334155';
      ctx.stroke();
      ctx.restore();

      // Tail Feather
      ctx.fillStyle = currentSkin.wingColor;
      ctx.beginPath();
      ctx.moveTo(-18, -3);
      ctx.lineTo(-26, -9);
      ctx.lineTo(-24, 2);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#334155';
      ctx.stroke();

      ctx.restore();

      // =========================================================================
      // 10. PARTICLES (Stars, Confetti, Dust)
      // =========================================================================
      for (let i = env.particles.length - 1; i >= 0; i--) {
        const p = env.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        const pAlpha = p.alpha * (1 - p.life / p.maxLife);

        ctx.save();
        ctx.globalAlpha = Math.max(0, pAlpha);
        ctx.fillStyle = p.color;

        if (p.shape === 'star') {
          ctx.beginPath();
          const r = p.size;
          for (let s = 0; s < 5; s++) {
            ctx.lineTo(
              p.x + Math.cos(((18 + s * 72) * Math.PI) / 180) * r,
              p.y - Math.sin(((18 + s * 72) * Math.PI) / 180) * r
            );
            ctx.lineTo(
              p.x + Math.cos(((54 + s * 72) * Math.PI) / 180) * (r * 0.45),
              p.y - Math.sin(((54 + s * 72) * Math.PI) / 180) * (r * 0.45)
            );
          }
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'confetti') {
          ctx.beginPath();
          ctx.roundRect(p.x, p.y, p.size, p.size * 0.6, 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        if (p.life >= p.maxLife) {
          env.particles.splice(i, 1);
        }
      }

      // =========================================================================
      // 11. FOREGROUND ROLLING GROUND
      // =========================================================================
      ctx.save();
      ctx.fillStyle = isDay ? '#D97706' : isSunset ? '#92400E' : '#475569';
      ctx.fillRect(0, playableH, W, groundH);

      ctx.fillStyle = isDay ? '#22C55E' : isSunset ? '#D97706' : '#9333EA';
      ctx.fillRect(0, playableH, W, 18);

      const groundScroll = (env.worldX * 1.0) % 24;
      ctx.fillStyle = isDay ? '#16A34A' : isSunset ? '#B45309' : '#7E22CE';
      for (let x = -24; x < W + 24; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x - groundScroll, playableH);
        ctx.lineTo(x - groundScroll + 12, playableH);
        ctx.lineTo(x - groundScroll + 4, playableH + 18);
        ctx.lineTo(x - groundScroll - 8, playableH + 18);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = isDay ? '#B45309' : isSunset ? '#78350F' : '#334155';
      ctx.fillRect(0, playableH + 18, W, 4);

      for (let px = 20; px < W; px += 55) {
        const pScroll = (px - (env.worldX * 0.9) % 55 + W) % W;
        ctx.fillStyle = isNight ? '#64748B' : '#92400E';
        ctx.beginPath();
        ctx.arc(pScroll, playableH + 34, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pScroll + 18, playableH + 48, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      ctx.restore(); // restore shake

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [gameState, skinId, isPaused, onReachGate, onCollectStar, onProgressChange, score]);

  // Method to trigger celebration, 360-flip and happy face
  const triggerCelebration = () => {
    const b = birdRef.current;
    const env = envRef.current;

    // Set Happy Emotion & Acrobatic Front-Flip
    b.emotion = 'happy';
    b.emotionTimer = 1.8; // Happy for 1.8 seconds
    b.isFlipping = true;
    b.flipAngle = 0;
    b.vy = -6.5; // energetic hop!

    // Trigger device haptic vibration if supported (Mobile / Tablet)
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([40, 60, 40]);
      } catch {
        // ignore
      }
    }

    const colors = ['#FBBF24', '#F43F5E', '#38BDF8', '#4ADE80', '#A855F7', '#EC4899'];
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      env.particles.push({
        x: b.x,
        y: b.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 4,
        color: colors[i % colors.length],
        alpha: 1,
        life: 0,
        maxLife: 35,
        shape: i % 2 === 0 ? 'star' : 'confetti',
      });
    }
  };

  // Method to trigger mistake feedback: sweat emotion and screen shake
  const triggerMistakeFeedback = () => {
    const b = birdRef.current;
    const env = envRef.current;

    // Set Sweating / Concerned Emotion
    b.emotion = 'sweating';
    b.emotionTimer = 2.0; // Sweating for 2 seconds
    b.isFlipping = false;
    b.flipAngle = 0;

    env.shakeDuration = 0.35;
    env.shakeIntensity = 8;

    // Soft haptic warning buzz on touch devices
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(120);
      } catch {
        // ignore
      }
    }
  };

  (window as unknown as { __flappyTriggerCelebration?: () => void }).__flappyTriggerCelebration = triggerCelebration;
  (window as unknown as { __flappyTriggerMistake?: () => void }).__flappyTriggerMistake = triggerMistakeFeedback;

  return (
    <canvas
      ref={canvasRef}
      onClick={handleCanvasClick}
      onTouchStart={handleCanvasClick}
      className="w-full h-full block cursor-pointer select-none touch-none"
    />
  );
};
