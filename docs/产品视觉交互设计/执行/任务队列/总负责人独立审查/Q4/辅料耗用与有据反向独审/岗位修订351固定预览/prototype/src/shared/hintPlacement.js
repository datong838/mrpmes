export function hintPlacement(anchor,tip,viewport){
 const margin=12,gap=8;
 const left=Math.max(margin,Math.min(anchor.left,viewport.width-tip.width-margin));
 const below=anchor.bottom+gap,above=anchor.top-tip.height-gap;
 const top=below+tip.height<=viewport.height-margin?below:above>=margin?above:Math.max(margin,Math.min(below,viewport.height-tip.height-margin));
 const overlapsAnchor=left<anchor.right&&left+tip.width>anchor.left&&top<anchor.bottom&&top+tip.height>anchor.top;
 return {left,top,overlapsAnchor};
}
