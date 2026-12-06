const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent('<canvas id=c width=64 height=64></canvas>');
  const r = await p.evaluate(() => {
    const c = document.getElementById('c'); const gl = c.getContext('webgl2', {premultipliedAlpha:true, antialias:false});
    if (!gl) return {gl2:false, gl1: !!document.createElement('canvas').getContext('webgl')};
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return { gl2:true, renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), cbf: !!gl.getExtension('EXT_color_buffer_float'), tfl: !!gl.getExtension('OES_texture_float_linear'), maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
  });
  console.log(JSON.stringify(r));
  await b.close();
})();
