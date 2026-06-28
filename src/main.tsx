import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {GcsWrapper, init_planegcs_module} from "@salusoft89/planegcs";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = (window as any).__VSCODE_BASE__;

async function bootstrap() {
  try {
    const wasmPath = `${base}/wasm/planegcs.wasm`;
    const mod = await init_planegcs_module({
    locateFile: () => wasmPath
    });
    const gcs_system_wasm = new mod.GcsSystem();
    const gcs_wrapper = new GcsWrapper(gcs_system_wasm);
    globalThis.planegcs = gcs_wrapper;
  } catch (error) {
    console.error(error);
  }
}

bootstrap();

createRoot(document.getElementById('root')!).render(
  <App />
)