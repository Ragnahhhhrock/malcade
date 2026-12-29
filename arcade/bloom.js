import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import * as T from 'three';
export function bloom(R,S,C){const t=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),c=new EffectComposer(R,t);c.addPass(new RenderPass(S,C));c.addPass(new UnrealBloomPass(new T.Vector2(4,4),.4,.55,.95));c.addPass(new OutputPass);return c}
