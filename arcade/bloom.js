import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import * as T from 'three';
export function bloom(R,S,C){const t=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),c=new EffectComposer(R,t);c.addPass(new RenderPass(S,C));const b=new UnrealBloomPass(new T.Vector2(4,4),.4,.55,.95);Object.assign(b.blendMaterial,{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}); // keep the see-through screens see-through
  c.addPass(b);c.addPass(new OutputPass);return c}
