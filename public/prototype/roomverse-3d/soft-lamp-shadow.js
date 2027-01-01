// A lamp behind a fabric shade is a wide source, so what it hides has a soft edge. three.js samples its point shadow nine times within a few texels, which drew the
// side table's shadow on the sofa arm with a hard, stepped edge. Here sixteen samples spread over a small disc, turned a little at every pixel: wide enough to lose the steps, narrow enough to keep the branches in the vase readable on the wall.
export function softLampShadow(THREE, width = .038) {
  const chunk = THREE.ShaderChunk.shadowmap_pars_fragment, start = chunk.indexOf("vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;"), end = chunk.indexOf("( 1.0 / 9.0 );", start);
  if (start < 0 || end < 0 || chunk.indexOf("bd3D", start) < 0) return false; // another three.js: keep its own shadow
  THREE.ShaderChunk.shadowmap_pars_fragment = chunk.slice(0, start) + `vec3 side = normalize( cross( bd3D, abs( bd3D.y ) < .9 ? vec3( 0., 1., 0. ) : vec3( 1., 0., 0. ) ) ), rise = cross( bd3D, side );
      float turn = 6.2832 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ), lit = 0.;
      for ( int i = 0; i < 16; i ++ ) {
        float a = turn + float( i ) * 2.39996, r = ${width.toFixed(3)} * sqrt( ( float( i ) + .5 ) / 16. );
        lit += texture2DCompare( shadowMap, cubeToUV( bd3D + ( side * cos( a ) + rise * sin( a ) ) * r, texelSize.y ), dp );
      }
      return lit / 16.;` + chunk.slice(end + "( 1.0 / 9.0 );".length);
  return true;
}
