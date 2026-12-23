// Tính vector đặc trưng MobileNet v2 trong Node, cùng mô hình với trình duyệt (html/assets/js/scanner.js).
import * as tf from '@tensorflow/tfjs';
import { setWasmPaths } from '@tensorflow/tfjs-backend-wasm';
import * as mobilenet from '@tensorflow-models/mobilenet';
import sharp from 'sharp';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
let model;

export const loadModel = async () => {
  setWasmPaths(path.dirname(require.resolve('@tensorflow/tfjs-backend-wasm')) + path.sep);
  await tf.setBackend('wasm');
  await tf.ready();
  model = await mobilenet.load({ version: 2, alpha: 1.0 });
};

export const embedFile = async file => {
  const { data, info } = await sharp(file).rotate().flatten({ background: '#fff' }).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return tf.tidy(() => {
    const e = model.infer(tf.tensor3d(new Uint8Array(data), [info.height, info.width, 3], 'int32'), true).flatten();
    return Float32Array.from(e.div(e.norm()).dataSync());
  });
};
