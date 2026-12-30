import {readFile,writeFile,readdir,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';

export async function buildAppearance(root,directory){
  const files={};
  for(const extension of ['css']){
    const source=await readFile(join(root,'landing/appearance.'+extension),'utf8');
    const name='appearance-'+createHash('sha256').update(source).digest('hex').slice(0,12)+'.'+extension;
    await writeFile(join(directory,name),source);
    files[extension]=name;
  }
  for(const file of await readdir(directory))if(/^appearance-[a-f0-9]{12}\.(css|js)$/.test(file)&&!Object.values(files).includes(file))await rm(join(directory,file));
  return files;
}

export function withAppearance(page,prefix,assets,{editor=false}={}){
  if(page.includes('data-pc-appearance'))return page;
  page=page.replace('<html ','<html data-pc-appearance'+(editor?' data-pc-editor':'')+' ');
  page=page.replace(/(<meta name="theme-color" content=")[^"]*(")/i,'$1#ffffff$2');
  return page.replace('</head>','<link rel="stylesheet" href="'+prefix+assets.css+'"></head>');
}
