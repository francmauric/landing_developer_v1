/**
 * extract-frames.mjs
 * ==================
 * Extrae todos los frames del hero video como JPEG para la técnica de
 * canvas frame extraction (Apple.com / Linear.app style).
 *
 * Uso: node scripts/extract-frames.mjs
 *
 * Requiere: ffmpeg instalado en el sistema.
 */

import { execSync, spawnSync } from "child_process";
import { existsSync, mkdirSync, writeFileSync, readdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const INPUT = resolve(ROOT, "public/hero_optimized.mp4");
const OUTPUT_DIR = resolve(ROOT, "public/hero-frames");
const METADATA_PATH = resolve(OUTPUT_DIR, "metadata.json");

// Configuración de extracción
const JPEG_QUALITY = 3; // escala ffmpeg: 2=mejor, 31=peor. 3 ≈ calidad 90%
const WIDTH = 1280;
const HEIGHT = 720;

// ── Validaciones ────────────────────────────────────────────────────────────

if (!existsSync(INPUT)) {
  console.error(`❌  No se encontró el video: ${INPUT}`);
  process.exit(1);
}

try {
  execSync("ffmpeg -version", { stdio: "ignore" });
} catch {
  console.error("❌  ffmpeg no está instalado. Instálalo con: brew install ffmpeg");
  process.exit(1);
}

// ── Leer metadatos del video ────────────────────────────────────────────────

console.log("🎬  Leyendo metadatos del video...");

const probeResult = spawnSync("ffprobe", [
  "-v", "quiet",
  "-print_format", "json",
  "-show_streams",
  INPUT,
]);

const probeData = JSON.parse(probeResult.stdout.toString());
const videoStream = probeData.streams.find((s) => s.codec_type === "video");

const [fpsNum, fpsDen] = videoStream.r_frame_rate.split("/").map(Number);
const fps = fpsNum / fpsDen;
const duration = parseFloat(videoStream.duration);
const totalFrames = parseInt(videoStream.nb_frames, 10);

console.log(`   Duración : ${duration.toFixed(2)}s`);
console.log(`   FPS      : ${fps}`);
console.log(`   Frames   : ${totalFrames}`);
console.log(`   Resolución: ${videoStream.width}x${videoStream.height}`);

// ── Crear directorio de salida ──────────────────────────────────────────────

if (!existsSync(OUTPUT_DIR)) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  console.log(`📁  Creado directorio: ${OUTPUT_DIR}`);
} else {
  // Limpiar frames anteriores
  const existing = readdirSync(OUTPUT_DIR).filter((f) => f.endsWith(".jpg"));
  if (existing.length > 0) {
    console.log(`🧹  Limpiando ${existing.length} frames anteriores...`);
    existing.forEach((f) => {
      execSync(`rm "${OUTPUT_DIR}/${f}"`);
    });
  }
}

// ── Extraer frames ──────────────────────────────────────────────────────────

console.log(`\n🖼️   Extrayendo ${totalFrames} frames (esto toma ~5-15 segundos)...`);

const ffmpegArgs = [
  "-i", INPUT,
  "-vf", `scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=increase,crop=${WIDTH}:${HEIGHT}`,
  "-q:v", String(JPEG_QUALITY),
  "-vsync", "0",          // un archivo por frame, sin duplicados
  `${OUTPUT_DIR}/frame-%04d.jpg`,
];

const result = spawnSync("ffmpeg", ffmpegArgs, { stdio: ["ignore", "pipe", "pipe"] });

if (result.status !== 0) {
  console.error("❌  ffmpeg falló:");
  console.error(result.stderr.toString());
  process.exit(1);
}

// ── Contar frames generados ─────────────────────────────────────────────────

const generatedFrames = readdirSync(OUTPUT_DIR)
  .filter((f) => f.match(/^frame-\d{4}\.jpg$/))
  .length;

console.log(`✅  ${generatedFrames} frames extraídos en: ${OUTPUT_DIR}`);

// ── Guardar metadata.json ───────────────────────────────────────────────────

const metadata = {
  frameCount: generatedFrames,
  fps,
  duration,
  width: WIDTH,
  height: HEIGHT,
  generatedAt: new Date().toISOString(),
};

writeFileSync(METADATA_PATH, JSON.stringify(metadata, null, 2));
console.log(`📄  metadata.json guardado`);
console.log(`\n📊  Resumen:`);
console.log(`    Frames totales : ${generatedFrames}`);
console.log(`    Peso estimado  : ~${Math.round(generatedFrames * 10)}KB (JPEG q${JPEG_QUALITY})`);
console.log(`\n✨  Listo. Ahora puedes correr: pnpm run dev`);
