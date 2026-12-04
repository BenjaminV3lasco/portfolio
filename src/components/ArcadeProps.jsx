import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

function ink(width, height, paint) {
  const sheet = document.createElement("canvas");
  sheet.width = width;
  sheet.height = height;
  const ctx = sheet.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  paint(ctx);
  const map = new THREE.CanvasTexture(sheet);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  return map;
}

export function ArcadeMug({ position }) {
  const glaze = useMemo(() => ink(128, 48, ctx => {
    ctx.fillStyle = "#2b4149"; ctx.fillRect(0, 0, 128, 48);
    ctx.fillStyle = "#cfc7ad"; ctx.fillRect(0, 0, 128, 3);
    ctx.fillStyle = "#698184"; ctx.fillRect(0, 41, 128, 2);
    for (const x of [12, 76]) {
      ctx.fillStyle = "#ffd24d";
      ctx.beginPath(); ctx.moveTo(x, 23); ctx.arc(x, 23, 12, Math.PI / 5, Math.PI * 1.8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#243333"; ctx.fillRect(x, 15, 3, 3);
      ctx.fillStyle = "#fff3c3";
      for (const n of [17, 26, 35]) ctx.fillRect(x + n, 21, 3, 3);
    }
  }), []);
  useEffect(() => () => glaze.dispose(), [glaze]);
  return <group position={position} name="arcade-mug">
    <mesh castShadow receiveShadow position={[0, 0.15, 0]}>
      <cylinderGeometry args={[0.117, 0.096, 0.30, 12]} /><meshStandardMaterial map={glaze} roughness={0.52} flatShading />
    </mesh>
    <mesh position={[0.119, 0.16, 0]} castShadow>
      <torusGeometry args={[0.076, 0.022, 5, 10]} /><meshStandardMaterial color="#34515a" roughness={0.55} />
    </mesh>
    <mesh position={[0, 0.301, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.096, 0.117, 12]} /><meshStandardMaterial color="#ded7bd" roughness={0.48} />
    </mesh>
    <mesh position={[0, 0.301, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.096, 12]} /><meshStandardMaterial color="#39271d" roughness={0.32} />
    </mesh>
  </group>;
}

export function ChipPrint() {
  const print = useMemo(() => ink(128, 152, ctx => {
    ctx.fillStyle = "#d5cdb4"; ctx.fillRect(0, 0, 128, 152);
    ctx.fillStyle = "#263a40"; ctx.fillRect(5, 5, 118, 142);
    ctx.fillStyle = "#e8d6a6"; ctx.font = "bold 22px monospace"; ctx.fillText("CHIP-8", 12, 30);
    ctx.fillStyle = "#c68964"; ctx.fillRect(12, 37, 104, 3);
    for (let i = 0; i < 6; i++) {
      const y = 60 + i * 8;
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(64, 0); ctx.scale(side, 1);
        ctx.strokeStyle = i % 2 ? "#8cb098" : "#c28e66"; ctx.lineWidth = 2;
        const end = 44 + (i % 3) * 3;
        ctx.beginPath(); ctx.moveTo(16, y); ctx.lineTo(27, y); ctx.lineTo(34, y + i - 2); ctx.lineTo(end, y + i - 2); ctx.stroke();
        ctx.fillStyle = "#dfc9a0"; ctx.fillRect(end, y + i - 3, 3, 3); ctx.restore();
      }
    }
    ctx.fillStyle = "#bcb396"; ctx.fillRect(47, 53, 34, 56);
    ctx.fillStyle = "#1e282b"; ctx.fillRect(50, 56, 28, 50);
    ctx.fillStyle = "#a6bba6"; ctx.fillRect(54, 60, 4, 4);
    ctx.font = "bold 13px monospace"; ctx.fillText("VM", 55, 88);
    ctx.fillStyle = "#9fb7a5"; ctx.font = "bold 10px monospace"; ctx.fillText("16 REG / 4K RAM", 14, 133);
  }), []);
  useEffect(() => () => print.dispose(), [print]);
  return <group position={[0.88, 2.64, -0.02]} name="chip-print">
    <mesh castShadow receiveShadow position={[0, 0, 0.012]}>
      <boxGeometry args={[0.73, 0.86, 0.024]} /><meshStandardMaterial color="#594c42" roughness={0.95} />
    </mesh>
    <mesh receiveShadow position={[0, 0, 0.025]}>
      <planeGeometry args={[0.69, 0.82]} /><meshStandardMaterial map={print} roughness={1} />
    </mesh>
  </group>;
}

export function ArcadeStick() {
  return <group name="arcade-stick" position={[-0.05, 0.92, 0]} rotation={[0, -0.08, 0]}>
    <mesh castShadow receiveShadow position={[0, 0.047, 0]}>
      <boxGeometry args={[0.50, 0.094, 0.30]} /><meshStandardMaterial color="#cbc3a5" roughness={0.82} />
    </mesh>
    <mesh receiveShadow position={[0, 0.098, 0]}>
      <boxGeometry args={[0.46, 0.008, 0.26]} /><meshStandardMaterial color="#3b4752" />
    </mesh>
    <mesh castShadow position={[-0.12, 0.16, 0]}><cylinderGeometry args={[0.016, 0.019, 0.12, 8]} /><meshStandardMaterial color="#b3ad9a" /></mesh>
    <mesh castShadow position={[-0.12, 0.235, 0]}><sphereGeometry args={[0.052, 8, 6]} /><meshStandardMaterial color="#b9574d" flatShading /></mesh>
    {[["#dbad59", 0.064, 0.025], ["#ad6256", 0.155, -0.015]].map(([color, x, z]) =>
      <mesh key={color} castShadow position={[x, 0.114, z]}><cylinderGeometry args={[0.033, 0.038, 0.024, 10]} /><meshStandardMaterial color={color} /></mesh>)}
  </group>;
}
