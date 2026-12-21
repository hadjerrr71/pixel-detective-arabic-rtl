// Traitement d'image réel (Sobel) pour la mission « Œuf d'or ».
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Image introuvable : ${src}`));
    img.src = src;
  });
}

function drawToGray(img, size) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  const scale = Math.min(size / img.width, size / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  const data = ctx.getImageData(0, 0, size, size).data;
  const gray = new Float32Array(size * size);
  for (let i = 0; i < size * size; i += 1) {
    gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }
  return gray;
}

function sobel(gray, size) {
  const edges = new Float32Array(size * size);
  const at = (x, y) => gray[Math.min(size - 1, Math.max(0, y)) * size + Math.min(size - 1, Math.max(0, x))];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const gx =
        at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1) -
        (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1));
      const gy =
        at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1) -
        (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1));
      edges[y * size + x] = Math.min(255, Math.hypot(gx, gy));
    }
  }
  return edges;
}

// Prépare les deux cartes de contours + une image de comparaison.
export async function compareImages(srcA, srcB, size = 220) {
  const [imgA, imgB] = await Promise.all([loadImage(srcA), loadImage(srcB)]);
  const edgeA = sobel(drawToGray(imgA, size), size);
  const edgeB = sobel(drawToGray(imgB, size), size);

  const canvasA = document.createElement("canvas");
  const canvasB = document.createElement("canvas");
  const canvasDiff = document.createElement("canvas");
  [canvasA, canvasB, canvasDiff].forEach((canvas) => {
    canvas.width = size;
    canvas.height = size;
  });

  const ctxA = canvasA.getContext("2d");
  const ctxB = canvasB.getContext("2d");
  const ctxD = canvasDiff.getContext("2d");
  const dataA = ctxA.createImageData(size, size);
  const dataB = ctxB.createImageData(size, size);
  const dataD = ctxD.createImageData(size, size);

  let differences = 0;
  for (let i = 0; i < size * size; i += 1) {
    const a = edgeA[i];
    const b = edgeB[i];
    const sa = a > 70 ? 235 : Math.min(235, a * 1.6);
    const sb = b > 70 ? 235 : Math.min(235, b * 1.6);
    dataA.data[i * 4] = sa;
    dataA.data[i * 4 + 1] = sa;
    dataA.data[i * 4 + 2] = sa;
    dataA.data[i * 4 + 3] = 255;
    dataB.data[i * 4] = sb;
    dataB.data[i * 4 + 1] = sb;
    dataB.data[i * 4 + 2] = sb;
    dataB.data[i * 4 + 3] = 255;

    const strongA = a > 70;
    const strongB = b > 70;
    if (strongA && strongB) {
      dataD.data[i * 4] = 220;
      dataD.data[i * 4 + 1] = 220;
      dataD.data[i * 4 + 2] = 220;
    } else if (strongA || strongB) {
      differences += 1;
      dataD.data[i * 4] = 214;
      dataD.data[i * 4 + 1] = 74;
      dataD.data[i * 4 + 2] = 74;
    } else {
      dataD.data[i * 4] = 12;
      dataD.data[i * 4 + 1] = 14;
      dataD.data[i * 4 + 2] = 20;
    }
    dataD.data[i * 4 + 3] = 255;
  }
  ctxA.putImageData(dataA, 0, 0);
  ctxB.putImageData(dataB, 0, 0);
  ctxD.putImageData(dataD, 0, 0);

  return {
    a: canvasA.toDataURL("image/png"),
    b: canvasB.toDataURL("image/png"),
    diff: canvasDiff.toDataURL("image/png"),
    differences,
    ratio: differences / (size * size),
  };
}
// Produit une image locale de contours Sobel à partir d'une preuve.
export async function processImageSobel(src, size = 260) {
  const img = await loadImage(src);
  const edges = sobel(drawToGray(img, size), size);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const output = ctx.createImageData(size, size);
  for (let i = 0; i < edges.length; i += 1) {
    const value = Math.min(255, edges[i] * 1.65);
    output.data[i * 4] = value;
    output.data[i * 4 + 1] = value;
    output.data[i * 4 + 2] = value;
    output.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(output, 0, 0);
  return canvas.toDataURL("image/png");
}
