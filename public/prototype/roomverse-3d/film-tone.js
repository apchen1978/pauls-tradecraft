// A film-like colour response for a ROOMVERSE room (Paul 2027-01-01, first made for Room 04): bright colours fade towards white the way they do in a photograph,
// and dark corners keep some detail. Part of the picture goes through AgX; ACES keeps the contrast. Each room brings its own numbers, because each has its own light.
//   mix: how much of the film response to use; gain: its exposure; contrast and saturation: put back what AgX alone takes away.
export function filmTone(THREE, renderer, { mix = 0.45, gain = 1.2, contrast = 1.2, saturation = 1.3 } = {}) {
  const n = (value) => value.toFixed(3), plain = "vec3 CustomToneMapping( vec3 color ) { return color; }", chunk = THREE.ShaderChunk.tonemapping_pars_fragment;
  if (!chunk.includes(plain)) { renderer.toneMapping = THREE.ACESFilmicToneMapping; return false; } // a three.js without this hook keeps the old look
  THREE.ShaderChunk.tonemapping_pars_fragment = chunk.replace(plain, `vec3 CustomToneMapping( vec3 color ) {
    vec3 film = pow( max( AgXToneMapping( color * ${n(gain)} ), vec3( 0. ) ), vec3( ${n(contrast)} ) );
    film = mix( vec3( dot( film, vec3( .2126, .7152, .0722 ) ) ), film, ${n(saturation)} );
    return clamp( mix( ACESFilmicToneMapping( color ), film, ${n(mix)} ), 0., 1. );
  }`);
  renderer.toneMapping = THREE.CustomToneMapping;
  return true;
}
