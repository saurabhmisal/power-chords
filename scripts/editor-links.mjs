// Fragments keep editor selection local and work on both Pages and file previews.
export function editorHref(slug, prefix=''){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug||''))throw Error('Invalid editor slug');
  return prefix+'editor.html#'+slug;
}
export const publishedEditor=slug=>editorHref(slug,'https://powerchords.lazo.tools/');
