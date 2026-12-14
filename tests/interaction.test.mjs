import test from 'node:test';
import assert from 'node:assert/strict';
import {QuickFistToggle,interaction} from '../docs/interaction.mjs';
test('advanced two-hand spread defaults off to avoid accidental scatter',()=>assert.equal(interaction.advancedSpread,false));
test('a short fist toggles lights once, with no need to hold',()=>{const f=new QuickFistToggle();assert.equal(f.update(true,0),true);assert.equal(f.update(true,120),false);assert.equal(f.update(true,600),false);assert.equal(f.update(false,700),false);assert.equal(f.update(true,800),false);assert.equal(f.update(true,920),true);assert.equal(f.update(false,1000),true)});
test('holding an ornament does not toggle the lights',()=>{const f=new QuickFistToggle();f.update(true,0,true);assert.equal(f.update(true,300,true),true)});
