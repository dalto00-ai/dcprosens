"use client";

import { useEffect } from "react";
import { games } from "@/lib/games";
import { calculateCmPer360, convertSensitivity } from "@/lib/converter";

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
  };
  execute: (input: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool?: (tool: WebMcpToolDefinition) => void;
    unregisterTool?: (name: string) => void;
    provideContext?: (context: { tools: WebMcpToolDefinition[] }) => void;
  };
}

function resolveGameId(raw: unknown): string {
  const query = String(raw || "").trim().toLowerCase();
  if (!query) return "valorant";
  const exact = games.find(
    (g) => g.id.toLowerCase() === query || g.name.toLowerCase() === query
  );
  if (exact) return exact.id;
  const partial = games.find(
    (g) => g.name.toLowerCase().includes(query) || g.id.toLowerCase().includes(query)
  );
  return partial ? partial.id : "valorant";
}

export default function WebMcpProvider() {
  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const nav = navigator as NavigatorWithModelContext;
    const mc = nav.modelContext;
    if (!mc) return;

    const tools: WebMcpToolDefinition[] = [
      {
        name: "convert_sensitivity",
        description:
          "Convert mouse sensitivity 1:1 between 87 supported FPS/TPS games preserving physical cm/360 using exact per-game yaw constants.",
        inputSchema: {
          type: "object",
          properties: {
            from_game: {
              type: "string",
              description: "Source game id or name (e.g., 'valorant', 'csgo', 'apex', 'overwatch', 'fortnite').",
            },
            to_game: {
              type: "string",
              description: "Target game id or name (e.g., 'csgo', 'valorant', 'cod', 'rainbow6').",
            },
            sensitivity: {
              type: "number",
              description: "Current in-game sensitivity in from_game.",
            },
            dpi: {
              type: "number",
              description: "Mouse hardware DPI (default 800).",
            },
          },
          required: ["from_game", "to_game", "sensitivity"],
        },
        annotations: { readOnlyHint: true },
        execute: (input) => {
          const fromId = resolveGameId(input.from_game);
          const toId = resolveGameId(input.to_game);
          const sens = Number(input.sensitivity);
          const dpi = Number(input.dpi) > 0 ? Number(input.dpi) : 800;
          const converted = convertSensitivity(fromId, toId, sens, dpi);
          const cm360 = calculateCmPer360(sens, dpi, fromId);
          const fromGame = games.find((g) => g.id === fromId);
          const toGame = games.find((g) => g.id === toId);
          return {
            from_game: fromGame?.name ?? fromId,
            to_game: toGame?.name ?? toId,
            input_sensitivity: sens,
            converted_sensitivity: Number(converted.toFixed(4)),
            dpi,
            source_edpi: Number((sens * dpi).toFixed(2)),
            target_edpi: Number((converted * dpi).toFixed(2)),
            cm_per_360: Number(cm360.toFixed(2)),
            inches_per_360: Number((cm360 / 2.54).toFixed(2)),
            source_url: "https://dcprosens.com/",
          };
        },
      },
      {
        name: "calculate_edpi_and_cm360",
        description:
          "Calculate Effective DPI (eDPI) and physical cm/360 mouse turn distance for a game, sensitivity, and mouse DPI.",
        inputSchema: {
          type: "object",
          properties: {
            game: {
              type: "string",
              description: "Game id or name (e.g., 'valorant', 'csgo', 'apex').",
            },
            sensitivity: {
              type: "number",
              description: "In-game mouse sensitivity.",
            },
            dpi: {
              type: "number",
              description: "Mouse DPI setting (e.g., 400, 800, 1600).",
            },
          },
          required: ["game", "sensitivity", "dpi"],
        },
        annotations: { readOnlyHint: true },
        execute: (input) => {
          const gameId = resolveGameId(input.game);
          const sens = Number(input.sensitivity);
          const dpi = Number(input.dpi);
          const cm360 = calculateCmPer360(sens, dpi, gameId);
          const gameObj = games.find((g) => g.id === gameId);
          return {
            game: gameObj?.name ?? gameId,
            yaw: gameObj?.yaw ?? null,
            dpi,
            sensitivity: sens,
            edpi: Number((sens * dpi).toFixed(2)),
            cm_per_360: Number(cm360.toFixed(2)),
            inches_per_360: Number((cm360 / 2.54).toFixed(2)),
            calculator_url: "https://dcprosens.com/dpi/",
          };
        },
      },
      {
        name: "list_supported_games",
        description:
          "List or search the 87 games supported by DCPROSENS along with each game's exact physical yaw value.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Optional case-insensitive filter (e.g., 'valorant', 'counter', 'quake').",
            },
          },
        },
        annotations: { readOnlyHint: true },
        execute: (input) => {
          const q = String(input.query || "").trim().toLowerCase();
          const filtered = q
            ? games.filter(
                (g) => g.name.toLowerCase().includes(q) || g.id.toLowerCase().includes(q)
              )
            : games;
          return {
            total: filtered.length,
            games: filtered.map((g) => ({ id: g.id, name: g.name, yaw: g.yaw })),
            directory_url: "https://dcprosens.com/games/",
          };
        },
      },
    ];

    const registeredNames: string[] = [];
    try {
      if (typeof mc.registerTool === "function") {
        for (const tool of tools) {
          mc.registerTool(tool);
          registeredNames.push(tool.name);
        }
      } else if (typeof mc.provideContext === "function") {
        mc.provideContext({ tools });
      }
    } catch {
      // Ignore if browser rejects duplicate or unsupported WebMCP registration
    }

    return () => {
      if (typeof mc.unregisterTool === "function") {
        for (const name of registeredNames) {
          try {
            mc.unregisterTool(name);
          } catch {
            // ignore cleanup errors
          }
        }
      }
    };
  }, []);

  return null;
}
