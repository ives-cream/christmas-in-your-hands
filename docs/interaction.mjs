// Easy actions are the default; the scene listens to this shared preference.
export const interaction={advancedSpread:false};
if(typeof window!=='undefined')try{interaction.advancedSpread=window.localStorage.getItem('christmas-advanced-spread')==='true'}catch{}
export class QuickFistToggle{
  constructor(){this.enabled=true;this.since=null;this.latched=false;this.lastToggle=-Infinity}
  update(isFist,now,blocked=false){if(!isFist||blocked){this.since=null;this.latched=false;return this.enabled}if(this.since===null)this.since=now;if(!this.latched&&now-this.since>=100&&now-this.lastToggle>=450){this.enabled=!this.enabled;this.latched=true;this.lastToggle=now}return this.enabled}
  reset(){this.since=null;this.latched=false}
}
