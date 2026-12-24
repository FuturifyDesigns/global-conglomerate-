import media from './visual-assets.json' with {type:'json'};
export function resolveImage(image){if(!image?.src)return image;return media.replacements[image.src]||image;}
export function withProductMedia(product){const bundled=!product.image?.src||/^(products|originals)\//.test(product.image.src);const image=bundled?(media.products[product.id]||resolveImage(product.image)):product.image;return {...product,image};}
export const pageMedia=media.pages;
export const aboutMedia=media.about;
