import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {runesForVersion,runeForVersion} from '../src/data/runes.js';
import {RUNE_ART,runeArtPath} from '../src/ui/runeArt.js';
import {assetUrl} from '../src/services/assets.js';

test('rune art: every current ID has one original RGBA PNG and unchanged identity',async()=>{
 const manifest=JSON.parse(await fs.readFile(new URL('../docs/RUNE_ASSET_MANIFEST_0.18.0.json',import.meta.url),'utf8'));
 const runes=runesForVersion('0.14.0');
 assert.equal(runes.length,22);assert.deepEqual(Object.keys(RUNE_ART).sort(),runes.map(r=>r.id).sort());
 assert.deepEqual(['COMMON','UNCOMMON','RARE'].map(k=>runes.filter(r=>r.rarity===k).length),[11,7,4]);
 assert.equal(new Set(manifest.files.map(r=>r.file)).size,22);
 for(const definition of runes){
  const source=manifest.files.find(r=>r.id===definition.id),file=runeArtPath(definition);
  assert.equal(file,source.file);assert.equal(source.nameKo,definition.nameKo);assert.equal(source.rarity,definition.rarity);
  const bytes=await fs.readFile(new URL('../public/'+file,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),source.sha256);
  assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20),bytes[24],bytes[25]],[120,120,8,6]);
  assert.equal(assetUrl('rune',{rune:file},'/grammardealer/'),'/grammardealer/'+file);
 }
});
test('rune art: historical meteor and unknown IDs keep their existing gem, not a new rarity',()=>{
 assert.equal(runeArtPath(runeForVersion('rune.longSentence','0.3.0')),null);
 assert.equal(runeArtPath(runeForVersion('rune.longSentence','0.6.1')),null);
 assert.equal(runeArtPath(runeForVersion('rune.longSentence','0.9.0')),'assets/runes/rune.longSentence.png');
 assert.equal(runeArtPath({id:'rune.future',nameKo:'future',rarity:'RARE'}),null);
 assert.equal(runeArtPath(runeForVersion('rune.sv','0.1.1')),'assets/runes/rune.sv.png');
});
