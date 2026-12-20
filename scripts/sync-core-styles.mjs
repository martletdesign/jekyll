import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname,resolve} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..'),pkg=JSON.parse(await readFile(resolve(root,'package.json'),'utf8'));
const name=Object.keys({...pkg.dependencies,...pkg.devDependencies}).find(name=>/^@(martlet|krigsvold)\/core$/.test(name));
const require=createRequire(resolve(root,'package.json')),source=dirname(require.resolve(`${name}/package.json`));
const core=JSON.parse(await readFile(resolve(source,'package.json'),'utf8'));
const directory=resolve(root,"assets/css");
await mkdir(directory,{recursive:true});
const expected={};
for(const [file,exportName] of Object.entries({'martlet.css':'martlet.css','fonts.css':'reference-fonts.css','shell.css':'reference-shell.css'})){
 const bytes=await readFile(resolve(source,'dist',exportName));
 if(!bytes.toString('utf8').includes('SPDX-FileCopyrightText: 2026 James P. Howard, II') || !bytes.toString('utf8').includes('SPDX-License-Identifier: MIT') || !bytes.toString('utf8').includes('Permission is hereby granted') || !bytes.toString('utf8').includes('--martlet-design-system: "Martlet";') || !bytes.toString('utf8').includes('--martlet-version: "'+core.version+'";')) throw new Error(file+' lacks Core distribution provenance');
 expected[file]=createHash('sha256').update(bytes).digest('hex');
 if(process.argv.includes('--check')){
  const actual=await readFile(resolve(directory,file));
  if(!actual.equals(bytes))throw new Error(`${file} differs from ${name}@${core.version}; edit Core, then run npm run styles:sync`);
 }else await writeFile(resolve(directory,file),bytes);
}
const unexpected=(await readdir(directory)).filter(file=>file.endsWith('.css')&&!Object.hasOwn(expected,file));
if(unexpected.length)throw new Error(`Local stylesheet definitions are forbidden: ${unexpected.join(', ')}`);
const manifest=JSON.stringify({package:name,version:core.version,source:pkg.dependencies[name],files:expected},null,2)+'\n';
if(process.argv.includes('--check')){
 if(await readFile(resolve(directory,'core-styles.json'),'utf8')!==manifest)throw new Error('Core stylesheet manifest is stale');
}else await writeFile(resolve(directory,'core-styles.json'),manifest);
console.log(`${name}@${core.version}: canonical stylesheet bytes verified`);

if(process.argv.includes('--check')){
 const version=(await readFile(resolve(root,'VERSION'),'utf8')).trim();
 const layout=await readFile(resolve(root,'_layouts/default.html'),'utf8');
 for(const [key,value] of Object.entries({'design-system':'Martlet','design-system-version':core.version,'design-system-license':'MIT','design-system-author':'James P. Howard, II','design-system-implementation':'martletdesign/jekyll','design-system-implementation-version':version})){
  if(!layout.includes('<meta name="'+key+'" content="'+value+'">'))throw new Error('Stale layout provenance: '+key);
 }
 const license=(await readFile(resolve(root,'LICENSE'),'utf8')).trimEnd().split('\n').map(line=>' *'+(line?' '+line:'')).join('\n');
 for(const file of await readdir(resolve(root,'assets/js'))){
  if(!/\.(?:js|mjs)$/.test(file))continue;
  const code=await readFile(resolve(root,'assets/js',file),'utf8');
  if(!code.startsWith('/*! Martlet Jekyll')||!code.includes('SPDX-License-Identifier: MIT')||!code.includes(license))throw new Error('Missing JavaScript license: '+file);
 }
}
