import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import * as THREE from "../public/prototype/roomverse-3d/vendor/three.module.min.js";

const PAGE = "/prototype/roomverse-3d/kitchen/";
test("all 18 hanging leaves preserve the old envelopes and fit the existing 3 mm-radius strands with fewer triangles", () => {
  const src = readFileSync(new URL("../public/prototype/roomverse-3d/kitchen/kitchen.js", import.meta.url), "utf8");
  const start = src.indexOf("    const vineLeafGeometry =");
  const end = src.indexOf("    // Three cascading pothos vines", start);
  expect(start).toBeGreaterThan(0);
  expect(end).toBeGreaterThan(start);
  const make = new Function("THREE", src.slice(start, end) + "\nreturn vineLeafGeometry;")(THREE);
  const px = -1.04, py = 2.11, pz = -2.01;
  let leafCount = 0, oldVertices = 0, newVertices = 0, oldTriangles = 0, newTriangles = 0;
  const bounds = [];
  for (const [vxOff, , vDrop] of [[-.048,.22,.36],[.008,.26,.44],[.056,.18,.29]]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(px + vxOff, py + .118, pz + .04),
      new THREE.Vector3(px + vxOff * 1.15, py + .088, -1.905),
      new THREE.Vector3(px + vxOff * 1.25, py - vDrop * .42, -1.895),
      new THREE.Vector3(px + vxOff * 1.05, py - vDrop, -1.9)
    ]);
    for (let k = 1; k <= 6; k++) {
      const p = curve.getPointAt(k / 6.3), s = .022 + (k % 2) * .006, side = k % 2 ? 1 : -1;
      const prior = new THREE.SphereGeometry(s, 6, 4).scale(1.15,.25,.92).rotateX(.85).rotateZ(side*.35).translate(p.x+side*.012,p.y,p.z+.012);
      const leaf = make(p,s,side,k+(vxOff+.05)*100);
      prior.computeBoundingBox(); leaf.computeBoundingBox();
      const a = prior.boundingBox, b = leaf.boundingBox;
      // The notched base is buried in the existing 3.2 mm-radius stem, not floating.
      const pos = leaf.getAttribute("position"), normal = leaf.getAttribute("normal");
      expect(new THREE.Vector3().fromBufferAttribute(pos, 0).distanceTo(p)).toBeLessThan(.0008);
      for (const axis of ["x","y","z"]) {
        expect(b.min[axis]).toBeGreaterThanOrEqual(a.min[axis] - .000001);
        expect(b.max[axis]).toBeLessThanOrEqual(a.max[axis] + .000001);
      }
      const oldSize = a.getSize(new THREE.Vector3()), newSize = b.getSize(new THREE.Vector3());
      expect(newSize.x / oldSize.x).toBeGreaterThanOrEqual(.85);
      expect(newSize.y / oldSize.y).toBeGreaterThanOrEqual(.90);
      for (let i = 0; i < leaf.index.count; i += 3) {
        const v = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(pos,leaf.index.getX(i+k)));
        expect(new THREE.Triangle(...v).getArea()).toBeGreaterThan(1e-9);
      }
      for (let i=0;i<normal.count;i++) expect(new THREE.Vector3().fromBufferAttribute(normal,i).length()).toBeGreaterThan(.99);
      oldVertices += prior.attributes.position.count; newVertices += pos.count;
      oldTriangles += prior.index.count / 3; newTriangles += leaf.index.count / 3;
      bounds.push([a.clone(),b.clone()]);
      leafCount++;
      prior.dispose();leaf.dispose();
    }
  }
  for(let i=0;i<bounds.length;i++)for(let j=i+1;j<bounds.length;j++) {
    if(bounds[i][1].intersectsBox(bounds[j][1])) expect(bounds[i][0].intersectsBox(bounds[j][0])).toBe(true);
  }
  expect(leafCount).toBe(18);
  expect([oldVertices,newVertices]).toEqual([630,468]);
  expect([oldTriangles,newTriangles]).toEqual([648,432]);
});

for (const [lang,width] of [["zh",1440],["en",390]]) {
  test("the refined vines retain their single vertex-colour story-props mesh at " + width, async ({page}) => {
    test.setTimeout(180000);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.setViewportSize({width,height:width===390?844:900});
    await page.route("**/prototype/roomverse-3d/kitchen/kitchen.js?*",async route=>{
      const response=await route.fetch();
      const src=await response.text();
      const anchor="setMood, resize, render, camera, controls, info, moodSlots,";
      expect(src.split(anchor).length).toBe(2);
      const audit='vineBatchQA: () => { const list=[]; scene.traverse(o=>{if(o.isMesh&&o.name==="room03-story-props")list.push(o)}); const o=list[0]; return {count:list.length, vertices:o.geometry.attributes.position.count, triangles:o.geometry.index.count/3, materials:Array.isArray(o.material)?o.material.length:1, vertexColors:o.material.vertexColors, category:o.userData.category}; }, ';
      await route.fulfill({response,body:src.replace(anchor,audit+anchor)});
    });
    await page.goto(PAGE+"?lang="+lang+"&mood=daylight");
    await page.waitForFunction(()=>window.__room03?.info().wallArtLoaded&&window.__room03.info().yardLoaded&&window.__room03.info().drawCallsLastFrame>0,null,{timeout:120000});
    const read=()=>page.evaluate(()=>window.__room03.vineBatchQA());
    const expected={count:1,vertices:5671,triangles:5446,materials:1,vertexColors:true,category:"household-props"};
    expect(await read()).toEqual(expected);
    const button=page.locator('#moods button[data-mood="golden"]');
    await button.click(); await expect(button).toHaveAttribute("aria-pressed","true");
    expect(await read()).toEqual(expected);
    expect(errors).toEqual([]);
  });
}
