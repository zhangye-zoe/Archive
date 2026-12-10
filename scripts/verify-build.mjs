// Check the built site includes the exact source data before publishing.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const load=name=>JSON.parse(readFileSync('public/data/'+name+'.json','utf8'));
const html=readFileSync('dist/index.html','utf8');
const match=html.match(/<script\b(?=[^>]*\bid=["']archive-data["'])[^>]*>([\s\S]*?)<\/script>/i);
assert.ok(match,'Missing embedded archive data in built HTML');
const data=JSON.parse(match[1]);
assert.deepEqual(data,{papers:load('papers'),entries:load('entries')},'Built data differs from source');
const cancer=data.entries.filter(n=>n.module==='cancer');
assert.ok(cancer.every(n=>/\p{Script=Han}/u.test(n.title)&&Array.isArray(n.tags)&&n.tags.length),'A cancer note is missing its Chinese title or tags');
const revision=createHash('sha256').update(JSON.stringify(data).replace(/</g,'\\u003c')).digest('hex').slice(0,12);
assert.ok(html.includes('data-revision="'+revision+'"'),'Build data revision mismatch');
console.log('Verified archive revision '+revision+': '+data.papers.length+' papers, '+data.entries.length+' notes, '+cancer.length+' bilingual tagged cancer notes.');
