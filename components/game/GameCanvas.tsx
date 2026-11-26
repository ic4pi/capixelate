"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { GameEngine } from "@/lib/game/engine";
import type { GameState, IslandState } from "@/lib/game/types";
import GameHUD from "./GameHUD";
import IntroScreen from "./IntroScreen";

function resolveFileUrl(url: string | undefined): string | undefined {
  return url || undefined;
}

interface ProjectData {
  id: string;
  title: string;
  description: string;
  url: string;
  iconUrl?: string;
  imageUrl?: string;
}

interface IslandData {
  id: string;
  name: string;
  posX: number;
  posZ: number;
  scale: number;
  modelUrl?: string;
  modelRotationY?: number;
  modelYOffset?: number;
  projects: ProjectData[];
}

interface EnemyData {
  id: string;
  name: string;
  type: string;
  modelUrl?: string;
  modelScale?: number;
  modelRotationY?: number;
  modelYOffset?: number;
  hitPoints: number;
  cannonAccuracy: number;
  difficulty: string;
  behavior: string;
  attackMode: string;
  fleeThreshold: number;
  lootValue: number;
  zoneX: number;
  zoneZ: number;
  zoneRadius: number;
  speed: number;
}

interface ShipData {
  id: string;
  name: string;
  type: string;
  modelUrl?: string;
  modelScale?: number;
  modelRotationY?: number;
  modelYOffset?: number;
}

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [hudState, setHudState] = useState<Partial<GameState>>({
    playerHealth: 100,
    playerMaxHealth: 100,
    playerCannonBalls: 40,
    playerGold: 0,
    playerSpeed: 0,
    playerPosition: { x: 0, z: 0 },
    lootMessages: [],
    fogOfWar: new Map(),
    gamePhase: "sailing",
    enemies: [],
  });
  const [nearbyIsland, setNearbyIsland] = useState<IslandState | null>(null);
  const [onIsland, setOnIsland] = useState(false);
  const [activeProject, setActiveProject] = useState<{
    title: string;
    description: string;
    url: string;
  } | null>(null);

  // engineReady: Three.js init finished, canvas is rendering
  // showIntro:   intro overlay is still visible (user hasn't clicked through yet)
  const [engineReady, setEngineReady] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  const handleIslandProximity = useCallback((island: IslandState) => {
    setNearbyIsland(island);
  }, []);

  const handleSailToIsland = useCallback(() => {
    engineRef.current?.fireSailToIsland();
  }, []);

  const handlePortalClick = useCallback(() => {
    if (nearbyIsland?.projectUrl) {
      // Stop the ship when visiting a portal so it doesn't drift on return
      engineRef.current?.stopMovement();
      window.open(nearbyIsland.projectUrl, "_blank");
    }
  }, [nearbyIsland]);

  const handleDock = useCallback(() => {
    engineRef.current?.dockAtIsland();
  }, []);

  const handleLeaveIsland = useCallback(() => {
    engineRef.current?.leaveIsland();
  }, []);

  const handleZoomIn = useCallback(() => {
    engineRef.current?.adjustZoom(-0.2);
  }, []);

  const handleZoomOut = useCallback(() => {
    engineRef.current?.adjustZoom(0.2);
  }, []);

  const handleToggleCam = useCallback(() => {
    engineRef.current?.toggleCameraMode();
  }, []);

  // Called when user clicks Set Sail or Go Directly to Island
  const handleIntroStart = useCallback((sailDirectly: boolean) => {
    setShowIntro(false);
    if (sailDirectly) {
      // Small timeout so the canvas is fully visible before the sail animation starts
      setTimeout(() => engineRef.current?.fireSailToIsland(), 300);
    }
  }, []);

  // Mobile touch controls — directly mutate engine inputState
  const handleTouchInput = useCallback(
    (key: "forward" | "backward" | "left" | "right" | "fire", pressed: boolean) => {
      if (engineRef.current) {
        engineRef.current.inputState[key] = pressed;
      }
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let engine: GameEngine;

    const startGame = async () => {
      try {
        const [islandsRes, enemiesRes, shipsRes] = await Promise.all([
          fetch("/api/islands"),
          fetch("/api/enemies"),
          fetch("/api/ships"),
        ]);

        // A dead DB makes these routes return 500 with a JSON error body.
        // json() would parse that fine and yield EMPTY arrays — an ocean with
        // no islands and no enemies, and "Sail to Island" with no target.
        // Treat any non-OK response as a total failure so the fallback
        // islands below actually load.
        if (!islandsRes.ok || !enemiesRes.ok || !shipsRes.ok) {
          throw new Error(
            `API unavailable: islands=${islandsRes.status} enemies=${enemiesRes.status} ships=${shipsRes.status}`
          );
        }

        const islandsJson: { islands: IslandData[] } = await islandsRes.json();
        const enemiesJson: { enemies: EnemyData[] } = await enemiesRes.json();
        const shipsJson: { ships: ShipData[] } = await shipsRes.json();

        const islandsData: IslandState[] = (islandsJson.islands || []).map(
          (isl: IslandData) => ({
            id: isl.id,
            name: isl.name,
            modelUrl: resolveFileUrl(isl.modelUrl),
            modelRotationY: isl.modelRotationY,
            modelYOffset: isl.modelYOffset,
            position: { x: isl.posX, z: isl.posZ },
            scale: isl.scale,
            projectUrl: isl.projects?.[0]?.url,
            projectTitle: isl.projects?.[0]?.title,
            projectDescription: isl.projects?.[0]?.description,
            projectIconUrl: resolveFileUrl(isl.projects?.[0]?.iconUrl),
            projectImageUrl: resolveFileUrl(isl.projects?.[0]?.imageUrl),
            isDiscovered: false,
          })
        );

        const enemiesData = (enemiesJson.enemies || []).map((en: EnemyData) => ({
          id: en.id,
          name: en.name,
          type: en.type as "ship" | "monster",
          modelUrl: resolveFileUrl(en.modelUrl),
          modelScale: en.modelScale,
          modelRotationY: en.modelRotationY,
          modelYOffset: en.modelYOffset,
          position: {
            x: en.zoneX + (Math.random() - 0.5) * en.zoneRadius,
            z: en.zoneZ + (Math.random() - 0.5) * en.zoneRadius,
          },
          rotation: Math.random() * Math.PI * 2,
          health: en.hitPoints * 25,
          maxHealth: en.hitPoints * 25,
          state: "patrol" as const,
          behavior: en.behavior as "fight" | "flee" | "fleeBeforeSink",
          speed: en.speed,
          cannonAccuracy: en.cannonAccuracy,
          attackCooldown: 0,
          zoneX: en.zoneX,
          zoneZ: en.zoneZ,
          zoneRadius: en.zoneRadius,
          fleeThreshold: en.fleeThreshold,
          lootValue: en.lootValue,
          attackMode: en.attackMode,
        }));

        const playerShip = shipsJson.ships?.find((s: ShipData) => s.type === "player");
        const playerShipModelUrl = resolveFileUrl(playerShip?.modelUrl);

        engine = new GameEngine(canvas);
        engine.onStateUpdate = (state) =>
          setHudState((prev) => ({ ...prev, ...state }));
        engine.onIslandProximity = handleIslandProximity;
        engine.onIslandModeChange = (active) => setOnIsland(active);
        engine.playerModelScale = playerShip?.modelScale ?? 1;
        engine.playerModelRotationY = playerShip?.modelRotationY ?? 0;
        engine.playerModelYOffset = playerShip?.modelYOffset ?? 0;
        engineRef.current = engine;

        await engine.init(islandsData, enemiesData, playerShipModelUrl);
        setEngineReady(true);
      } catch (err) {
        console.error("Game init error:", err);

        engine = new GameEngine(canvas);
        engine.onStateUpdate = (state) =>
          setHudState((prev) => ({ ...prev, ...state }));
        engine.onIslandProximity = handleIslandProximity;
        engine.onIslandModeChange = (active) => setOnIsland(active);
        engineRef.current = engine;

        const defaultIslands: IslandState[] = [
          {
            id: "main",
            name: "Portfolio Island",
            position: { x: 0, z: -120 },
            scale: 1.2,
            projectUrl: undefined,
            projectTitle: "Explore Projects",
            projectDescription: "Visit this island to see your projects",
            isDiscovered: false,
          },
          {
            id: "island2",
            name: "Discovery Isle",
            position: { x: 200, z: -200 },
            scale: 0.9,
            isDiscovered: false,
          },
          {
            id: "island3",
            name: "Treasure Cove",
            position: { x: -180, z: -220 },
            scale: 1.0,
            isDiscovered: false,
          },
        ];

        await engine.init(defaultIslands, []);
        setEngineReady(true);
      }
    };

    startGame();

    const handleResize = () => engineRef.current?.onResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      engine?.destroy();
    };
  }, [handleIslandProximity]);

  // Clear nearby island when player moves away
  useEffect(() => {
    const interval = setInterval(() => {
      setNearbyIsland((prev) => {
        if (!prev || !engineRef.current) return null;
        const { playerPosition } = engineRef.current.gameState;
        const dx = prev.position.x - playerPosition.x;
        const dz = prev.position.z - playerPosition.z;
        return Math.sqrt(dx * dx + dz * dz) > 160 ? null : prev;
      });
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Activate island-proximity camera view when docked at an island
  useEffect(() => {
    if (!engineRef.current) return;
    if (nearbyIsland) {
      engineRef.current.setIslandProximityView(true, nearbyIsland.position);
    } else {
      engineRef.current.setIslandProximityView(false);
    }
  }, [nearbyIsland]);

  return (
    <div className="relative w-full h-full">
      {/* Canvas renders in background during intro so Three.js warms up */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ touchAction: "none" }}
      />

      {/* HUD — only after intro is dismissed */}
      {!showIntro && (
        <GameHUD
          hudState={hudState}
          nearbyIsland={nearbyIsland}
          onIsland={onIsland}
          onSailToIsland={handleSailToIsland}
          onPortalClick={handlePortalClick}
          onDock={handleDock}
          onLeaveIsland={handleLeaveIsland}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onToggleCam={handleToggleCam}
          activeProject={activeProject}
          onCloseProject={() => setActiveProject(null)}
          onTouchInput={handleTouchInput}
        />
      )}

      {/* Intro screen — masks the canvas during loading + cold-start wait */}
      {showIntro && (
        <IntroScreen engineReady={engineReady} onStart={handleIntroStart} />
      )}
    </div>
  );
}
