// Rebuild the static artwork with "node --experimental-strip-types concepts/posters.mjs".
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { loop, palettes, shapes, variants } from "./sculptures.ts";

const directory = new URL("./assets/studio/", import.meta.url);
mkdirSync(directory, { recursive:true });
const browser = await chromium.launch({channel: process.env.CHROME_CHANNEL || "chrome", args:["--enable-unsafe-swiftshader"]});
try {
  const page = await browser.newPage();
  for (const [name, shape] of Object.entries(shapes)) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(name)) continue;
    const sheets = await page.evaluate(({shape,count,frames}) => {
      const canvas = document.createElement("canvas");
      const sheet = document.createElement("canvas");
      const w = 576, h = 432;
      sheet.width = w;
      sheet.height = h * frames.length;
      canvas.width = w;
      canvas.height = h;
      const ctx = sheet.getContext("2d");
      const gl = canvas.getContext("webgl2", {alpha:true,antialias:true});
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER,shape.vertex],[gl.FRAGMENT_SHADER,shape.fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program,shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const uniform = key => gl.getUniformLocation(program,key);
      gl.uniform2f(uniform("resolution"),w,h);
      const result = [];
      for(let scheme=0;scheme<count;scheme++) {
        ctx.clearRect(0,0,w,sheet.height);
        gl.uniform1i(uniform("scheme"),scheme);
        if (shape.transparent) {
          gl.enable(gl.BLEND);
          gl.blendFuncSeparate(gl.SRC_ALPHA,scheme===3 ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        } else gl.enable(gl.DEPTH_TEST);
        for(const [row, variant] of frames.entries()) {
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.uniform1i(uniform("variant"),variant);
          gl.drawArraysInstanced(gl[shape.primitive],0,shape.vertices,shape.instances);
          ctx.drawImage(canvas,0,h*row);
        }
        result.push(sheet.toDataURL("image/webp",.84).split(",")[1]);
      }
      gl.deleteProgram(program);
      return result;
    }, { shape, count:palettes.length, frames:[loop, ...Object.values(variants)] });
    sheets.forEach((data,i) => writeFileSync(new URL(palettes[i]+"-"+name+".webp",directory),Buffer.from(data,"base64")));
    console.log(name, "ready");
  }
} finally {
  await browser.close();
}
