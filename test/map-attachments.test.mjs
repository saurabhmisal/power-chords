import test from 'node:test';
import assert from 'node:assert/strict';
import {validateMapAttachment} from '../src/runtime/engine.mjs';
const point={type:'Point',coordinates:[73.85,18.55]};
const feature={type:'Feature',geometry:point,properties:{name:'Example'}};
test('map output accepts valid points, lines and collections only in map skills',()=>{
 for(const id of ['49','50','51','52']){
  for(const value of [point,feature,{type:'FeatureCollection',features:[feature]},{type:'LineString',coordinates:[[0,1],[1,2]]}])validateMapAttachment(id,JSON.stringify(value));
 }
 assert.throws(()=>validateMapAttachment('01',JSON.stringify(point)));
});
test('bad geometry, invalid ranges, empty collections and unrelated content are rejected',()=>{
 for(const value of ['<html>',JSON.stringify({}),JSON.stringify({type:'FeatureCollection',features:[]}),JSON.stringify({type:'Point',coordinates:[200,0]}),JSON.stringify({type:'LineString',coordinates:[[0,0]]}),JSON.stringify({type:'Polygon',coordinates:[[[0,0],[1,0],[1,1],[0,1]]]})])assert.throws(()=>validateMapAttachment('49',value));
});
