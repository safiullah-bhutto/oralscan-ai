export function createSampleOralMucosaImage(): { dataUrl: string; mimeType: string } {
  const width = 800;
  const height = 600;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return { dataUrl: "", mimeType: "image/jpeg" };
  }

  // Soft clinical backdrop
  ctx.fillStyle = "#2b1216";
  ctx.fillRect(0, 0, width, height);

  // Outer facial skin tone framing
  const outerGrad = ctx.createRadialGradient(400, 300, 140, 400, 300, 450);
  outerGrad.addColorStop(0, "#7c2d36");
  outerGrad.addColorStop(0.62, "#b56a5c");
  outerGrad.addColorStop(1, "#cfa08e");
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, width, height);

  // Lips contour
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(400, 300, 290, 200, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#b85c62";
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#a34d54";
  ctx.stroke();

  // Inner oral cavity
  ctx.beginPath();
  ctx.ellipse(400, 300, 245, 155, 0, 0, Math.PI * 2);
  const cavityGrad = ctx.createRadialGradient(400, 285, 30, 400, 300, 250);
  cavityGrad.addColorStop(0, "#4a151c");
  cavityGrad.addColorStop(0.7, "#74222c");
  cavityGrad.addColorStop(1, "#9a3b45");
  ctx.fillStyle = cavityGrad;
  ctx.fill();
  ctx.clip();

  // Soft palate & buccal mucosa (right/left inner cheeks)
  const cheekGrad = ctx.createLinearGradient(160, 300, 640, 300);
  cheekGrad.addColorStop(0, "#c85b66");
  cheekGrad.addColorStop(0.25, "#9c333f");
  cheekGrad.addColorStop(0.5, "#591922");
  cheekGrad.addColorStop(0.75, "#9c333f");
  cheekGrad.addColorStop(1, "#cc626d");
  ctx.fillStyle = cheekGrad;
  ctx.fillRect(150, 140, 500, 320);

  // Upper teeth arch
  const drawTooth = (x: number, y: number, w: number, h: number, upper: boolean) => {
    ctx.beginPath();
    const r = 8;
    ctx.roundRect(x, y, w, h, upper ? [4, 4, r, r] : [r, r, 4, 4]);
    const tGrad = ctx.createLinearGradient(x, y, x, y + h);
    tGrad.addColorStop(0, upper ? "#e9e3d5" : "#fffcf5");
    tGrad.addColorStop(1, upper ? "#fffdf8" : "#e5decb");
    ctx.fillStyle = tGrad;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#cfc3ae";
    ctx.stroke();
  };

  // Upper gums
  ctx.fillStyle = "#d97780";
  ctx.beginPath();
  ctx.ellipse(400, 165, 195, 55, 0, 0, Math.PI * 2);
  ctx.fill();

  const upperTeeth = [
    { x: 255, y: 170, w: 32, h: 36 },
    { x: 289, y: 173, w: 33, h: 40 },
    { x: 324, y: 175, w: 34, h: 42 },
    { x: 360, y: 176, w: 38, h: 44 },
    { x: 400, y: 176, w: 38, h: 44 },
    { x: 440, y: 175, w: 34, h: 42 },
    { x: 476, y: 173, w: 33, h: 40 },
    { x: 511, y: 170, w: 32, h: 36 },
  ];
  upperTeeth.forEach((t) => drawTooth(t.x, t.y, t.w, t.h, true));

  // Tongue
  ctx.beginPath();
  ctx.ellipse(400, 385, 155, 85, 0, 0, Math.PI * 2);
  const tongueGrad = ctx.createRadialGradient(400, 360, 20, 400, 385, 160);
  tongueGrad.addColorStop(0, "#e28a93");
  tongueGrad.addColorStop(0.7, "#c96671");
  tongueGrad.addColorStop(1, "#9f414c");
  ctx.fillStyle = tongueGrad;
  ctx.fill();

  // Subtle midline tongue groove
  ctx.beginPath();
  ctx.moveTo(400, 315);
  ctx.lineTo(400, 420);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(120, 35, 45, 0.35)";
  ctx.stroke();

  // Lower gums & lower teeth arch
  ctx.fillStyle = "#d97780";
  ctx.beginPath();
  ctx.ellipse(400, 445, 185, 45, 0, 0, Math.PI * 2);
  ctx.fill();

  const lowerTeeth = [
    { x: 268, y: 398, w: 30, h: 34 },
    { x: 300, y: 400, w: 30, h: 36 },
    { x: 332, y: 402, w: 31, h: 37 },
    { x: 365, y: 403, w: 33, h: 38 },
    { x: 400, y: 403, w: 33, h: 38 },
    { x: 435, y: 402, w: 31, h: 37 },
    { x: 468, y: 400, w: 30, h: 36 },
    { x: 500, y: 398, w: 30, h: 34 },
  ];
  lowerTeeth.forEach((t) => drawTooth(t.x, t.y, t.w, t.h, false));

  // Sample localized mucosal patch / small whitish-red irritation on left buccal mucosa / lateral tongue margin
  ctx.save();
  // Erythematous halo
  const haloGrad = ctx.createRadialGradient(240, 305, 6, 240, 305, 36);
  haloGrad.addColorStop(0, "rgba(220, 50, 60, 0.9)");
  haloGrad.addColorStop(0.6, "rgba(195, 42, 55, 0.55)");
  haloGrad.addColorStop(1, "rgba(180, 40, 50, 0)");
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(240, 305, 36, 0, Math.PI * 2);
  ctx.fill();

  // Central whitish plaque / ulceration area
  ctx.beginPath();
  ctx.ellipse(240, 305, 16, 11, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = "#f4ebe6";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#d96b70";
  ctx.stroke();
  ctx.restore();

  // Subtle dental flash highlight
  const flashGrad = ctx.createRadialGradient(350, 260, 10, 350, 260, 180);
  flashGrad.addColorStop(0, "rgba(255, 255, 255, 0.16)");
  flashGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = flashGrad;
  ctx.fillRect(150, 140, 500, 320);

  ctx.restore();

  // Subtle sample watermark label in corner
  ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
  ctx.beginPath();
  ctx.roundRect(18, height - 46, 255, 30, 6);
  ctx.fill();
  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 13px sans-serif";
  ctx.fillText("Sample Oral Mucosa Reference", 30, height - 26);

  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.92),
    mimeType: "image/jpeg",
  };
}
