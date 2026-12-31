var tf=Object.create;var Hn=Object.defineProperty;var rf=Object.getOwnPropertyDescriptor;var of=Object.getOwnPropertyNames;var nf=Object.getPrototypeOf,sf=Object.prototype.hasOwnProperty;var qn=(t,e)=>()=>{try{return e||t((e={exports:{}}).exports,e),e.exports}catch(r){throw e=0,r}},it=(t,e)=>{for(var r in e)Hn(t,r,{get:e[r],enumerable:!0})},af=(t,e,r,o)=>{if(e&&typeof e=="object"||typeof e=="function")for(let n of of(e))!sf.call(t,n)&&n!==r&&Hn(t,n,{get:()=>e[n],enumerable:!(o=rf(e,n))||o.enumerable});return t};var lf=(t,e,r)=>(r=t!=null?tf(nf(t)):{},af(e||!t||!t.__esModule?Hn(r,"default",{value:t,enumerable:!0}):r,t));var Pa=qn((Ux,La)=>{La.exports=Y;var Fe=null;try{Fe=new WebAssembly.Instance(new WebAssembly.Module(new Uint8Array([0,97,115,109,1,0,0,0,1,13,2,96,0,1,127,96,4,127,127,127,127,1,127,3,7,6,0,1,1,1,1,1,6,6,1,127,1,65,0,11,7,50,6,3,109,117,108,0,1,5,100,105,118,95,115,0,2,5,100,105,118,95,117,0,3,5,114,101,109,95,115,0,4,5,114,101,109,95,117,0,5,8,103,101,116,95,104,105,103,104,0,0,10,191,1,6,4,0,35,0,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,126,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,127,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,128,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,129,34,4,66,32,135,167,36,0,32,4,167,11,36,1,1,126,32,0,173,32,1,173,66,32,134,132,32,2,173,32,3,173,66,32,134,132,130,34,4,66,32,135,167,36,0,32,4,167,11])),{}).exports}catch{}function Y(t,e,r){this.low=t|0,this.high=e|0,this.unsigned=!!r}Y.prototype.__isLong__;Object.defineProperty(Y.prototype,"__isLong__",{value:!0});function Ee(t){return(t&&t.__isLong__)===!0}Y.isLong=Ee;var $a={},Ra={};function vt(t,e){var r,o,n;return e?(t>>>=0,(n=0<=t&&t<256)&&(o=Ra[t],o)?o:(r=Q(t,(t|0)<0?-1:0,!0),n&&(Ra[t]=r),r)):(t|=0,(n=-128<=t&&t<128)&&(o=$a[t],o)?o:(r=Q(t,t<0?-1:0,!1),n&&($a[t]=r),r))}Y.fromInt=vt;function _e(t,e){if(isNaN(t))return e?Tt:ke;if(e){if(t<0)return Tt;if(t>=ka)return Oa}else{if(t<=-Fa)return ye;if(t+1>=Fa)return Da}return t<0?_e(-t,e).neg():Q(t%Jt|0,t/Jt|0,e)}Y.fromNumber=_e;function Q(t,e,r){return new Y(t,e,r)}Y.fromBits=Q;var ko=Math.pow;function as(t,e,r){if(t.length===0)throw Error("empty string");if(t==="NaN"||t==="Infinity"||t==="+Infinity"||t==="-Infinity")return ke;if(typeof e=="number"?(r=e,e=!1):e=!!e,r=r||10,r<2||36<r)throw RangeError("radix");var o;if((o=t.indexOf("-"))>0)throw Error("interior hyphen");if(o===0)return as(t.substring(1),e,r).neg();for(var n=_e(ko(r,8)),s=ke,i=0;i<t.length;i+=8){var a=Math.min(8,t.length-i),l=parseInt(t.substring(i,i+a),r);if(a<8){var c=_e(ko(r,a));s=s.mul(c).add(_e(l))}else s=s.mul(n),s=s.add(_e(l))}return s.unsigned=e,s}Y.fromString=as;function Oe(t,e){return typeof t=="number"?_e(t,e):typeof t=="string"?as(t,e):Q(t.low,t.high,typeof e=="boolean"?e:t.unsigned)}Y.fromValue=Oe;var Aa=65536,Of=1<<24,Jt=Aa*Aa,ka=Jt*Jt,Fa=ka/2,_a=vt(Of),ke=vt(0);Y.ZERO=ke;var Tt=vt(0,!0);Y.UZERO=Tt;var Zt=vt(1);Y.ONE=Zt;var Na=vt(1,!0);Y.UONE=Na;var is=vt(-1);Y.NEG_ONE=is;var Da=Q(-1,2147483647,!1);Y.MAX_VALUE=Da;var Oa=Q(-1,-1,!0);Y.MAX_UNSIGNED_VALUE=Oa;var ye=Q(0,-2147483648,!1);Y.MIN_VALUE=ye;var F=Y.prototype;F.toInt=function(){return this.unsigned?this.low>>>0:this.low};F.toNumber=function(){return this.unsigned?(this.high>>>0)*Jt+(this.low>>>0):this.high*Jt+(this.low>>>0)};F.toString=function(e){if(e=e||10,e<2||36<e)throw RangeError("radix");if(this.isZero())return"0";if(this.isNegative())if(this.eq(ye)){var r=_e(e),o=this.div(r),n=o.mul(r).sub(this);return o.toString(e)+n.toInt().toString(e)}else return"-"+this.neg().toString(e);for(var s=_e(ko(e,6),this.unsigned),i=this,a="";;){var l=i.div(s),c=i.sub(l.mul(s)).toInt()>>>0,u=c.toString(e);if(i=l,i.isZero())return u+a;for(;u.length<6;)u="0"+u;a=""+u+a}};F.getHighBits=function(){return this.high};F.getHighBitsUnsigned=function(){return this.high>>>0};F.getLowBits=function(){return this.low};F.getLowBitsUnsigned=function(){return this.low>>>0};F.getNumBitsAbs=function(){if(this.isNegative())return this.eq(ye)?64:this.neg().getNumBitsAbs();for(var e=this.high!=0?this.high:this.low,r=31;r>0&&(e&1<<r)==0;r--);return this.high!=0?r+33:r+1};F.isZero=function(){return this.high===0&&this.low===0};F.eqz=F.isZero;F.isNegative=function(){return!this.unsigned&&this.high<0};F.isPositive=function(){return this.unsigned||this.high>=0};F.isOdd=function(){return(this.low&1)===1};F.isEven=function(){return(this.low&1)===0};F.equals=function(e){return Ee(e)||(e=Oe(e)),this.unsigned!==e.unsigned&&this.high>>>31===1&&e.high>>>31===1?!1:this.high===e.high&&this.low===e.low};F.eq=F.equals;F.notEquals=function(e){return!this.eq(e)};F.neq=F.notEquals;F.ne=F.notEquals;F.lessThan=function(e){return this.comp(e)<0};F.lt=F.lessThan;F.lessThanOrEqual=function(e){return this.comp(e)<=0};F.lte=F.lessThanOrEqual;F.le=F.lessThanOrEqual;F.greaterThan=function(e){return this.comp(e)>0};F.gt=F.greaterThan;F.greaterThanOrEqual=function(e){return this.comp(e)>=0};F.gte=F.greaterThanOrEqual;F.ge=F.greaterThanOrEqual;F.compare=function(e){if(Ee(e)||(e=Oe(e)),this.eq(e))return 0;var r=this.isNegative(),o=e.isNegative();return r&&!o?-1:!r&&o?1:this.unsigned?e.high>>>0>this.high>>>0||e.high===this.high&&e.low>>>0>this.low>>>0?-1:1:this.sub(e).isNegative()?-1:1};F.comp=F.compare;F.negate=function(){return!this.unsigned&&this.eq(ye)?ye:this.not().add(Zt)};F.neg=F.negate;F.add=function(e){Ee(e)||(e=Oe(e));var r=this.high>>>16,o=this.high&65535,n=this.low>>>16,s=this.low&65535,i=e.high>>>16,a=e.high&65535,l=e.low>>>16,c=e.low&65535,u=0,p=0,f=0,h=0;return h+=s+c,f+=h>>>16,h&=65535,f+=n+l,p+=f>>>16,f&=65535,p+=o+a,u+=p>>>16,p&=65535,u+=r+i,u&=65535,Q(f<<16|h,u<<16|p,this.unsigned)};F.subtract=function(e){return Ee(e)||(e=Oe(e)),this.add(e.neg())};F.sub=F.subtract;F.multiply=function(e){if(this.isZero())return ke;if(Ee(e)||(e=Oe(e)),Fe){var r=Fe.mul(this.low,this.high,e.low,e.high);return Q(r,Fe.get_high(),this.unsigned)}if(e.isZero())return ke;if(this.eq(ye))return e.isOdd()?ye:ke;if(e.eq(ye))return this.isOdd()?ye:ke;if(this.isNegative())return e.isNegative()?this.neg().mul(e.neg()):this.neg().mul(e).neg();if(e.isNegative())return this.mul(e.neg()).neg();if(this.lt(_a)&&e.lt(_a))return _e(this.toNumber()*e.toNumber(),this.unsigned);var o=this.high>>>16,n=this.high&65535,s=this.low>>>16,i=this.low&65535,a=e.high>>>16,l=e.high&65535,c=e.low>>>16,u=e.low&65535,p=0,f=0,h=0,m=0;return m+=i*u,h+=m>>>16,m&=65535,h+=s*u,f+=h>>>16,h&=65535,h+=i*c,f+=h>>>16,h&=65535,f+=n*u,p+=f>>>16,f&=65535,f+=s*c,p+=f>>>16,f&=65535,f+=i*l,p+=f>>>16,f&=65535,p+=o*u+n*c+s*l+i*a,p&=65535,Q(h<<16|m,p<<16|f,this.unsigned)};F.mul=F.multiply;F.divide=function(e){if(Ee(e)||(e=Oe(e)),e.isZero())throw Error("division by zero");if(Fe){if(!this.unsigned&&this.high===-2147483648&&e.low===-1&&e.high===-1)return this;var r=(this.unsigned?Fe.div_u:Fe.div_s)(this.low,this.high,e.low,e.high);return Q(r,Fe.get_high(),this.unsigned)}if(this.isZero())return this.unsigned?Tt:ke;var o,n,s;if(this.unsigned){if(e.unsigned||(e=e.toUnsigned()),e.gt(this))return Tt;if(e.gt(this.shru(1)))return Na;s=Tt}else{if(this.eq(ye)){if(e.eq(Zt)||e.eq(is))return ye;if(e.eq(ye))return Zt;var i=this.shr(1);return o=i.div(e).shl(1),o.eq(ke)?e.isNegative()?Zt:is:(n=this.sub(e.mul(o)),s=o.add(n.div(e)),s)}else if(e.eq(ye))return this.unsigned?Tt:ke;if(this.isNegative())return e.isNegative()?this.neg().div(e.neg()):this.neg().div(e).neg();if(e.isNegative())return this.div(e.neg()).neg();s=ke}for(n=this;n.gte(e);){o=Math.max(1,Math.floor(n.toNumber()/e.toNumber()));for(var a=Math.ceil(Math.log(o)/Math.LN2),l=a<=48?1:ko(2,a-48),c=_e(o),u=c.mul(e);u.isNegative()||u.gt(n);)o-=l,c=_e(o,this.unsigned),u=c.mul(e);c.isZero()&&(c=Zt),s=s.add(c),n=n.sub(u)}return s};F.div=F.divide;F.modulo=function(e){if(Ee(e)||(e=Oe(e)),Fe){var r=(this.unsigned?Fe.rem_u:Fe.rem_s)(this.low,this.high,e.low,e.high);return Q(r,Fe.get_high(),this.unsigned)}return this.sub(this.div(e).mul(e))};F.mod=F.modulo;F.rem=F.modulo;F.not=function(){return Q(~this.low,~this.high,this.unsigned)};F.and=function(e){return Ee(e)||(e=Oe(e)),Q(this.low&e.low,this.high&e.high,this.unsigned)};F.or=function(e){return Ee(e)||(e=Oe(e)),Q(this.low|e.low,this.high|e.high,this.unsigned)};F.xor=function(e){return Ee(e)||(e=Oe(e)),Q(this.low^e.low,this.high^e.high,this.unsigned)};F.shiftLeft=function(e){return Ee(e)&&(e=e.toInt()),(e&=63)===0?this:e<32?Q(this.low<<e,this.high<<e|this.low>>>32-e,this.unsigned):Q(0,this.low<<e-32,this.unsigned)};F.shl=F.shiftLeft;F.shiftRight=function(e){return Ee(e)&&(e=e.toInt()),(e&=63)===0?this:e<32?Q(this.low>>>e|this.high<<32-e,this.high>>e,this.unsigned):Q(this.high>>e-32,this.high>=0?0:-1,this.unsigned)};F.shr=F.shiftRight;F.shiftRightUnsigned=function(e){if(Ee(e)&&(e=e.toInt()),e&=63,e===0)return this;var r=this.high;if(e<32){var o=this.low;return Q(o>>>e|r<<32-e,r>>>e,this.unsigned)}else return e===32?Q(r,0,this.unsigned):Q(r>>>e-32,0,this.unsigned)};F.shru=F.shiftRightUnsigned;F.shr_u=F.shiftRightUnsigned;F.toSigned=function(){return this.unsigned?Q(this.low,this.high,!1):this};F.toUnsigned=function(){return this.unsigned?this:Q(this.low,this.high,!0)};F.toBytes=function(e){return e?this.toBytesLE():this.toBytesBE()};F.toBytesLE=function(){var e=this.high,r=this.low;return[r&255,r>>>8&255,r>>>16&255,r>>>24,e&255,e>>>8&255,e>>>16&255,e>>>24]};F.toBytesBE=function(){var e=this.high,r=this.low;return[e>>>24,e>>>16&255,e>>>8&255,e&255,r>>>24,r>>>16&255,r>>>8&255,r&255]};Y.fromBytes=function(e,r,o){return o?Y.fromBytesLE(e,r):Y.fromBytesBE(e,r)};Y.fromBytesLE=function(e,r){return new Y(e[0]|e[1]<<8|e[2]<<16|e[3]<<24,e[4]|e[5]<<8|e[6]<<16|e[7]<<24,r)};Y.fromBytesBE=function(e,r){return new Y(e[4]<<24|e[5]<<16|e[6]<<8|e[7],e[0]<<24|e[1]<<16|e[2]<<8|e[3],r)}});var gl=qn(()=>{});var xl=qn(()=>{});var kr=class{constructor(e,r){this.backend=e,this.dataMover=r,this.data=new WeakMap,this.dataIdsCount=0}get(e){return this.data.has(e)||this.dataMover.moveData(this.backend,e),this.data.get(e)}set(e,r){this.dataIdsCount++,this.data.set(e,r)}has(e){return this.data.has(e)}delete(e){return this.dataIdsCount--,this.data.delete(e)}numDataIds(){return this.dataIdsCount}},gt=class{refCount(e){return we("refCount")}incRef(e){return we("incRef")}timerAvailable(){return!0}time(e){return we("time")}read(e){return we("read")}readSync(e){return we("readSync")}readToGPU(e,r){return we("readToGPU")}numDataIds(){return we("numDataIds")}disposeData(e,r){return we("disposeData")}write(e,r,o){return we("write")}move(e,r,o,n,s){return we("move")}createTensorFromGPUData(e,r,o){return we("createTensorFromGPUData")}memory(){return we("memory")}floatPrecision(){return we("floatPrecision")}epsilon(){return this.floatPrecision()===32?1e-7:1e-4}dispose(){return we("dispose")}};function we(t){throw new Error(`'${t}' not yet implemented or not found in the registry. This kernel may not be supported by the tfjs backend you have chosen`)}function Wi(t){let e=t.length,r=0;for(;e>0;)r=Math.random()*e|0,e--,xo(t,e,r)}function cf(t,e){if(t.length!==e.length)throw new Error(`Array sizes must match to be shuffled together First array length was ${t.length}Second array length was ${e.length}`);let r=t.length,o=0;for(;r>0;)o=Math.random()*r|0,r--,xo(t,r,o),xo(e,r,o)}function zt(t,e,r){return Math.max(t,Math.min(e,r))}function uf(t){return t%2===0?t:t+1}function xo(t,e,r){let o=t[e];t[e]=t[r],t[r]=o}function pf(t){let e=0;for(let r=0;r<t.length;r++)e+=t[r];return e}function ff(t,e){let r=Math.random();return e*r+(1-r)*t}function hf(t,e){let r=0;for(let o=0;o<t.length;o++){let n=Number(t[o])-Number(e[o]);r+=n*n}return r}function S(t,e){if(!t)throw new Error(typeof e=="string"?e:e())}function wo(t,e,r=""){S(Ht(t,e),()=>r+` Shapes ${t} and ${e} must match`)}function Xn(t){S(t!=null,()=>"The input to the tensor constructor must be a non-null value.")}function Z(t){if(t.length===0)return 1;let e=t[0];for(let r=1;r<t.length;r++)e*=t[r];return e}function mf(t){return t.length===0}function df(t,e){if(t===e)return!0;if(t==null||e==null||t.length!==e.length)return!1;for(let r=0;r<t.length;r++)if(t[r]!==null&&e[r]!==null&&t[r]!==e[r])return!1;return!0}function Ht(t,e){if(t===e)return!0;if(t==null||e==null||t.length!==e.length)return!1;for(let r=0;r<t.length;r++)if(t[r]!==e[r])return!1;return!0}function Nr(t){return t%1===0}function gf(t){if(Math.tanh!=null)return Math.tanh(t);if(t===1/0)return 1;if(t===-1/0)return-1;{let e=Math.exp(2*t);return(e-1)/(e+1)}}function xf(t){let e=Math.ceil(Math.sqrt(t));return[e,Math.ceil(t/e)]}function wf(t){let e=new Uint32Array(t);for(let r=0;r<t;++r)e[r]=r;return Wi(e),e}function wt(t,e){return e<=t.length?t:t+" ".repeat(e-t.length)}function yf(t,e=n=>0,r,o){return new Promise((n,s)=>{let i=0,a=()=>{if(t()){n();return}i++;let l=e(i);if(r!=null&&i>=r){s();return}o!=null?o(a,l):setTimeout(a,l)};a()})}function Ef(t,e){let r=1,o=-1;for(let s=0;s<t.length;++s)if(t[s]>=0)r*=t[s];else if(t[s]===-1){if(o!==-1)throw Error(`Shapes can only have 1 implicit size. Found -1 at dim ${o} and dim ${s}`);o=s}else if(t[s]<0)throw Error(`Shapes can not be < 0. Found ${t[s]} at dim ${s}`);if(o===-1){if(e>0&&e!==r)throw Error(`Size(${e}) must match the product of shape ${t}`);return t}if(r===0)throw Error(`Cannot infer the missing size in [${t}] when there are 0 elements`);if(e%r!==0)throw Error(`The implicit shape can't be a fractional number. Got ${e} / ${r}`);let n=t.slice();return n[o]=e/r,n}function Vi(t,e){let r=e.length;return t=t==null?e.map((o,n)=>n):[].concat(t),S(t.every(o=>o>=-r&&o<r),()=>`All values in axis param must be in range [-${r}, ${r}) but got axis ${t}`),S(t.every(o=>Nr(o)),()=>`All values in axis param must be integers but got axis ${t}`),t.map(o=>o<0?r+o:o)}function bf(t,e){let r=[],o=[],n=e!=null&&Array.isArray(e)&&e.length===0,s=e==null||n?null:Vi(e,t).sort(),i=0;for(let a=0;a<t.length;++a){if(s!=null){if(s[i]===a&&t[a]!==1)throw new Error(`Can't squeeze axis ${a} since its dim '${t[a]}' is not 1`);(s[i]==null||s[i]>a)&&t[a]===1&&(r.push(t[a]),o.push(a)),s[i]<=a&&i++}t[a]!==1&&(r.push(t[a]),o.push(a))}return{newShape:r,keptDims:o}}function Tf(t,e){return yo(t,e)}function yo(t,e){let r=null;if(t==null||t==="float32")r=new Float32Array(e);else if(t==="int32")r=new Int32Array(e);else if(t==="bool")r=new Uint8Array(e);else if(t==="string")r=new Array(e);else throw new Error(`Unknown data type ${t}`);return r}function Kn(t,e){for(let r=0;r<t.length;r++){let o=t[r];if(isNaN(o)||!isFinite(o))throw Error(`A tensor of type ${e} being uploaded contains ${o}.`)}}function jn(t){return t==="bool"||t==="complex64"||t==="float32"||t==="int32"||t==="string"}function vf(t,e){return!(e==="complex64"||e==="float32"&&t!=="complex64"||e==="int32"&&t!=="float32"&&t!=="complex64"||e==="bool"&&t==="bool")}function qt(t){if(t==="float32"||t==="int32")return 4;if(t==="complex64")return 8;if(t==="bool")return 1;throw new Error(`Unknown dtype ${t}`)}function Yn(t){if(t==null)return 0;let e=0;return t.forEach(r=>e+=r.length),e}function Xt(t){return typeof t=="string"||t instanceof String}function zi(t){return typeof t=="boolean"}function Hi(t){return typeof t=="number"}function at(t){return Array.isArray(t)?at(t[0]):t instanceof Float32Array?"float32":t instanceof Int32Array||t instanceof Uint8Array||t instanceof Uint8ClampedArray?"int32":Hi(t)?"float32":Xt(t)?"string":zi(t)?"bool":"float32"}function Kt(t){return!!(t&&t.constructor&&t.call&&t.apply)}function jt(t,e){for(let r=e;r<t;++r)if(t%r===0)return r;return t}function We(t){let e=t.length;if(e<2)return[];let r=new Array(e-1);r[e-2]=t[e-1];for(let o=e-3;o>=0;--o)r[o]=r[o+1]*t[o+1];return r}function qi(t,e,r,o=!1){let n=new Array;if(e.length===1){let s=e[0]*(o?2:1);for(let i=0;i<s;i++)n[i]=r[t+i]}else{let s=e[0],i=e.slice(1),a=i.reduce((l,c)=>l*c)*(o?2:1);for(let l=0;l<s;l++)n[l]=qi(t+l*a,i,r,o)}return n}function xt(t,e,r=!1){if(t.length===0)return e[0];let o=t.reduce((n,s)=>n*s)*(r?2:1);if(o===0)return[];if(o!==e.length)throw new Error(`[${t}] does not match the input size ${e.length}${r?" for a complex tensor":""}.`);return qi(0,t,e,r)}function Sf(t,e){if(Array.isArray(t))return t;if(e==="float32")return t instanceof Float32Array?t:new Float32Array(t);if(e==="int32")return t instanceof Int32Array?t:new Int32Array(t);if(e==="bool"||e==="string")return Uint8Array.from(new Int32Array(t));throw new Error(`Unknown dtype ${e}`)}function Qn(t,e){let r=Yt(t,e);for(let o=0;o<r.length;o++)r[o]=1;return r}function Yt(t,e){if(e==null||e==="float32"||e==="complex64")return new Float32Array(t);if(e==="int32")return new Int32Array(t);if(e==="bool")return new Uint8Array(t);throw new Error(`Unknown data type ${e}`)}function If(t,e){let r=t.reduce((o,n)=>o*n,1);if(e==null||e==="float32")return xt(t,new Float32Array(r));if(e==="int32")return xt(t,new Int32Array(r));if(e==="bool")return xt(t,new Uint8Array(r));throw new Error(`Unknown data type ${e}`)}function De(t){t.forEach(e=>{S(Number.isInteger(e)&&e>=0,()=>`Tensor must have a shape comprised of positive integers but got shape [${t}].`)})}function Cf(t,e,r){if(e===0)return 0;if(e===1)return t[0];let o=t[t.length-1];for(let n=0;n<t.length-1;++n)o+=r[n]*t[n];return o}function $f(t,e,r){if(e===0)return[];if(e===1)return[t];let o=new Array(e);for(let n=0;n<o.length-1;++n)o[n]=Math.floor(t/r[n]),t-=o[n]*r[n];return o[o.length-1]=t,o}function yt(t){return t&&t.then&&typeof t.then=="function"}var Xi="tfjsflags",Dr=class{constructor(e){this.global=e,this.flags={},this.flagRegistry={},this.urlFlags={},this.getQueryParams=Af,this.populateURLFlags()}setPlatform(e,r){this.platform!=null&&(b().getBool("IS_TEST")||b().getBool("PROD")||console.warn(`Platform ${this.platformName} has already been set. Overwriting the platform with ${e}.`)),this.platformName=e,this.platform=r}registerFlag(e,r,o){if(this.flagRegistry[e]={evaluationFn:r,setHook:o},this.urlFlags[e]!=null){let n=this.urlFlags[e];b().getBool("IS_TEST")||b().getBool("PROD")||console.warn(`Setting feature override from URL ${e}: ${n}.`),this.set(e,n)}}async getAsync(e){return e in this.flags?this.flags[e]:(this.flags[e]=await this.evaluateFlag(e),this.flags[e])}get(e){if(e in this.flags)return this.flags[e];let r=this.evaluateFlag(e);if(yt(r))throw new Error(`Flag ${e} cannot be synchronously evaluated. Please use getAsync() instead.`);return this.flags[e]=r,this.flags[e]}getNumber(e){return this.get(e)}getBool(e){return this.get(e)}getString(e){return this.get(e)}getFlags(){return this.flags}get features(){return this.flags}set(e,r){if(this.flagRegistry[e]==null)throw new Error(`Cannot set flag ${e} as it has not been registered.`);this.flags[e]=r,this.flagRegistry[e].setHook!=null&&this.flagRegistry[e].setHook(r)}evaluateFlag(e){if(this.flagRegistry[e]==null)throw new Error(`Cannot evaluate flag '${e}': no evaluation function found.`);return this.flagRegistry[e].evaluationFn()}setFlags(e){this.flags=Object.assign({},e)}reset(){this.flags={},this.urlFlags={},this.populateURLFlags()}populateURLFlags(){if(typeof this.global>"u"||typeof this.global.location>"u"||typeof this.global.location.search>"u")return;let e=this.getQueryParams(this.global.location.search);Xi in e&&e[Xi].split(",").forEach(o=>{let[n,s]=o.split(":");this.urlFlags[n]=_f(n,s)})}};function Af(t){let e={};return t.replace(/[?&]([^=?&]+)(?:=([^&]*))?/g,(r,...o)=>(Ff(e,o[0],o[1]),o.join("="))),e}function Ff(t,e,r){t[decodeURIComponent(e)]=decodeURIComponent(r||"")}function _f(t,e){let r=e.toLowerCase();return r==="true"||r==="false"?r==="true":`${+r}`===r?+r:e}function b(){return Zn}var Zn=null;function Ki(t){Zn=t}var Jn;function es(){if(Jn==null){let t;if(typeof window<"u")t=window;else if(typeof global<"u")t=global;else if(typeof process<"u")t=process;else if(typeof self<"u")t=self;else throw new Error("Could not find a global object");Jn=t}return Jn}function kf(){let t=es();return t._tfGlobals==null&&(t._tfGlobals=new Map),t._tfGlobals}function Or(t,e){let r=kf();if(r.has(t))return r.get(t);{let o=e();return r.set(t,o),r.get(t)}}var Eo="ArgMax";var ji="BitwiseAnd";var Et="Cast",Yi="Ceil";var bo="Complex",Qi="ComplexAbs",To="Concat",Zi="Conv2D",Ji="Conv2DBackpropFilter",ea="Conv2DBackpropInput";var ta="DepthwiseConv2dNative",ra="DepthwiseConv2dNativeBackpropFilter",oa="DepthwiseConv2dNativeBackpropInput";var na="RealDiv";var sa="Equal";var ia="Expm1";var aa="Fill";var la="Floor",vo="FloorDiv";var ca="Greater",ua="GreaterEqual",bt="Identity";var ts="LeakyRelu",pa="Less",fa="LessEqual";var So="Maximum";var Io="Mean";var ha="Minimum";var Qt="Multiply";var rs="NotEqual";var ma="Pack";var os="Prelu";var da="Relu",Co="Reshape";var $o="ResizeBilinear";var ga="Relu6";var xa="Rsqrt";var Ro="Sigmoid";var Ao="Sqrt";var wa="SquaredDifference";var ya="StaticRegexReplace";var Ea="Tile";var ba="Transpose";var Ta="ZerosLike",va="Step",Lr="FromPixels";var Pr="FusedConv2D",Br="FusedDepthwiseConv2D";function je(...t){b().getBool("IS_TEST")||b().getBool("PROD")||console.warn(...t)}function Nf(...t){b().getBool("IS_TEST")||b().getBool("PROD")||console.log(...t)}var Fo=Or("kernelRegistry",()=>new Map),Df=Or("gradRegistry",()=>new Map);function Mr(t,e){let r=Ca(t,e);return Fo.get(r)}function ns(t){return Df.get(t)}function ss(t){let e=Fo.entries(),r=[];for(;;){let{done:o,value:n}=e.next();if(o)break;let[s,i]=n,[a]=s.split("_");a===t&&r.push(i)}return r}function Ia(t){let{kernelName:e,backendName:r}=t,o=Ca(e,r);Fo.has(o)&&je(`The kernel '${e}' for backend '${r}' is already registered`),Fo.set(o,t)}function Ca(t,e){return`${e}_${t}`}var y={};it(y,{arraysEqual:()=>Ht,arraysEqualWithNull:()=>df,assert:()=>S,assertNonNegativeIntegerDimensions:()=>De,assertNonNull:()=>Xn,assertShapesMatch:()=>wo,bytesFromStringArray:()=>Yn,bytesPerElement:()=>qt,checkConversionForErrors:()=>Kn,clamp:()=>zt,computeStrides:()=>We,convertBackendValuesAndArrayBuffer:()=>Sf,createScalarValue:()=>Gf,createShuffledIndices:()=>wf,decodeString:()=>rr,distSquared:()=>hf,encodeString:()=>tr,fetch:()=>Vf,fingerPrint64:()=>Uf,flatten:()=>ct,getArrayFromDType:()=>yo,getTypedArrayFromDType:()=>Tf,hasEncodingLoss:()=>vf,hexToLong:()=>Ur,indexToLoc:()=>$f,inferDtype:()=>at,inferFromImplicitShape:()=>Ef,isBoolean:()=>zi,isFunction:()=>Kt,isInt:()=>Nr,isNumber:()=>Hi,isPromise:()=>yt,isScalarShape:()=>mf,isString:()=>Xt,isTypedArray:()=>ie,isValidDtype:()=>jn,locToIndex:()=>Cf,makeOnesTypedArray:()=>Qn,makeZerosNestedTypedArray:()=>If,makeZerosTypedArray:()=>Yt,nearestDivisor:()=>jt,nearestLargerEven:()=>uf,now:()=>Ct,parseAxisParam:()=>Vi,randUniform:()=>ff,repeatedTry:()=>yf,rightPad:()=>wt,shuffle:()=>Wi,shuffleCombo:()=>cf,sizeFromShape:()=>Z,sizeToSquarishShape:()=>xf,squeezeShape:()=>bf,sum:()=>pf,swap:()=>xo,tanh:()=>gf,toNestedArray:()=>xt,toTypedArray:()=>er});function _o(t){return t instanceof Float32Array||t instanceof Int32Array||t instanceof Uint8Array||t instanceof Uint8ClampedArray}var cs=lf(Pa());var It=cs.default||cs;function Ur(t){return It.fromString(t,!0,16)}var Ma=Ur("c3a5c85c97cb3127"),St=Ur("b492b66fbe98f273"),le=Ur("9ae16a3b2f90404f");function ls(t){return t.xor(t.shru(47))}function Ua(t,e,r){let o=t.slice(e,e+r);return It.fromBytes(Array.from(o),!0,!0)}function K(t,e){return Ua(t,e,8)}function Ba(t,e){return Ua(t,e,4)}function te(t,e){return e===0?t:t.shru(e).or(t.shl(64-e))}function lt(t,e,r=Ur("9ddfea08eb382d69")){let o=t.xor(e).mul(r);o=o.xor(o.shru(47));let n=e.xor(o).mul(r);return n=n.xor(n.shru(47)),n=n.mul(r),n}function Lf(t,e,r,o,n,s){n=n.add(t),s=te(s.add(n).add(o),21);let i=n;return n=n.add(e),n=n.add(r),s=s.add(te(n,44)),[n.add(o),s.add(i)]}function No(t,e,r,o){return Lf(K(t,e),K(t,e+8),K(t,e+16),K(t,e+24),r,o)}function Pf(t,e=t.length){if(e>=8){let r=le.add(e*2),o=K(t,0).add(le),n=K(t,e-8),s=te(n,37).mul(r).add(o),i=te(o,25).add(n).mul(r);return lt(s,i,r)}if(e>=4){let r=le.add(e*2),o=Ba(t,0);return lt(o.shl(3).add(e),Ba(t,e-4),r)}if(e>0){let r=t[0],o=t[e>>1],n=t[e-1],s=r+(o<<8),i=e+(n<<2);return ls(le.mul(s).xor(Ma.mul(i))).mul(le)}return le}function Bf(t,e=t.length){let r=le.add(e*2),o=K(t,0).mul(St),n=K(t,8),s=K(t,e-8).mul(r),i=K(t,e-16).mul(le);return lt(te(o.add(n),43).add(te(s,30)).add(i),o.add(te(n.add(le),18)).add(s),r)}function Mf(t,e=t.length){let r=le.add(e*2),o=K(t,0).mul(le),n=K(t,8),s=K(t,e-8).mul(r),i=K(t,e-16).mul(le),a=te(o.add(n),43).add(te(s,30)).add(i),l=lt(a,o.add(te(n.add(le),18)).add(s),r),c=K(t,16).mul(r),u=K(t,24),p=a.add(K(t,e-32)).mul(r),f=l.add(K(t,e-24)).mul(r);return lt(te(c.add(u),43).add(te(p,30)).add(f),c.add(te(u.add(o),18)).add(p),r)}function Uf(t,e=t.length){let r=It.fromNumber(81,!0);if(e<=32)return e<=16?Pf(t,e):Bf(t,e);if(e<=64)return Mf(t,e);let o=r,n=r.mul(St).add(113),s=ls(n.mul(le).add(113)).mul(le),i=[It.UZERO,It.UZERO],a=[It.UZERO,It.UZERO];o=o.mul(le).add(K(t,0));let l=0,c=(e-1>>6)*64,u=c+(e-1&63)-63;do o=te(o.add(n).add(i[0]).add(K(t,l+8)),37).mul(St),n=te(n.add(i[1]).add(K(t,l+48)),42).mul(St),o=o.xor(a[1]),n=n.add(i[0]).add(K(t,l+40)),s=te(s.add(a[0]),33).mul(St),i=No(t,l,i[1].mul(St),o.add(a[0])),a=No(t,l+32,s.add(a[1]),n.add(K(t,l+16))),[s,o]=[o,s],l+=64;while(l!==c);let p=St.add(s.and(255).shl(1));return l=u,a[0]=a[0].add(e-1&63),i[0]=i[0].add(a[0]),a[0]=a[0].add(i[0]),o=te(o.add(n).add(i[0]).add(K(t,l+8)),37).mul(p),n=te(n.add(i[1]).add(K(t,l+48)),42).mul(p),o=o.xor(a[1].mul(9)),n=n.add(i[0].mul(9).add(K(t,l+40))),s=te(s.add(a[0]),33).mul(p),i=No(t,l,i[1].mul(p),o.add(a[0])),a=No(t,l+32,s.add(a[1]),n.add(K(t,l+16))),[s,o]=[o,s],lt(lt(i[0],a[0],p).add(ls(n).mul(Ma)).add(s),lt(i[1],a[1],p).add(o),p)}function Gf(t,e){return e==="string"?tr(t):er([t],e)}function Wf(t,e){return t instanceof Float32Array&&e==="float32"||t instanceof Int32Array&&e==="int32"||t instanceof Uint8Array&&e==="bool"}function er(t,e){if(e==="string")throw new Error("Cannot convert a string[] to a TypedArray");if(Array.isArray(t)&&(t=ct(t)),b().getBool("DEBUG")&&Kn(t,e),Wf(t,e))return t;if(e==null||e==="float32"||e==="complex64")return new Float32Array(t);if(e==="int32")return new Int32Array(t);if(e==="bool"){let r=new Uint8Array(t.length);for(let o=0;o<r.length;++o)Math.round(t[o])!==0&&(r[o]=1);return r}else throw new Error(`Unknown data type ${e}`)}function Ct(){return b().platform.now()}function Vf(t,e){return b().platform.fetch(t,e)}function tr(t,e="utf-8"){return e=e||"utf-8",b().platform.encode(t,e)}function rr(t,e="utf-8"){return e=e||"utf-8",b().platform.decode(t,e)}function ie(t){return b().platform.isTypedArray!=null?b().platform.isTypedArray(t):_o(t)}function ct(t,e=[],r=!1){if(e==null&&(e=[]),typeof t=="boolean"||typeof t=="number"||typeof t=="string"||yt(t)||t==null||ie(t)&&r)e.push(t);else if(Array.isArray(t)||ie(t))for(let o=0;o<t.length;++o)ct(t[o],e,r);else{let o=-1;for(let n of Object.keys(t))/^([1-9]+[0-9]*|0)$/.test(n)&&(o=Math.max(o,Number(n)));for(let n=0;n<=o;n++)ct(t[n],e,r)}return e}var Do=class{constructor(e,r){this.backendTimer=e,this.logger=r,r==null&&(this.logger=new us)}profileKernel(e,r,o){let n,s=()=>{n=o()},i,a=Ct();if(this.backendTimer.timerAvailable())i=this.backendTimer.time(s);else{s();for(let c of n)c.dataSync();i=Promise.resolve({kernelMs:Ct()-a})}if(b().getBool("CHECK_COMPUTATION_FOR_ERRORS"))for(let c=0;c<n.length;c++){let u=n[c];u.data().then(p=>{zf(p,u.dtype,e)})}return{kernelName:e,outputs:n,inputs:r,timeMs:i.then(c=>c.kernelMs),extraInfo:i.then(c=>c.getExtraProfileInfo!=null?c.getExtraProfileInfo():"")}}logKernelProfile(e){let{kernelName:r,outputs:o,timeMs:n,inputs:s,extraInfo:i}=e;o.forEach(a=>{Promise.all([a.data(),n,i]).then(l=>{this.logger.logKernelProfile(r,a,l[0],l[1],s,l[2])})})}};function zf(t,e,r){if(e!=="float32")return!1;for(let o=0;o<t.length;o++){let n=t[o];if(isNaN(n)||!isFinite(n))return console.warn(`Found ${n} in the result of '${r}'`),!0}return!1}var us=class{logKernelProfile(e,r,o,n,s,i){let a=typeof n=="number"?wt(`${n}ms`,9):n.error,l=wt(e,25),c=r.rank,u=r.size,p=wt(r.shape.toString(),14),f="";for(let h in s){let m=s[h];if(m!=null){let x=m.shape||r.shape,d=x.length;f+=`${h}: ${d}D ${d>0?x:""} `}}console.log(`%c${l}	%c${a}	%c${c}D ${p}	%c${u}	%c${f}	%c${i}`,"font-weight:bold","color:red","color:blue","color: orange","color: green","color: steelblue")}};function Ga(t,e,r){let o={},n={};for(let l=0;l<e.length;l++)o[e[l].id]=!0;for(let l=0;l<t.length;l++){let c=t[l],u=c.inputs;for(let p in u){let f=u[p],h=!1;for(let m=0;m<e.length;m++)if(o[f.id]){c.outputs.forEach(x=>o[x.id]=!0),h=!0,n[c.id]=!0;break}if(h)break}}let s={};s[r.id]=!0;let i={};for(let l=t.length-1;l>=0;l--){let c=t[l],u=c.inputs;for(let p=0;p<c.outputs.length;p++)if(s[c.outputs[p].id]){for(let f in u)s[u[f].id]=!0,i[c.id]=!0;break}}let a=[];for(let l=0;l<t.length;l++){let c=t[l];if(n[c.id]&&i[c.id]){let u={};for(let f in c.inputs){let h=c.inputs[f];o[h.id]&&(u[f]=h)}let p=Object.assign({},c);p.inputs=u,p.outputs=c.outputs,a.push(p)}}return a}function Wa(t,e,r,o){for(let n=e.length-1;n>=0;n--){let s=e[n],i=[];if(s.outputs.forEach(l=>{let c=t[l.id];c!=null?i.push(c):i.push(null)}),s.gradient==null)throw new Error(`Cannot compute gradient: gradient function not found for ${s.kernelName}.`);let a=s.gradient(i);for(let l in s.inputs){if(!(l in a))throw new Error(`Cannot backprop through input ${l}. Available gradients found: ${Object.keys(a)}.`);let c=r(()=>a[l]());if(c.dtype!=="float32")throw new Error(`Error in gradient for op ${s.kernelName}. The gradient of input ${l} must have 'float32' dtype, but has '${c.dtype}'`);let u=s.inputs[l];if(!Ht(c.shape,u.shape))throw new Error(`Error in gradient for op ${s.kernelName}. The gradient of input '${l}' has shape '${c.shape}', which does not match the shape of the input '${u.shape}'`);if(t[u.id]==null)t[u.id]=c;else{let p=t[u.id];t[u.id]=o(p,c),p.dispose()}}}}var Va=20,Gr=3,ps=7;function za(t,e,r,o){let n=We(e),s=Hf(t,e,r,n),i=e.length,a=Oo(t,e,r,n,s),l=["Tensor"];return o&&(l.push(`  dtype: ${r}`),l.push(`  rank: ${i}`),l.push(`  shape: [${e}]`),l.push("  values:")),l.push(a.map(c=>"    "+c).join(`
`)),l.join(`
`)}function Hf(t,e,r,o){let n=Z(e),s=o[o.length-1],i=new Array(s).fill(0),a=e.length,l=r==="complex64"?Vr(t):t;if(a>1)for(let c=0;c<n/s;c++){let u=c*s;for(let p=0;p<s;p++)i[p]=Math.max(i[p],Wr(l[u+p],0,r).length)}return i}function Wr(t,e,r){let o;return Array.isArray(t)?o=`${parseFloat(t[0].toFixed(ps))} + ${parseFloat(t[1].toFixed(ps))}j`:Xt(t)?o=`'${t}'`:r==="bool"?o=Ha(t):o=parseFloat(t.toFixed(ps)).toString(),wt(o,e)}function Ha(t){return t===0?"false":"true"}function Oo(t,e,r,o,n,s=!0){let i=r==="complex64"?2:1,a=e[0],l=e.length;if(l===0){if(r==="complex64"){let x=Vr(t);return[Wr(x[0],0,r)]}return r==="bool"?[Ha(t[0])]:[t[0].toString()]}if(l===1){if(a>Va){let d=Gr*i,g=Array.from(t.slice(0,d)),w=Array.from(t.slice((a-Gr)*i,a*i));return r==="complex64"&&(g=Vr(g),w=Vr(w)),["["+g.map((E,T)=>Wr(E,n[T],r)).join(", ")+", ..., "+w.map((E,T)=>Wr(E,n[a-Gr+T],r)).join(", ")+"]"]}return["["+(r==="complex64"?Vr(t):Array.from(t)).map((d,g)=>Wr(d,n[g],r)).join(", ")+"]"]}let c=e.slice(1),u=o.slice(1),p=o[0]*i,f=[];if(a>Va){for(let x=0;x<Gr;x++){let d=x*p,g=d+p;f.push(...Oo(t.slice(d,g),c,r,u,n,!1))}f.push("...");for(let x=a-Gr;x<a;x++){let d=x*p,g=d+p;f.push(...Oo(t.slice(d,g),c,r,u,n,x===a-1))}}else for(let x=0;x<a;x++){let d=x*p,g=d+p;f.push(...Oo(t.slice(d,g),c,r,u,n,x===a-1))}let h=l===2?",":"";f[0]="["+(a>0?f[0]+h:"");for(let x=1;x<f.length-1;x++)f[x]=" "+f[x]+h;let m=`,
`;for(let x=2;x<l;x++)m+=`
`;return f[f.length-1]=" "+f[f.length-1]+"]"+(s?"":m),f}function Vr(t){let e=[];for(let r=0;r<t.length;r+=2)e.push([t[r],t[r+1]]);return e}var Ve=class{constructor(e,r,o){if(this.dtype=r,this.shape=e.slice(),this.size=Z(e),o!=null){let n=o.length;S(n===this.size,()=>`Length of values '${n}' does not match the size inferred by the shape '${this.size}'.`)}if(r==="complex64")throw new Error("complex64 dtype TensorBuffers are not supported. Please create a TensorBuffer for the real and imaginary parts separately and call tf.complex(real, imag).");this.values=o||yo(r,this.size),this.strides=We(e)}set(e,...r){r.length===0&&(r=[0]),S(r.length===this.rank,()=>`The number of provided coordinates (${r.length}) must match the rank (${this.rank})`);let o=this.locToIndex(r);this.values[o]=e}get(...e){e.length===0&&(e=[0]);let r=0;for(let n of e){if(n<0||n>=this.shape[r]){let s=`Requested out of range element at ${e}.   Buffer shape=${this.shape}`;throw new Error(s)}r++}let o=e[e.length-1];for(let n=0;n<e.length-1;++n)o+=this.strides[n]*e[n];return this.values[o]}locToIndex(e){if(this.rank===0)return 0;if(this.rank===1)return e[0];let r=e[e.length-1];for(let o=0;o<e.length-1;++o)r+=this.strides[o]*e[o];return r}indexToLoc(e){if(this.rank===0)return[];if(this.rank===1)return[e];let r=new Array(this.shape.length);for(let o=0;o<r.length-1;++o)r[o]=Math.floor(e/this.strides[o]),e-=r[o]*this.strides[o];return r[r.length-1]=e,r}get rank(){return this.shape.length}toTensor(){return Le().makeTensor(this.values,this.shape,this.dtype)}},Le=null,or=null,qf=null;function qa(t){Le=t}function Xa(t){or=t}function Ka(t){qf=t}var oe=class{constructor(e,r,o,n){this.kept=!1,this.isDisposedInternal=!1,this.shape=e.slice(),this.dtype=r||"float32",this.size=Z(e),this.strides=We(e),this.dataId=o,this.id=n,this.rankType=this.rank<5?this.rank.toString():"higher"}get rank(){return this.shape.length}async buffer(){let e=await this.data();return or.buffer(this.shape,this.dtype,e)}bufferSync(){return or.buffer(this.shape,this.dtype,this.dataSync())}async array(){let e=await this.data();return xt(this.shape,e,this.dtype==="complex64")}arraySync(){return xt(this.shape,this.dataSync(),this.dtype==="complex64")}async data(){this.throwIfDisposed();let e=Le().read(this.dataId);if(this.dtype==="string"){let r=await e;try{return r.map(o=>rr(o))}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}}return e}dataToGPU(e){return this.throwIfDisposed(),Le().readToGPU(this.dataId,e)}dataSync(){this.throwIfDisposed();let e=Le().readSync(this.dataId);if(this.dtype==="string")try{return e.map(r=>rr(r))}catch{throw new Error("Failed to decode the string bytes into utf-8. To get the original bytes, call tensor.bytes().")}return e}async bytes(){this.throwIfDisposed();let e=await Le().read(this.dataId);return this.dtype==="string"?e:new Uint8Array(e.buffer)}dispose(){this.isDisposed||(this.kerasMask&&this.kerasMask.dispose(),Le().disposeTensor(this),this.isDisposedInternal=!0)}get isDisposed(){return this.isDisposedInternal}throwIfDisposed(){if(this.isDisposed)throw new Error("Tensor is disposed.")}print(e=!1){return or.print(this,e)}clone(){return this.throwIfDisposed(),or.clone(this)}toString(e=!1){let r=this.dataSync();return za(r,this.shape,this.dtype,e)}cast(e){return this.throwIfDisposed(),or.cast(this,e)}variable(e=!0,r,o){return this.throwIfDisposed(),Le().makeVariable(this,e,r,o)}};Object.defineProperty(oe,Symbol.hasInstance,{value:t=>!!t&&t.data!=null&&t.dataSync!=null&&t.throwIfDisposed!=null});function fs(){return Or("Tensor",()=>oe)}fs();var Ye=class extends oe{constructor(e,r,o,n){super(e.shape,e.dtype,e.dataId,n),this.trainable=r,this.name=o}assign(e){if(e.dtype!==this.dtype)throw new Error(`dtype of the new value (${e.dtype}) and previous value (${this.dtype}) must match`);if(!Ht(e.shape,this.shape))throw new Error(`shape of the new value (${e.shape}) and previous value (${this.shape}) must match`);Le().disposeTensor(this),this.dataId=e.dataId,Le().incRef(this,null)}dispose(){Le().disposeVariable(this),this.isDisposedInternal=!0}};Object.defineProperty(Ye,Symbol.hasInstance,{value:t=>t instanceof oe&&t.assign!=null&&t.assign instanceof Function});var hs;(function(t){t.R0="R0",t.R1="R1",t.R2="R2",t.R3="R3",t.R4="R4",t.R5="R5",t.R6="R6"})(hs||(hs={}));var ms;(function(t){t.float32="float32",t.int32="int32",t.bool="int32",t.complex64="complex64"})(ms||(ms={}));var ds;(function(t){t.float32="float32",t.int32="int32",t.bool="bool",t.complex64="complex64"})(ds||(ds={}));var gs;(function(t){t.float32="float32",t.int32="float32",t.bool="float32",t.complex64="complex64"})(gs||(gs={}));var xs;(function(t){t.float32="complex64",t.int32="complex64",t.bool="complex64",t.complex64="complex64"})(xs||(xs={}));var Xf={float32:gs,int32:ms,bool:ds,complex64:xs};function Ce(t,e){if(t==="string"||e==="string"){if(t==="string"&&e==="string")return"string";throw new Error(`Can not upcast ${t} with ${e}`)}return Xf[t][e]}function ws(t){return Ce(t,"int32")}function Lo(t){return t!=null&&typeof t=="object"&&"texture"in t&&t.texture instanceof WebGLTexture}function Po(t){return typeof GPUBuffer<"u"&&t!=null&&typeof t=="object"&&"buffer"in t&&t.buffer instanceof GPUBuffer}function ne(t,e){if(t.dtype===e.dtype)return[t,e];let r=Ce(t.dtype,e.dtype);return[t.cast(r),e.cast(r)]}function Bo(t){let e=[];return ja(t,e,new Set),e}function ja(t,e,r){if(t==null)return;if(t instanceof oe){e.push(t);return}if(!Kf(t))return;let o=t;for(let n in o){let s=o[n];r.has(s)||(r.add(s),ja(s,e,r))}}function Kf(t){return Array.isArray(t)||typeof t=="object"}function ys(t){return t.kernelName!=null}var Mo=class{constructor(){this.registeredVariables={},this.nextTapeNodeId=0,this.numBytes=0,this.numTensors=0,this.numStringTensors=0,this.numDataBuffers=0,this.gradientDepth=0,this.kernelDepth=0,this.scopeStack=[],this.numDataMovesStack=[],this.nextScopeId=0,this.tensorInfo=new WeakMap,this.profiling=!1,this.activeProfile={newBytes:0,newTensors:0,peakBytes:0,kernels:[],result:null,get kernelNames(){return Array.from(new Set(this.kernels.map(e=>e.name)))}}}dispose(){for(let e in this.registeredVariables)this.registeredVariables[e].dispose()}},zr=class t{constructor(e){this.ENV=e,this.registry={},this.registryFactory={},this.pendingBackendInitId=0,this.state=new Mo}async ready(){if(this.pendingBackendInit!=null)return this.pendingBackendInit.then(()=>{});if(this.backendInstance!=null)return;let e=this.getSortedBackends();for(let r=0;r<e.length;r++){let o=e[r];if(await this.initializeBackend(o).success){await this.setBackend(o);return}}throw new Error("Could not initialize any backends, all backend initializations failed.")}get backend(){if(this.pendingBackendInit!=null)throw new Error(`Backend '${this.backendName}' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods`);if(this.backendInstance==null){let{name:e,asyncInit:r}=this.initializeBackendsAndReturnBest();if(r)throw new Error(`The highest priority backend '${e}' has not yet been initialized. Make sure to await tf.ready() or await tf.setBackend() before calling other methods`);this.setBackend(e)}return this.backendInstance}backendNames(){return Object.keys(this.registryFactory)}findBackend(e){if(!(e in this.registry))if(e in this.registryFactory){let{asyncInit:r}=this.initializeBackend(e);if(r)return null}else return null;return this.registry[e]}findBackendFactory(e){return e in this.registryFactory?this.registryFactory[e].factory:null}registerBackend(e,r,o=1){return e in this.registryFactory?(je(`${e} backend was already registered. Reusing existing backend factory.`),!1):(this.registryFactory[e]={factory:r,priority:o},!0)}async setBackend(e){if(this.registryFactory[e]==null)throw new Error(`Backend name '${e}' not found in registry`);if(this.backendName=e,this.registry[e]==null){this.backendInstance=null;let{success:r,asyncInit:o}=this.initializeBackend(e);if(!(o?await r:r))return!1}return this.backendInstance=this.registry[e],this.setupRegisteredKernels(),this.profiler=new Do(this.backendInstance),!0}setupRegisteredKernels(){ss(this.backendName).forEach(r=>{r.setupFunc!=null&&r.setupFunc(this.backendInstance)})}disposeRegisteredKernels(e){ss(e).forEach(o=>{o.disposeFunc!=null&&o.disposeFunc(this.registry[e])})}initializeBackend(e){let r=this.registryFactory[e];if(r==null)throw new Error(`Cannot initialize backend ${e}, no registration found.`);try{let o=r.factory();if(o&&!(o instanceof gt)&&typeof o.then=="function"){let n=++this.pendingBackendInitId,s=o.then(i=>n<this.pendingBackendInitId?!1:(this.registry[e]=i,this.pendingBackendInit=null,!0)).catch(i=>(n<this.pendingBackendInitId||(this.pendingBackendInit=null,je(`Initialization of backend ${e} failed`),je(i.stack||i.message)),!1));return this.pendingBackendInit=s,{success:s,asyncInit:!0}}else return this.registry[e]=o,{success:!0,asyncInit:!1}}catch(o){return je(`Initialization of backend ${e} failed`),je(o.stack||o.message),{success:!1,asyncInit:!1}}}removeBackend(e){if(!(e in this.registryFactory))throw new Error(`${e} backend not found in registry`);this.backendName===e&&this.pendingBackendInit!=null&&this.pendingBackendInitId++,e in this.registry&&(this.disposeRegisteredKernels(e),this.registry[e].dispose(),delete this.registry[e]),delete this.registryFactory[e],this.backendName===e&&(this.pendingBackendInit=null,this.backendName=null,this.backendInstance=null)}getSortedBackends(){if(Object.keys(this.registryFactory).length===0)throw new Error("No backend found in registry.");return Object.keys(this.registryFactory).sort((e,r)=>this.registryFactory[r].priority-this.registryFactory[e].priority)}initializeBackendsAndReturnBest(){let e=this.getSortedBackends();for(let r=0;r<e.length;r++){let o=e[r],{success:n,asyncInit:s}=this.initializeBackend(o);if(s||n)return{name:o,asyncInit:s}}throw new Error("Could not initialize any backends, all backend initializations failed.")}moveData(e,r){let o=this.state.tensorInfo.get(r),n=o.backend,s=this.readSync(r),i=n.refCount(r);n.disposeData(r,!0),o.backend=e,e.move(r,s,o.shape,o.dtype,i),this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack[this.state.numDataMovesStack.length-1]++}tidy(e,r){let o=null;if(r==null){if(typeof e!="function")throw new Error("Please provide a function to tidy()");r=e}else{if(typeof e!="string"&&!(e instanceof String))throw new Error("When calling with two arguments, the first argument to tidy() must be a string");if(typeof r!="function")throw new Error("When calling with two arguments, the 2nd argument to tidy() must be a function");o=e}let n;return this.scopedRun(()=>this.startScope(o),()=>this.endScope(n),()=>(n=r(),n instanceof Promise&&console.error("Cannot return a Promise inside of tidy."),n))}scopedRun(e,r,o){e();try{let n=o();return r(),n}catch(n){throw r(),n}}nextTensorId(){return t.nextTensorId++}nextVariableId(){return t.nextVariableId++}clone(e){let r=v.runKernel(bt,{x:e}),o={x:e},n=i=>({x:()=>{let a="float32",l={x:i},c={dtype:a};return v.runKernel(Et,l,c)}}),s=[];return this.addTapeNode(this.state.activeScope.name,o,[r],n,s,{}),r}runKernel(e,r,o){if(this.backendName==null&&this.backend,!(Mr(e,this.backendName)!=null))throw new Error(`Kernel '${e}' not registered for backend '${this.backendName}'`);return this.runKernelFunc({kernelName:e,inputs:r,attrs:o})}shouldCheckForMemLeaks(){return this.ENV.getBool("IS_TEST")}checkKernelForMemLeak(e,r,o){let n=this.backend.numDataIds(),s=0;o.forEach(l=>{s+=l.dtype==="complex64"?3:1});let i=this.state.numDataMovesStack[this.state.numDataMovesStack.length-1],a=n-r-s-i;if(a>0)throw new Error(`Backend '${this.backendName}' has an internal memory leak (${a} data ids) after running '${e}'`)}runKernelFunc(e){let r,o=[],n=this.isTapeOn(),s=this.state.numBytes,i=this.state.numTensors;this.shouldCheckForMemLeaks()&&this.state.numDataMovesStack.push(0);let a;this.backendName==null&&this.backend;let l,c=ys(e)?e.kernelName:this.state.activeScope!=null?this.state.activeScope.name:"";if(ys(e)){let{kernelName:m,inputs:x,attrs:d}=e;this.backendName==null&&this.backend;let g=Mr(m,this.backendName);S(g!=null,()=>`Cannot find registered kernel '${m}' for backend '${this.backendName}'`),a=()=>{let w=this.backend.numDataIds();l=g.kernelFunc({inputs:x,attrs:d,backend:this.backend});let E=Array.isArray(l)?l:[l];this.shouldCheckForMemLeaks()&&this.checkKernelForMemLeak(m,w,E);let T=E.map(I=>I.rank!=null?I:this.makeTensorFromTensorInfo(I));if(n){let I=this.getTensorsForGradient(m,x,T);o=this.saveTensorsForBackwardMode(I)}return T}}else{let{forwardFunc:m}=e,x=d=>{n&&(o=d.map(g=>this.keep(this.clone(g))))};a=()=>{let d=this.backend.numDataIds();l=this.tidy(()=>m(this.backend,x));let g=Array.isArray(l)?l:[l];return this.shouldCheckForMemLeaks()&&this.checkKernelForMemLeak(c,d,g),g}}let{inputs:u,attrs:p}=e,f=ys(e)?null:e.backwardsFunc,h;return this.scopedRun(()=>this.state.kernelDepth++,()=>this.state.kernelDepth--,()=>{!this.ENV.getBool("DEBUG")&&!this.state.profiling?r=a():(h=this.profiler.profileKernel(c,u,()=>a()),this.ENV.getBool("DEBUG")&&this.profiler.logKernelProfile(h),r=h.outputs)}),n&&this.addTapeNode(c,u,r,f,o,p),this.state.profiling&&this.state.activeProfile.kernels.push({name:c,bytesAdded:this.state.numBytes-s,totalBytesSnapshot:this.state.numBytes,tensorsAdded:this.state.numTensors-i,totalTensorsSnapshot:this.state.numTensors,inputShapes:Object.keys(u).map(m=>u[m]!=null?u[m].shape:null),outputShapes:r.map(m=>m.shape),kernelTimeMs:h.timeMs,extraInfo:h.extraInfo}),Array.isArray(l)?r:r[0]}saveTensorsForBackwardMode(e){return e.map(o=>this.keep(this.clone(o)))}getTensorsForGradient(e,r,o){let n=ns(e);if(n!=null){let s=n.inputsToSave||[],i=n.outputsToSave||[],a;n.saveAllInputs?(S(Array.isArray(r),()=>"saveAllInputs is true, expected inputs to be an array."),a=Object.keys(r).map(c=>r[c])):a=s.map(c=>r[c]);let l=o.filter((c,u)=>i[u]);return a.concat(l)}return[]}makeTensor(e,r,o,n){if(e==null)throw new Error("Values passed to engine.makeTensor() are null");o=o||"float32",n=n||this.backend;let s=e;o==="string"&&Xt(e[0])&&(s=e.map(l=>tr(l)));let i=n.write(s,r,o),a=new oe(r,o,i,this.nextTensorId());if(this.trackTensor(a,n),o==="string"){let l=this.state.tensorInfo.get(i),c=Yn(s);this.state.numBytes+=c-l.bytes,l.bytes=c}return a}makeTensorFromDataId(e,r,o,n){o=o||"float32";let s={dataId:e,shape:r,dtype:o};return this.makeTensorFromTensorInfo(s,n)}makeTensorFromTensorInfo(e,r){let{dataId:o,shape:n,dtype:s}=e,i=new oe(n,s,o,this.nextTensorId());return this.trackTensor(i,r),i}makeVariable(e,r=!0,o,n){o=o||this.nextVariableId().toString(),n!=null&&n!==e.dtype&&(e=e.cast(n));let s=new Ye(e,r,o,this.nextTensorId());if(this.state.registeredVariables[s.name]!=null)throw new Error(`Variable with name ${s.name} was already registered`);return this.state.registeredVariables[s.name]=s,this.incRef(s,this.backend),s}trackTensor(e,r){this.state.numTensors++,e.dtype==="string"&&this.state.numStringTensors++;let o=0;e.dtype!=="complex64"&&e.dtype!=="string"&&(o=e.size*qt(e.dtype)),this.state.numBytes+=o,this.state.tensorInfo.has(e.dataId)||(this.state.numDataBuffers++,this.state.tensorInfo.set(e.dataId,{backend:r||this.backend,dtype:e.dtype,shape:e.shape,bytes:o})),e instanceof Ye||this.track(e)}incRef(e,r){this.trackTensor(e,r),this.backend.incRef(e.dataId)}removeDataId(e,r){this.state.tensorInfo.has(e)&&this.state.tensorInfo.get(e).backend===r&&(this.state.tensorInfo.delete(e),this.state.numDataBuffers--)}disposeTensor(e){if(!this.state.tensorInfo.has(e.dataId))return;let r=this.state.tensorInfo.get(e.dataId);if(this.state.numTensors--,e.dtype==="string"&&(this.state.numStringTensors--,this.state.numBytes-=r.bytes),e.dtype!=="complex64"&&e.dtype!=="string"){let o=e.size*qt(e.dtype);this.state.numBytes-=o}r.backend.disposeData(e.dataId)&&this.removeDataId(e.dataId,r.backend)}disposeVariables(){for(let e in this.state.registeredVariables){let r=this.state.registeredVariables[e];this.disposeVariable(r)}}disposeVariable(e){this.disposeTensor(e),this.state.registeredVariables[e.name]!=null&&delete this.state.registeredVariables[e.name]}memory(){let e=this.backend.memory();return e.numTensors=this.state.numTensors,e.numDataBuffers=this.state.numDataBuffers,e.numBytes=this.state.numBytes,this.state.numStringTensors>0&&(e.unreliable=!0,e.reasons==null&&(e.reasons=[]),e.reasons.push("Memory usage by string tensors is approximate (2 bytes per character)")),e}async profile(e){this.state.profiling=!0;let r=this.state.numBytes,o=this.state.numTensors;this.state.activeProfile.kernels=[],this.state.activeProfile.result=await e(),this.state.profiling=!1,this.state.activeProfile.peakBytes=Math.max(...this.state.activeProfile.kernels.map(n=>n.totalBytesSnapshot)),this.state.activeProfile.newBytes=this.state.numBytes-r,this.state.activeProfile.newTensors=this.state.numTensors-o;for(let n of this.state.activeProfile.kernels)n.kernelTimeMs=await n.kernelTimeMs,n.extraInfo=await n.extraInfo;return this.state.activeProfile}isTapeOn(){return this.state.gradientDepth>0&&this.state.kernelDepth===0}addTapeNode(e,r,o,n,s,i){let a={id:this.state.nextTapeNodeId++,kernelName:e,inputs:r,outputs:o,saved:s},l=ns(e);l!=null&&(n=l.gradFunc),n!=null&&(a.gradient=c=>(c=c.map((u,p)=>{if(u==null){let f=o[p],h=Yt(f.size,f.dtype);return this.makeTensor(h,f.shape,f.dtype)}return u}),n(c.length>1?c:c[0],s,i))),this.state.activeTape.push(a)}keep(e){return e.kept=!0,e}startTape(){this.state.gradientDepth===0&&(this.state.activeTape=[]),this.state.gradientDepth++}endTape(){this.state.gradientDepth--}startScope(e){let r={track:[],name:"unnamed scope",id:this.state.nextScopeId++};e&&(r.name=e),this.state.scopeStack.push(r),this.state.activeScope=r}endScope(e){let r=Bo(e),o=new Set(r.map(s=>s.id));for(let s=0;s<this.state.activeScope.track.length;s++){let i=this.state.activeScope.track[s];!i.kept&&!o.has(i.id)&&i.dispose()}let n=this.state.scopeStack.pop();this.state.activeScope=this.state.scopeStack.length===0?null:this.state.scopeStack[this.state.scopeStack.length-1],r.forEach(s=>{!s.kept&&s.scopeId===n.id&&this.track(s)})}gradients(e,r,o,n=!1){if(S(r.length>0,()=>"gradients() received an empty list of xs."),o!=null&&o.dtype!=="float32")throw new Error(`dy must have 'float32' dtype, but has '${o.dtype}'`);let s=this.scopedRun(()=>this.startTape(),()=>this.endTape(),()=>this.tidy("forward",e));S(s instanceof oe,()=>"The result y returned by f() must be a tensor.");let i=Ga(this.state.activeTape,r,s);if(!n&&i.length===0&&r.length>0)throw new Error("Cannot compute gradient of y=f(x) with respect to x. Make sure that the f you passed encloses all operations that lead from x to y.");return this.tidy("backward",()=>{let a={};a[s.id]=o??jf(s.shape),Wa(a,i,c=>this.tidy(c),Yf);let l=r.map(c=>a[c.id]);return this.state.gradientDepth===0&&(this.state.activeTape.forEach(c=>{for(let u of c.saved)u.dispose()}),this.state.activeTape=null),{value:s,grads:l}})}customGrad(e){return S(Kt(e),()=>"The f passed in customGrad(f) must be a function."),(...r)=>{S(r.every(a=>a instanceof oe),()=>"The args passed in customGrad(f)(x1, x2,...) must all be tensors");let o,n={};r.forEach((a,l)=>{n[l]=a});let s=(a,l)=>(o=e(...r,l),S(o.value instanceof oe,()=>"The function f passed in customGrad(f) must return an object where `obj.value` is a tensor"),S(Kt(o.gradFunc),()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function."),o.value),i=(a,l)=>{let c=o.gradFunc(a,l),u=Array.isArray(c)?c:[c];S(u.length===r.length,()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns the same number of tensors as inputs passed to f(...)."),S(u.every(f=>f instanceof oe),()=>"The function f passed in customGrad(f) must return an object where `obj.gradFunc` is a function that returns a list of only tensors.");let p={};return u.forEach((f,h)=>{p[h]=()=>f}),p};return this.runKernelFunc({forwardFunc:s,backwardsFunc:i,inputs:n})}}readSync(e){return this.state.tensorInfo.get(e).backend.readSync(e)}read(e){return this.state.tensorInfo.get(e).backend.read(e)}readToGPU(e,r){return this.state.tensorInfo.get(e).backend.readToGPU(e,r)}async time(e){let r=Ct(),o=await this.backend.time(e);return o.wallMs=Ct()-r,o}track(e){return this.state.activeScope!=null&&(e.scopeId=this.state.activeScope.id,this.state.activeScope.track.push(e)),e}get registeredVariables(){return this.state.registeredVariables}reset(){this.pendingBackendInitId++,this.state.dispose(),this.ENV.reset(),this.state=new Mo;for(let e in this.registry)this.disposeRegisteredKernels(e),this.registry[e].dispose(),delete this.registry[e];this.backendName=null,this.backendInstance=null,this.pendingBackendInit=null}};zr.nextTensorId=0;zr.nextVariableId=0;function jf(t){let e=Qn(Z(t),"float32");return v.makeTensor(e,t,"float32")}function Es(){let t=es();if(t._tfengine==null){let e=new Dr(t);t._tfengine=new zr(e)}return Ki(t._tfengine.ENV),qa(()=>t._tfengine),t._tfengine}var v=Es();function Yf(t,e){let r={a:t,b:e};return v.runKernel("Add",r)}var ut={};it(ut,{isBrowser:()=>Ts,isMobile:()=>Jf,mockIsMobile:()=>Zf});function Qf(){return typeof navigator<"u"&&navigator!=null}var bs;function Zf(t){bs=t}function Jf(t){if(bs!==void 0)return bs;if(t||Qf()){if(t||(t=navigator),t.product==="ReactNative")return!0;let e=t.userAgent||t.vendor||(typeof window<"u"?window.opera:"");if(!e){let r=t;return r.userAgentData&&r.userAgentData.mobile}return/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(e)||/1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(e.substr(0,4))}return!1}function Ts(){return typeof window<"u"&&window.document!=null||typeof WorkerGlobalScope<"u"}var ce=b();ce.registerFlag("DEBUG",()=>!1,t=>{t&&console.warn("Debugging mode is ON. The output of every math call will be downloaded to CPU and checked for NaNs. This significantly impacts performance.")});ce.registerFlag("IS_BROWSER",()=>Ts());ce.registerFlag("IS_NODE",()=>typeof process<"u"&&typeof process.versions<"u"&&typeof process.versions.node<"u");ce.registerFlag("IS_CHROME",()=>typeof navigator<"u"&&navigator!=null&&navigator.userAgent!=null&&/Chrome/.test(navigator.userAgent)&&/Google Inc/.test(navigator.vendor));ce.registerFlag("IS_SAFARI",()=>typeof navigator<"u"&&navigator!=null&&navigator.userAgent!=null&&/Safari/.test(navigator.userAgent)&&/Apple/.test(navigator.vendor));ce.registerFlag("PROD",()=>!1);ce.registerFlag("TENSORLIKE_CHECK_SHAPE_CONSISTENCY",()=>ce.getBool("DEBUG"));ce.registerFlag("DEPRECATION_WARNINGS_ENABLED",()=>!0);ce.registerFlag("IS_TEST",()=>!1);ce.registerFlag("CHECK_COMPUTATION_FOR_ERRORS",()=>ce.getBool("DEBUG"));ce.registerFlag("WRAP_TO_IMAGEBITMAP",()=>!1);ce.registerFlag("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU",()=>!1);ce.registerFlag("USE_SETTIMEOUTCUSTOM",()=>!1);function Hr(t,e){let r=t;if(ie(t))return e==="string"?[]:[t.length];if(Lo(t)){let n=t.channels||"RGBA";return[t.height,t.width*n.length]}else if(Po(t))return[t.buffer.size/(e==null?4:qt(e))];if(!Array.isArray(t))return[];let o=[];for(;Array.isArray(r)||ie(r)&&e!=="string";)o.push(r.length),r=r[0];return Array.isArray(t)&&b().getBool("TENSORLIKE_CHECK_SHAPE_CONSISTENCY")&&Qa(t,o,[]),o}function Qa(t,e,r){if(r=r||[],!Array.isArray(t)&&!ie(t)){S(e.length===0,()=>`Element arr[${r.join("][")}] is a primitive, but should be an array/TypedArray of ${e[0]} elements`);return}S(e.length>0,()=>`Element arr[${r.join("][")}] should be a primitive, but is an array of ${t.length} elements`),S(t.length===e[0],()=>`Element arr[${r.join("][")}] should have ${e[0]} elements, but has ${t.length} elements`);let o=e.slice(1);for(let n=0;n<t.length;++n)Qa(t[n],o,r.concat(n))}function Ya(t,e,r,o){if(t!=="string_or_numeric"){if(t==null)throw new Error("Expected dtype cannot be null.");if(t!=="numeric"&&t!==e||t==="numeric"&&e==="string")throw new Error(`Argument '${r}' passed to '${o}' must be ${t} tensor, but got ${e} tensor`)}}function _(t,e,r,o="numeric"){if(t instanceof fs())return Ya(o,t.dtype,e,r),t;let n=at(t);if(n!=="string"&&["bool","int32","float32"].indexOf(o)>=0&&(n=o),Ya(o,n,e,r),t==null||!ie(t)&&!Array.isArray(t)&&typeof t!="number"&&typeof t!="boolean"&&typeof t!="string"){let l=t==null?"null":t.constructor.name;throw new Error(`Argument '${e}' passed to '${r}' must be a Tensor or TensorLike, but got '${l}'`)}let s=Hr(t,n);!ie(t)&&!Array.isArray(t)&&(t=[t]);let a=n!=="string"?er(t,n):ct(t,[],!0);return v.makeTensor(a,s,n)}function Za(t,e,r,o="numeric"){if(!Array.isArray(t))throw new Error(`Argument ${e} passed to ${r} must be a \`Tensor[]\` or \`TensorLike[]\``);return t.map((s,i)=>_(s,`${e}[${i}]`,r,o))}var eh="__op";function N(t){let e=Object.keys(t);if(e.length!==1)throw new Error(`Please provide an object with a single key (operation name) mapping to a function. Got an object with ${e.length} keys.`);let r=e[0],o=t[r];r.endsWith("_")&&(r=r.substring(0,r.length-1)),r=r+eh;let n=(...s)=>{v.startScope(r);try{let i=o(...s);return yt(i)&&console.error("Cannot return a Promise inside of tidy."),v.endScope(i),i}catch(i){throw v.endScope(null),i}};return Object.defineProperty(n,"name",{value:r,configurable:!0}),n}function th(t,e){let r=_(t,"real","complex"),o=_(e,"imag","complex");wo(r.shape,o.shape,`real and imag shapes, ${r.shape} and ${o.shape}, must match in call to tf.complex().`);let n={real:r,imag:o};return v.runKernel(bo,n)}var Ja=N({complex_:th});function sr(t,e,r,o){if(o==null)o=at(t);else if(o==="complex64")throw new Error("Cannot construct a complex64 tensor directly. Please use tf.complex(real, imag).");if(Po(t)||Lo(t)){if(o!=="float32"&&o!=="int32")throw new Error(`Creating tensor from GPU data only supports 'float32'|'int32' dtype, while the dtype is ${o}.`);return v.backend.createTensorFromGPUData(t,e||r,o)}if(!ie(t)&&!Array.isArray(t)&&typeof t!="number"&&typeof t!="boolean"&&typeof t!="string")throw new Error("values passed to tensor(values) must be a number/boolean/string or an array of numbers/booleans/strings, or a TypedArray");if(e!=null){De(e);let n=Z(e),s=Z(r);S(n===s,()=>`Based on the provided shape, [${e}], the tensor should have ${n} values but has ${s}`);for(let i=0;i<r.length;++i){let a=r[i],l=i===r.length-1?a!==Z(e.slice(i)):!0;S(r[i]===e[i]||!l,()=>`Error creating a new Tensor. Inferred shape (${r}) does not match the provided shape (${e}). `)}}return!ie(t)&&!Array.isArray(t)&&(t=[t]),e=e||r,t=o!=="string"?er(t,o):ct(t,[],!0),v.makeTensor(t,e,o)}function vs(t,e,r){let o=Hr(t,r);return sr(t,e,o,r)}var be=class t{static join(e){return new t(e).slice()}constructor(e){if(this.shards=[],this.previousShardIndex=0,e==null||(e instanceof Array||(e=[e]),e=e.map(o=>ie(o)?o.buffer:o),e.length===0))return;this.bufferUniformSize=e[0].byteLength;let r=0;for(let o=0;o<e.length;o++){let n=e[o];o!==e.length-1&&n.byteLength!==this.bufferUniformSize&&(this.bufferUniformSize=void 0);let s=r+n.byteLength;this.shards.push({buffer:n,start:r,end:s}),r=s}this.shards.length===0&&(this.byteLength=0),this.byteLength=this.shards[this.shards.length-1].end}slice(e=0,r=this.byteLength){if(this.shards.length===0)return new ArrayBuffer(0);if(e=isNaN(Number(e))?0:e,r=isNaN(Number(r))?0:r,e=Math.max(0,e),r=Math.min(this.byteLength,r),r<=e)return new ArrayBuffer(0);let o=this.findShardForByte(e);if(o===-1)throw new Error(`Could not find start shard for byte ${e}`);let n=r-e,s=new ArrayBuffer(n),i=new Uint8Array(s),a=0;for(let l=o;l<this.shards.length;l++){let c=this.shards[l],p=e+a-c.start,f=a,m=Math.min(r,c.end)-c.start,x=new Uint8Array(c.buffer,p,m-p);if(i.set(x,f),a+=x.length,r<c.end)break}return s}findShardForByte(e){if(this.shards.length===0||e<0||e>=this.byteLength)return-1;if(this.bufferUniformSize!=null)return this.previousShardIndex=Math.floor(e/this.bufferUniformSize),this.previousShardIndex;function r(n){return e<n.start?-1:e>=n.end?1:0}if(r(this.shards[this.previousShardIndex])===0)return this.previousShardIndex;let o=rh(this.shards,r);return o===-1?-1:(this.previousShardIndex=o,this.previousShardIndex)}};function rh(t,e){let r=0,o=t.length;for(;r<=o;){let n=Math.floor((o-r)/2)+r,s=e(t[n]);if(s===0)return n;s<0?o=n:r=n+1}return-1}function oh(t){b().getBool("DEPRECATION_WARNINGS_ENABLED")&&console.warn(t+" You can disable deprecation warnings with tf.disableDeprecationWarnings().")}Ka(oh);function Qe(){return v}function W(t,e){return v.tidy(t,e)}function J(t){Bo(t).forEach(r=>r.dispose())}function el(t){return v.keep(t)}function tl(t){return v.setBackend(t)}function rl(){return v.ready()}function ol(t,e,r=1){return v.registerBackend(t,e,r)}function nl(){return v.backend}var Ss=typeof Buffer<"u"&&(typeof Blob>"u"||typeof atob>"u"||typeof btoa>"u");function sl(t){return Ss?Buffer.byteLength(t,"utf8"):new Blob([t]).size}function il(t){if(Ss)return Buffer.from(t).toString("base64");let e=new Uint8Array(t),r="";for(let o=0,n=e.length;o<n;o++)r+=String.fromCharCode(e[o]);return btoa(r)}function al(t){if(Ss){let o=Buffer.from(t,"base64");return o.buffer.slice(o.byteOffset,o.byteOffset+o.byteLength)}let e=atob(t),r=new Uint8Array(e.length);for(let o=0;o<e.length;++o)r.set([e.charCodeAt(o)],o);return r.buffer}function Uo(t,e){let r={modelTopology:t.modelTopology,format:t.format,generatedBy:t.generatedBy,convertedBy:t.convertedBy,weightsManifest:e};return t.signature!=null&&(r.signature=t.signature),t.userDefinedMetadata!=null&&(r.userDefinedMetadata=t.userDefinedMetadata),t.modelInitializer!=null&&(r.modelInitializer=t.modelInitializer),t.initializerSignature!=null&&(r.initializerSignature=t.initializerSignature),t.trainingConfig!=null&&(r.trainingConfig=t.trainingConfig),r}function ll(t,e,r){let o={modelTopology:t.modelTopology,format:t.format,generatedBy:t.generatedBy,convertedBy:t.convertedBy};if(t.trainingConfig!=null&&(o.trainingConfig=t.trainingConfig),t.weightsManifest!=null){if(!e)throw new Error("modelJSON has weightsManifest but weightSpecs is null");if(!r)throw new Error("modelJSON has weightsManifest but weightData is null");o.weightSpecs=e,o.weightData=r}return t.signature!=null&&(o.signature=t.signature),t.userDefinedMetadata!=null&&(o.userDefinedMetadata=t.userDefinedMetadata),t.modelInitializer!=null&&(o.modelInitializer=t.modelInitializer),t.initializerSignature!=null&&(o.initializerSignature=t.initializerSignature),o}async function Go(t,e){let r,o;return t.weightsManifest!=null&&([r,o]=await e(t.weightsManifest)),ll(t,r,o)}function Ze(t){if(t.modelTopology instanceof ArrayBuffer)throw new Error("Expected JSON model topology, received ArrayBuffer.");return{dateSaved:new Date,modelTopologyType:"JSON",modelTopologyBytes:t.modelTopology==null?0:sl(JSON.stringify(t.modelTopology)),weightSpecsBytes:t.weightSpecs==null?0:sl(JSON.stringify(t.weightSpecs)),weightDataBytes:t.weightData==null?0:new be(t.weightData).byteLength}}function Wo(t){let e=[];for(let r of t)e.push(...r.weights);return e}var Te=class t{constructor(){this.saveRouters=[],this.loadRouters=[]}static getInstance(){return t.instance==null&&(t.instance=new t),t.instance}static registerSaveRouter(e){t.getInstance().saveRouters.push(e)}static registerLoadRouter(e){t.getInstance().loadRouters.push(e)}static getSaveHandlers(e){return t.getHandlers(e,"save")}static getLoadHandlers(e,r){return t.getHandlers(e,"load",r)}static getHandlers(e,r,o){let n=[];return(r==="load"?t.getInstance().loadRouters:t.getInstance().saveRouters).forEach(i=>{let a=i(e,o);a!==null&&n.push(a)}),n}};var Is="tensorflowjs",Cs=1,$t="models_store",pt="model_info_store";function cl(){if(!b().getBool("IS_BROWSER"))throw new Error("Failed to obtain IndexedDB factory because the current environmentis not a web browser.");let t=typeof window>"u"?self:window,e=t.indexedDB||t.mozIndexedDB||t.webkitIndexedDB||t.msIndexedDB||t.shimIndexedDB;if(e==null)throw new Error("The current browser does not appear to support IndexedDB.");return e}function $s(t){let e=t.result;e.createObjectStore($t,{keyPath:"modelPath"}),e.createObjectStore(pt,{keyPath:"modelPath"})}var ze=class{constructor(e){if(this.indexedDB=cl(),e==null||!e)throw new Error("For IndexedDB, modelPath must not be null, undefined or empty.");this.modelPath=e}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");return this.databaseAction(this.modelPath,e)}async load(){return this.databaseAction(this.modelPath)}databaseAction(e,r){return new Promise((o,n)=>{let s=this.indexedDB.open(Is,Cs);s.onupgradeneeded=()=>$s(s),s.onsuccess=()=>{let i=s.result;if(r==null){let a=i.transaction($t,"readonly"),c=a.objectStore($t).get(this.modelPath);c.onsuccess=()=>{if(c.result==null)return i.close(),n(new Error(`Cannot find model with path '${this.modelPath}' in IndexedDB.`));o(c.result.modelArtifacts)},c.onerror=u=>(i.close(),n(c.error)),a.oncomplete=()=>i.close()}else{r.weightData=be.join(r.weightData);let a=Ze(r),l=i.transaction(pt,"readwrite"),c=l.objectStore(pt),u;try{u=c.put({modelPath:this.modelPath,modelArtifactsInfo:a})}catch(f){return n(f)}let p;u.onsuccess=()=>{p=i.transaction($t,"readwrite");let f=p.objectStore($t),h;try{h=f.put({modelPath:this.modelPath,modelArtifacts:r,modelArtifactsInfo:a})}catch(m){return n(m)}h.onsuccess=()=>o({modelArtifactsInfo:a}),h.onerror=m=>{c=l.objectStore(pt);let x=c.delete(this.modelPath);x.onsuccess=()=>(i.close(),n(h.error)),x.onerror=d=>(i.close(),n(h.error))}},u.onerror=f=>(i.close(),n(u.error)),l.oncomplete=()=>{p==null?i.close():p.oncomplete=()=>i.close()}}},s.onerror=i=>n(s.error)})}};ze.URL_SCHEME="indexeddb://";var ul=t=>b().getBool("IS_BROWSER")&&!Array.isArray(t)&&t.startsWith(ze.URL_SCHEME)?sh(t.slice(ze.URL_SCHEME.length)):null;Te.registerSaveRouter(ul);Te.registerLoadRouter(ul);function sh(t){return new ze(t)}function ih(t){return t.startsWith(ze.URL_SCHEME)?t.slice(ze.URL_SCHEME.length):t}var Vo=class{constructor(){this.indexedDB=cl()}async listModels(){return new Promise((e,r)=>{let o=this.indexedDB.open(Is,Cs);o.onupgradeneeded=()=>$s(o),o.onsuccess=()=>{let n=o.result,s=n.transaction(pt,"readonly"),a=s.objectStore(pt).getAll();a.onsuccess=()=>{let l={};for(let c of a.result)l[c.modelPath]=c.modelArtifactsInfo;e(l)},a.onerror=l=>(n.close(),r(a.error)),s.oncomplete=()=>n.close()},o.onerror=n=>r(o.error)})}async removeModel(e){return e=ih(e),new Promise((r,o)=>{let n=this.indexedDB.open(Is,Cs);n.onupgradeneeded=()=>$s(n),n.onsuccess=()=>{let s=n.result,i=s.transaction(pt,"readwrite"),a=i.objectStore(pt),l=a.get(e),c;l.onsuccess=()=>{if(l.result==null)return s.close(),o(new Error(`Cannot find model with path '${e}' in IndexedDB.`));{let u=a.delete(e),p=()=>{c=s.transaction($t,"readwrite");let h=c.objectStore($t).delete(e);h.onsuccess=()=>r(l.result.modelArtifactsInfo),h.onerror=m=>o(l.error)};u.onsuccess=p,u.onerror=f=>(p(),s.close(),o(l.error))}},l.onerror=u=>(s.close(),o(l.error)),i.oncomplete=()=>{c==null?s.close():c.oncomplete=()=>s.close()}},n.onerror=s=>o(n.error)})}};var Je="/",ir="tensorflowjs_models",pl="info",ah="model_topology",lh="weight_specs",ch="weight_data",uh="model_metadata";function fl(t){return{info:[ir,t,pl].join(Je),topology:[ir,t,ah].join(Je),weightSpecs:[ir,t,lh].join(Je),weightData:[ir,t,ch].join(Je),modelMetadata:[ir,t,uh].join(Je)}}function hl(t){for(let e of Object.values(t))window.localStorage.removeItem(e)}function ph(t){let e=t.split(Je);if(e.length<3)throw new Error(`Invalid key format: ${t}`);return e.slice(1,e.length-1).join(Je)}function fh(t){return t.startsWith(He.URL_SCHEME)?t.slice(He.URL_SCHEME.length):t}var He=class{constructor(e){if(!b().getBool("IS_BROWSER")||typeof window>"u"||typeof window.localStorage>"u")throw new Error("The current environment does not support local storage.");if(this.LS=window.localStorage,e==null||!e)throw new Error("For local storage, modelPath must not be null, undefined or empty.");this.modelPath=e,this.keys=fl(this.modelPath)}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserLocalStorage.save() does not support saving model topology in binary formats yet.");{let r=JSON.stringify(e.modelTopology),o=JSON.stringify(e.weightSpecs),n=Ze(e),s=be.join(e.weightData);try{this.LS.setItem(this.keys.info,JSON.stringify(n)),this.LS.setItem(this.keys.topology,r),this.LS.setItem(this.keys.weightSpecs,o),this.LS.setItem(this.keys.weightData,il(s));let i={format:e.format,generatedBy:e.generatedBy,convertedBy:e.convertedBy,signature:e.signature!=null?e.signature:void 0,userDefinedMetadata:e.userDefinedMetadata!=null?e.userDefinedMetadata:void 0,modelInitializer:e.modelInitializer!=null?e.modelInitializer:void 0,initializerSignature:e.initializerSignature!=null?e.initializerSignature:void 0,trainingConfig:e.trainingConfig!=null?e.trainingConfig:void 0};return this.LS.setItem(this.keys.modelMetadata,JSON.stringify(i)),{modelArtifactsInfo:n}}catch{throw hl(this.keys),new Error(`Failed to save model '${this.modelPath}' to local storage: size quota being exceeded is a possible cause of this failure: modelTopologyBytes=${n.modelTopologyBytes}, weightSpecsBytes=${n.weightSpecsBytes}, weightDataBytes=${n.weightDataBytes}.`)}}}async load(){let e=JSON.parse(this.LS.getItem(this.keys.info));if(e==null)throw new Error(`In local storage, there is no model with name '${this.modelPath}'`);if(e.modelTopologyType!=="JSON")throw new Error("BrowserLocalStorage does not support loading non-JSON model topology yet.");let r={},o=JSON.parse(this.LS.getItem(this.keys.topology));if(o==null)throw new Error(`In local storage, the topology of model '${this.modelPath}' is missing.`);r.modelTopology=o;let n=JSON.parse(this.LS.getItem(this.keys.weightSpecs));if(n==null)throw new Error(`In local storage, the weight specs of model '${this.modelPath}' are missing.`);r.weightSpecs=n;let s=this.LS.getItem(this.keys.modelMetadata);if(s!=null){let a=JSON.parse(s);r.format=a.format,r.generatedBy=a.generatedBy,r.convertedBy=a.convertedBy,a.signature!=null&&(r.signature=a.signature),a.userDefinedMetadata!=null&&(r.userDefinedMetadata=a.userDefinedMetadata),a.modelInitializer!=null&&(r.modelInitializer=a.modelInitializer),a.initializerSignature!=null&&(r.initializerSignature=a.initializerSignature),a.trainingConfig!=null&&(r.trainingConfig=a.trainingConfig)}let i=this.LS.getItem(this.keys.weightData);if(i==null)throw new Error(`In local storage, the binary weight values of model '${this.modelPath}' are missing.`);return r.weightData=al(i),r}};He.URL_SCHEME="localstorage://";var ml=t=>b().getBool("IS_BROWSER")&&!Array.isArray(t)&&t.startsWith(He.URL_SCHEME)?hh(t.slice(He.URL_SCHEME.length)):null;Te.registerSaveRouter(ml);Te.registerLoadRouter(ml);function hh(t){return new He(t)}var zo=class{constructor(){S(b().getBool("IS_BROWSER"),()=>"Current environment is not a web browser"),S(typeof window>"u"||typeof window.localStorage<"u",()=>"Current browser does not appear to support localStorage"),this.LS=window.localStorage}async listModels(){let e={},r=ir+Je,o=Je+pl;for(let n=0;n<this.LS.length;++n){let s=this.LS.key(n);if(s.startsWith(r)&&s.endsWith(o)){let i=ph(s);e[i]=JSON.parse(this.LS.getItem(s))}}return e}async removeModel(e){e=fh(e);let r=fl(e);if(this.LS.getItem(r.info)==null)throw new Error(`Cannot find model at path '${e}'`);let o=JSON.parse(this.LS.getItem(r.info));return hl(r),o}};var dl="://",qr=class t{constructor(){this.managers={}}static getInstance(){return t.instance==null&&(t.instance=new t),t.instance}static registerManager(e,r){S(e!=null,()=>"scheme must not be undefined or null."),e.endsWith(dl)&&(e=e.slice(0,e.indexOf(dl))),S(e.length>0,()=>"scheme must not be an empty string.");let o=t.getInstance();S(o.managers[e]==null,()=>`A model store manager is already registered for scheme '${e}'.`),o.managers[e]=r}static getManager(e){let r=t.getInstance().managers[e];if(r==null)throw new Error(`Cannot find model manager for scheme '${e}'`);return r}static getSchemes(){return Object.keys(t.getInstance().managers)}};var Rs=class{constructor(){this.messageName="setTimeoutCustom",this.functionRefs=[],this.handledMessageCount=0,this.hasEventListener=!1}fetch(e,r){return fetch(e,r)}now(){return performance.now()}encode(e,r){if(r!=="utf-8"&&r!=="utf8")throw new Error(`Browser's encoder only supports utf-8, but got ${r}`);return this.textEncoder==null&&(this.textEncoder=new TextEncoder),this.textEncoder.encode(e)}decode(e,r){return new TextDecoder(r).decode(e)}setTimeoutCustom(e,r){if(typeof window>"u"||!b().getBool("USE_SETTIMEOUTCUSTOM")){setTimeout(e,r);return}this.functionRefs.push(e),setTimeout(()=>{window.postMessage({name:this.messageName,index:this.functionRefs.length-1},"*")},r),this.hasEventListener||(this.hasEventListener=!0,window.addEventListener("message",o=>{if(o.source===window&&o.data.name===this.messageName){o.stopPropagation();let n=this.functionRefs[o.data.index];n(),this.handledMessageCount++,this.handledMessageCount===this.functionRefs.length&&(this.functionRefs=[],this.handledMessageCount=0)}},!0))}isTypedArray(e){return _o(e)}};if(b().get("IS_BROWSER")){b().setPlatform("browser",new Rs);try{qr.registerManager(He.URL_SCHEME,new zo)}catch{}try{qr.registerManager(ze.URL_SCHEME,new Vo)}catch{}}var mh={importFetch:()=>gl()},As;var Fs=class{constructor(){this.util=xl(),this.textEncoder=new this.util.TextEncoder}fetch(e,r){return b().global.fetch!=null?b().global.fetch(e,r):(As==null&&(As=mh.importFetch()),As(e,r))}now(){let e=process.hrtime();return e[0]*1e3+e[1]/1e6}encode(e,r){if(r!=="utf-8"&&r!=="utf8")throw new Error(`Node built-in encoder only supports utf-8, but got ${r}`);return this.textEncoder.encode(e)}decode(e,r){return e.length===0?"":new this.util.TextDecoder(r).decode(e)}isTypedArray(e){return this.util.types.isFloat32Array(e)||this.util.types.isInt32Array(e)||this.util.types.isUint8Array(e)||this.util.types.isUint8ClampedArray(e)}};b().get("IS_NODE")&&!b().get("IS_BROWSER")&&b().setPlatform("node",new Fs);function H(t,e="float32",r){return e=e||"float32",De(t),new Ve(t,e,r)}function dh(t,e){let r=_(t,"x","cast");if(!jn(e))throw new Error(`Failed to cast to unknown dtype ${e}`);if(e==="string"&&r.dtype!=="string"||e!=="string"&&r.dtype==="string")throw new Error("Only strings can be casted to strings");let o={x:r},n={dtype:e};return v.runKernel(Et,o,n)}var et=N({cast_:dh});function gh(t){let r={x:_(t,"x","clone","string_or_numeric")};return v.runKernel(bt,r)}var ar=N({clone_:gh});function wl(t,e=!1){console.log(t.toString(e))}Es();var xh={buffer:H,cast:et,clone:ar,print:wl};Xa(xh);var wh="model",yh=".json",Eh=".weights.bin";function yl(t){return new Promise(e=>setTimeout(e)).then(t)}var lr=class t{constructor(e){if(!b().getBool("IS_BROWSER"))throw new Error("browserDownloads() cannot proceed because the current environment is not a browser.");e.startsWith(t.URL_SCHEME)&&(e=e.slice(t.URL_SCHEME.length)),(e==null||e.length===0)&&(e=wh),this.modelJsonFileName=e+yh,this.weightDataFileName=e+Eh}async save(e){if(typeof document>"u")throw new Error("Browser downloads are not supported in this environment since `document` is not present");let r=be.join(e.weightData),o=window.URL.createObjectURL(new Blob([r],{type:"application/octet-stream"}));if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserDownloads.save() does not support saving model topology in binary formats yet.");{let n=[{paths:["./"+this.weightDataFileName],weights:e.weightSpecs}],s=Uo(e,n),i=window.URL.createObjectURL(new Blob([JSON.stringify(s)],{type:"application/json"})),a=this.modelJsonAnchor==null?document.createElement("a"):this.modelJsonAnchor;if(a.download=this.modelJsonFileName,a.href=i,await yl(()=>a.dispatchEvent(new MouseEvent("click"))),e.weightData!=null){let l=this.weightDataAnchor==null?document.createElement("a"):this.weightDataAnchor;l.download=this.weightDataFileName,l.href=o,await yl(()=>l.dispatchEvent(new MouseEvent("click")))}return{modelArtifactsInfo:Ze(e)}}}};lr.URL_SCHEME="downloads://";var bh=t=>b().getBool("IS_BROWSER")&&!Array.isArray(t)&&t.startsWith(lr.URL_SCHEME)?Th(t.slice(lr.URL_SCHEME.length)):null;Te.registerSaveRouter(bh);function Th(t="model"){return new lr(t)}function _s(t,e,r,o){i(t),r=r??0,o=o??1,a(r,o);let n=0,s=l=>(l.then(c=>{let u=r+ ++n/t.length*(o-r);return e(u),c}),l);function i(l){S(l!=null&&Array.isArray(l)&&l.length>0,()=>"promises must be a none empty array")}function a(l,c){S(l>=0&&l<=1,()=>`Progress fraction must be in range [0, 1], but got startFraction ${l}`),S(c>=0&&c<=1,()=>`Progress fraction must be in range [0, 1], but got endFraction ${c}`),S(c>=l,()=>`startFraction must be no more than endFraction, but got startFraction ${l} and endFraction ${c}`)}return Promise.all(t.map(s))}async function El(t,e){e==null&&(e={});let r=e.fetchFunc==null?b().platform.fetch:e.fetchFunc,o=t.map(p=>r(p,e.requestInit,{isBinary:!0})),a=(e.onProgress==null?await Promise.all(o):await _s(o,e.onProgress,0,.5)).map(p=>p.arrayBuffer());return e.onProgress==null?await Promise.all(a):await _s(a,e.onProgress,.5,1)}function bl(t,e){var r;let o=e.fetchFunc==null?b().platform.fetch:e.fetchFunc,n=0,s;return(r=e.onProgress)===null||r===void 0||r.call(e,0),new ReadableStream({pull:async i=>{for(var a;n<t.length;){s||(s=(await o(t[n],e.requestInit,{isBinary:!0})).body.getReader());let{done:l,value:c}=await s.read();if(l){n++,s=void 0,(a=e.onProgress)===null||a===void 0||a.call(e,n/t.length);continue}i.enqueue(c);return}i.close()}})}var Sh="application/octet-stream",Ih="application/json",Xr=class{constructor(e,r){if(this.DEFAULT_METHOD="POST",r==null&&(r={}),this.weightPathPrefix=r.weightPathPrefix,this.weightUrlConverter=r.weightUrlConverter,r.fetchFunc!=null?(S(typeof r.fetchFunc=="function",()=>"Must pass a function that matches the signature of `fetch` (see https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)"),this.fetch=r.fetchFunc):this.fetch=b().platform.fetch,S(e!=null&&e.length>0,()=>"URL path for http must not be null, undefined or empty."),Array.isArray(e)&&S(e.length===2,()=>`URL paths for http must have a length of 2, (actual length is ${e.length}).`),this.path=e,r.requestInit!=null&&r.requestInit.body!=null)throw new Error("requestInit is expected to have no pre-existing body, but has one.");this.requestInit=r.requestInit||{},this.loadOptions=r}async save(e){if(e.modelTopology instanceof ArrayBuffer)throw new Error("BrowserHTTPRequest.save() does not support saving model topology in binary formats yet.");let r=Object.assign({method:this.DEFAULT_METHOD},this.requestInit);r.body=new FormData;let o=[{paths:["./model.weights.bin"],weights:e.weightSpecs}],n=Uo(e,o);if(r.body.append("model.json",new Blob([JSON.stringify(n)],{type:Ih}),"model.json"),e.weightData!=null){let i=be.join(e.weightData);r.body.append("model.weights.bin",new Blob([i],{type:Sh}),"model.weights.bin")}let s=await this.fetch(this.path,r);if(s.ok)return{modelArtifactsInfo:Ze(e),responses:[s]};throw new Error(`BrowserHTTPRequest.save() failed due to HTTP response status ${s.status}.`)}async loadModelJSON(){let e=await this.fetch(this.path,this.requestInit);if(!e.ok)throw new Error(`Request to ${this.path} failed with status code ${e.status}. Please verify this URL points to the model JSON of the model to load.`);let r;try{r=await e.json()}catch{let i=`Failed to parse model JSON of response from ${this.path}.`;throw this.path.endsWith(".pb")?i+=" Your path contains a .pb file extension. Support for .pb models have been removed in TensorFlow.js 1.0 in favor of .json models. You can re-convert your Python TensorFlow model using the TensorFlow.js 1.0 conversion scripts or you can convert your.pb models with the 'pb2json'NPM script in the tensorflow/tfjs-converter repository.":i+=" Please make sure the server is serving valid JSON for this request.",new Error(i)}let o=r.modelTopology,n=r.weightsManifest;if(o==null&&n==null)throw new Error(`The JSON from HTTP path ${this.path} contains neither model topology or manifest for weights.`);return r}async load(){if(this.loadOptions.streamWeights)return this.loadStream();let e=await this.loadModelJSON();return Go(e,r=>this.loadWeights(r))}async loadStream(){let e=await this.loadModelJSON(),r=await this.getWeightUrls(e.weightsManifest),o=Wo(e.weightsManifest),n=()=>bl(r,this.loadOptions);return Object.assign(Object.assign({},e),{weightSpecs:o,getWeightStream:n})}async getWeightUrls(e){let r=Array.isArray(this.path)?this.path[1]:this.path,[o,n]=Ch(r),s=this.weightPathPrefix||o,i=[],a=[];for(let l of e)for(let c of l.paths)this.weightUrlConverter!=null?a.push(this.weightUrlConverter(c)):i.push(s+c+n);return this.weightUrlConverter&&i.push(...await Promise.all(a)),i}async loadWeights(e){let r=await this.getWeightUrls(e),o=Wo(e),n=await El(r,this.loadOptions);return[o,n]}};Xr.URL_SCHEME_REGEX=/^https?:\/\//;function Ch(t){let e=t.lastIndexOf("/"),r=t.lastIndexOf("?"),o=t.substring(0,e),n=r>e?t.substring(r):"";return[o+"/",n]}function ks(t){return t.match(Xr.URL_SCHEME_REGEX)!=null}var Tl=(t,e)=>{if(typeof fetch>"u"&&(e==null||e.fetchFunc==null))return null;{let r=!0;if(Array.isArray(t)?r=t.every(o=>ks(o)):r=ks(t),r)return vl(t,e)}return null};Te.registerSaveRouter(Tl);Te.registerLoadRouter(Tl);function vl(t,e){return new Xr(t,e)}var Rt={};it(Rt,{assertAndGetBroadcastShape:()=>tt,getBroadcastDims:()=>Sl,getReductionAxes:()=>Ho});function Sl(t,e){let r=t.length,o=[];for(let n=0;n<r;n++){let s=r-1-n,i=t[s]||1;(e[e.length-1-n]||1)>1&&i===1&&o.unshift(s)}return o}function Ho(t,e){let r=[];for(let o=0;o<e.length;o++){let n=t[t.length-o-1],s=e.length-o-1,i=e[s];(n==null||n===1&&i>1)&&r.unshift(s)}return r}function tt(t,e){let r=Math.max(t.length,e.length),o=new Array(r);for(let n=0;n<r;n++){let s=t[t.length-n-1];s==null&&(s=1);let i=e[e.length-n-1];if(i==null&&(i=1),s===1)o[r-n-1]=i;else if(i===1)o[r-n-1]=s;else if(s!==i){let a=`Operands could not be broadcast together with shapes ${t} and ${e}.`;throw Error(a)}else o[r-n-1]=s}return o}function Il(t,e,r){if(Xn(t),e!=null&&e.length!==3)throw new Error("tensor3d() requires shape to have three numbers");let o=Hr(t,r);if(o.length!==3&&o.length!==1)throw new Error("tensor3d() requires values to be number[][][] or flat/TypedArray");if(o.length===1&&e==null)throw new Error("tensor3d() requires shape to be provided when `values` are a flat array");return sr(t,e,o,r)}var At;function Rh(t,e=3){if(e>4)throw new Error("Cannot construct Tensor with more than 4 channels from pixels.");if(t==null)throw new Error("pixels passed to tf.browser.fromPixels() can not be null");let r=!1,o=!1,n=!1,s=!1,i=!1,a=!1;if(t.data instanceof Uint8Array)r=!0;else if(typeof ImageData<"u"&&t instanceof ImageData)o=!0;else if(typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement)n=!0;else if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement)s=!0;else if(t.getContext!=null)i=!0;else if(typeof ImageBitmap<"u"&&t instanceof ImageBitmap)a=!0;else throw new Error(`pixels passed to tf.browser.fromPixels() must be either an HTMLVideoElement, HTMLImageElement, HTMLCanvasElement, ImageData in browser, or OffscreenCanvas, ImageData in webworker or {data: Uint32Array, width: number, height: number}, but was ${t.constructor.name}`);if(Mr(Lr,v.backendName)!=null){let m={pixels:t},x={numChannels:e};return v.runKernel(Lr,m,x)}let[c,u]=n?[t.videoWidth,t.videoHeight]:[t.width,t.height],p;if(i)p=t.getContext("2d").getImageData(0,0,c,u).data;else if(o||r)p=t.data;else if(s||n||a){if(At==null)if(typeof document>"u")if(typeof OffscreenCanvas<"u"&&typeof OffscreenCanvasRenderingContext2D<"u")At=new OffscreenCanvas(1,1).getContext("2d");else throw new Error("Cannot parse input in current context. Reason: OffscreenCanvas Context2D rendering is not supported.");else At=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});At.canvas.width=c,At.canvas.height=u,At.drawImage(t,0,0,c,u),p=At.getImageData(0,0,c,u).data}let f;if(e===4)f=new Int32Array(p);else{let m=c*u;f=new Int32Array(m*e);for(let x=0;x<m;x++)for(let d=0;d<e;++d)f[x*e+d]=p[x*4+d]}return Il(f,[u,c,e],"int32")}var Cl=N({fromPixels_:Rh});function Ah(t,e){let r=t.shape.length,o=e.shape.length;if(r<1)throw new Error(`tf.gatherND() expects the input to be rank 1 or higher, but the rank was ${r}.`);if(o<1)throw new Error(`tf.gatherND() expects the indices to be rank 1 or higher, but the rank was ${o}.`);if(e.dtype!=="int32")throw new Error(`tf.gatherND() expects the indices to be int32 type, but the dtype was ${e.dtype}.`);if(e.shape[o-1]>r)throw new Error(`index innermost dimension length must be <= tensor rank; saw: ${e.shape[o-1]} vs. ${r}`);if(Z(t.shape)===0)throw new Error(`Requested more than 0 entries, but input is empty. Input shape: ${t.shape}.`);let n=e.shape,s=n[n.length-1],i=1;for(let p=0;p<n.length-1;++p)i*=n[p];let a=t.shape,l=n.slice();l.pop();let c=1;for(let p=s;p<r;++p)c*=a[p],l.push(a[p]);let u=[...We(t.shape).map(p=>p/c),1].slice(0,s);return[l,i,c,u]}function $l(t,e,r){let o=e.rank>1?e.shape[e.rank-1]:1,n=e.rank>1?e.rank-1:1,s=`Must have updates.shape = indices.shape[:batchDim] + shape[sliceDim:], got updates.shape: ${r.shape}, indices.shape: ${e.shape}, shape: ${t}, sliceDim: ${o}, and batchDim: ${n}.`;if(r.rank<n)throw new Error(s+` update.rank < ${n}. `);if(t.length<o+(r.rank-n))throw new Error(s+` Output shape length < ${o+(r.rank-n)}`);if(r.rank!==n+t.length-o)throw new Error(s+` update.rank != ${n+t.length-o}`);for(let i=0;i<n;++i)if(r.shape[i]!==e.shape[i])throw new Error(s+` updates.shape[${i}] (${r.shape[i]}) != indices.shape[${i}] (${e.shape[i]}).`);for(let i=0;i<r.rank-n;++i)if(r.shape[i+n]!==t[i+o])throw new Error(s+` updates.shape[${i+n}] (${r.shape[i+n]}) != shape[${i+n}] (${t[i+n]})`)}function Fh(t,e,r){if(e.rank<1)throw new Error(`tf.scatterND() expects the indices to be rank 1 or higher, but the rank was ${e.rank}.`);if(t.rank<1)throw new Error(`tf.scatterND() expects the updates to be rank 1 or higher, but the rank was ${t.rank}.`);if(e.dtype!=="int32")throw new Error(`The dtype of 'indices' should be int32, but got dtype: ${e.dtype}`);if(r.length<1)throw new Error(`Output rank must be greater or equal to 1, but got shape: ${r}`);if(r.length===0){if(e.size===0)throw new Error(`Indices specified for empty output. indices shape: ${e.shape}`);if(t.size===0)throw new Error(`Updates specified for empty output. updates shape: ${t.shape}`)}$l(r,e,t)}function _h(t,e,r){let o=e.shape.length,n=o>1?e.shape[o-1]:1,s=r.length,i=1;for(let p=n;p<s;++p)i*=r[p];let a=n<1?1:n,l=Z(e.shape)/a,c=[...We(r.slice(0,n)),1],u=Z(r);return{sliceRank:n,numUpdates:l,sliceSize:i,strides:c,outputSize:u}}var Ft={};it(Ft,{assertParamsValid:()=>Nh,computeFlatOffset:()=>Bh,computeOutShape:()=>Oh,getNormalizedAxes:()=>Lh,isSliceContinous:()=>Ph,maskToAxes:()=>Dh,parseSliceParams:()=>Mh,sliceInfo:()=>Uh,startForAxis:()=>Ol,startIndicesWithElidedDims:()=>kl,stopForAxis:()=>Ll,stopIndicesWithElidedDims:()=>Nl,stridesForAxis:()=>Dl,stridesWithElidedDims:()=>Al});var Ns=-2,kh=-1;function Nh(t,e,r){let o=t.shape.length;S(o===e.length,()=>`Error in slice${o}D: Length of begin ${e} must match the rank of the array (${o}).`),S(o===r.length,()=>`Error in slice${o}D: Length of size ${r} must match the rank of the array (${o}).`);for(let n=0;n<o;++n)S(e[n]+r[n]<=t.shape[n],()=>`Error in slice${o}D: begin[${n}] + size[${n}] (${e[n]+r[n]}) would overflow input.shape[${n}] (${t.shape[n]})`)}function Dh(t){let e=[],r=0;for(;t>0;)t&1&&e.push(r),t/=2,r++;return e}function Oh(t,e,r){let o=[];for(let n=0;n<t.length;n++)o[n]=Math.ceil((e[n]-t[n])/r[n]);return o}function Al(t,e,r,o){let n=[...t];for(let s=n.length;s<o.length;s++)n.push(1);for(let s=0;s<r;s++)s===0?n[e]=1:(n.splice(e,0,1),n.pop());return n}function Fl(t,e,r){return r<=t?r:r-(e-1)}function _l(t,e){let r=[];for(let o=0;o<t;o++)r.push(e+o);return r}function Lh(t,e,r,o,n,s,i,a,l){let c=t.length,u=new Array(c),p=new Array(c),f=new Array(c);if(e.length&&r>0){let h=e[0],m=r+1;u=kl(i,h,m,o,t),p=Nl(a,h,m,n,t),f=Al(s,h,m,t)}else for(let h=0;h<c;h++)u[h]=Ol(i,o,s,t,h,l),p[h]=Ll(a,n,s,t,h,l),f[h]=Dl(s,h,l);return{begin:u,end:p,strides:f}}function kl(t,e,r,o,n){let s=[...n],i=_l(r,e);for(let a=0;a<s.length;a++)if(i.indexOf(a)>-1)s[a]=0;else{let l=Fl(e,r,a),c=o[l];t&1<<l&&(c=0),s[a]=c}return s}function Nl(t,e,r,o,n){let s=[...n],i=_l(r,e);for(let a=0;a<s.length;a++)if(i.indexOf(a)>-1)s[a]=Number.MAX_SAFE_INTEGER;else{let l=Fl(e,r,a),c=o[l];t&1<<l&&(c=Number.MAX_SAFE_INTEGER),s[a]=c}for(let a=0;a<s.length;a++){let l=n[a];s[a]<0&&(s[a]+=l),s[a]=zt(0,s[a],n[a])}return s}function Dl(t,e,r){let o=t[e];return(r&1<<e||o==null)&&(o=1),o}function Ol(t,e,r,o,n,s){let i=e[n],a=r[n]||1;(t&1<<n||s&1<<n||i==null)&&(a>0?i=Number.MIN_SAFE_INTEGER:i=Number.MAX_SAFE_INTEGER);let l=o[n];return i<0&&(i+=l),i=zt(0,i,l-1),i}function Ll(t,e,r,o,n,s){let i=e[n],a=r[n]||1;(t&1<<n||s&1<<n||i==null)&&(a>0?i=Number.MAX_SAFE_INTEGER:i=Number.MIN_SAFE_INTEGER);let l=o[n];return i<0&&(i+=l),a>0?i=zt(0,i,l):i=zt(-1,i,l-1),i}function Ph(t,e,r){let o=r.length;for(let n=0;n<r.length;n++)if(r[n]>1){o=n;break}for(let n=o+1;n<r.length;n++)if(e[n]>0||r[n]!==t[n])return!1;return!0}function Bh(t,e){let r=t.length>0?t[t.length-1]:1;for(let o=0;o<t.length-1;o++)r+=t[o]*e[o];return r}function Mh(t,e,r){let o,n=t.shape.length;typeof e=="number"?o=[e,...new Array(n-1).fill(0)]:e.length<n?o=e.concat(new Array(n-e.length).fill(0)):o=e.slice(),o.forEach(i=>{S(i!==-1,()=>"slice() does not support negative begin indexing.")});let s;return r==null?s=new Array(n).fill(-1):typeof r=="number"?s=[r,...new Array(n-1).fill(-1)]:r.length<n?s=r.concat(new Array(n-r.length).fill(-1)):s=r,s=s.map((i,a)=>i>=0?i:(S(i===-1,()=>`Negative size values should be exactly -1 but got ${i} for the slice() size at index ${a}.`),t.shape[a]-o[a])),[o,s]}function Uh(t,e,r,o,n,s,i,a,l){let c;if(o==null?(c=new Array(e.length),c.fill(1)):c=o,i!=null&&(i&i-1)!==0)throw new Error("Multiple ellipses in slice is not allowed.");let u=!1,p={dims:c.length,numAddAxisAfterEllipsis:0,begin:e.slice(),end:r.slice(),strides:c.slice(),beginMask:n,endMask:s,ellipsisMask:i,newAxisMask:a,shrinkAxisMask:l};for(let E=0;E<p.dims;E++)u&&(1<<E&a)!==0&&p.numAddAxisAfterEllipsis++,1<<E&i&&(u=!0);u||(p.ellipsisMask|=1<<p.dims,p.dims++);let f={dims:t.length,beginMask:0,endMask:0,beginValid:!1,endValid:!1};Gh(p,f);let h=!0,m=!0,x=!0,d=[],g=[];for(let E=0;E<t.length;++E){if(f.strides[E]===0)throw Error(`strides[${E}] must be non-zero`);let T=!!(f.shrinkAxisMask&1<<E),I=t[E];if(I===-1){d.push(T?1:-1);continue}let $=[f.beginMask&1<<E,f.endMask&1<<E],R=[f.strides[E]>0?0:-1,f.strides[E]>0?I:I-1];if(T&&f.strides[E]<=0)throw Error("only stride 1 allowed on non-range indexing.");x=x&&f.strides[E]===1;let A=!!(f.beginMask&1<<E&&f.endMask&1<<E);if(f.beginValid&&f.endValid){if(T){let X=f.begin[E]<0?I+f.begin[E]:f.begin[E];if(f.begin[E]=X,f.end[E]=f.begin[E]+1,X<0||X>=I)throw Error(`slice index ${f.begin[E]} of dimension ${E} out of bounds.`)}else f.begin[E]=Rl(f.begin[E],0,f.strides[E],I,$,R),f.end[E]=Rl(f.end[E],1,f.strides[E],I,$,R);let M=f.strides[E]===1&&f.begin[E]===0&&f.end[E]===I;h=h&&M,m=m&&(E===0&&f.strides[E]===1||M)}else h=h&&f.strides[E]===1&&A,m=m&&(E===0&&f.strides[E]===1||A);let D,L=!1;if(f.beginValid&&f.endValid?(D=f.end[E]-f.begin[E],L=!0):T?(D=1,L=!0):A&&I>=0&&(f.strides[E]<0?D=-I:D=I,L=!0),L){let M;D===0||D<0!=f.strides[E]<0?M=0:M=Math.trunc(D/f.strides[E])+(D%f.strides[E]!==0?1:0),d.push(M)}else d.push(-1)}for(let E=0;E<f.finalShapeGatherIndices.length;++E){let T=f.finalShapeGatherIndices[E];T>=0?g.push(d[T]):T===Ns&&g.push(1)}return{finalShapeSparse:g.filter((E,T)=>f.finalShapeGatherIndices[T]!==Ns),finalShape:g,isIdentity:h,sliceDim0:m,isSimpleSlice:x,begin:f.begin,end:f.end,strides:f.strides}}function Gh(t,e){e.beginMask=0,e.endMask=0,e.shrinkAxisMask=0;let r=0;e.beginValid=t.begin!=null,e.endValid=t.end!=null,e.begin=new Array(e.dims),e.end=new Array(e.dims),e.strides=new Array(e.dims),e.finalShapeGatherIndices=[],e.finalShapeGatherIndicesSparse=[],e.inputShapeGatherIndicesSparse=new Array(e.dims);for(let o=0;o<t.dims;o++)if(1<<o&t.ellipsisMask){let n=Math.min(e.dims-(t.dims-o)+1+t.numAddAxisAfterEllipsis,e.dims);for(;r<n;r++)e.begin[r]=0,e.end[r]=0,e.strides[r]=1,e.beginMask|=1<<r,e.endMask|=1<<r,e.finalShapeGatherIndices.push(r),e.finalShapeGatherIndicesSparse.push(-1),e.inputShapeGatherIndicesSparse[r]=o}else if(1<<o&t.newAxisMask)e.finalShapeGatherIndices.push(Ns),e.finalShapeGatherIndicesSparse.push(-1);else{if(r===e.begin.length)throw Error(`Index out of range using input dim ${r}; input has only ${e.dims} dims, ${e.begin.length}.`);t.begin!=null&&(e.begin[r]=t.begin[o]),t.end!=null&&(e.end[r]=t.end[o]),e.strides[r]=t.strides[o],t.beginMask&1<<o&&(e.beginMask|=1<<r),t.endMask&1<<o&&(e.endMask|=1<<r),t.shrinkAxisMask&1<<o?(e.finalShapeGatherIndices.push(kh),e.finalShapeGatherIndicesSparse.push(-1),e.shrinkAxisMask|=1<<r):(e.finalShapeGatherIndices.push(r),e.finalShapeGatherIndicesSparse.push(o)),e.inputShapeGatherIndicesSparse[r]=o,r++}}function Rl(t,e,r,o,n,s){if(n[e])return r>0?s[e]:s[e+1&1];{let i=t<0?o+t:t;return i<s[0]?s[0]:i>s[1]?s[1]:i}}var Wh=new Map,Vh=new Map,qo=class{getClassName(){return this.constructor.className}static fromConfig(e,r){return new e(r)}},Ds=class t{constructor(){this.classNameMap={}}static getMap(){return t.instance==null&&(t.instance=new t),t.instance}static register(e){t.getMap().classNameMap[e.className]=[e,e.fromConfig]}};function Pl(t,e,r){S(t.className!=null,()=>"Class being registered does not have the static className property defined."),S(typeof t.className=="string",()=>"className is required to be a string, but got type "+typeof t.className),S(t.className.length>0,()=>"Class being registered has an empty-string as its className, which is disallowed."),typeof e>"u"&&(e="Custom"),typeof r>"u"&&(r=t.className);let o=r,n=e+">"+o;return Ds.register(t),Wh.set(n,t),Vh.set(t,n),t}function zh(t,e){let r=_(t,"a","add"),o=_(e,"b","add");[r,o]=ne(r,o);let n={a:r,b:o};return v.runKernel("Add",n)}var B=N({add_:zh});function Hh(t,e){let r=_(t,"a","floorDiv"),o=_(e,"b","floorDiv");[r,o]=ne(r,o);let n={a:r,b:o};return v.runKernel(vo,n)}var Bl=N({floorDiv_:Hh});function qh(t,e){let r=_(t,"a","div"),o=_(e,"b","div");if([r,o]=ne(r,o),r.dtype==="int32"&&o.dtype==="int32")return Bl(r,o);let n={a:r,b:o},s={};return v.runKernel(na,n,s)}var ue=N({div_:qh});function Xh(t,e){let r=_(t,"a","mul"),o=_(e,"b","mul");[r,o]=ne(r,o);let n={a:r,b:o};return v.runKernel(Qt,n)}var P=N({mul_:Xh});function Kh(t){let e=_(t,"x","abs");if(e.dtype==="complex64"){let r={x:e};return v.runKernel(Qi,r)}else{let r={x:e};return v.runKernel("Abs",r)}}var Ul=N({abs_:Kh});function jh(t,e=0){let o={x:_(t,"x","argMax")},n={axis:e};return v.runKernel(Eo,o,n)}var Gl=N({argMax_:jh});function Yh(t,e,r,o,n="NHWC",s){let i=t[3],a=[...e,i],l=Vl(n);return kt(t,a,r,s,o,null,null,l)}function Qh(t,e,r,o,n,s,i="channelsLast"){let[a,l]=Kr(e),c;if(i==="channelsLast")c=[a,l,t[3],t[3]];else if(i==="channelsFirst")c=[a,l,t[1],t[1]];else throw new Error(`Unknown dataFormat ${i}`);return kt(t,c,r,o,n,s,!1,i)}function Zh(t,e,r,o,n,s,i="NDHWC"){let[a,l,c]=Os(e),u,p;if(i==="NDHWC")p="channelsLast",u=[a,l,c,t[4],t[4]];else if(i==="NCDHW")p="channelsFirst",u=[a,l,c,t[1],t[1]];else throw new Error(`Unknown dataFormat ${i}`);return Wl(t,u,r,o,n,!1,p,s)}function kt(t,e,r,o,n,s,i=!1,a="channelsLast"){let[l,c,u,p]=[-1,-1,-1,-1];if(a==="channelsLast")[l,c,u,p]=t;else if(a==="channelsFirst")[l,p,c,u]=t;else throw new Error(`Unknown dataFormat ${a}`);let[f,h,,m]=e,[x,d]=Kr(r),[g,w]=Kr(o),E=cr(f,g),T=cr(h,w),{padInfo:I,outHeight:$,outWidth:R}=tm(n,c,u,x,d,E,T,s,a),A=i?m*p:m,D;return a==="channelsFirst"?D=[l,A,$,R]:a==="channelsLast"&&(D=[l,$,R,A]),{batchSize:l,dataFormat:a,inHeight:c,inWidth:u,inChannels:p,outHeight:$,outWidth:R,outChannels:A,padInfo:I,strideHeight:x,strideWidth:d,filterHeight:f,filterWidth:h,effectiveFilterHeight:E,effectiveFilterWidth:T,dilationHeight:g,dilationWidth:w,inShape:t,outShape:D,filterShape:e}}function Wl(t,e,r,o,n,s=!1,i="channelsLast",a){let[l,c,u,p,f]=[-1,-1,-1,-1,-1];if(i==="channelsLast")[l,c,u,p,f]=t;else if(i==="channelsFirst")[l,f,c,u,p]=t;else throw new Error(`Unknown dataFormat ${i}`);let[h,m,x,,d]=e,[g,w,E]=Os(r),[T,I,$]=Os(o),R=cr(h,T),A=cr(m,I),D=cr(x,$),{padInfo:L,outDepth:M,outHeight:X,outWidth:ge}=rm(n,c,u,p,g,w,E,R,A,D,a),Ie=s?d*f:d,xe;return i==="channelsFirst"?xe=[l,Ie,M,X,ge]:i==="channelsLast"&&(xe=[l,M,X,ge,Ie]),{batchSize:l,dataFormat:i,inDepth:c,inHeight:u,inWidth:p,inChannels:f,outDepth:M,outHeight:X,outWidth:ge,outChannels:Ie,padInfo:L,strideDepth:g,strideHeight:w,strideWidth:E,filterDepth:h,filterHeight:m,filterWidth:x,effectiveFilterDepth:R,effectiveFilterHeight:A,effectiveFilterWidth:D,dilationDepth:T,dilationHeight:I,dilationWidth:$,inShape:t,outShape:xe,filterShape:e}}function Jh(t,e,r,o,n){o==null&&(o=Ls(t,e,r));let s=t[0],i=t[1],a=jr((s-e+2*o)/r+1,n),l=jr((i-e+2*o)/r+1,n);return[a,l]}function em(t,e,r,o,n,s){n==null&&(n=Ls(t,e[0],o[0]));let i=[0,0,0,r];for(let a=0;a<3;a++)t[a]+2*n>=e[a]&&(i[a]=jr((t[a]-e[a]+2*n)/o[a]+1,s));return i}function Ls(t,e,r,o=1){let n=cr(e,o);return Math.floor((t[0]*(r-1)-r+n)/2)}function Kr(t){return typeof t=="number"?[t,t,t]:t.length===2?[t[0],t[1],1]:t}function Os(t){return typeof t=="number"?[t,t,t]:t}function cr(t,e){return e<=1?t:t+(t-1)*(e-1)}function tm(t,e,r,o,n,s,i,a,l){let c,u,p;if(typeof t=="number"){c={top:t,bottom:t,left:t,right:t,type:t===0?"VALID":"NUMBER"};let h=Jh([e,r],s,o,t,a);u=h[0],p=h[1]}else if(t==="same"){u=Math.ceil(e/o),p=Math.ceil(r/n);let f=Math.max(0,(u-1)*o+s-e),h=Math.max(0,(p-1)*n+i-r),m=Math.floor(f/2),x=f-m,d=Math.floor(h/2),g=h-d;c={top:m,bottom:x,left:d,right:g,type:"SAME"}}else if(t==="valid")c={top:0,bottom:0,left:0,right:0,type:"VALID"},u=Math.ceil((e-s+1)/o),p=Math.ceil((r-i+1)/n);else if(typeof t=="object"){let f=l==="channelsLast"?t[1][0]:t[2][0],h=l==="channelsLast"?t[1][1]:t[2][1],m=l==="channelsLast"?t[2][0]:t[3][0],x=l==="channelsLast"?t[2][1]:t[3][1];c={top:f,bottom:h,left:m,right:x,type:f===0&&h===0&&m===0&&x===0?"VALID":"EXPLICIT"},u=jr((e-s+f+h)/o+1,a),p=jr((r-i+m+x)/n+1,a)}else throw Error(`Unknown padding parameter: ${t}`);return{padInfo:c,outHeight:u,outWidth:p}}function rm(t,e,r,o,n,s,i,a,l,c,u){let p,f,h,m;if(t==="valid"&&(t=0),typeof t=="number"){p={top:t,bottom:t,left:t,right:t,front:t,back:t,type:t===0?"VALID":"NUMBER"};let d=em([e,r,o,1],[a,l,c],1,[n,s,i],t,u);f=d[0],h=d[1],m=d[2]}else if(t==="same"){f=Math.ceil(e/n),h=Math.ceil(r/s),m=Math.ceil(o/i);let x=(f-1)*n+a-e,d=(h-1)*s+l-r,g=(m-1)*i+c-o,w=Math.floor(x/2),E=x-w,T=Math.floor(d/2),I=d-T,$=Math.floor(g/2),R=g-$;p={top:T,bottom:I,left:$,right:R,front:w,back:E,type:"SAME"}}else throw Error(`Unknown padding parameter: ${t}`);return{padInfo:p,outDepth:f,outHeight:h,outWidth:m}}function jr(t,e){if(!e)return Math.trunc(t);switch(e){case"round":return Math.round(t);case"ceil":return Math.ceil(t);case"floor":return Math.floor(t);default:throw new Error(`Unknown roundingMode ${e}`)}}function _t(t){let[e,r,o]=Kr(t);return e===1&&r===1&&o===1}function Nt(t,e){return _t(t)||_t(e)}function Xo(t){return Kr(t).every(e=>e>0)}function Vl(t){if(t==="NHWC")return"channelsLast";if(t==="NCHW")return"channelsFirst";throw new Error(`Unknown dataFormat ${t}`)}function $e(t,e,r){if(r!=null){if(typeof e=="string")throw Error(`Error in ${t}: pad must be an integer when using dimRoundingMode ${r} but got pad ${e}.`);if(typeof e=="number")S(Nr(e),()=>`Error in ${t}: pad must be an integer when using dimRoundingMode ${r} but got pad ${e}.`);else if(typeof e=="object")e.forEach(o=>{o.forEach(n=>{S(Nr(n),()=>`Error in ${t}: pad must be an integer when using dimRoundingMode ${r} but got pad ${n}.`)})});else throw Error(`Error in ${t}: Unknown padding parameter: ${e}`)}}function om(t,e){let o={x:_(t,"x","reshape","string_or_numeric")},n={shape:e};return v.runKernel(Co,o,n)}var U=N({reshape_:om});function nm(t,e=0){S(t.length>=1,()=>"Pass at least one tensor to concat");let r=Za(t,"tensors","concat","string_or_numeric");if(r[0].dtype==="complex64"&&r.forEach(s=>{if(s.dtype!=="complex64")throw new Error(`Cannot concatenate complex64 tensors with a tensor
          with dtype ${s.dtype}. `)}),r.length===1)return ar(r[0]);let o=r,n={axis:e};return v.runKernel(To,o,n)}var zl=N({concat_:nm});function sm(t){let r={x:_(t,"x","sigmoid","float32")};return v.runKernel(Ro,r)}var Hl=N({sigmoid_:sm});function im(t,e){let r=_(t,"broadcastTo","x"),o=r.shape;if(De(e),e.length<r.rank)throw new Error(`broadcastTo(): shape.length=${e.length} < input.rank=${r.rank}.`);if(e.length>r.rank){let c=r.shape.slice();for(;c.length<e.length;)c.unshift(1);r=U(r,c)}let n=r.shape,s=Array.from(e);for(let c=e.length-1;c>=0;c--)if(n[c]===e[c])s[c]=1;else if(r.shape[c]!==1)throw new Error(`broadcastTo(): [${o}] cannot be broadcast to [${e}].`);if(s.map((c,u)=>c>1?u:-1).filter(c=>c>=0).length===0)return ar(r);let a={x:r},l={reps:s};return v.runKernel(Ea,a,l)}var Ps=N({broadcastTo_:im});function ql(t,e,r){De(t),r=r||at(e);let o={shape:t,value:e,dtype:r};return v.runKernel(aa,{},o)}function am(t,e,r,o,n="NHWC",s=[1,1],i){let a=_(t,"x","conv2d","float32"),l=_(e,"filter","conv2d","float32"),c=a,u=!1;a.rank===3&&(u=!0,c=U(a,[1,a.shape[0],a.shape[1],a.shape[2]])),S(c.rank===4,()=>`Error in conv2d: input must be rank 4, but got rank ${c.rank}.`),S(l.rank===4,()=>`Error in conv2d: filter must be rank 4, but got rank ${l.rank}.`),$e("conv2d",o,i);let p=n==="NHWC"?c.shape[3]:c.shape[1];S(p===l.shape[2],()=>`Error in conv2d: depth of input (${p}) must match input depth for filter ${l.shape[2]}.`),S(Nt(r,s),()=>`Error in conv2D: Either strides or dilations must be 1. Got strides ${r} and dilations '${s}'`),S(Xo(s),()=>"Error in conv2D: Dilated rates should be larger than 0."),S(Xo(r),()=>"Error in conv2D: Strides should be larger than 0.");let f={x:c,filter:l},h={strides:r,pad:o,dataFormat:n,dilations:s,dimRoundingMode:i},m=v.runKernel(Zi,f,h);return u?U(m,[m.shape[1],m.shape[2],m.shape[3]]):m}var Xl=N({conv2d_:am});function lm(t,e,r,o,n,s="NHWC",i){S(t.length===e.rank,()=>`Length of inShape (${t.length}) and rank of dy (${e.rank}) must match`);let a=t,l=e,c=!1;e.rank===3&&(c=!0,l=U(e,[1,e.shape[0],e.shape[1],e.shape[2]]),a=[1,t[0],t[1],t[2]]),S(a.length===4,()=>`Error in conv2dDerInput: inShape must be length 4, but got length ${a.length}.`),S(l.rank===4,()=>`Error in conv2dDerInput: dy must be rank 4, but got rank ${l.rank}`),S(r.rank===4,()=>`Error in conv2dDerInput: filter must be rank 4, but got rank ${r.rank}`);let u=s==="NHWC"?a[3]:a[1],p=s==="NHWC"?l.shape[3]:l.shape[1];S(u===r.shape[2],()=>`Error in conv2dDerInput: depth of input (${u}) must match input depth for filter ${r.shape[2]}.`),S(p===r.shape[3],()=>`Error in conv2dDerInput: depth of output (${p}) must match output depth for filter ${r.shape[3]}.`),$e("conv2dDerInput",n,i);let f={dy:l,filter:r},h={strides:o,pad:n,dataFormat:s,dimRoundingMode:i,inputShape:a},m=v.runKernel(ea,f,h);return c?U(m,[m.shape[1],m.shape[2],m.shape[3]]):m}var Kl=N({conv2DBackpropInput_:lm});function cm(t,e,r,o,n="NHWC",s=[1,1],i){let a=_(t,"x","depthwiseConv2d","float32"),l=_(e,"filter","depthwiseConv2d","float32"),c=a,u=!1;a.rank===3&&(u=!0,c=U(a,[1,a.shape[0],a.shape[1],a.shape[2]])),S(c.rank===4,()=>`Error in depthwiseConv2d: input must be rank 4, but got rank ${c.rank}.`),S(l.rank===4,()=>`Error in depthwiseConv2d: filter must be rank 4, but got rank ${l.rank}.`);let p=n==="NHWC"?c.shape[3]:c.shape[1];S(p===l.shape[2],()=>`Error in depthwiseConv2d: number of input channels (${p}) must match the inChannels dimension in filter ${l.shape[2]}.`),$e("depthwiseConv2d",o,i);let f={x:c,filter:l},h={strides:r,pad:o,dataFormat:n,dilations:s,dimRoundingMode:i},m=v.runKernel(ta,f,h);return u?U(m,[m.shape[1],m.shape[2],m.shape[3]]):m}var jl=N({depthwiseConv2d_:cm});function um(t){let r={x:_(t,"x","zerosLike")};return v.runKernel(Ta,r)}var pe=N({zerosLike_:um});function pm(t){let r={x:_(t,"x","elu","float32")};return v.runKernel("Elu",r)}var Yl=N({elu_:pm});function Bs(t,e){for(let r=0;r<t.length;++r)if(t[t.length-r-1]!==e-1-r)return!1;return!0}function Ql(t,e,r){let o=t.length+e.length,n=[],s=0,i=0;for(let a=0;a<o;a++)r.indexOf(a)===-1?n.push(t[s++]):n.push(e[i++]);return n}function fm(t,e){let r=[],o=t.length;for(let s=0;s<o;s++)e.indexOf(s)===-1&&r.push(t[s]);let n=e.map(s=>t[s]);return[r,n]}function hm(t,e){let r=e.map(o=>1);return Ql(t,r,e)}function mm(t,e,r){S(Bs(e,r),()=>`${t} supports only inner-most axes for now. Got axes ${e} and rank-${r} input.`)}function dm(t,e){if(Bs(t,e))return null;let r=[];for(let o=0;o<e;++o)t.indexOf(o)===-1&&r.push(o);return t.forEach(o=>r.push(o)),r}function gm(t){return t.map((e,r)=>[r,e]).sort((e,r)=>e[1]-r[1]).map(e=>e[0])}function xm(t,e){let r=[];for(let o=e-t;o<e;++o)r.push(o);return r}function wm(t,e){let r=_(t,"base","pow"),o=_(e,"exp","pow");[r,o]=ne(r,o);let n={a:r,b:o};return v.runKernel("Pow",n)}var Ms=N({pow_:wm});function fe(t,e){if((ie(t)&&e!=="string"||Array.isArray(t))&&e!=="complex64")throw new Error("Error creating a new Scalar: value must be a primitive (number|boolean|string)");if(e==="string"&&ie(t)&&!(t instanceof Uint8Array))throw new Error("When making a scalar from encoded string, the value must be `Uint8Array`.");return sr(t,[],[],e)}function ym(t){let r={x:_(t,"x","sqrt","float32")};return v.runKernel(Ao,r)}var Pe=N({sqrt_:ym});function Em(t){let e=_(t,"x","square"),r={};return v.runKernel("Square",{x:e},r)}var Be=N({square_:Em});function bm(t,e=null,r=!1){let o=_(t,"x","sum");o.dtype==="bool"&&(o=et(o,"int32"));let n={x:o},s={axis:e,keepDims:r};return v.runKernel("Sum",n,s)}var Jl=N({sum_:bm});function Tm(t,e=.2){let o={x:_(t,"x","leakyRelu")},n={alpha:e};return v.runKernel(ts,o,n)}var ec=N({leakyRelu_:Tm});function tc(t,e){S(Kt(t),()=>"The f passed in variableGrads(f) must be a function"),S(e==null||Array.isArray(e)&&e.every(c=>c instanceof Ye),()=>"The varList passed in variableGrads(f, varList) must be an array of variables");let r=e!=null;if(!r){e=[];for(let c in v.registeredVariables)e.push(v.registeredVariables[c])}let o=r?e.filter(c=>!c.trainable):null,n=e.length;e=e.filter(c=>c.trainable),S(e.length>0,()=>`variableGrads() expects at least one of the input variables to be trainable, but none of the ${n} variables is trainable.`);let s=!0,{value:i,grads:a}=v.gradients(t,e,null,s);S(a.some(c=>c!=null),()=>"Cannot find a connection between any variable and the result of the loss function y=f(x). Please make sure the operations that use variables are inside the function f passed to minimize()."),S(i.rank===0,()=>`The f passed in variableGrads(f) must return a scalar, but it returned a rank-${i.rank} tensor`);let l={};return e.forEach((c,u)=>{a[u]!=null&&(l[c.name]=a[u])}),o?.forEach(c=>l[c.name]=null),{value:i,grads:l}}function pr(t){return v.customGrad(t)}function vm(t,e){let r=_(t,"a","sub"),o=_(e,"b","sub");[r,o]=ne(r,o);let n={a:r,b:o};return v.runKernel("Sub",n)}var Me=N({sub_:vm});function Sm(t,e){let r=_(t,"a","maximum"),o=_(e,"b","maximum");[r,o]=ne(r,o),r.dtype==="bool"&&(r=et(r,"int32"),o=et(o,"int32")),tt(r.shape,o.shape);let n={a:r,b:o};return v.runKernel(So,n)}var rc=N({maximum_:Sm});function Im(t,e=null,r=!1){let n={x:_(t,"x","mean")},s={axis:e,keepDims:r};return v.runKernel(Io,n,s)}var oc=N({mean_:Im});function Yr(t,e="float32"){if(De(t),e==="complex64"){let o=Yr(t,"float32"),n=Yr(t,"float32");return Ja(o,n)}let r=Yt(Z(t),e);return v.makeTensor(r,t,e)}function Cm(t,e){let r=_(t,"x","prelu"),o=_(e,"alpha","prelu"),n={x:r,alpha:o};return v.runKernel(os,n)}var nc=N({prelu_:Cm});function $m(t){let r={x:_(t,"x","relu")};return v.runKernel(da,r)}var sc=N({relu_:$m});function Rm(t){let r={x:_(t,"x","relu6")};return v.runKernel(ga,r)}var ic=N({relu6_:Rm});function Am(t,e=0){let o={x:_(t,"x","step")},n={alpha:e};return v.runKernel(va,o,n)}var ac=N({step_:Am});function lc(t,e){let r=[];for(let s=0;s<e.length;s++)e[s]&&r.push(s);let o=H(t,"int32"),n=H([r.length,t.length],"int32");for(let s=0;s<r.length;s++){let i=o.indexToLoc(r[s]),a=s*t.length;n.values.set(i,a)}return n.toTensor()}function Fm(t,e,r,o,n,s="NHWC",i){let a=t;t.rank===3&&(a=U(t,[1,t.shape[0],t.shape[1],t.shape[2]]));let l=e;l.rank===3&&(l=U(e,[1,e.shape[0],e.shape[1],e.shape[2]])),S(a.rank===4,()=>`Error in conv2dDerFilter: input must be rank 4, but got shape ${a.shape}.`),S(l.rank===4,()=>`Error in conv2dDerFilter: dy must be rank 4, but got shape ${l.shape}.`),S(r.length===4,()=>`Error in conv2dDerFilter: filterShape must be length 4, but got ${r}.`);let c=s==="NHWC"?a.shape[3]:a.shape[1],u=s==="NHWC"?l.shape[3]:l.shape[1];S(c===r[2],()=>`Error in conv2dDerFilter: depth of input ${c}) must match input depth in filter (${r[2]}.`),S(u===r[3],()=>`Error in conv2dDerFilter: depth of dy (${u}) must match output depth for filter (${r[3]}).`),$e("conv2dDerFilter",n,i);let p={x:a,dy:l},f={strides:o,pad:n,dataFormat:s,dimRoundingMode:i,filterShape:r};return v.runKernel(Ji,p,f)}var cc=N({conv2DBackpropFilter_:Fm});function Qr(t,e,r){if(r==null||r==="linear")return t;if(r==="relu")return P(t,ac(e));throw new Error(`Cannot compute gradient for fused activation ${r}.`)}function Zr(t,e){let r=e,o=Ho(t.shape,e.shape);return o.length>0&&(r=Jl(r,o)),U(r,t.shape)}function Jr(t,e,r,o){if(e==="linear")return t;if(e==="relu")return sc(t);if(e==="elu")return Yl(t);if(e==="relu6")return ic(t);if(e==="prelu")return nc(t,r);if(e==="leakyrelu")return ec(t,o);if(e==="sigmoid")return Hl(t);throw new Error(`Unknown fused activation ${e}.`)}var eo=(t,e)=>!(t>0)||e==="linear";function _m({x:t,filter:e,strides:r,pad:o,dataFormat:n="NHWC",dilations:s=[1,1],dimRoundingMode:i,bias:a,activation:l="linear",preluActivationWeights:c,leakyreluAlpha:u}){if(l=l||"linear",eo(v.state.gradientDepth,l)===!1){S(n==="NHWC",()=>`Error in fused conv2d: got dataFormat of ${n} but only NHWC is currently supported for the case of gradient depth is 0 and the activation is not linear.`);let $=Xl(t,e,r,o,n,s,i);return a!=null&&($=B($,a)),Jr($,l,c,u)}let p=_(t,"x","conv2d","float32"),f=_(e,"filter","conv2d","float32"),h=p,m=!1;p.rank===3&&(m=!0,h=U(p,[1,p.shape[0],p.shape[1],p.shape[2]])),S(h.rank===4,()=>`Error in fused conv2d: input must be rank 4, but got rank ${h.rank}.`),S(f.rank===4,()=>`Error in fused conv2d: filter must be rank 4, but got rank ${f.rank}.`),$e("fused conv2d",o,i);let x=n==="NHWC"?h.shape[3]:h.shape[1];S(f.shape[2]===x,()=>`Error in conv2d: depth of input (${x}) must match input depth for filter ${f.shape[2]}.`),S(Nt(r,s),()=>`Error in conv2D: Either strides or dilations must be 1. Got strides ${r} and dilations '${s}'`);let d=kt(h.shape,f.shape,r,s,o,i),g;a!=null&&(g=_(a,"bias","fused conv2d"),[g]=ne(g,p),n==="NHWC"?tt(d.outShape,g.shape):(S(g.shape.length<=1,()=>`Error in fused conv2d: only supports scalar or 1-D Tensor bias for NCHW format but got the bias of rank-${g.shape.length}.`),S(g.shape.length===0||g.shape[0]===d.outChannels||g.shape[0]===1,()=>`Error in fused conv2d: bias shape (${g.shape}) is not compatible with the number of output channels (${d.outChannels})`)));let w;if(c!=null){let $=c.shape;if(S($.length<=1||$.length===3,()=>`Error in fused conv2d: only supports scalar, 1-D Tensor or 3-D Tensor PReLU activation weights but got a tensor of rank-${$.length}.`),$.length===1)S($[0]===1||$[0]===d.outChannels,()=>`Error in fused conv2d: PReLU activation weights (${$}) is not compatible with the number of output channels (${d.outChannels}).`);else if($.length===3)try{tt($,d.outShape)}catch{let A=`Error in fused conv2d: PReLU activation weights (${$}) is not compatible with the output shape of the conv2d (${d.outShape}).`;throw Error(A)}w=_(c,"prelu weights","fused conv2d")}let E=($,R)=>{S(n==="NHWC",()=>`Error in gradient of fused conv2D: got dataFormat of ${n} but only NHWC is currently supported.`);let[A,D,L,M]=R,X=Qr($,L,l);S(_t(s),()=>`Error in gradient of fused conv2D: dilation rates greater than 1 are not yet supported in gradients. Got dilations '${s}'`);let ge=Kl(D.shape,X,A,r,o),Ie=cc(D,X,A.shape,r,o),xe=[ge,Ie];if(M!=null){let Ut=Zr(M,X);xe.push(Ut)}return xe},T={x:h,filter:f,bias:g,preluActivationWeights:w},I={strides:r,pad:o,dataFormat:n,dilations:s,dimRoundingMode:i,activation:l,leakyreluAlpha:u};return a==null?pr((R,A,D)=>{let L=v.runKernel(Pr,T,I);return D([A,R,L]),m&&(L=U(L,[L.shape[1],L.shape[2],L.shape[3]])),{value:L,gradFunc:E}})(h,f):pr((R,A,D,L)=>{let M=v.runKernel(Pr,T,I);return L([A,R,M,D]),m&&(M=U(M,[M.shape[1],M.shape[2],M.shape[3]])),{value:M,gradFunc:E}})(h,f,g)}var uc=N({fusedConv2d_:_m});function km(t,e,r,o,n,s=[1,1],i){let a=t;t.rank===3&&(a=U(t,[1,t.shape[0],t.shape[1],t.shape[2]]));let l=e;l.rank===3&&(l=U(e,[1,e.shape[0],e.shape[1],e.shape[2]]));let c={x:a,dy:l},u={strides:o,pad:n,dimRoundingMode:i,dilations:s,filterShape:r};return v.runKernel(ra,c,u)}var pc=N({depthwiseConv2dNativeBackpropFilter_:km});function Nm(t,e,r,o,n,s=[1,1],i){let a=e,l=!1;e.rank===3&&(l=!0,a=U(e,[1,e.shape[0],e.shape[1],e.shape[2]]));let c={dy:a,filter:r},u={strides:o,pad:n,dimRoundingMode:i,dilations:s,inputShape:t},p=v.runKernel(oa,c,u);return l?U(p,[p.shape[1],p.shape[2],p.shape[3]]):p}var fc=N({depthwiseConv2dNativeBackpropInput_:Nm});function Dm({x:t,filter:e,strides:r,pad:o,dataFormat:n="NHWC",dilations:s=[1,1],dimRoundingMode:i,bias:a,activation:l="linear",preluActivationWeights:c,leakyreluAlpha:u}){if(eo(v.state.gradientDepth,l)===!1){let I=jl(t,e,r,o,n,s,i);return a!=null&&(I=B(I,a)),Jr(I,l,c,u)}let p=_(t,"x","depthwiseConv2d","float32"),f=_(e,"filter","depthwiseConv2d","float32"),h=p,m=!1;p.rank===3&&(m=!0,h=U(p,[1,p.shape[0],p.shape[1],p.shape[2]])),S(h.rank===4,()=>`Error in fused depthwiseConv2d: input must be rank 4, but got rank ${h.rank}.`),S(f.rank===4,()=>`Error in fused depthwiseConv2d: filter must be rank 4, but got rank ${f.rank}.`),S(h.shape[3]===f.shape[2],()=>`Error in fused depthwiseConv2d: number of input channels (${h.shape[3]}) must match the inChannels dimension in filter ${f.shape[2]}.`),s==null&&(s=[1,1]),S(Nt(r,s),()=>`Error in fused depthwiseConv2d: Either strides or dilations must be 1. Got strides ${r} and dilations '${s}'`),$e("fused depthwiseConv2d",o,i);let x=kt(h.shape,f.shape,r,s,o,i,!0),d;a!=null&&(d=_(a,"bias","fused conv2d"),[d]=ne(d,p),tt(x.outShape,d.shape));let g;c!=null&&(g=_(c,"prelu weights","fused depthwiseConv2d"));let w=(I,$)=>{S(_t(s),()=>`Error in gradient of fused depthwiseConv2d: dilation rates greater than 1 are not yet supported. Got dilations '${s}'`);let[R,A,D,L]=$,M=Qr(I,D,l),X=fc(A.shape,M,R,r,o,s,i),ge=pc(A,M,R.shape,r,o,s,i);if(L!=null){let Ie=Zr(d,M);return[X,ge,Ie]}return[X,ge]},E={x:h,filter:f,bias:d,preluActivationWeights:g},T={strides:r,pad:o,dataFormat:n,dilations:s,dimRoundingMode:i,activation:l,leakyreluAlpha:u};return a==null?pr(($,R,A)=>{let D=v.runKernel(Br,E,T);return A([R,$,D]),m&&(D=U(D,[D.shape[1],D.shape[2],D.shape[3]])),{value:D,gradFunc:w}})(h,f):pr(($,R,A,D)=>{let L=v.runKernel(Br,E,T);return D([R,$,L,A]),m&&(L=U(L,[L.shape[1],L.shape[2],L.shape[3]])),{value:L,gradFunc:w}})(h,f,d)}var hc=N({fusedDepthwiseConv2d_:Dm});function mc(t,e,r){let o=Om(t,e,r),n=o<0?-(o+1):o;t.splice(n,0,e)}function Om(t,e,r){return Pm(t,e,r||Lm)}function Lm(t,e){return t>e?1:t<e?-1:0}function Pm(t,e,r){let o=0,n=t.length,s=0,i=!1;for(;o<n;){s=o+(n-o>>>1);let a=r(e,t[s]);a>0?o=s+1:(n=s,i=!a)}return i?o:-o-1}function gc(t,e,r,o,n){return Us(t,e,r,o,n,0)}function xc(t,e,r,o,n,s){return Us(t,e,r,o,n,0,!1,s,!0)}function wc(t,e,r,o,n,s){return Us(t,e,r,o,n,s,!0)}function Us(t,e,r,o,n,s,i=!1,a=!1,l=!1){let c=[];for(let d=0;d<e.length;d++)e[d]>n&&c.push({score:e[d],boxIndex:d,suppressBeginIndex:0});c.sort(dc);let u=s>0?-.5/s:0,p=[],f=[];for(;p.length<r&&c.length>0;){let d=c.pop(),{score:g,boxIndex:w,suppressBeginIndex:E}=d;if(g<n)break;let T=!1;for(let I=p.length-1;I>=E;--I){let $=Bm(t,w,p[I]);if($>=o){T=!0;break}if(d.score=d.score*Mm(o,u,$),d.score<=n)break}d.suppressBeginIndex=p.length,T||(d.score===g?(p.push(w),f.push(d.score)):d.score>n&&mc(c,d,dc))}let h=p.length,m=r-h;a&&m>0&&(p.push(...new Array(m).fill(0)),f.push(...new Array(m).fill(0)));let x={selectedIndices:p};return i&&(x.selectedScores=f),l&&(x.validOutputs=h),x}function Bm(t,e,r){let o=t.subarray(e*4,e*4+4),n=t.subarray(r*4,r*4+4),s=Math.min(o[0],o[2]),i=Math.min(o[1],o[3]),a=Math.max(o[0],o[2]),l=Math.max(o[1],o[3]),c=Math.min(n[0],n[2]),u=Math.min(n[1],n[3]),p=Math.max(n[0],n[2]),f=Math.max(n[1],n[3]),h=(a-s)*(l-i),m=(p-c)*(f-u);if(h<=0||m<=0)return 0;let x=Math.max(s,c),d=Math.max(i,u),g=Math.min(a,p),w=Math.min(l,f),E=Math.max(g-x,0)*Math.max(w-d,0);return E/(h+m-E)}function Mm(t,e,r){let o=Math.exp(e*r*r);return r<=t?o:0}function dc(t,e){return t.score-e.score||t.score===e.score&&e.boxIndex-t.boxIndex}function Um(t,e,r=!1,o=!1){let n=_(t,"images","resizeBilinear");S(n.rank===3||n.rank===4,()=>`Error in resizeBilinear: x must be rank 3 or 4, but got rank ${n.rank}.`),S(e.length===2,()=>`Error in resizeBilinear: new shape must 2D, but got shape ${e}.`),S(o===!1||r===!1,()=>"Error in resizeBilinear: If halfPixelCenters is true, alignCorners must be false.");let s=n,i=!1;n.rank===3&&(i=!0,s=U(n,[1,n.shape[0],n.shape[1],n.shape[2]]));let[]=e,a={images:s},l={alignCorners:r,halfPixelCenters:o,size:e},c=v.runKernel($o,a,l);return i?U(c,[c.shape[1],c.shape[2],c.shape[3]]):c}var Gs=N({resizeBilinear_:Um});var he=class extends qo{minimize(e,r=!1,o){let{value:n,grads:s}=this.computeGradients(e,o);if(o!=null){let i=o.map(a=>({name:a.name,tensor:s[a.name]}));this.applyGradients(i)}else this.applyGradients(s);return J(s),r?n:(n.dispose(),null)}get iterations(){return this.iterations_==null&&(this.iterations_=0),this.iterations_}incrementIterations(){this.iterations_=this.iterations+1}computeGradients(e,r){return tc(e,r)}dispose(){this.iterations_!=null&&J(this.iterations_)}async saveIterations(){return this.iterations_==null&&(this.iterations_=0),{name:"iter",tensor:fe(this.iterations_,"int32")}}async getWeights(){throw new Error("getWeights() is not implemented for this optimizer yet.")}async setWeights(e){throw new Error(`setWeights() is not implemented for this optimizer class ${this.getClassName()}`)}async extractIterations(e){return this.iterations_=(await e[0].tensor.data())[0],e.slice(1)}};Object.defineProperty(he,Symbol.hasInstance,{value:t=>t.minimize!=null&&t.computeGradients!=null&&t.applyGradients!=null});var jo=class extends he{static get className(){return"Adadelta"}constructor(e,r,o=null){super(),this.learningRate=e,this.rho=r,this.epsilon=o,this.accumulatedGrads=[],this.accumulatedUpdates=[],o==null&&(this.epsilon=v.backend.epsilon())}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=v.registeredVariables[o],i=!1;this.accumulatedGrads[n]==null&&(this.accumulatedGrads[n]={originalName:`${o}/accum_grad`,variable:W(()=>pe(s).variable(i))}),this.accumulatedUpdates[n]==null&&(this.accumulatedUpdates[n]={originalName:`${o}/accum_var`,variable:W(()=>pe(s).variable(i))});let a=Array.isArray(e)?e[n].tensor:e[o];if(a==null)return;let l=this.accumulatedGrads[n].variable,c=this.accumulatedUpdates[n].variable;W(()=>{let u=B(P(l,this.rho),P(Be(a),1-this.rho)),p=P(ue(Pe(B(c,this.epsilon)),Pe(B(l,this.epsilon))),a),f=B(P(c,this.rho),P(Be(p),1-this.rho));l.assign(u),c.assign(f);let h=B(P(p,-this.learningRate),s);s.assign(h)})}),this.incrementIterations()}dispose(){this.accumulatedUpdates!=null&&(J(this.accumulatedGrads.map(e=>e.variable)),J(this.accumulatedUpdates.map(e=>e.variable)))}async getWeights(){let e=[...this.accumulatedGrads,...this.accumulatedUpdates];return[await this.saveIterations()].concat(e.map(r=>({name:r.originalName,tensor:r.variable})))}async setWeights(e){e=await this.extractIterations(e);let r=e.length/2,o=!1;this.accumulatedGrads=e.slice(0,r).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})),this.accumulatedUpdates=e.slice(r,r*2).map(n=>({originalName:n.name,variable:n.tensor.variable(o)}))}getConfig(){return{learningRate:this.learningRate,rho:this.rho,epsilon:this.epsilon}}static fromConfig(e,r){return new e(r.learningRate,r.rho,r.epsilon)}};var Yo=class extends he{static get className(){return"Adagrad"}constructor(e,r=.1){super(),this.learningRate=e,this.initialAccumulatorValue=r,this.accumulatedGrads=[]}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=v.registeredVariables[o];this.accumulatedGrads[n]==null&&(this.accumulatedGrads[n]={originalName:`${o}/accumulator`,variable:W(()=>ql(s.shape,this.initialAccumulatorValue).variable(!1))});let i=Array.isArray(e)?e[n].tensor:e[o];if(i==null)return;let a=this.accumulatedGrads[n].variable;W(()=>{let l=B(a,Be(i));a.assign(l);let c=B(P(ue(i,Pe(B(l,v.backend.epsilon()))),-this.learningRate),s);s.assign(c)})}),this.incrementIterations()}dispose(){this.accumulatedGrads!=null&&J(this.accumulatedGrads.map(e=>e.variable))}async getWeights(){return[await this.saveIterations()].concat(this.accumulatedGrads.map(e=>({name:e.originalName,tensor:e.variable})))}async setWeights(e){e=await this.extractIterations(e);let r=!1;this.accumulatedGrads=e.map(o=>({originalName:o.name,variable:o.tensor.variable(r)}))}getConfig(){return{learningRate:this.learningRate,initialAccumulatorValue:this.initialAccumulatorValue}}static fromConfig(e,r){return new e(r.learningRate,r.initialAccumulatorValue)}};var Qo=class extends he{static get className(){return"Adam"}constructor(e,r,o,n=null){super(),this.learningRate=e,this.beta1=r,this.beta2=o,this.epsilon=n,this.accumulatedFirstMoment=[],this.accumulatedSecondMoment=[],W(()=>{this.accBeta1=fe(r).variable(),this.accBeta2=fe(o).variable()}),n==null&&(this.epsilon=v.backend.epsilon())}applyGradients(e){let r=Array.isArray(e)?e.map(o=>o.name):Object.keys(e);W(()=>{let o=Me(1,this.accBeta1),n=Me(1,this.accBeta2);r.forEach((s,i)=>{let a=v.registeredVariables[s],l=!1;this.accumulatedFirstMoment[i]==null&&(this.accumulatedFirstMoment[i]={originalName:`${s}/m`,variable:W(()=>pe(a).variable(l))}),this.accumulatedSecondMoment[i]==null&&(this.accumulatedSecondMoment[i]={originalName:`${s}/v`,variable:W(()=>pe(a).variable(l))});let c=Array.isArray(e)?e[i].tensor:e[s];if(c==null)return;let u=this.accumulatedFirstMoment[i].variable,p=this.accumulatedSecondMoment[i].variable,f=B(P(u,this.beta1),P(c,1-this.beta1)),h=B(P(p,this.beta2),P(Be(c),1-this.beta2)),m=ue(f,o),x=ue(h,n);u.assign(f),p.assign(h);let d=B(P(ue(m,B(Pe(x),this.epsilon)),-this.learningRate),a);a.assign(d)}),this.accBeta1.assign(P(this.accBeta1,this.beta1)),this.accBeta2.assign(P(this.accBeta2,this.beta2))}),this.incrementIterations()}dispose(){this.accBeta1.dispose(),this.accBeta2.dispose(),this.accumulatedFirstMoment!=null&&J(this.accumulatedFirstMoment.map(e=>e.variable)),this.accumulatedSecondMoment!=null&&J(this.accumulatedSecondMoment.map(e=>e.variable))}async getWeights(){let e=[...this.accumulatedFirstMoment,...this.accumulatedSecondMoment];return[await this.saveIterations()].concat(e.map(r=>({name:r.originalName,tensor:r.variable})))}async setWeights(e){e=await this.extractIterations(e),W(()=>{this.accBeta1.assign(Ms(this.beta1,this.iterations_+1)),this.accBeta2.assign(Ms(this.beta2,this.iterations_+1))});let r=e.length/2,o=!1;this.accumulatedFirstMoment=e.slice(0,r).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})),this.accumulatedSecondMoment=e.slice(r,r*2).map(n=>({originalName:n.name,variable:n.tensor.variable(o)}))}getConfig(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon}}static fromConfig(e,r){return new e(r.learningRate,r.beta1,r.beta2,r.epsilon)}};var Zo=class extends he{static get className(){return"Adamax"}constructor(e,r,o,n=null,s=0){super(),this.learningRate=e,this.beta1=r,this.beta2=o,this.epsilon=n,this.decay=s,this.accumulatedFirstMoment=[],this.accumulatedWeightedInfNorm=[],W(()=>{this.iteration=fe(0).variable(),this.accBeta1=fe(r).variable()}),n==null&&(this.epsilon=v.backend.epsilon())}applyGradients(e){let r=Array.isArray(e)?e.map(o=>o.name):Object.keys(e);W(()=>{let o=Me(1,this.accBeta1),n=ue(-this.learningRate,B(P(this.iteration,this.decay),1));r.forEach((s,i)=>{let a=v.registeredVariables[s],l=!1;this.accumulatedFirstMoment[i]==null&&(this.accumulatedFirstMoment[i]={originalName:`${s}/m`,variable:pe(a).variable(l)}),this.accumulatedWeightedInfNorm[i]==null&&(this.accumulatedWeightedInfNorm[i]={originalName:`${s}/v`,variable:pe(a).variable(l)});let c=Array.isArray(e)?e[i].tensor:e[s];if(c==null)return;let u=this.accumulatedFirstMoment[i].variable,p=this.accumulatedWeightedInfNorm[i].variable,f=B(P(u,this.beta1),P(c,1-this.beta1)),h=P(p,this.beta2),m=Ul(c),x=rc(h,m);u.assign(f),p.assign(x);let d=B(P(ue(n,o),ue(f,B(x,this.epsilon))),a);a.assign(d)}),this.iteration.assign(B(this.iteration,1)),this.accBeta1.assign(P(this.accBeta1,this.beta1))}),this.incrementIterations()}dispose(){this.accBeta1.dispose(),this.iteration.dispose(),this.accumulatedFirstMoment!=null&&J(this.accumulatedFirstMoment.map(e=>e.variable)),this.accumulatedWeightedInfNorm!=null&&J(this.accumulatedWeightedInfNorm.map(e=>e.variable))}async getWeights(){throw new Error("getWeights() is not implemented for Adamax yet.")}async setWeights(e){throw new Error("setWeights() is not implemented for Adamax yet.")}getConfig(){return{learningRate:this.learningRate,beta1:this.beta1,beta2:this.beta2,epsilon:this.epsilon,decay:this.decay}}static fromConfig(e,r){return new e(r.learningRate,r.beta1,r.beta2,r.epsilon,r.decay)}};var fr=class extends he{static get className(){return"SGD"}constructor(e){super(),this.learningRate=e,this.setLearningRate(e)}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=Array.isArray(e)?e[n].tensor:e[o];if(s==null)return;let i=v.registeredVariables[o];W(()=>{let a=B(P(this.c,s),i);i.assign(a)})}),this.incrementIterations()}setLearningRate(e){this.learningRate=e,this.c!=null&&this.c.dispose(),this.c=el(fe(-e))}dispose(){this.c.dispose()}async getWeights(){return[await this.saveIterations()]}async setWeights(e){if(e=await this.extractIterations(e),e.length!==0)throw new Error("SGD optimizer does not have settable weights.")}getConfig(){return{learningRate:this.learningRate}}static fromConfig(e,r){return new e(r.learningRate)}};var Jo=class extends fr{static get className(){return"Momentum"}constructor(e,r,o=!1){super(e),this.learningRate=e,this.momentum=r,this.useNesterov=o,this.accumulations=[],this.m=fe(this.momentum)}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=v.registeredVariables[o];this.accumulations[n]==null&&(this.accumulations[n]={originalName:`${o}/momentum`,variable:W(()=>pe(s).variable(!1))});let i=this.accumulations[n].variable,a=Array.isArray(e)?e[n].tensor:e[o];a!=null&&W(()=>{let l,c=B(P(this.m,i),a);this.useNesterov?l=B(P(this.c,B(a,P(c,this.m))),s):l=B(P(this.c,c),s),i.assign(c),s.assign(l)})}),this.incrementIterations()}dispose(){this.m.dispose(),this.accumulations!=null&&J(this.accumulations.map(e=>e.variable))}setMomentum(e){this.momentum=e}async getWeights(){return[await this.saveIterations()].concat(this.accumulations.map(e=>({name:e.originalName,tensor:e.variable})))}async setWeights(e){e=await this.extractIterations(e);let r=!1;this.accumulations=e.map(o=>({originalName:o.name,variable:o.tensor.variable(r)}))}getConfig(){return{learningRate:this.learningRate,momentum:this.momentum,useNesterov:this.useNesterov}}static fromConfig(e,r){return new e(r.learningRate,r.momentum,r.useNesterov)}};var en=class extends he{static get className(){return"RMSProp"}constructor(e,r=.9,o=0,n=null,s=!1){if(super(),this.learningRate=e,this.decay=r,this.momentum=o,this.epsilon=n,this.accumulatedMeanSquares=[],this.accumulatedMoments=[],this.accumulatedMeanGrads=[],this.centered=s,n==null&&(this.epsilon=v.backend.epsilon()),e==null)throw new Error("learningRate for RMSPropOptimizer must be defined.")}applyGradients(e){(Array.isArray(e)?e.map(o=>o.name):Object.keys(e)).forEach((o,n)=>{let s=v.registeredVariables[o],i=!1;this.accumulatedMeanSquares[n]==null&&(this.accumulatedMeanSquares[n]={originalName:`${o}/rms`,variable:W(()=>pe(s).variable(i))}),this.accumulatedMoments[n]==null&&(this.accumulatedMoments[n]={originalName:`${o}/momentum`,variable:W(()=>pe(s).variable(i))}),this.accumulatedMeanGrads[n]==null&&this.centered&&(this.accumulatedMeanGrads[n]={originalName:`${o}/mg`,variable:W(()=>pe(s).variable(i))});let a=Array.isArray(e)?e[n].tensor:e[o];if(a==null)return;let l=this.accumulatedMeanSquares[n].variable,c=this.accumulatedMoments[n].variable;W(()=>{let u=B(P(l,this.decay),P(Be(a),1-this.decay));if(this.centered){let p=this.accumulatedMeanGrads[n].variable,f=B(P(p,this.decay),P(a,1-this.decay)),h=ue(P(a,this.learningRate),Pe(Me(u,B(Be(f),this.epsilon)))),m=B(P(c,this.momentum),h);l.assign(u),p.assign(f),c.assign(m);let x=Me(s,m);s.assign(x)}else{let p=B(P(l,this.decay),P(Be(a),1-this.decay)),f=B(P(c,this.momentum),ue(P(a,this.learningRate),Pe(B(p,this.epsilon))));l.assign(p),c.assign(f);let h=Me(s,f);s.assign(h)}})}),this.incrementIterations()}dispose(){this.accumulatedMeanSquares!=null&&J(this.accumulatedMeanSquares.map(e=>e.variable)),this.accumulatedMeanGrads!=null&&this.centered&&J(this.accumulatedMeanGrads.map(e=>e.variable)),this.accumulatedMoments!=null&&J(this.accumulatedMoments.map(e=>e.variable))}async getWeights(){let e=[...this.accumulatedMeanSquares,...this.accumulatedMoments];return this.centered&&e.push(...this.accumulatedMeanGrads),[await this.saveIterations()].concat(e.map(r=>({name:r.originalName,tensor:r.variable})))}async setWeights(e){e=await this.extractIterations(e);let r=this.centered?e.length/3:e.length/2,o=!1;this.accumulatedMeanSquares=e.slice(0,r).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})),this.accumulatedMoments=e.slice(r,r*2).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})),this.centered&&(this.accumulatedMeanGrads=e.slice(r*2,r*3).map(n=>({originalName:n.name,variable:n.tensor.variable(o)})))}getConfig(){return{learningRate:this.learningRate,decay:this.decay,momentum:this.momentum,epsilon:this.epsilon,centered:this.centered}}static fromConfig(e,r){return new e(r.learningRate,r.decay,r.momentum,r.epsilon,r.centered)}};var Gm=typeof requestAnimationFrame<"u"?requestAnimationFrame:typeof setImmediate<"u"?setImmediate:t=>t();function Ws(){return new Promise(t=>Gm(()=>t()))}var C={};it(C,{ERF_A1:()=>nd,ERF_A2:()=>sd,ERF_A3:()=>id,ERF_A4:()=>ad,ERF_A5:()=>ld,ERF_P:()=>od,PARALLELIZE_THRESHOLD:()=>tn,RowPartitionType:()=>qe,SELU_SCALE:()=>rd,SELU_SCALEALPHA:()=>td,applyActivation:()=>Jr,assertAndGetBroadcastShape:()=>tt,assertAxesAreInnerMostDims:()=>mm,assertParamsConsistent:()=>Wm,assignToTypedArray:()=>md,axesAreInnerMostDims:()=>Bs,calculateShapes:()=>_h,checkEinsumDimSizes:()=>Ed,checkPadOnDimRoundingMode:()=>$e,combineLocations:()=>Ql,combineRaggedTensorToTensorShapes:()=>zm,complexWithEvenIndex:()=>pd,complexWithOddIndex:()=>fd,computeConv2DInfo:()=>kt,computeConv3DInfo:()=>Wl,computeDefaultPad:()=>Ls,computeDilation2DInfo:()=>Yh,computeOptimalWindowSize:()=>Km,computeOutAndReduceShapes:()=>fm,computeOutShape:()=>Vm,computePool2DInfo:()=>Qh,computePool3DInfo:()=>Zh,convertConv2DDataFormat:()=>Vl,decodeEinsumEquation:()=>wd,eitherStridesOrDilationsAreOne:()=>Nt,expandShapeToKeepDim:()=>hm,exponent:()=>gd,exponents:()=>dd,fromStringArrayToUint8:()=>Gd,fromUint8ToStringArray:()=>Ud,getAxesPermutation:()=>dm,getBroadcastDims:()=>Sl,getComplexWithIndex:()=>hd,getEinsumComputePath:()=>bd,getEinsumPermutation:()=>yd,getFusedBiasGradient:()=>Zr,getFusedDyActivation:()=>Qr,getImageCenter:()=>jm,getInnerMostAxes:()=>xm,getPermuted:()=>Qm,getRaggedRank:()=>qm,getReductionAxes:()=>Ho,getReshaped:()=>Ym,getReshapedPermuted:()=>Zm,getRowPartitionTypesHelper:()=>Hm,getSliceBeginCoords:()=>Jm,getSliceSize:()=>ed,getSparseFillEmptyRowsIndicesDenseShapeMismatch:()=>Id,getSparseFillEmptyRowsNegativeIndexErrorMessage:()=>Cd,getSparseFillEmptyRowsOutOfRangeIndexErrorMessage:()=>$d,getSparseReshapeEmptyTensorZeroOutputDimErrorMessage:()=>Fd,getSparseReshapeInputOutputMismatchErrorMessage:()=>kd,getSparseReshapeInputOutputMultipleErrorMessage:()=>_d,getSparseReshapeMultipleNegativeOneOutputDimErrorMessage:()=>Rd,getSparseReshapeNegativeOutputDimErrorMessage:()=>Ad,getSparseSegmentReductionIndicesOutOfRangeErrorMessage:()=>Ld,getSparseSegmentReductionNegativeSegmentIdsErrorMessage:()=>Nd,getSparseSegmentReductionNonIncreasingSegmentIdsErrorMessage:()=>Dd,getSparseSegmentReductionSegmentIdOutOfRangeErrorMessage:()=>Od,getUndoAxesPermutation:()=>gm,isIdentityPermutation:()=>Td,log:()=>Nf,mergeRealAndImagArrays:()=>cd,prepareAndValidate:()=>Ah,prepareSplitSize:()=>Sd,segment_util:()=>zs,shouldFuse:()=>eo,slice_util:()=>Ft,splitRealAndImagArrays:()=>ud,stridesOrDilationsArePositive:()=>Xo,tupleValuesAreOne:()=>_t,upcastType:()=>Ce,validateDefaultValueShape:()=>Xm,validateInput:()=>Fh,validateUpdateShape:()=>$l,warn:()=>je});function Wm(t,e){let r=t[0].length;t.forEach((n,s)=>{S(n.length===r,()=>`Error in concat${r}D: rank of tensors[${s}] must be the same as the rank of the rest (${r})`)}),S(e>=0&&e<r,()=>`Error in concat${r}D: axis must be between 0 and ${r-1}.`);let o=t[0];t.forEach((n,s)=>{for(let i=0;i<r;i++)S(i===e||n[i]===o[i],()=>`Error in concat${r}D: Shape of tensors[${s}] (${n}) does not match the shape of the rest (${o}) along the non-concatenated axis ${s}.`)})}function Vm(t,e){let r=t[0].slice();for(let o=1;o<t.length;o++)r[e]+=t[o][e];return r}var qe;(function(t){t[t.FIRST_DIM_SIZE=0]="FIRST_DIM_SIZE",t[t.VALUE_ROWIDS=1]="VALUE_ROWIDS",t[t.ROW_LENGTHS=2]="ROW_LENGTHS",t[t.ROW_SPLITS=3]="ROW_SPLITS",t[t.ROW_LIMITS=4]="ROW_LIMITS",t[t.ROW_STARTS=5]="ROW_STARTS"})(qe||(qe={}));function zm(t,e,r){let o=new Array;if(r==null&&e==null)return o;if(e==null)for(;o.length<t+r.length;)o.push(-1);else o=e.slice();if(r==null)return o;if(t+r.length!==o.length)throw new Error(`rt input.shape and shape=${e} are incompatible: rt input.rank = ${t+r.length}, but shape.rank = ${o.length}`);for(let n=1;n<r.length;++n){let s=r[n],i=o[o.length-r.length+n],a=o[i];if(s>=0)if(a>=0){if(a!==s)throw new Error(`rt input.shape and shape=${e} are incompatible: rt input.shape[${n+t}] = ${s} but shape[${n+t}] = ${a}`)}else o[i]=s}return o}function Hm(t){let e={FIRST_DIM_SIZE:qe.FIRST_DIM_SIZE,VALUE_ROWIDS:qe.VALUE_ROWIDS,ROW_LENGTHS:qe.ROW_LENGTHS,ROW_SPLITS:qe.ROW_SPLITS,ROW_LIMITS:qe.ROW_LIMITS,ROW_STARTS:qe.ROW_STARTS},r=[];for(let o of t)if(o in e)r.push(e[o]);else break;return r}function qm(t){return t.length===0?0:t[0]===qe.FIRST_DIM_SIZE?t.length-1:t.length}function Xm(t,e){if(t==null||e==null)return;let r=t.length,o=e.length;if(r>=o)throw new Error(`defaultValue.shape=${t} and ragged tensor flatValues.shape=${e}, are incompatible: defaultValue.rank = ${r} must be less than ragged tensor input flatValues.rank = ${o})`);for(let n=0;n<Math.min(r,o-1);++n){let s=t[n],i=e[n+1];if(s>=0&&i>=0&&s!==1&&s!==i)throw new Error(`defaultValue.shape=${t}, and ragged tensor input flatValues.shape=${e} are incompatible: defaultValue.shape[${n-t.length}] = ${s} but ragged tensor input.flatValues.shape[${n-t.length}] = ${i}`)}}var tn=30;function Km(t){return t<=tn?t:jt(t,Math.floor(Math.sqrt(t)))}function jm(t,e,r){let o=r*(typeof t=="number"?t:t[0]),n=e*(typeof t=="number"?t:t[1]);return[o,n]}function Ym(t,e,r,o=!0){let n=[];if(o)n=n.concat(e.slice(0)),n.push(t[0]/r),n=n.concat(t.slice(1));else{n=n.concat(t[0]);let s=e.length;for(let i=0;i<s;++i)n=n.concat([t[i+1]/e[i],e[i]]);n=n.concat(t.slice(s+1))}return n}function Qm(t,e,r=!0){let o=[];if(r){o.push(e);for(let n=e+1;n<t;++n)n<=2*e?(o.push(n),o.push(n-(e+1))):o.push(n)}else{let n=[],s=[];for(let i=1;i<t;++i)i>=e*2+1||i%2===1?s.push(i):n.push(i);o.push(...n),o.push(0),o.push(...s)}return o}function Zm(t,e,r,o=!0){let n=[];o?n.push(t[0]/r):n.push(t[0]*r);for(let s=1;s<t.length;++s)s<=e.length?o?n.push(e[s-1]*t[s]):n.push(t[s]/e[s-1]):n.push(t[s]);return n}function Jm(t,e){let r=[0];for(let o=0;o<e;++o)r.push(t[o][0]);return r}function ed(t,e,r){let o=t.slice(0,1);for(let n=0;n<r;++n)o.push(t[n+1]-e[n][0]-e[n][1]);return o}var td=1.7580993408473768,rd=1.0507009873554805;var od=.3275911,nd=.254829592,sd=-.284496736,id=1.421413741,ad=-1.453152027,ld=1.061405429;function cd(t,e){if(t.length!==e.length)throw new Error(`Cannot merge real and imag arrays of different lengths. real:${t.length}, imag: ${e.length}.`);let r=new Float32Array(t.length*2);for(let o=0;o<r.length;o+=2)r[o]=t[o/2],r[o+1]=e[o/2];return r}function ud(t){let e=new Float32Array(t.length/2),r=new Float32Array(t.length/2);for(let o=0;o<t.length;o+=2)e[o/2]=t[o],r[o/2]=t[o+1];return{real:e,imag:r}}function pd(t){let e=Math.ceil(t.length/4),r=new Float32Array(e),o=new Float32Array(e);for(let n=0;n<t.length;n+=4)r[Math.floor(n/4)]=t[n],o[Math.floor(n/4)]=t[n+1];return{real:r,imag:o}}function fd(t){let e=Math.floor(t.length/4),r=new Float32Array(e),o=new Float32Array(e);for(let n=2;n<t.length;n+=4)r[Math.floor(n/4)]=t[n],o[Math.floor(n/4)]=t[n+1];return{real:r,imag:o}}function hd(t,e){let r=t[e*2],o=t[e*2+1];return{real:r,imag:o}}function md(t,e,r,o){t[o*2]=e,t[o*2+1]=r}function dd(t,e){let r=new Float32Array(t/2),o=new Float32Array(t/2);for(let n=0;n<Math.ceil(t/2);n++){let s=(e?2:-2)*Math.PI*(n/t);r[n]=Math.cos(s),o[n]=Math.sin(s)}return{real:r,imag:o}}function gd(t,e,r){let o=(r?2:-2)*Math.PI*(t/e),n=Math.cos(o),s=Math.sin(o);return{real:n,imag:s}}var Vs="->",xd=/->/g,yc=",",Ec="...";function wd(t,e){t=t.replace(/\s/g,"");let r=(t.length-t.replace(xd,"").length)/Vs.length;if(r<1)throw new Error("Equations without an arrow are not supported.");if(r>1)throw new Error(`Equation must contain exactly one arrow ("${Vs}").`);let[o,n]=t.split(Vs);S(o.indexOf(Ec)===-1,()=>`The ellipsis notation ("${Ec}") is not supported yet.`);let s=o.split(yc),i=s.length;if(e!==i)throw new Error(`Expected ${i} input tensors, received ${e}`);if(i>2)throw new Error("Support for more than 2 input tensors is not implemented yet.");let a=[];for(let f=0;f<n.length;++f){let h=n[f];if(!s.some(m=>m.indexOf(h)!==-1))throw new Error(`Output subscripts contain the label ${h} not present in the input subscripts.`);a.indexOf(h)===-1&&a.push(h)}for(let f=0;f<o.length;++f){let h=o[f];a.indexOf(h)===-1&&h!==yc&&a.push(h)}let l=new Array(s.length);for(let f=0;f<i;++f){if(new Set(s[f].split("")).size!==s[f].length)throw new Error(`Found duplicate axes in input component ${s[f]}. Support for duplicate axes in input is not implemented yet.`);l[f]=[];for(let h=0;h<s[f].length;++h)l[f].push(a.indexOf(s[f][h]))}let c=a.length,u=n.length,p=[];for(let f=u;f<c;++f)p.push(f);return{allDims:a,summedDims:p,idDims:l}}function yd(t,e){let r=new Array(t);r.fill(-1);for(let n=0;n<e.length;++n)r[e[n]]=n;let o=[];for(let n=0;n<t;++n)r[n]===-1&&o.push(n);return r=r.filter(n=>n!==-1),{permutationIndices:r,expandDims:o}}function Ed(t,e,r){let o=new Array(t);for(let n=0;n<r.length;++n){let s=r[n].shape;for(let i=0;i<e[n].length;++i)o[e[n][i]]===void 0?o[e[n][i]]=s[i]:S(o[e[n][i]]===s[i],()=>`Expected dimension ${o[e[n][i]]} at axis ${i} of input shaped ${JSON.stringify(s)}, but got dimension ${s[i]}`)}}function bd(t,e){let r=t,o=[],n=0;t.length===0&&r.push(-1),n=t.length+1;for(let i=0;i<n;++i)o.push([]);let s=[];for(let i=0;i<r.length;++i){let a=r[i],l=vd(e,a);for(let c of l)s.indexOf(c)===-1&&(o[i].push(c),s.push(c))}return{path:r,steps:o}}function Td(t){return t.every((e,r)=>e===r)}function vd(t,e){let r=[];for(let o=0;o<t.length;++o)(t[o].length===0||t[o].indexOf(e)!==-1||e===-1)&&r.push(o);return r}function Sd(t,e,r=0){let o=[];if(typeof e=="number")S(t.shape[r]%e===0,()=>"Number of splits must evenly divide the axis."),o=new Array(e).fill(t.shape[r]/e);else{let n=e.reduce((i,a)=>(a===-1&&(i+=1),i),0);S(n<=1,()=>"There should be only one negative value in split array.");let s=e.indexOf(-1);if(s!==-1){let i=e.reduce((a,l)=>l>0?a+l:a);e[s]=t.shape[r]-i}S(t.shape[r]===e.reduce((i,a)=>i+a),()=>"The sum of sizes must match the size of the axis dimension."),o=e}return o}function Id(t){return`Received SparseTensor with denseShape[0] = 0 but
  indices.shape[0] = ${t}`}function Cd(t,e){return`indices(${t}, 0) is invalid: ${e} < 0`}function $d(t,e,r){return`indices(${t}, 0) is invalid: ${e} >= ${r}`}function Rd(t,e){return`only one output dimension may be -1, not both ${t} and ${e}`}function Ad(t,e){return`size ${t} must be non-negative, not ${e}`}function Fd(){return"reshape cannot infer the missing input size for an empty tensor unless all specified input sizes are non-zero"}function _d(t,e){let r=Z(t),o=Z(e);return`Input to reshape is a SparseTensor with ${r}
  dense values, but the requested shape requires a multiple of ${o}. inputShape=${t} outputShape= ${e}`}function kd(t,e){let r=Z(t),o=Z(e);return`Input to reshape is a tensor with ${r} dense values, but the requested shape has ${o}. inputShape=${t} outputShape=${e}`}function Nd(){return"segment ids must be >= 0"}function Dd(){return"segment ids are not increasing"}function Od(t,e){return`Segment id ${t} out of range [0, ${e}), possibly because segmentIds input is not sorted.`}function Ld(t,e,r){return`Bad: indices[${t}] == ${e} out of range [0, ${r})`}var zs={};it(zs,{collectGatherOpShapeInfo:()=>Md,computeOutShape:()=>Bd,segOpComputeOptimalWindowSize:()=>Pd});function Pd(t,e){let r=!1,o;for(t<=tn?(o=t,r=!0):o=jt(t,Math.floor(Math.sqrt(t)));!r;)o>e||o===t?r=!0:o=jt(t,o+1);return o}function Bd(t,e,r){let o=[],n=t.length;for(let s=0;s<n;s++)s!==e?o.push(t[s]):o.push(r);return o}function Md(t,e,r,o){let n=e.shape.length,s=t.shape.length;if(o!==0&&(o<-n||o>n))throw new Error(`Expect batchDims in the range of [-${n}, ${n}], but got ${o}`);if(o<0&&(o+=n),o>s)throw new Error(`batchDims (${o}) must be less than rank(x) (
    ${s}).`);if(r<o)throw new Error(`batchDims (${o}) must be less than or equal to axis (${r}).`);for(let p=0;p<o;++p)if(t.shape[p]!==e.shape[p])throw new Error(`x.shape[${p}]: ${t.shape[p]} should be equal to indices.shape[${p}]: ${e.shape[p]}.`);let i=t.shape[r],a=[],l=1,c=1,u=1;for(let p=0;p<o;++p)a.push(t.shape[p]),l*=t.shape[p];for(let p=o;p<r;p++)a.push(t.shape[p]),c*=t.shape[p];for(let p=o;p<n;p++)a.push(e.shape[p]);for(let p=r+1;p<s;p++)a.push(t.shape[p]),u*=t.shape[p];return{batchSize:l,sliceSize:u,outerSize:c,dimSize:i,outputShape:a}}function Ud(t){try{return t.map(e=>rr(e))}catch(e){throw new Error(`Failed to decode encoded string bytes into utf-8, error: ${e}`)}}function Gd(t){return t.map(e=>tr(e))}var rn={};it(rn,{nonMaxSuppressionV3Impl:()=>gc,nonMaxSuppressionV4Impl:()=>xc,nonMaxSuppressionV5Impl:()=>wc,whereImpl:()=>lc});var Wd=[jo,Yo,Qo,Zo,Jo,en,fr];function bc(){for(let t of Wd)Pl(t)}bc();var Dt={},on={alpha:!1,antialias:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1,depth:!1,stencil:!1,failIfMajorPerformanceCaveat:!0};function Tc(t,e){Dt[t]=e}function ve(t,e){if(!(t in Dt)||e!=null){let o=Hd(t,e);if(o!==null)Dt[t]=o;else return console.log("Could not get context for WebGL version",t),null}let r=Dt[t];return r==null||r.isContextLost()?(delete Dt[t],ve(t)):(r.disable(r.DEPTH_TEST),r.disable(r.STENCIL_TEST),r.disable(r.BLEND),r.disable(r.DITHER),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SAMPLE_COVERAGE),r.enable(r.SCISSOR_TEST),r.enable(r.CULL_FACE),r.cullFace(r.BACK),Dt[t])}function zd(t){if(!b().getBool("IS_SAFARI")&&typeof OffscreenCanvas<"u"&&t===2)return new OffscreenCanvas(300,150);if(typeof document<"u")return document.createElement("canvas");throw new Error("Cannot create a canvas in this context")}function Hd(t,e){if(t!==1&&t!==2)throw new Error("Cannot get WebGL rendering context, WebGL is disabled.");let r=e??zd(t);return r.addEventListener("webglcontextlost",o=>{o.preventDefault(),delete Dt[t]},!1),b().getBool("SOFTWARE_WEBGL_ENABLED")&&(on.failIfMajorPerformanceCaveat=!1),t===1?r.getContext("webgl",on)||r.getContext("experimental-webgl",on):r.getContext("webgl2",on)}var ft;(function(t){t[t.DENSE=0]="DENSE",t[t.SHARED_BATCH=1]="SHARED_BATCH"})(ft||(ft={}));var se;(function(t){t[t.RENDER=0]="RENDER",t[t.UPLOAD=1]="UPLOAD",t[t.PIXELS=2]="PIXELS",t[t.DOWNLOAD=3]="DOWNLOAD"})(se||(se={}));var re;(function(t){t[t.UNPACKED_FLOAT16=0]="UNPACKED_FLOAT16",t[t.UNPACKED_FLOAT32=1]="UNPACKED_FLOAT32",t[t.PACKED_4X1_UNSIGNED_BYTE=2]="PACKED_4X1_UNSIGNED_BYTE",t[t.PACKED_2X2_FLOAT32=3]="PACKED_2X2_FLOAT32",t[t.PACKED_2X2_FLOAT16=4]="PACKED_2X2_FLOAT16"})(re||(re={}));function Ot(t,e){return[e,t]}function vc(t,e){return t*e}function to(t){let e=y.sizeFromShape(t),r=Math.ceil(e/4);return y.sizeToSquarishShape(r)}function Xe(t,e){return[Math.max(1,Math.ceil(e/2)),Math.max(1,Math.ceil(t/2))]}function Sc(t,e){let[r,o]=Xe(t,e);return r*o*4}function ro(t,e){let r=t,o,n,s,i,a,l,c,u,p,f;return b().getNumber("WEBGL_VERSION")===2?(o=r.R32F,n=r.R16F,s=r.RGBA16F,i=r.RGBA32F,a=r.RED,c=4,u=1,p=r.HALF_FLOAT,f=r.FLOAT,l=r.RGBA8):(o=t.RGBA,n=t.RGBA,s=t.RGBA,i=r.RGBA,a=t.RGBA,c=4,u=4,p=e!=null?e.HALF_FLOAT_OES:null,f=t.FLOAT,l=t.RGBA),{internalFormatFloat:o,internalFormatHalfFloat:n,internalFormatPackedHalfFloat:s,internalFormatPackedFloat:i,textureFormatFloat:a,downloadTextureFormat:l,downloadUnpackNumChannels:c,defaultNumChannels:u,textureTypeHalfFloat:p,textureTypeFloat:f}}function k(t,e){let r=e();return b().getBool("DEBUG")&&qd(t),r}function qd(t){let e=t.getError();if(e!==t.NO_ERROR)throw new Error("WebGL Error: "+jd(t,e))}var Xd=596e-10,Kd=65504;function Ic(t){return!!(b().getBool("WEBGL_RENDER_FLOAT32_ENABLED")||t===0||Xd<Math.abs(t)&&Math.abs(t)<Kd)}function jd(t,e){switch(e){case t.NO_ERROR:return"NO_ERROR";case t.INVALID_ENUM:return"INVALID_ENUM";case t.INVALID_VALUE:return"INVALID_VALUE";case t.INVALID_OPERATION:return"INVALID_OPERATION";case t.INVALID_FRAMEBUFFER_OPERATION:return"INVALID_FRAMEBUFFER_OPERATION";case t.OUT_OF_MEMORY:return"OUT_OF_MEMORY";case t.CONTEXT_LOST_WEBGL:return"CONTEXT_LOST_WEBGL";default:return`Unknown error code ${e}`}}function oo(t,e){return rt(t,()=>t.getExtension(e),'Extension "'+e+'" not supported on this browser.')}function Cc(t,e){let r=rt(t,()=>t.createShader(t.VERTEX_SHADER),"Unable to create vertex WebGLShader.");if(k(t,()=>t.shaderSource(r,e)),k(t,()=>t.compileShader(r)),t.getShaderParameter(r,t.COMPILE_STATUS)===!1)throw console.log(t.getShaderInfoLog(r)),new Error("Failed to compile vertex shader.");return r}function $c(t,e){let r=rt(t,()=>t.createShader(t.FRAGMENT_SHADER),"Unable to create fragment WebGLShader.");if(k(t,()=>t.shaderSource(r,e)),k(t,()=>t.compileShader(r)),b().get("ENGINE_COMPILE_ONLY"))return r;if(t.getShaderParameter(r,t.COMPILE_STATUS)===!1)throw js(e,t.getShaderInfoLog(r)),new Error("Failed to compile fragment shader.");return r}var Yd=/ERROR: [0-9]+:([0-9]+):/g;function js(t,e){let r=Yd.exec(e);if(r==null){console.log(`Couldn't parse line number in error: ${e}`),console.log(t);return}let o=+r[1],n=t.split(`
`),s=n.length.toString().length+2,i=n.map((p,f)=>y.rightPad((f+1).toString(),s)+p),a=0;for(let p=0;p<i.length;p++)a=Math.max(i[p].length,a);let l=i.slice(0,o-1),c=i.slice(o-1,o),u=i.slice(o);console.log(l.join(`
`)),console.log(e.split(`
`)[0]),console.log(`%c ${y.rightPad(c[0],a)}`,"border:1px solid red; background-color:#e3d2d2; color:#a61717"),console.log(u.join(`
`))}function Rc(t){return rt(t,()=>t.createProgram(),"Unable to create WebGLProgram.")}function Ac(t,e){if(k(t,()=>t.linkProgram(e)),!b().get("ENGINE_COMPILE_ONLY")&&t.getProgramParameter(e,t.LINK_STATUS)===!1)throw console.log(t.getProgramInfoLog(e)),new Error("Failed to link vertex and fragment shaders.")}function sn(t,e){if(k(t,()=>t.validateProgram(e)),t.getProgramParameter(e,t.VALIDATE_STATUS)===!1)throw console.log(t.getProgramInfoLog(e)),new Error("Shader program validation failed.")}function Fc(t,e){let r=rt(t,()=>t.createBuffer(),"Unable to create WebGLBuffer");return k(t,()=>t.bindBuffer(t.ARRAY_BUFFER,r)),k(t,()=>t.bufferData(t.ARRAY_BUFFER,e,t.STATIC_DRAW)),r}function _c(t,e){let r=rt(t,()=>t.createBuffer(),"Unable to create WebGLBuffer");return k(t,()=>t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,r)),k(t,()=>t.bufferData(t.ELEMENT_ARRAY_BUFFER,e,t.STATIC_DRAW)),r}function kc(t){return rt(t,()=>t.createTexture(),"Unable to create WebGLTexture.")}function Nc(t,e){let r=b().getNumber("WEBGL_MAX_TEXTURE_SIZE");if(t<=0||e<=0){let o=`[${t}x${e}]`;throw new Error("Requested texture size "+o+" is invalid.")}if(t>r||e>r){let o=`[${t}x${e}]`,n=`[${r}x${r}]`;throw new Error("Requested texture size "+o+" greater than WebGL maximum on this browser / GPU "+n+".")}}function Dc(t){return rt(t,()=>t.createFramebuffer(),"Unable to create WebGLFramebuffer.")}function Ys(t,e,r,o,n,s,i){let a=t.getAttribLocation(e,r);return a===-1?!1:(k(t,()=>t.bindBuffer(t.ARRAY_BUFFER,o)),k(t,()=>t.vertexAttribPointer(a,n,t.FLOAT,!1,s,i)),k(t,()=>t.enableVertexAttribArray(a)),!0)}function Qd(t,e,r){Jd(t,r),k(t,()=>t.activeTexture(t.TEXTURE0+r)),k(t,()=>t.bindTexture(t.TEXTURE_2D,e))}function Oc(t,e,r){return rt(t,()=>t.getUniformLocation(e,r),'uniform "'+r+'" not present in program.')}function Lc(t,e,r){return t.getUniformLocation(e,r)}function Pc(t,e,r,o){k(t,()=>Qd(t,e,o)),k(t,()=>t.uniform1i(r,o))}function an(t,e,r){k(t,()=>t.bindFramebuffer(t.FRAMEBUFFER,r)),k(t,()=>t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e,0))}function Qs(t,e){k(t,()=>t.bindFramebuffer(t.FRAMEBUFFER,e)),k(t,()=>t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,null,0))}function no(t){let e=t.checkFramebufferStatus(t.FRAMEBUFFER);if(e!==t.FRAMEBUFFER_COMPLETE)throw new Error("Error binding framebuffer: "+Zd(t,e))}function Zd(t,e){switch(e){case t.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_ATTACHMENT";case t.FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT:return"FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT";case t.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:return"FRAMEBUFFER_INCOMPLETE_DIMENSIONS";case t.FRAMEBUFFER_UNSUPPORTED:return"FRAMEBUFFER_UNSUPPORTED";default:return`unknown error ${e}`}}function rt(t,e,r){let o=k(t,()=>e());if(o==null)throw new Error(r);return o}function Jd(t,e){let r=t.MAX_COMBINED_TEXTURE_IMAGE_UNITS-1,o=e+t.TEXTURE0;if(o<t.TEXTURE0||o>r){let n=`[gl.TEXTURE0, gl.TEXTURE${r}]`;throw new Error(`textureUnit must be in ${n}.`)}}function ht(t,e=2){return y.sizeFromShape(t.slice(0,t.length-e))}function mt(t){if(t.length===0)throw Error("Cannot get rows and columns of an empty shape array.");return[t.length>1?t[t.length-2]:1,t[t.length-1]]}function so(t){let e=[1,1,1];return t.length===0||t.length===1&&t[0]===1||(e=[ht(t),...mt(t)]),e}function Bc(t,e=!1){let r=b().getNumber("WEBGL_MAX_TEXTURE_SIZE"),o=b().getNumber("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE");o===1/0&&b().getBool("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE")&&(o=r/2),e&&(r=r*2,o=o*2,t=t.map((a,l)=>l>=t.length-2?y.nearestLargerEven(t[l]):t[l]),t.length===1&&(t=[2,t[0]])),t.length!==2&&(t=y.squeezeShape(t).newShape);let n=y.sizeFromShape(t),s=null;t.length<=1&&n<=r?s=[1,n]:t.length===2&&t[0]<=r&&t[1]<=r?s=t:t.length===3&&t[0]*t[1]<=r&&t[2]<=r?s=[t[0]*t[1],t[2]]:t.length===3&&t[0]<=r&&t[1]*t[2]<=r?s=[t[0],t[1]*t[2]]:t.length===4&&t[0]*t[1]*t[2]<=r&&t[3]<=r?s=[t[0]*t[1]*t[2],t[3]]:t.length===4&&t[0]<=r&&t[1]*t[2]*t[3]<=r&&(s=[t[0],t[1]*t[2]*t[3]]);let i=s!=null&&Math.max(...s)>o&&Math.min(...s)<=(e?2:1)&&Math.min(...s)>0;if(s==null||i)if(e){let a=ht(t),l=2,c=2;t.length&&([l,c]=mt(t)),n=a*(l/2)*(c/2),s=y.sizeToSquarishShape(n).map(u=>u*2)}else s=y.sizeToSquarishShape(n);return s}function nn(t){return t%2===0}function Lt(t,e){if(t=t.slice(-2),e=e.slice(-2),y.arraysEqual(t,e)||!t.length||!e.length||t[0]===0||t[1]===0||e[0]===0||e[1]===0)return!0;if(t.length!==e.length){let r=t[t.length-1],o=e[e.length-1];if(r===o||nn(r)&&nn(o)&&(t[0]===1||e[0]===1))return!0}return t[1]===e[1]&&nn(t[0])&&nn(e[0])}var qs,Xs;function Mc(t){if(qs==null){let e=ve(t);qs=e.getParameter(e.MAX_TEXTURE_SIZE)}return qs}function Uc(t){if(Xs==null){let e=ve(t);Xs=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS)}return Math.min(16,Xs)}function Gc(t){if(t===0)return 0;let e,r=ve(t);return Re(r,"EXT_disjoint_timer_query_webgl2")&&t===2?e=2:Re(r,"EXT_disjoint_timer_query")?e=1:e=0,e}function Re(t,e){return t.getExtension(e)!=null}function Zs(t){try{if(ve(t)!=null)return!0}catch(e){return console.log("Error when getting WebGL context: ",e),!1}return!1}function Wc(t){if(t===0)return!1;let e=ve(t);if(t===1){if(!Re(e,"OES_texture_float"))return!1}else if(!Re(e,"EXT_color_buffer_float"))return!1;return Ks(e)}function Vc(t){if(t===0)return!1;let e=ve(t);if(t===1){if(!Re(e,"OES_texture_float")||!Re(e,"WEBGL_color_buffer_float"))return!1}else{if(Re(e,"EXT_color_buffer_float"))return Ks(e);let o="EXT_color_buffer_half_float";if(Re(e,o)){let n=e.getExtension(o);return eg(e,n)}return!1}return Ks(e)}function Ks(t){let e=ro(t),r=t.createTexture();t.bindTexture(t.TEXTURE_2D,r),t.texImage2D(t.TEXTURE_2D,0,e.internalFormatFloat,1,1,0,e.textureFormatFloat,e.textureTypeFloat,null);let s=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,s),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,r,0);let i=t.checkFramebufferStatus(t.FRAMEBUFFER)===t.FRAMEBUFFER_COMPLETE;return t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,null),t.deleteTexture(r),t.deleteFramebuffer(s),i}function eg(t,e){let r=ro(t,e),o=t.createTexture();t.bindTexture(t.TEXTURE_2D,o),t.texImage2D(t.TEXTURE_2D,0,r.internalFormatHalfFloat,1,1,0,r.textureFormatFloat,r.textureTypeHalfFloat,null);let i=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,i),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,o,0);let a=t.checkFramebufferStatus(t.FRAMEBUFFER)===t.FRAMEBUFFER_COMPLETE;return t.bindTexture(t.TEXTURE_2D,null),t.bindFramebuffer(t.FRAMEBUFFER,null),t.deleteTexture(o),t.deleteFramebuffer(i),a}function zc(t){return t!==2?!1:ve(t).fenceSync!=null}var O=b();O.registerFlag("HAS_WEBGL",()=>O.getNumber("WEBGL_VERSION")>0);O.registerFlag("WEBGL_VERSION",()=>Zs(2)?2:Zs(1)?1:0);O.registerFlag("WEBGL_CHECK_NUMERICAL_PROBLEMS",()=>!1);O.registerFlag("WEBGL_BUFFER_SUPPORTED",()=>O.get("WEBGL_VERSION")===2);O.registerFlag("WEBGL_CPU_FORWARD",()=>!0);O.registerFlag("WEBGL_FORCE_F16_TEXTURES",()=>!1);O.registerFlag("WEBGL_PACK",()=>O.getBool("HAS_WEBGL"));O.registerFlag("WEBGL_PACK_NORMALIZATION",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_PACK_CLIP",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_PACK_DEPTHWISECONV",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_PACK_BINARY_OPERATIONS",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_PACK_UNARY_OPERATIONS",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_PACK_ARRAY_OPERATIONS",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_PACK_IMAGE_OPERATIONS",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_PACK_REDUCE",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_LAZILY_UNPACK",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_CONV_IM2COL",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_PACK_CONV2DTRANSPOSE",()=>O.getBool("WEBGL_PACK"));O.registerFlag("WEBGL_MAX_TEXTURE_SIZE",()=>Mc(O.getNumber("WEBGL_VERSION")));O.registerFlag("WEBGL_MAX_TEXTURES_IN_SHADER",()=>Uc(O.getNumber("WEBGL_VERSION")));O.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION",()=>{let t=O.getNumber("WEBGL_VERSION");return t===0?0:Gc(t)});O.registerFlag("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE",()=>O.getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0&&!ut.isMobile());O.registerFlag("WEBGL_RENDER_FLOAT32_CAPABLE",()=>Wc(O.getNumber("WEBGL_VERSION")));O.registerFlag("WEBGL_RENDER_FLOAT32_ENABLED",()=>O.getBool("WEBGL_FORCE_F16_TEXTURES")?!1:O.getBool("WEBGL_RENDER_FLOAT32_CAPABLE"));O.registerFlag("WEBGL_DOWNLOAD_FLOAT_ENABLED",()=>Vc(O.getNumber("WEBGL_VERSION")));O.registerFlag("WEBGL_FENCE_API_ENABLED",()=>zc(O.getNumber("WEBGL_VERSION")));O.registerFlag("WEBGL_SIZE_UPLOAD_UNIFORM",()=>O.getBool("WEBGL_RENDER_FLOAT32_ENABLED")?4:0);O.registerFlag("WEBGL_DELETE_TEXTURE_THRESHOLD",()=>-1,t=>{if(typeof t!="number")throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be a number but got ${t}.`);if(t<0&&t!==-1)throw new Error(`WEBGL_DELETE_TEXTURE_THRESHOLD must be -1 (indicating never delete) or at least 0, but got ${t}.`)});O.registerFlag("WEBGL_FLUSH_THRESHOLD",()=>ut.isMobile()?1:-1,t=>{if(typeof t!="number")throw new Error(`WEBGL_FLUSH_THRESHOLD must be a number but got ${t}.`);if(t<0&&t!==-1)throw new Error(`WEBGL_FLUSH_THRESHOLD must be -1 (indicating never manual flush) or at least 0, but got ${t}.`)});O.registerFlag("CPU_HANDOFF_SIZE_THRESHOLD",()=>128);O.registerFlag("WEBGL_USE_SHAPES_UNIFORMS",()=>!1);O.registerFlag("TOPK_LAST_DIM_CPU_HANDOFF_SIZE_THRESHOLD",()=>1e5);O.registerFlag("TOPK_K_CPU_HANDOFF_THRESHOLD",()=>128);O.registerFlag("WEBGL_EXP_CONV",()=>!1);O.registerFlag("SOFTWARE_WEBGL_ENABLED",()=>O.getBool("IS_TEST"));O.registerFlag("WEBGL_MAX_SIZE_FOR_NARROW_TEXTURE",()=>1/0);O.registerFlag("WEBGL_AUTO_SQUARIFY_NARROW_TEXTURE_SHAPE",()=>!1);O.registerFlag("WEBGL2_ISNAN_CUSTOM",()=>!1);O.registerFlag("ENGINE_COMPILE_ONLY",()=>!1);function j(){let t,e,r,o,n,s,i,a,l,c;return b().getNumber("WEBGL_VERSION")===2?(t="#version 300 es",e="in",r="out",o="in",n="texture",s="outputColor",i="out vec4 outputColor;",a=b().getBool("WEBGL2_ISNAN_CUSTOM")?`
      bool isnan_custom(float val) {
        uint floatToUint = floatBitsToUint(val);
        return (floatToUint & 0x7fffffffu) > 0x7f800000u;
      }

      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan_custom(val.x),
          isnan_custom(val.y), isnan_custom(val.z), isnan_custom(val.w));
      }

      #define isnan(value) isnan_custom(value)
    `:"",l="",c=`
      #define round(value) newRound(value)
      int newRound(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 newRound(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `):(t="",e="attribute",r="varying",o="varying",n="texture2D",s="gl_FragColor",i="",a=`
      #define isnan(value) isnan_custom(value)
      bool isnan_custom(float val) {
        return (val > 0. || val < 1. || val == 0.) ? false : true;
      }
      bvec4 isnan_custom(vec4 val) {
        return bvec4(isnan(val.x), isnan(val.y), isnan(val.z), isnan(val.w));
      }
    `,l=`
      uniform float INFINITY;

      bool isinf(float val) {
        return abs(val) == INFINITY;
      }
      bvec4 isinf(vec4 val) {
        return equal(abs(val), vec4(INFINITY));
      }
    `,c=`
      int round(float value) {
        return int(floor(value + 0.5));
      }

      ivec4 round(vec4 value) {
        return ivec4(floor(value + vec4(0.5)));
      }
    `),{version:t,attribute:e,varyingVs:r,varyingFs:o,texture2D:n,output:s,defineOutput:i,defineSpecialNaN:a,defineSpecialInf:l,defineRound:c}}function Ue(t,e,r="index"){let o=y.computeStrides(e);return o.map((n,s)=>{let i=`int ${t[s]} = ${r} / ${n}`,a=s===o.length-1?`int ${t[s+1]} = ${r} - ${t[s]} * ${n}`:`index -= ${t[s]} * ${n}`;return`${i}; ${a};`}).join("")}function Pt(t,e,r="index"){let o=y.computeStrides(e);return o.map((n,s)=>{let i=`int ${t[s]} = ${r} / outShapeStrides[${s}]`,a=s===o.length-1?`int ${t[s+1]} = ${r} - ${t[s]} * outShapeStrides[${s}]`:`index -= ${t[s]} * outShapeStrides[${s}]`;return`${i}; ${a};`}).join("")}function tg(t,e){let r=t.length,o=t.map(s=>`${e}[${s}]`),n=new Array(r-1);n[r-2]=o[r-1];for(let s=r-3;s>=0;--s)n[s]=`(${n[s+1]} * ${o[s+1]})`;return n}function Hc(t,e,r="index"){let o=t.map((s,i)=>i),n=tg(o,e);return n.map((s,i)=>{let a=`int ${t[i]} = ${r} / ${n[i]}`,l=i===n.length-1?`int ${t[i+1]} = ${r} - ${t[i]} * ${n[i]}`:`index -= ${t[i]} * ${n[i]}`;return`${a}; ${l};`}).join("")}function hr(t){let e=y.computeStrides(t).map(r=>r.toString());return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * ${e[0]} + coords.y * ${e[1]} + coords.z;
  }
`}function mr(){return`
  int getFlatIndex(ivec3 coords) {
    return coords.x * outShapeStrides[0] + coords.y * outShapeStrides[1] + coords.z;
  }
`}var cn=`
  const float FLOAT_MAX = 1.70141184e38;
  const float FLOAT_MIN = 1.17549435e-38;

  lowp vec4 encode_float(highp float v) {
    if (isnan(v)) {
      return vec4(255, 255, 255, 255);
    }

    highp float av = abs(v);

    if(av < FLOAT_MIN) {
      return vec4(0.0, 0.0, 0.0, 0.0);
    } else if(v > FLOAT_MAX) {
      return vec4(0.0, 0.0, 128.0, 127.0) / 255.0;
    } else if(v < -FLOAT_MAX) {
      return vec4(0.0, 0.0,  128.0, 255.0) / 255.0;
    }

    highp vec4 c = vec4(0,0,0,0);

    highp float e = floor(log2(av));
    highp float m = exp2(fract(log2(av))) - 1.0;

    c[2] = floor(128.0 * m);
    m -= c[2] / 128.0;
    c[1] = floor(32768.0 * m);
    m -= c[1] / 32768.0;
    c[0] = floor(8388608.0 * m);

    highp float ebias = e + 127.0;
    c[3] = floor(ebias / 2.0);
    ebias -= c[3] * 2.0;
    c[2] += floor(ebias) * 128.0;

    c[3] += 128.0 * step(0.0, -v);

    return c / 255.0;
  }
`;var{getBroadcastDims:qc}=C;function Xc(t,e,r){let o=[];if(t.forEach(h=>{let m=y.sizeFromShape(h.shapeInfo.logicalShape);if(h.shapeInfo.isUniform?o.push(`uniform float ${h.name}${m>1?`[${m}]`:""};`):(o.push(`uniform sampler2D ${h.name};`),o.push(`uniform int offset${h.name};`)),r.enableShapeUniforms){let{uniformShape:x}=un(r.packedInputs,h.shapeInfo.logicalShape,h.shapeInfo.texShape);switch(x.length){case 1:o.push(`uniform int ${h.name}Shape;`);break;case 2:o.push(`uniform ivec2 ${h.name}Shape;`);break;case 3:o.push(`uniform ivec3 ${h.name}Shape;`);break;case 4:o.push(`uniform ivec4 ${h.name}Shape;`);break;default:break}o.push(`uniform ivec2 ${h.name}TexShape;`)}}),r.enableShapeUniforms){switch(e.logicalShape.length){case 1:o.push("uniform int outShape;");break;case 2:o.push("uniform ivec2 outShape;"),o.push("uniform int outShapeStrides;");break;case 3:o.push("uniform ivec3 outShape;"),o.push("uniform ivec2 outShapeStrides;");break;case 4:o.push("uniform ivec4 outShape;"),o.push("uniform ivec3 outShapeStrides;");break;default:break}o.push("uniform ivec2 outTexShape;")}r.customUniforms&&r.customUniforms.forEach(h=>{o.push(`uniform ${h.type} ${h.name}${h.arrayIndex?`[${h.arrayIndex}]`:""};`)});let n=o.join(`
`),s=t.map(h=>rg(h,e,r.packedInputs,r.enableShapeUniforms)).join(`
`),i=e.texShape,a=j(),l=sg(a),c,u,p=lg(a);return e.isPacked?(c=og(e.logicalShape,i,r.enableShapeUniforms),u=ag(a)):(c=ng(e.logicalShape,i,r.enableShapeUniforms),u=ig(a)),r.packedInputs&&(p+=fg),[p,l,u,n,c,s,r.userCode].join(`
`)}function gr(t,e=!1){let r=t.shapeInfo.logicalShape;switch(r.length){case 0:return Sg(t,e);case 1:return Cg(t,e);case 2:return Rg(t,e);case 3:return Fg(t,e);case 4:return kg(t,e);case 5:return Ng(t);case 6:return Dg(t);default:throw new Error(`${r.length}-D input sampling is not yet supported`)}}function Kc(t,e){switch(t.shapeInfo.logicalShape.length){case 0:return vg(t);case 1:return Ig(t,e);case 2:return $g(t,e);case 3:return Ag(t,e);default:return _g(t,e)}}function rg(t,e,r=!1,o){let n="";r?n+=Kc(t,o):n+=gr(t,o);let s=t.shapeInfo.logicalShape,i=e.logicalShape;return s.length<=i.length&&(r?n+=Og(t,e):n+=Lg(t,e)),n}function og(t,e,r){switch(t.length){case 0:return jc();case 1:return hg(t,e,r);case 2:return bg(t,e,r);case 3:return dg(t,e,r);default:return xg(t,e,r)}}function ng(t,e,r){switch(t.length){case 0:return jc();case 1:return mg(t,e,r);case 2:return Tg(t,e,r);case 3:return gg(t,e,r);case 4:return wg(t,e,r);case 5:return yg(t,e);case 6:return Eg(t,e);default:throw new Error(`${t.length}-D output sampling is not yet supported`)}}function sg(t){return`
    float sampleTexture(sampler2D textureSampler, vec2 uv) {
      return ${t.texture2D}(textureSampler, uv).r;
    }
  `}function ig(t){return`
    void setOutput(float val) {
      ${t.output} = vec4(val, 0, 0, 0);
    }
  `}function ag(t){return`
    void setOutput(vec4 val) {
      ${t.output} = val;
    }
  `}function lg(t){return`${t.version}
    precision highp float;
    precision highp int;
    precision highp sampler2D;
    ${t.varyingFs} vec2 resultUV;
    ${t.defineOutput}
    const vec2 halfCR = vec2(0.5, 0.5);

    struct ivec5
    {
      int x;
      int y;
      int z;
      int w;
      int u;
    };

    struct ivec6
    {
      int x;
      int y;
      int z;
      int w;
      int u;
      int v;
    };

    uniform float NAN;
    ${t.defineSpecialNaN}
    ${t.defineSpecialInf}
    ${t.defineRound}

    int imod(int x, int y) {
      return x - y * (x / y);
    }

    int idiv(int a, int b, float sign) {
      int res = a / b;
      int mod = imod(a, b);
      if (sign < 0. && mod != 0) {
        res -= 1;
      }
      return res;
    }

    //Based on the work of Dave Hoskins
    //https://www.shadertoy.com/view/4djSRW
    #define HASHSCALE1 443.8975
    float random(float seed){
      vec2 p = resultUV * seed;
      vec3 p3  = fract(vec3(p.xyx) * HASHSCALE1);
      p3 += dot(p3, p3.yzx + 19.19);
      return fract((p3.x + p3.y) * p3.z);
    }

    ${cg}
    ${ug}
    ${pg}
  `}var cg=`
vec2 uvFromFlat(int texNumR, int texNumC, int index) {
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
vec2 packedUVfrom1D(int texNumR, int texNumC, int index) {
  int texelIndex = index / 2;
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,ug=`
vec2 packedUVfrom2D(int texelsInLogicalRow, int texNumR,
  int texNumC, int row, int col) {
  int texelIndex = (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = texelIndex / texNumC;
  int texC = texelIndex - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,pg=`
vec2 packedUVfrom3D(int texNumR, int texNumC,
    int texelsInBatch, int texelsInLogicalRow, int b,
    int row, int col) {
  int index = b * texelsInBatch + (row / 2) * texelsInLogicalRow + (col / 2);
  int texR = index / texNumC;
  int texC = index - texR * texNumC;
  return (vec2(texC, texR) + halfCR) / vec2(texNumC, texNumR);
}
`,fg=`
  float getChannel(vec4 frag, vec2 innerDims) {
    vec2 modCoord = mod(innerDims, 2.);
    return modCoord.x == 0. ?
      (modCoord.y == 0. ? frag.r : frag.g) :
      (modCoord.y == 0. ? frag.b : frag.a);
  }
  float getChannel(vec4 frag, int dim) {
    float modCoord = mod(float(dim), 2.);
    return modCoord == 0. ? frag.r : frag.g;
  }
`;function jc(){return`
    int getOutputCoords() {
      return 0;
    }
  `}function hg(t,e,r){let o=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)];return o[0]===1?r?`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ceil(float(outTexShape[1]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.x * ${o[1]}.0);
      }
    `:o[1]===1?r?`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ceil(float(outTexShape[0]) / 2.0));
      }
    `:`
      int getOutputCoords() {
        return 2 * int(resultUV.y * ${o[0]}.0);
      }
    `:r?`
    int getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      return 2 * (resTexRC.x * packedTexShape[1] + resTexRC.y);
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${o[0]}, ${o[1]}));
      return 2 * (resTexRC.x * ${o[1]} + resTexRC.y);
    }
  `}function mg(t,e,r){return e[0]===1?r?`
      int getOutputCoords() {
        return int(resultUV.x * float(outTexShape[1]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.x * ${e[1]}.0);
      }
    `:e[1]===1?r?`
      int getOutputCoords() {
        return int(resultUV.y * float(outTexShape[0]));
      }
    `:`
      int getOutputCoords() {
        return int(resultUV.y * ${e[0]}.0);
      }
    `:r?`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      return resTexRC.x * outTexShape[1] + resTexRC.y;
    }
  `:`
    int getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      return resTexRC.x * ${e[1]} + resTexRC.y;
    }
  `}function dg(t,e,r){if(r)return`
    ivec3 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec3(b, r, c);
    }
  `;let o=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)],n=Math.ceil(t[2]/2),s=n*Math.ceil(t[1]/2);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${o[0]}, ${o[1]}));
      int index = resTexRC.x * ${o[1]} + resTexRC.y;

      int b = index / ${s};
      index -= b * ${s};

      int r = 2 * (index / ${n});
      int c = imod(index, ${n}) * 2;

      return ivec3(b, r, c);
    }
  `}function gg(t,e,r){if(r)return`
  ivec3 getOutputCoords() {
    ivec2 resTexRC = ivec2(resultUV.yx *
                           vec2(outTexShape[0], outTexShape[1]));
    int index = resTexRC.x * outTexShape[1] + resTexRC.y;
    ${Pt(["r","c","d"],t)}
    return ivec3(r, c, d);
  }
`;let o=Ue(["r","c","d"],t);return`
    ivec3 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      ${o}
      return ivec3(r, c, d);
    }
  `}function xg(t,e,r){if(r)return`
    ivec4 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));
      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;

      int texelsInLogicalRow = int(ceil(float(outShape[3]) / 2.0));
      int texelsInBatch = texelsInLogicalRow * int(ceil(float(outShape[2]) / 2.0));
      int texelsInBatchN = texelsInBatch * outShape[1];

      int b2 = index / texelsInBatchN;
      index -= b2 * texelsInBatchN;

      int b = index / texelsInBatch;
      index -= b * texelsInBatch;

      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec4(b2, b, r, c);
    }
  `;let o=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)],n=Math.ceil(t[t.length-1]/2),s=n*Math.ceil(t[t.length-2]/2),i=s,a="",l="b, r, c";for(let c=2;c<t.length-1;c++)i*=t[t.length-c-1],a=`
      int b${c} = index / ${i};
      index -= b${c} * ${i};
    `+a,l=`b${c}, `+l;return`
    ivec${t.length} getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${o[0]}, ${o[1]}));
      int index = resTexRC.x * ${o[1]} + resTexRC.y;

      ${a}

      int b = index / ${s};
      index -= b * ${s};

      int r = 2 * (index / ${n});
      int c = imod(index, ${n}) * 2;

      return ivec${t.length}(${l});
    }
  `}function wg(t,e,r){if(r)return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      ${Pt(["r","c","d","d2"],t)}
      return ivec4(r, c, d, d2);
    }
  `;let o=Ue(["r","c","d","d2"],t);return`
    ivec4 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      ${o}
      return ivec4(r, c, d, d2);
    }
  `}function yg(t,e){let r=Ue(["r","c","d","d2","d3"],t);return`
    ivec5 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx * vec2(${e[0]},
                             ${e[1]}));

      int index = resTexRC.x * ${e[1]} + resTexRC.y;

      ${r}

      ivec5 outShape = ivec5(r, c, d, d2, d3);
      return outShape;
    }
  `}function Eg(t,e){let r=Ue(["r","c","d","d2","d3","d4"],t);return`
    ivec6 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
        vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;

      ${r}

      ivec6 result = ivec6(r, c, d, d2, d3, d4);
      return result;
    }
  `}function bg(t,e,r){let o=[Math.ceil(e[0]/2),Math.ceil(e[1]/2)];if(y.arraysEqual(t,e))return r?`
      ivec2 getOutputCoords() {
        ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
        return 2 * ivec2(resultUV.yx * vec2(packedTexShape[0], packedTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return 2 * ivec2(resultUV.yx * vec2(${o[0]}, ${o[1]}));
      }
    `;let n=Math.ceil(t[1]/2);return r?`
    ivec2 getOutputCoords() {
      ivec2 packedTexShape = ivec2(ceil(float(outTexShape[0]) / 2.0), ceil(float(outTexShape[1]) / 2.0));
      int texelsInLogicalRow = int(ceil(float(outShape[1]) / 2.0));
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(packedTexShape[0], packedTexShape[1]));

      int index = resTexRC.x * packedTexShape[1] + resTexRC.y;
      int r = 2 * (index / texelsInLogicalRow);
      int c = imod(index, texelsInLogicalRow) * 2;

      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${o[0]}, ${o[1]}));

      int index = resTexRC.x * ${o[1]} + resTexRC.y;
      int r = 2 * (index / ${n});
      int c = imod(index, ${n}) * 2;

      return ivec2(r, c);
    }
  `}function Tg(t,e,r){return y.arraysEqual(t,e)?r?`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(outTexShape[0], outTexShape[1]));
      }
    `:`
      ivec2 getOutputCoords() {
        return ivec2(resultUV.yx * vec2(${e[0]}, ${e[1]}));
      }
    `:t[1]===1?r?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(index, 0);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${e[0]}, ${e[1]}));
        int index = resTexRC.x * ${e[1]} + resTexRC.y;
        return ivec2(index, 0);
      }
    `:t[0]===1?r?`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(outTexShape[0], outTexShape[1]));
        int index = resTexRC.x * outTexShape[1] + resTexRC.y;
        return ivec2(0, index);
      }
    `:`
      ivec2 getOutputCoords() {
        ivec2 resTexRC = ivec2(resultUV.yx *
                               vec2(${e[0]}, ${e[1]}));
        int index = resTexRC.x * ${e[1]} + resTexRC.y;
        return ivec2(0, index);
      }
    `:r?`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(outTexShape[0], outTexShape[1]));
      int index = resTexRC.x * outTexShape[1] + resTexRC.y;
      int r = index / outShape[1];
      int c = index - r * outShape[1];
      return ivec2(r, c);
    }
  `:`
    ivec2 getOutputCoords() {
      ivec2 resTexRC = ivec2(resultUV.yx *
                             vec2(${e[0]}, ${e[1]}));
      int index = resTexRC.x * ${e[1]} + resTexRC.y;
      int r = index / ${t[1]};
      int c = index - r * ${t[1]};
      return ivec2(r, c);
    }
  `}function Bt(t){return`offset${t}`}function vg(t){let e=t.name,r="get"+e.charAt(0).toUpperCase()+e.slice(1),o=j();return`
    vec4 ${r}() {
      return ${o.texture2D}(${e}, halfCR);
    }
  `}function Sg(t,e){let r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1);if(t.shapeInfo.isUniform)return`float ${o}() {return ${r};}`;let[n,s]=t.shapeInfo.texShape;if(n===1&&s===1)return`
      float ${o}() {
        return sampleTexture(${r}, halfCR);
      }
    `;let i=Bt(r);if(e)return`
    float ${o}() {
      vec2 uv = uvFromFlat(${r}TexShape[0], ${r}TexShape[1], ${i});
      return sampleTexture(${r}, uv);
    }
  `;let[a,l]=t.shapeInfo.texShape;return`
    float ${o}() {
      vec2 uv = uvFromFlat(${a}, ${l}, ${i});
      return sampleTexture(${r}, uv);
    }
  `}function Ig(t,e){let r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1),n=t.shapeInfo.texShape,s=j();if(e)return`
    vec4 ${o}(int index) {
      ivec2 packedTexShape = ivec2(ceil(float(${r}TexShape[0]) / 2.0), ceil(float(${r}TexShape[1]) / 2.0));
      vec2 uv = packedUVfrom1D(
        packedTexShape[0], packedTexShape[1], index);
      return ${s.texture2D}(${r}, uv);
    }
  `;let i=[Math.ceil(n[0]/2),Math.ceil(n[1]/2)];return`
    vec4 ${o}(int index) {
      vec2 uv = packedUVfrom1D(
        ${i[0]}, ${i[1]}, index);
      return ${s.texture2D}(${r}, uv);
    }
  `}function Cg(t,e){let r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1);if(t.shapeInfo.isUniform)return`
      float ${o}(int index) {
        ${xr(t)}
      }
    `;let n=t.shapeInfo.texShape,s=n[0],i=n[1];if(i===1&&s===1)return`
      float ${o}(int index) {
        return sampleTexture(${r}, halfCR);
      }
    `;let a=Bt(r);return i===1?e?`
      float ${o}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${a}) + 0.5) / float(${r}TexShape[0]));
        return sampleTexture(${r}, uv);
      }
    `:`
      float ${o}(int index) {
        vec2 uv = vec2(0.5, (float(index + ${a}) + 0.5) / ${s}.0);
        return sampleTexture(${r}, uv);
      }
    `:s===1?e?`
      float ${o}(int index) {
        vec2 uv = vec2((float(index + ${a}) + 0.5) / float(${r}TexShape[1]), 0.5);
        return sampleTexture(${r}, uv);
      }
    `:`
      float ${o}(int index) {
        vec2 uv = vec2((float(index + ${a}) + 0.5) / ${i}.0, 0.5);
        return sampleTexture(${r}, uv);
      }
    `:e?`
    float ${o}(int index) {
      vec2 uv = uvFromFlat(${r}TexShape[0], ${r}TexShape[1], index + ${a});
      return sampleTexture(${r}, uv);
    }
  `:`
    float ${o}(int index) {
      vec2 uv = uvFromFlat(${s}, ${i}, index + ${a});
      return sampleTexture(${r}, uv);
    }
  `}function $g(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=t.shapeInfo.texShape,i=s[0],a=s[1],l=j();if(s!=null&&y.arraysEqual(r,s))return e?`
      vec4 ${n}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${o}TexShape[1], ${o}TexShape[0]);

        return ${l.texture2D}(${o}, uv);
      }
    `:`
      vec4 ${n}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${a}.0, ${i}.0);

        return ${l.texture2D}(${o}, uv);
      }
    `;if(e)return`
    vec4 ${n}(int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${o}TexShape[0]) / 2.0), ceil(float(${o}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${o}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom2D(valuesPerRow, packedTexShape[0], packedTexShape[1], row, col);
      return ${l.texture2D}(${o}, uv);
    }
  `;let c=[Math.ceil(s[0]/2),Math.ceil(s[1]/2)],u=Math.ceil(r[1]/2);return`
    vec4 ${n}(int row, int col) {
      vec2 uv = packedUVfrom2D(${u}, ${c[0]}, ${c[1]}, row, col);
      return ${l.texture2D}(${o}, uv);
    }
  `}function Rg(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=t.shapeInfo.texShape;if(s!=null&&y.arraysEqual(r,s)){if(e)return`
      float ${n}(int row, int col) {
        vec2 uv = (vec2(col, row) + halfCR) / vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `;let f=s[0],h=s[1];return`
    float ${n}(int row, int col) {
      vec2 uv = (vec2(col, row) + halfCR) / vec2(${h}.0, ${f}.0);
      return sampleTexture(${o}, uv);
    }
  `}let{newShape:i,keptDims:a}=y.squeezeShape(r),l=i;if(l.length<r.length){let f=wr(t,l),h=["row","col"];return`
      ${gr(f,e)}
      float ${n}(int row, int col) {
        return ${n}(${yr(h,a)});
      }
    `}if(t.shapeInfo.isUniform)return`
      float ${n}(int row, int col) {
        int index = round(dot(vec2(row, col), vec2(${r[1]}, 1)));
        ${xr(t)}
      }
    `;let c=s[0],u=s[1],p=Bt(o);return u===1?e?`
      float ${n}(int row, int col) {
        float index = dot(vec3(row, col, ${p}), vec3(${o}Shape[1], 1, 1));
        vec2 uv = vec2(0.5, (index + 0.5) / float(${o}TexShape[0]));
        return sampleTexture(${o}, uv);
      }
    `:`
    float ${n}(int row, int col) {
      float index = dot(vec3(row, col, ${p}), vec3(${r[1]}, 1, 1));
      vec2 uv = vec2(0.5, (index + 0.5) / ${c}.0);
      return sampleTexture(${o}, uv);
    }
  `:c===1?e?`
      float ${n}(int row, int col) {
        float index = dot(vec3(row, col, ${p}), vec3(${o}Shape[1], 1, 1));
        vec2 uv = vec2((index + 0.5) / float(${o}TexShape[1]), 0.5);
        return sampleTexture(${o}, uv);
      }
    `:`
    float ${n}(int row, int col) {
      float index = dot(vec3(row, col, ${p}), vec3(${r[1]}, 1, 1));
      vec2 uv = vec2((index + 0.5) / ${u}.0, 0.5);
      return sampleTexture(${o}, uv);
    }
  `:e?`
      float ${n}(int row, int col) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${o}Shape[1] + col + ${p};
        vec2 uv = uvFromFlat(${o}TexShape[0], ${o}TexShape[1], index);
        return sampleTexture(${o}, uv);
      }
    `:`
  float ${n}(int row, int col) {
    // Explicitly use integer operations as dot() only works on floats.
    int index = row * ${r[1]} + col + ${p};
    vec2 uv = uvFromFlat(${c}, ${u}, index);
    return sampleTexture(${o}, uv);
  }
`}function Ag(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=t.shapeInfo.texShape,i=[Math.ceil(s[0]/2),Math.ceil(s[1]/2)];if(r[0]===1){let f=r.slice(1),h=[1,2],m=wr(t,f),x=["b","row","col"];return`
        ${Kc(m,e)}
        vec4 ${n}(int b, int row, int col) {
          return ${n}(${yr(x,h)});
        }
      `}let a=j();if(e)return`
    vec4 ${n}(int b, int row, int col) {
      ivec2 packedTexShape = ivec2(ceil(float(${o}TexShape[0]) / 2.0), ceil(float(${o}TexShape[1]) / 2.0));
      int valuesPerRow = int(ceil(float(${o}Shape[2]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${o}Shape[1]) / 2.0));
      vec2 uv = packedUVfrom3D(
        packedTexShape[0], packedTexShape[1], texelsInBatch, valuesPerRow, b, row, col);
      return ${a.texture2D}(${o}, uv);
    }
  `;let l=i[0],c=i[1],u=Math.ceil(r[2]/2),p=u*Math.ceil(r[1]/2);return`
    vec4 ${n}(int b, int row, int col) {
      vec2 uv = packedUVfrom3D(
        ${l}, ${c}, ${p}, ${u}, b, row, col);
      return ${a.texture2D}(${o}, uv);
    }
  `}function Fg(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=r[1]*r[2],i=r[2],{newShape:a,keptDims:l}=y.squeezeShape(r),c=a;if(c.length<r.length){let x=wr(t,c),d=["row","col","depth"];return`
        ${gr(x,e)}
        float ${n}(int row, int col, int depth) {
          return ${n}(${yr(d,l)});
        }
      `}if(t.shapeInfo.isUniform)return`
      float ${n}(int row, int col, int depth) {
        int index = round(dot(vec3(row, col, depth),
                          vec3(${s}, ${i}, 1)));
        ${xr(t)}
      }
    `;let u=t.shapeInfo.texShape,p=u[0],f=u[1],h=t.shapeInfo.flatOffset;if(f===s&&h==null)return e?`
      float ${n}(int row, int col, int depth) {
        int stride1 = ${o}Shape[2];
        float texR = float(row);
        float texC = dot(vec2(col, depth), vec2(stride1, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `:`
        float ${n}(int row, int col, int depth) {
          float texR = float(row);
          float texC = dot(vec2(col, depth), vec2(${i}, 1));
          vec2 uv = (vec2(texC, texR) + halfCR) /
                     vec2(${f}.0, ${p}.0);
          return sampleTexture(${o}, uv);
        }
      `;if(f===i&&h==null)return e?`
      float ${n}(int row, int col, int depth) {
        float texR = dot(vec2(row, col), vec2(${o}Shape[1], 1));
        float texC = float(depth);
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `:`
    float ${n}(int row, int col, int depth) {
      float texR = dot(vec2(row, col), vec2(${r[1]}, 1));
      float texC = float(depth);
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${f}.0, ${p}.0);
      return sampleTexture(${o}, uv);
    }
  `;let m=Bt(o);return e?`
    float ${n}(int row, int col, int depth) {
      // Explicitly use integer operations as dot() only works on floats.
      int stride0 = ${o}Shape[1] * ${o}Shape[2];
      int stride1 = ${o}Shape[2];
      int index = row * stride0 + col * stride1 + depth + ${m};
      vec2 uv = uvFromFlat(${o}TexShape[0], ${o}TexShape[1], index);
      return sampleTexture(${o}, uv);
    }
    `:`
      float ${n}(int row, int col, int depth) {
        // Explicitly use integer operations as dot() only works on floats.
        int index = row * ${s} + col * ${i} + depth + ${m};
        vec2 uv = uvFromFlat(${p}, ${f}, index);
        return sampleTexture(${o}, uv);
      }
  `}function _g(t,e){let r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1),n=j();if(e)return`
    vec4 ${o}(int b2, int b, int row, int col) {
      int valuesPerRow = int(ceil(float(${r}Shape[3]) / 2.0));
      int texelsInBatch = valuesPerRow * int(ceil(float(${r}Shape[2]) / 2.0));
      int index = b * texelsInBatch + (row / 2) * valuesPerRow + (col / 2);
      texelsInBatch *= ${r}Shape[1];
      index = b2 * texelsInBatch + index;
      ivec2 packedTexShape = ivec2(ceil(float(${r}TexShape[0]) / 2.0), ceil(float(${r}TexShape[1]) / 2.0));
      int texR = index / packedTexShape[1];
      int texC = index - texR * packedTexShape[1];
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(packedTexShape[1], packedTexShape[0]); return ${n.texture2D}(${r}, uv);
    }
  `;let s=t.shapeInfo.logicalShape,i=s.length,a=t.shapeInfo.texShape,l=[Math.ceil(a[0]/2),Math.ceil(a[1]/2)],c=l[0],u=l[1],p=Math.ceil(s[i-1]/2),f=p*Math.ceil(s[i-2]/2),h="int b, int row, int col",m=`b * ${f} + (row / 2) * ${p} + (col / 2)`;for(let x=2;x<i-1;x++)h=`int b${x}, `+h,f*=s[i-x-1],m=`b${x} * ${f} + `+m;return`
    vec4 ${o}(${h}) {
      int index = ${m};
      int texR = index / ${u};
      int texC = index - texR * ${u};
      vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${u}, ${c});
      return ${n.texture2D}(${r}, uv);
    }
  `}function kg(t,e){let r=t.shapeInfo.logicalShape,o=t.name,n="get"+o.charAt(0).toUpperCase()+o.slice(1),s=r[3],i=r[2]*s,a=r[1]*i,{newShape:l,keptDims:c}=y.squeezeShape(r);if(l.length<r.length){let w=wr(t,l),E=["row","col","depth","depth2"];return`
      ${gr(w,e)}
      float ${n}(int row, int col, int depth, int depth2) {
        return ${n}(${yr(E,c)});
      }
    `}if(t.shapeInfo.isUniform)return`
      float ${n}(int row, int col, int depth, int depth2) {
        int index = round(dot(vec4(row, col, depth, depth2),
                          vec4(${a}, ${i}, ${s}, 1)));
        ${xr(t)}
      }
    `;let u=t.shapeInfo.flatOffset,p=t.shapeInfo.texShape,f=p[0],h=p[1],m=`int stride2 = ${o}Shape[3];`,x=`int stride1 = ${o}Shape[2] * stride2;`,d=`int stride0 = ${o}Shape[1] * stride1;`;if(h===a&&u==null)return e?`
      float ${n}(int row, int col, int depth, int depth2) {
        ${m}
        ${x}
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(stride1, stride2, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `:`
      float ${n}(int row, int col, int depth, int depth2) {
        float texR = float(row);
        float texC =
            dot(vec3(col, depth, depth2),
                vec3(${i}, ${s}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${h}.0, ${f}.0);
        return sampleTexture(${o}, uv);
      }
    `;if(h===s&&u==null)return e?`
      float ${n}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${o}Shape[1] * ${o}Shape[2], ${o}Shape[2], 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${o}TexShape[1], ${o}TexShape[0]);
        return sampleTexture(${o}, uv);
      }
    `:`
      float ${n}(int row, int col, int depth, int depth2) {
        float texR = dot(vec3(row, col, depth),
                         vec3(${r[1]*r[2]}, ${r[2]}, 1));
        float texC = float(depth2);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${h}.0, ${f}.0);
        return sampleTexture(${o}, uv);
      }
    `;let g=Bt(o);return e?`
    float ${n}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      ${m}
      ${x}
      ${d}
      int index = row * stride0 + col * stride1 +
          depth * stride2 + depth2;
      vec2 uv = uvFromFlat(${o}TexShape[0], ${o}TexShape[1], index + ${g});
      return sampleTexture(${o}, uv);
    }
  `:`
    float ${n}(int row, int col, int depth, int depth2) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${a} + col * ${i} +
          depth * ${s} + depth2;
      vec2 uv = uvFromFlat(${f}, ${h}, index + ${g});
      return sampleTexture(${o}, uv);
    }
  `}function Ng(t){let e=t.shapeInfo.logicalShape,r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1),n=e[4],s=e[3]*n,i=e[2]*s,a=e[1]*i,{newShape:l,keptDims:c}=y.squeezeShape(e);if(l.length<e.length){let x=wr(t,l),d=["row","col","depth","depth2","depth3"];return`
      ${gr(x)}
      float ${o}(int row, int col, int depth, int depth2, int depth3) {
        return ${o}(${yr(d,c)});
      }
    `}if(t.shapeInfo.isUniform)return`
      float ${o}(int row, int col, int depth, int depth2, int depth3) {
        float index = dot(
          vec4(row, col, depth, depth2),
          vec4(${a}, ${i}, ${s}, ${n})) +
          depth3;
        ${xr(t)}
      }
    `;let u=t.shapeInfo.flatOffset,p=t.shapeInfo.texShape,f=p[0],h=p[1];if(h===a&&u==null)return`
      float ${o}(int row, int col, int depth, int depth2, int depth3) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
                         vec4(${i}, ${s}, ${n}, 1));
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${h}.0, ${f}.0);
        return sampleTexture(${r}, uv);
      }
    `;if(h===n&&u==null)return`
      float ${o}(int row, int col, int depth, int depth2, int depth3) {
        float texR = dot(
          vec4(row, col, depth, depth2),
          vec4(${e[1]*e[2]*e[3]},
               ${e[2]*e[3]}, ${e[3]}, 1));
        int texC = depth3;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${h}.0, ${f}.0);
        return sampleTexture(${r}, uv);
      }
    `;let m=Bt(r);return`
    float ${o}(int row, int col, int depth, int depth2, int depth3) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${a} + col * ${i} + depth * ${s} +
          depth2 * ${n} + depth3 + ${m};
      vec2 uv = uvFromFlat(${f}, ${h}, index);
      return sampleTexture(${r}, uv);
    }
  `}function Dg(t){let e=t.shapeInfo.logicalShape,r=t.name,o="get"+r.charAt(0).toUpperCase()+r.slice(1),{newShape:n,keptDims:s}=y.squeezeShape(e);if(n.length<e.length){let d=wr(t,n),g=["row","col","depth","depth2","depth3","depth4"];return`
      ${gr(d)}
      float ${o}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        return ${o}(${yr(g,s)});
      }
    `}let i=e[5],a=e[4]*i,l=e[3]*a,c=e[2]*l,u=e[1]*c;if(t.shapeInfo.isUniform)return`
      float ${o}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
        int index = round(dot(
          vec4(row, col, depth, depth2),
          vec4(${u}, ${c}, ${l}, ${a})) +
          dot(
            vec2(depth3, depth4),
            vec2(${i}, 1)));
        ${xr(t)}
      }
    `;let p=t.shapeInfo.flatOffset,f=t.shapeInfo.texShape,h=f[0],m=f[1];if(m===u&&p==null)return`
      float ${o}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        int texR = row;
        float texC = dot(vec4(col, depth, depth2, depth3),
          vec4(${c}, ${l}, ${a}, ${i})) +
               float(depth4);
        vec2 uv = (vec2(texC, texR) + halfCR) /
                   vec2(${m}.0, ${h}.0);
        return sampleTexture(${r}, uv);
      }
    `;if(m===i&&p==null)return`
      float ${o}(int row, int col, int depth,
                    int depth2, int depth3, int depth4) {
        float texR = dot(vec4(row, col, depth, depth2),
          vec4(${e[1]*e[2]*e[3]*e[4]},
               ${e[2]*e[3]*e[4]},
               ${e[3]*e[4]},
               ${e[4]})) + float(depth3);
        int texC = depth4;
        vec2 uv = (vec2(texC, texR) + halfCR) /
                  vec2(${m}.0, ${h}.0);
        return sampleTexture(${r}, uv);
      }
    `;let x=Bt(r);return`
    float ${o}(int row, int col, int depth,
                  int depth2, int depth3, int depth4) {
      // Explicitly use integer operations as dot() only works on floats.
      int index = row * ${u} + col * ${c} + depth * ${l} +
          depth2 * ${a} + depth3 * ${i} + depth4 + ${x};
      vec2 uv = uvFromFlat(${h}, ${m}, index);
      return sampleTexture(${r}, uv);
    }
  `}function xr(t){let e=t.name,r=y.sizeFromShape(t.shapeInfo.logicalShape);return r<2?`return ${e};`:`
    for (int i = 0; i < ${r}; i++) {
      if (i == index) {
        return ${e}[i];
      }
    }
  `}function Og(t,e){let r=t.name,o=r.charAt(0).toUpperCase()+r.slice(1),n="get"+o+"AtOutCoords",s=t.shapeInfo.logicalShape.length,i=e.logicalShape.length,a=qc(t.shapeInfo.logicalShape,e.logicalShape),l=ae(i),c=i-s,u,p=["x","y","z","w","u","v"];s===0?u="":i<2&&a.length>=1?u="coords = 0;":u=a.map(w=>`coords.${p[w+c]} = 0;`).join(`
`);let f="";i<2&&s>0?f="coords":f=t.shapeInfo.logicalShape.map((w,E)=>`coords.${p[E+c]}`).join(", ");let h="return outputValue;",x=y.sizeFromShape(t.shapeInfo.logicalShape)===1,g=y.sizeFromShape(e.logicalShape)===1;if(s===1&&!x&&!g)h=`
      return vec4(outputValue.xy, outputValue.xy);
    `;else if(x&&!g)i===1?h=`
        return vec4(outputValue.x, outputValue.x, 0., 0.);
      `:h=`
        return vec4(outputValue.x);
      `;else if(a.length){let w=s-2,E=s-1;a.indexOf(w)>-1&&a.indexOf(E)>-1?h="return vec4(outputValue.x);":a.indexOf(w)>-1?h="return vec4(outputValue.x, outputValue.y, outputValue.x, outputValue.y);":a.indexOf(E)>-1&&(h="return vec4(outputValue.xx, outputValue.zz);")}return`
    vec4 ${n}() {
      ${l} coords = getOutputCoords();
      ${u}
      vec4 outputValue = get${o}(${f});
      ${h}
    }
  `}function Lg(t,e){let r=t.name,o=r.charAt(0).toUpperCase()+r.slice(1),n="get"+o+"AtOutCoords",s=e.texShape,i=t.shapeInfo.texShape,a=t.shapeInfo.logicalShape.length,l=e.logicalShape.length;if(!t.shapeInfo.isUniform&&a===l&&t.shapeInfo.flatOffset==null&&y.arraysEqual(i,s))return`
      float ${n}() {
        return sampleTexture(${r}, resultUV);
      }
    `;let c=ae(l),u=qc(t.shapeInfo.logicalShape,e.logicalShape),p=l-a,f,h=["x","y","z","w","u","v"];a===0?f="":l<2&&u.length>=1?f="coords = 0;":f=u.map(x=>`coords.${h[x+p]} = 0;`).join(`
`);let m="";return l<2&&a>0?m="coords":m=t.shapeInfo.logicalShape.map((x,d)=>`coords.${h[d+p]}`).join(", "),`
    float ${n}() {
      ${c} coords = getOutputCoords();
      ${f}
      return get${o}(${m});
    }
  `}function ae(t){if(t<=1)return"int";if(t===2)return"ivec2";if(t===3)return"ivec3";if(t===4)return"ivec4";if(t===5)return"ivec5";if(t===6)return"ivec6";throw Error(`GPU for rank ${t} is not yet supported`)}function un(t,e,r){let{newShape:o,keptDims:n}=y.squeezeShape(e),s=e.length,i=t&&s===3&&e[0]===1,a=i?e.slice(1):o,l=!t&&s>1&&!y.arraysEqual(e,r)&&o.length<s||i;return{useSqueezeShape:l,uniformShape:l?a:e,keptDims:n}}function wr(t,e){let r=JSON.parse(JSON.stringify(t));return r.shapeInfo.logicalShape=e,r}function yr(t,e){return e.map(r=>t[r]).join(", ")}function Qc(t,e,r,o){let n=r.map((u,p)=>{let f={logicalShape:u.shape,texShape:u.isUniform?null:u.texData.texShape,isUniform:u.isUniform,isPacked:u.isUniform?!1:u.texData.isPacked,flatOffset:null};return u.texData!=null&&u.texData.slice!=null&&u.texData.slice.flatOffset>0&&(f.flatOffset=u.texData.slice.flatOffset),{name:e.variableNames[p],shapeInfo:f}}),s=n.map(u=>u.shapeInfo),i={logicalShape:o.shape,texShape:o.texData.texShape,isUniform:!1,isPacked:o.texData.isPacked,flatOffset:null},a=Xc(n,i,e),l=$c(t.gl,a),c=t.createProgram(l);return b().get("ENGINE_COMPILE_ONLY")?{program:e,fragmentShader:l,source:a,webGLProgram:c,inShapeInfos:s,outShapeInfo:i,variablesLocations:null,customUniformLocations:null,infLoc:null,nanLoc:null,outShapeLocation:null,outShapeStridesLocation:null,outTexShapeLocation:null}:(t.buildVao(c),Object.assign({program:e,fragmentShader:l,source:a,webGLProgram:c,inShapeInfos:s,outShapeInfo:i},Js(t,e,c)))}function Js(t,e,r){let o=[],n=[],s,i,a,l=null,c=null;c=t.getUniformLocation(r,"NAN",!1),b().getNumber("WEBGL_VERSION")===1&&(l=t.getUniformLocation(r,"INFINITY",!1));let u=!1;for(let p of e.variableNames){let f={name:p,uniform:t.getUniformLocation(r,p,u),offset:t.getUniformLocation(r,`offset${p}`,u)};e.enableShapeUniforms&&(f.shape=t.getUniformLocation(r,`${p}Shape`,u),f.texShape=t.getUniformLocation(r,`${p}TexShape`,u)),o.push(f)}if(e.enableShapeUniforms&&(s=t.getUniformLocation(r,"outShape",u),a=t.getUniformLocation(r,"outShapeStrides",u),i=t.getUniformLocation(r,"outTexShape",u)),e.customUniforms)for(let p of e.customUniforms)n.push(t.getUniformLocation(r,p.name,u));return{variablesLocations:o,customUniformLocations:n,infLoc:l,nanLoc:c,outShapeLocation:s,outShapeStridesLocation:a,outTexShapeLocation:i}}function Yc(t,e){if(t.length!==e.length)throw Error(`Binary was compiled with ${t.length} inputs, but was executed with ${e.length} inputs`);t.forEach((r,o)=>{let n=r.logicalShape,s=e[o],i=s.shape;if(!y.arraysEqual(n,i))throw Error(`Binary was compiled with different shapes than the current args. Shapes ${n} and ${i} must match`);if(r.isUniform&&s.isUniform)return;let a=r.texShape,l=s.isUniform?null:s.texData.texShape;if(!y.arraysEqual(a,l))throw Error(`Binary was compiled with different texture shapes than the current args. Shape ${a} and ${l} must match`)})}function Zc(t,e,r,o,n){e.program.enableShapeUniforms||(Yc(e.inShapeInfos,r),Yc([e.outShapeInfo],[o]));let s=o.texData.texture,i=o.texData.texShape;o.texData.isPacked?t.setOutputPackedMatrixTexture(s.texture,i[0],i[1]):t.setOutputMatrixTexture(s.texture,i[0],i[1]),t.setProgram(e.webGLProgram),t.bindVertexArray(e.webGLProgram.vao),b().getNumber("WEBGL_VERSION")===1&&e.infLoc!==null&&t.gl.uniform1f(e.infLoc,1/0),e.nanLoc!==null&&t.gl.uniform1f(e.nanLoc,NaN);for(let l=0;l<r.length;++l){let c=r[l],{uniform:u,offset:p,shape:f,texShape:h}=e.variablesLocations[l];if(f){let{uniformShape:m}=un(e.program.packedInputs,c.shape,c.texData.texShape);switch(m.length){case 1:t.gl.uniform1iv(f,new Int32Array(m));break;case 2:t.gl.uniform2iv(f,new Int32Array(m));break;case 3:t.gl.uniform3iv(f,new Int32Array(m));break;case 4:t.gl.uniform4iv(f,new Int32Array(m));break;default:break}}if(h&&t.gl.uniform2i(h,c.texData.texShape[0],c.texData.texShape[1]),u!=null){if(c.isUniform){if(y.sizeFromShape(c.shape)<2)t.gl.uniform1f(u,c.uniformValues[0]);else{let m=c.uniformValues;m instanceof Float32Array||(m=new Float32Array(m)),t.gl.uniform1fv(u,m)}continue}c.texData.slice!=null&&p!=null&&t.gl.uniform1i(p,c.texData.slice.flatOffset),t.setInputMatrixTexture(c.texData.texture.texture,u,l)}}let a=e.outShapeLocation;if(a)switch(o.shape.length){case 1:t.gl.uniform1iv(a,new Int32Array(o.shape));break;case 2:t.gl.uniform2iv(a,new Int32Array(o.shape));break;case 3:t.gl.uniform3iv(a,new Int32Array(o.shape));break;case 4:t.gl.uniform4iv(a,new Int32Array(o.shape));break;default:break}if(e.outShapeStridesLocation){let l=y.computeStrides(o.shape);switch(o.shape.length){case 2:t.gl.uniform1iv(e.outShapeStridesLocation,new Int32Array(l));break;case 3:t.gl.uniform2iv(e.outShapeStridesLocation,new Int32Array(l));break;case 4:t.gl.uniform3iv(e.outShapeStridesLocation,new Int32Array(l));break;default:break}}if(e.outTexShapeLocation&&t.gl.uniform2i(e.outTexShapeLocation,o.texData.texShape[0],o.texData.texShape[1]),e.program.customUniforms&&n)for(let l=0;l<e.program.customUniforms.length;++l){let c=e.program.customUniforms[l],u=e.customUniformLocations[l],p=n[l];if(c.type==="float")t.gl.uniform1fv(u,p);else if(c.type==="vec2")t.gl.uniform2fv(u,p);else if(c.type==="vec3")t.gl.uniform3fv(u,p);else if(c.type==="vec4")t.gl.uniform4fv(u,p);else if(c.type==="int")t.gl.uniform1iv(u,p);else if(c.type==="ivec2")t.gl.uniform2iv(u,p);else if(c.type==="ivec3")t.gl.uniform3iv(u,p);else if(c.type==="ivec4")t.gl.uniform4iv(u,p);else throw Error(`uniform type ${c.type} is not supported yet.`)}t.executeProgram()}function Jc(t,e,r){let o="";e.concat(r).forEach(i=>{let a=i.texData!=null&&i.texData.slice!=null&&i.texData.slice.flatOffset>0;if(t.enableShapeUniforms&&!i.isUniform){let l=i.texData.texShape,{useSqueezeShape:c,uniformShape:u,keptDims:p}=un(t.packedInputs,i.shape,l),f="",h="",m="";if(u.length===1&&t.packedInputs){let I=[Math.ceil(l[0]/2),Math.ceil(l[1]/2)];f=`${I[0]>1}_${I[1]>1}`}else if(u.length===2&&!t.packedInputs)h=`${u[0]>1}_${u[1]>1}`;else if(u.length>2&&!t.packedInputs){let I=y.computeStrides(u);m=`${I[0]===l[1]}_${I[I.length-1]===l[1]}`}let x=i.shape.length,d=u.length===2&&y.arraysEqual(i.shape,l),g=y.sizeFromShape(i.shape)===1,w=C.getBroadcastDims(i.shape,r.shape),E=!t.packedInputs&&x===r.shape.length&&y.arraysEqual(l,r.texData.texShape),T=t.packedInputs||u.length>2?"":`${l[0]>1}_${l[1]>1}`;o+=`${x}_${E}_${c?p:""}_${u.length}_${g}_${w}_${d}_${f}_${h}_${m}_${T}_${a}`}else{let l=i.isUniform?"uniform":i.texData.texShape;o+=`${i.shape}_${l}_${a}`}});let n=t.userCode,s=t.constructor.name;return s+="_"+o+"_"+n+`${b().getNumber("WEBGL_VERSION")}`,s}function V(t){return b().getBool("WEBGL_USE_SHAPES_UNIFORMS")&&t<=4}var pn=class{constructor(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outPackingScheme=ft.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];let r=j();this.outputShape=e,this.enableShapeUniforms=V(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?Pt(["r","c","d"],e):Ue(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getA(rc.x, rc.y, rc.z);
        }

        ${r.output} = result;
      }
    `}};var fn=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outPackingScheme=ft.DENSE,this.customUniforms=[{name:"texShape",type:"ivec2"}];let r=j();this.outputShape=e,this.enableShapeUniforms=V(this.outputShape.length),this.userCode=`
      ivec3 outCoordsFromFlatIndex(int index) {
        ${this.enableShapeUniforms?Pt(["r","c","d"],e):Ue(["r","c","d"],e)}
        return ivec3(r, c, d);
      }

      void main() {
        ivec2 resTexRC = ivec2(resultUV.yx * vec2(texShape[0], texShape[1]));
        int index = 4 * (resTexRC.x * texShape[1] + resTexRC.y);

        vec4 result = vec4(0.);

        for (int i=0; i<4; i++) {
          int flatIndex = index + i;
          ivec3 rc = outCoordsFromFlatIndex(flatIndex);
          result[i] = getChannel(getA(rc.x, rc.y, rc.z), vec2(rc.y, rc.z));
        }

        ${r.output} = result;
      }
    `}};var hn=class{constructor(e){this.variableNames=["A"],this.outTexUsage=se.DOWNLOAD;let r=j();this.outputShape=e,this.userCode=`
      ${cn}

      void main() {
        float x = getAAtOutCoords();
        ${r.output} = encode_float(x);
      }
    `}};var mn=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outTexUsage=se.DOWNLOAD;let r=j();this.outputShape=e,this.userCode=`
      ${cn}

      void main() {
        ivec3 coords = getOutputCoords();
        float x = getChannel(getAAtOutCoords(), vec2(coords.y, coords.z));
        ${r.output} = encode_float(x);
      }
    `}};var Mg={R:0,G:1,B:2,A:3},io=class{constructor(e,r=!1,o="RGBA"){this.variableNames=["A"],this.customUniforms=[{name:"texShape",type:"ivec2"}];let n=j();this.outputShape=e,this.enableShapeUniforms=V(this.outputShape.length);let s="result";r&&(s="floor(result * 255. + 0.5)");let i="";for(let a=0;a<o.length;a++){let l=o[a];i+=`
          if(offset == ${a}) {
            result = values[${Mg[l]}];
          }`}this.userCode=`
      ${this.enableShapeUniforms?mr():hr(e)}

      void main() {
        ivec3 coords = getOutputCoords();
        int flatIndex = getFlatIndex(coords);
        float result = 0.;
        int offset = imod(flatIndex, ${o.length});

        flatIndex = idiv(flatIndex, ${o.length}, 1.);

        int r = flatIndex / texShape[1];
        if (r < texShape[0]) {
          int c = imod(flatIndex, texShape[1]);
          vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
          vec4 values = ${n.texture2D}(A, uv);
          ${i}
        }
        ${n.output} = vec4(${s}, 0., 0., 0.);
      }
    `}};var dn=class{constructor(e,r=!1){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.customUniforms=[{name:"texShape",type:"ivec2"}];let o=j();this.outputShape=e,this.enableShapeUniforms=V(this.outputShape.length);let n="",s="result";r&&(s="floor(result * 255. + 0.5)");for(let i=0;i<=1;i++)for(let a=0;a<=1;a++){let l=i*2+a;n+=`
          localCoords = coords;
          if(localCoords[2] + ${a} < ${this.enableShapeUniforms?"outShape[2]":`${e[2]}`}) {
          localCoords[2] += ${a};
          if (localCoords[1] + ${i} < ${this.enableShapeUniforms?"outShape[1]":`${e[1]}`}) {
            localCoords[1] += ${i};

            flatIndex = getFlatIndex(localCoords);
            offset = imod(flatIndex, 4);

            flatIndex = idiv(flatIndex, 4, 1.);

            int r = flatIndex / texShape[1];
            int c = imod(flatIndex, texShape[1]);
            vec2 uv = (vec2(c, r) + halfCR) / vec2(texShape[1], texShape[0]);
            values = ${o.texture2D}(A, uv);

            if (offset == 0) {
              result[${l}] = values[0];
            } else if (offset == 1) {
              result[${l}] = values[1];
            } else if (offset == 2) {
              result[${l}] = values[2];
            } else {
              result[${l}] = values[3];
            }
          }
        }
        `}this.userCode=`
        ${this.enableShapeUniforms?mr():hr(e)}

        void main() {
          ivec3 coords = getOutputCoords();

          vec4 result = vec4(0.);
          int flatIndex, r, c, offset;
          ivec3 localCoords;
          vec2 uv;
          vec4 values;

          ${n}

          ${o.output} = ${s};
        }
    `}};function eu(t){let e=j(),r=`${e.version}
    precision highp float;
    ${e.attribute} vec3 clipSpacePos;
    ${e.attribute} vec2 uv;
    ${e.varyingVs} vec2 resultUV;

    void main() {
      gl_Position = vec4(clipSpacePos, 1);
      resultUV = uv;
    }`;return Cc(t,r)}function tu(t){let e=new Float32Array([-1,1,0,0,1,-1,-1,0,0,0,1,1,0,1,1,1,-1,0,1,0]);return Fc(t,e)}function ru(t){let e=new Uint16Array([0,1,2,2,1,3]);return _c(t,e)}function ao(t,e,r,o,n,s){Nc(e,r);let i=kc(t),a=t.TEXTURE_2D;return k(t,()=>t.bindTexture(a,i)),k(t,()=>t.texParameteri(a,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE)),k(t,()=>t.texParameteri(a,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)),k(t,()=>t.texParameteri(a,t.TEXTURE_MIN_FILTER,t.NEAREST)),k(t,()=>t.texParameteri(a,t.TEXTURE_MAG_FILTER,t.NEAREST)),b().getNumber("WEBGL_VERSION")===1?k(t,()=>t.texImage2D(a,0,o,e,r,0,n,s,null)):k(t,()=>t.texStorage2D(a,1,o,e,r)),k(t,()=>t.bindTexture(t.TEXTURE_2D,null)),{texture:i,texShape:[r,e]}}function ei(t){return t.internalFormatFloat}function ou(t,e,r,o){let[n,s]=Ot(e,r);return ao(t,n,s,ei(o),o.textureFormatFloat,t.FLOAT)}function ti(t){return t.internalFormatHalfFloat}function nu(t,e,r,o){let[n,s]=Ot(e,r);return ao(t,n,s,ti(o),o.textureFormatFloat,o.textureTypeHalfFloat)}function ri(t){return t.downloadTextureFormat}function su(t,e,r,o){let[n,s]=Ot(e,r);return ao(t,n,s,ri(o),t.RGBA,t.UNSIGNED_BYTE)}function oi(t){return t.internalFormatPackedFloat}function iu(t,e,r,o){let[n,s]=Xe(e,r);return ao(t,n,s,oi(o),t.RGBA,t.FLOAT)}function ni(t){return t.internalFormatPackedHalfFloat}function au(t,e,r,o){let[n,s]=Xe(e,r);return ao(t,n,s,ni(o),t.RGBA,o.textureTypeHalfFloat)}function lu(t,e,r){return k(t,()=>t.bindBuffer(t.ARRAY_BUFFER,r)),Ys(t,e,"clipSpacePos",r,3,20,0)&&Ys(t,e,"uv",r,2,20,12)}function cu(t,e,r,o,n,s){k(t,()=>t.bindTexture(t.TEXTURE_2D,e));let i,a,l;n instanceof Uint8Array?(i=new Uint8Array(r*o*4),a=t.UNSIGNED_BYTE,l=t.RGBA):(i=new Float32Array(r*o*4),a=t.FLOAT,l=s.internalFormatPackedFloat),i.set(n),b().getNumber("WEBGL_VERSION")===2?k(t,()=>t.texSubImage2D(t.TEXTURE_2D,0,0,0,r,o,t.RGBA,a,i)):k(t,()=>t.texImage2D(t.TEXTURE_2D,0,l,r,o,0,t.RGBA,a,i)),k(t,()=>t.bindTexture(t.TEXTURE_2D,null))}function uu(t,e,r){k(t,()=>t.bindTexture(t.TEXTURE_2D,e)),r.data instanceof Uint8Array?b().getNumber("WEBGL_VERSION")===2?k(t,()=>t.texSubImage2D(t.TEXTURE_2D,0,0,0,r.width,r.height,t.RGBA,t.UNSIGNED_BYTE,r.data)):k(t,()=>t.texImage2D(t.TEXTURE_2D,0,t.RGBA,r.width,r.height,0,t.RGBA,t.UNSIGNED_BYTE,r.data)):b().getNumber("WEBGL_VERSION")===2?k(t,()=>t.texSubImage2D(t.TEXTURE_2D,0,0,0,t.RGBA,t.UNSIGNED_BYTE,r)):k(t,()=>t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,r)),k(t,()=>t.bindTexture(t.TEXTURE_2D,null))}function pu(t,e,r,o){let n=t.createBuffer();k(t,()=>t.bindBuffer(t.PIXEL_PACK_BUFFER,n));let a=4*4*e*r;return k(t,()=>t.bufferData(t.PIXEL_PACK_BUFFER,a,t.STREAM_READ)),k(t,()=>t.readPixels(0,0,r,e,t.RGBA,t.FLOAT,0)),k(t,()=>t.bindBuffer(t.PIXEL_PACK_BUFFER,null)),n}function fu(t,e,r){let o=t,n=new Float32Array(r);return o.bindBuffer(o.PIXEL_PACK_BUFFER,e),o.getBufferSubData(o.PIXEL_PACK_BUFFER,0,n),o.bindBuffer(o.PIXEL_PACK_BUFFER,null),n}function hu(t,e,r,o){let[n,s]=Ot(e,r),i=4,a=new Uint8Array(vc(e*r,i));return k(t,()=>t.readPixels(0,0,n,s,o.downloadTextureFormat,t.UNSIGNED_BYTE,a)),new Float32Array(a.buffer)}function mu(t,e,r,o,n,s,i,a){let l=t,c=new Float32Array(Sc(s,i));return l.bindBuffer(l.PIXEL_PACK_BUFFER,e),l.getBufferSubData(l.PIXEL_PACK_BUFFER,0,c),l.bindBuffer(l.PIXEL_PACK_BUFFER,null),c}function du(t,e,r){let o=new Float32Array(e*r*4);return k(t,()=>t.readPixels(0,0,r,e,t.RGBA,t.FLOAT,o)),o}var Er=class{constructor(e){this.outputTexture=null,this.program=null,this.disposed=!1,this.itemsToPoll=[];let r=b().getNumber("WEBGL_VERSION");if(e!=null?(this.gl=e,Tc(r,e)):this.gl=ve(r),e=this.gl,b().getNumber("WEBGL_VERSION")===2){let s=e;this.createVertexArray=()=>k(s,()=>s.createVertexArray()),this.bindVertexArray=i=>k(s,()=>s.bindVertexArray(i)),this.deleteVertexArray=i=>k(s,()=>s.deleteVertexArray(i)),this.getVertexArray=()=>k(s,()=>s.getParameter(s.VERTEX_ARRAY_BINDING))}else if(e!=null){let s=e.getExtension("OES_vertex_array_object");if(s==null)throw new Error("All WebGL1 implementations are expected to offer OES_vertex_array_object.");this.createVertexArray=()=>k(e,()=>s.createVertexArrayOES()),this.bindVertexArray=i=>k(e,()=>s.bindVertexArrayOES(i)),this.deleteVertexArray=i=>k(e,()=>s.deleteVertexArrayOES(i)),this.getVertexArray=()=>k(e,()=>e.getParameter(s.VERTEX_ARRAY_BINDING_OES))}let o="WEBGL_color_buffer_float",n="EXT_color_buffer_half_float";if(this.parallelCompilationExtension=this.gl.getExtension("KHR_parallel_shader_compile"),b().getNumber("WEBGL_VERSION")===1){let s="OES_texture_float",i="OES_texture_half_float";if(this.textureFloatExtension=oo(this.gl,s),Re(this.gl,i))this.textureHalfFloatExtension=oo(this.gl,i);else if(b().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support half float textures, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.");if(this.colorBufferFloatExtension=this.gl.getExtension(o),Re(this.gl,n))this.colorBufferHalfFloatExtension=oo(this.gl,n);else if(b().get("WEBGL_FORCE_F16_TEXTURES"))throw new Error("GL context does not support color renderable half floats, yet the environment flag WEBGL_FORCE_F16_TEXTURES is set to true.")}else if(o="EXT_color_buffer_float",Re(this.gl,o))this.colorBufferFloatExtension=this.gl.getExtension(o);else if(Re(this.gl,n))this.colorBufferHalfFloatExtension=this.gl.getExtension(n);else throw new Error("GL context does not support color renderable floats");this.vertexBuffer=tu(this.gl),this.indexBuffer=ru(this.gl),this.framebuffer=Dc(this.gl),this.textureConfig=ro(this.gl,this.textureHalfFloatExtension)}get debug(){return b().getBool("DEBUG")}dispose(){if(this.disposed)return;this.program!=null&&console.warn("Disposing a GPGPUContext that still has a bound WebGLProgram. This is probably a resource leak, delete the program with GPGPUContext.deleteProgram before disposing."),this.outputTexture!=null&&console.warn("Disposing a GPGPUContext that still has a bound output matrix texture.  This is probably a resource leak, delete the output matrix texture with GPGPUContext.deleteMatrixTexture before disposing.");let e=this.gl;k(e,()=>e.finish()),k(e,()=>e.bindFramebuffer(e.FRAMEBUFFER,null)),k(e,()=>e.deleteFramebuffer(this.framebuffer)),k(e,()=>e.bindBuffer(e.ARRAY_BUFFER,null)),k(e,()=>e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,null)),k(e,()=>e.deleteBuffer(this.indexBuffer)),this.disposed=!0}createFloat32MatrixTexture(e,r){return this.throwIfDisposed(),ou(this.gl,e,r,this.textureConfig)}createFloat16MatrixTexture(e,r){return this.throwIfDisposed(),nu(this.gl,e,r,this.textureConfig)}createUnsignedBytesMatrixTexture(e,r){return this.throwIfDisposed(),su(this.gl,e,r,this.textureConfig)}uploadPixelDataToTexture(e,r){this.throwIfDisposed(),uu(this.gl,e,r)}uploadDenseMatrixToTexture(e,r,o,n){this.throwIfDisposed(),cu(this.gl,e,r,o,n,this.textureConfig)}createFloat16PackedMatrixTexture(e,r){return this.throwIfDisposed(),au(this.gl,e,r,this.textureConfig)}createPackedMatrixTexture(e,r){return this.throwIfDisposed(),iu(this.gl,e,r,this.textureConfig)}deleteMatrixTexture(e){this.throwIfDisposed(),this.outputTexture===e&&(Qs(this.gl,this.framebuffer),this.outputTexture=null),k(this.gl,()=>this.gl.deleteTexture(e))}downloadByteEncodedFloatMatrixFromOutputTexture(e,r,o){return this.downloadMatrixDriver(e,()=>hu(this.gl,r,o,this.textureConfig))}downloadPackedMatrixFromBuffer(e,r,o,n,s,i){return mu(this.gl,e,r,o,n,s,i,this.textureConfig)}downloadFloat32MatrixFromBuffer(e,r){return fu(this.gl,e,r)}createBufferFromTexture(e,r,o){this.bindTextureToFrameBuffer(e);let n=pu(this.gl,r,o,this.textureConfig);return this.unbindTextureToFrameBuffer(),n}createAndWaitForFence(){let e=this.createFence(this.gl);return this.pollFence(e)}createFence(e){let r,o;if(b().getBool("WEBGL_FENCE_API_ENABLED")){let n=e,s=n.fenceSync(n.SYNC_GPU_COMMANDS_COMPLETE,0);e.flush(),o=()=>{let i=n.clientWaitSync(s,0,0);return i===n.ALREADY_SIGNALED||i===n.CONDITION_SATISFIED},r=s}else b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")>0?(r=this.beginQuery(),this.endQuery(),o=()=>this.isQueryAvailable(r,b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))):o=()=>!0;return{query:r,isFencePassed:o}}downloadMatrixFromPackedTexture(e,r,o){return this.downloadMatrixDriver(e,()=>du(this.gl,r,o))}createProgram(e){this.throwIfDisposed();let r=this.gl;this.vertexShader==null&&(this.vertexShader=eu(r));let o=Rc(r);k(r,()=>r.attachShader(o,this.vertexShader)),k(r,()=>r.attachShader(o,e)),Ac(r,o);let n=Object.assign(o,{vao:this.createVertexArray()});return this.debug&&sn(r,n),n}buildVao(e){this.setProgram(e),this.bindVertexArray(e.vao);let r=this.gl;k(r,()=>r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,this.indexBuffer)),lu(r,e,this.vertexBuffer)}deleteProgram(e){this.throwIfDisposed(),e===this.program&&(this.program=null),e!=null&&(k(this.gl,()=>this.gl.deleteProgram(e)),this.deleteVertexArray(e.vao))}setProgram(e){this.throwIfDisposed(),this.program=e,this.program!=null&&this.debug&&sn(this.gl,this.program),k(this.gl,()=>this.gl.useProgram(e))}getUniformLocation(e,r,o=!0){return this.throwIfDisposed(),o?Oc(this.gl,e,r):Lc(this.gl,e,r)}getAttributeLocation(e,r){return this.throwIfDisposed(),k(this.gl,()=>this.gl.getAttribLocation(e,r))}getUniformLocationNoThrow(e,r){return this.throwIfDisposed(),this.gl.getUniformLocation(e,r)}setInputMatrixTexture(e,r,o){this.throwIfDisposed(),this.throwIfNoProgram(),Pc(this.gl,e,r,o)}setOutputMatrixTexture(e,r,o){this.setOutputMatrixTextureDriver(e,o,r)}setOutputPackedMatrixTexture(e,r,o){this.throwIfDisposed();let[n,s]=Xe(r,o);this.setOutputMatrixTextureDriver(e,n,s)}setOutputMatrixWriteRegion(e,r,o,n){this.setOutputMatrixWriteRegionDriver(o,e,n,r)}setOutputPackedMatrixWriteRegion(e,r,o,n){throw new Error("setOutputPackedMatrixWriteRegion not implemented.")}debugValidate(){this.program!=null&&sn(this.gl,this.program),no(this.gl)}executeProgram(){this.throwIfDisposed(),this.throwIfNoProgram();let e=this.gl;if(this.debug){let r=this.getVertexArray();console.assert(r===this.program.vao,"VAO changed between setProgram and executeProgram!"),this.debugValidate()}k(e,()=>e.drawElements(e.TRIANGLES,6,e.UNSIGNED_SHORT,0))}blockUntilAllProgramsCompleted(){this.throwIfDisposed(),k(this.gl,()=>this.gl.finish())}getQueryTimerExtension(){return this.disjointQueryTimerExtension==null&&(this.disjointQueryTimerExtension=oo(this.gl,b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2?"EXT_disjoint_timer_query_webgl2":"EXT_disjoint_timer_query")),this.disjointQueryTimerExtension}getQueryTimerExtensionWebGL2(){return this.getQueryTimerExtension()}getQueryTimerExtensionWebGL1(){return this.getQueryTimerExtension()}beginQuery(){if(b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){let o=this.gl,n=this.getQueryTimerExtensionWebGL2(),s=o.createQuery();return o.beginQuery(n.TIME_ELAPSED_EXT,s),s}let e=this.getQueryTimerExtensionWebGL1(),r=e.createQueryEXT();return e.beginQueryEXT(e.TIME_ELAPSED_EXT,r),r}endQuery(){if(b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION")===2){let r=this.gl,o=this.getQueryTimerExtensionWebGL2();r.endQuery(o.TIME_ELAPSED_EXT);return}let e=this.getQueryTimerExtensionWebGL1();e.endQueryEXT(e.TIME_ELAPSED_EXT)}async waitForQueryAndGetTime(e){return await y.repeatedTry(()=>this.disposed||this.isQueryAvailable(e,b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))),this.getQueryTime(e,b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_VERSION"))}getQueryTime(e,r){if(r===0)return null;if(r===2){let o=this.gl;return o.getQueryParameter(e,o.QUERY_RESULT)/1e6}else{let o=this.getQueryTimerExtensionWebGL1();return o.getQueryObjectEXT(e,o.QUERY_RESULT_EXT)/1e6}}isQueryAvailable(e,r){if(r===0)return!0;if(r===2){let o=this.gl,n=this.getQueryTimerExtensionWebGL2(),s=o.getQueryParameter(e,o.QUERY_RESULT_AVAILABLE);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(n.GPU_DISJOINT_EXT)),s&&!this.disjoint}else{let o=this.getQueryTimerExtensionWebGL1(),n=o.getQueryObjectEXT(e,o.QUERY_RESULT_AVAILABLE_EXT);return this.disjoint==null&&(this.disjoint=this.gl.getParameter(o.GPU_DISJOINT_EXT)),n&&!this.disjoint}}pollFence(e){return new Promise(r=>{this.addItemToPoll(()=>e.isFencePassed(),()=>r())})}pollItems(){let e=Gg(this.itemsToPoll.map(r=>r.isDoneFn));for(let r=0;r<=e;++r){let{resolveFn:o}=this.itemsToPoll[r];o()}this.itemsToPoll=this.itemsToPoll.slice(e+1)}addItemToPoll(e,r){if(this.itemsToPoll.push({isDoneFn:e,resolveFn:r}),this.itemsToPoll.length>1)return;let o;"setTimeoutCustom"in b().platform&&(o=b().platform.setTimeoutCustom.bind(b().platform)),y.repeatedTry(()=>(this.pollItems(),this.itemsToPoll.length===0),()=>0,null,o)}bindTextureToFrameBuffer(e){this.throwIfDisposed(),an(this.gl,e,this.framebuffer),this.debug&&no(this.gl)}unbindTextureToFrameBuffer(){this.outputTexture!=null?(an(this.gl,this.outputTexture,this.framebuffer),this.debug&&no(this.gl)):Qs(this.gl,this.framebuffer)}downloadMatrixDriver(e,r){this.bindTextureToFrameBuffer(e);let o=r();return this.unbindTextureToFrameBuffer(),o}setOutputMatrixTextureDriver(e,r,o){this.throwIfDisposed();let n=this.gl;an(n,e,this.framebuffer),this.debug&&no(n),this.outputTexture=e,k(n,()=>n.viewport(0,0,r,o)),k(n,()=>n.scissor(0,0,r,o))}setOutputMatrixWriteRegionDriver(e,r,o,n){this.throwIfDisposed(),k(this.gl,()=>this.gl.scissor(e,r,o,n))}throwIfDisposed(){if(this.disposed)throw new Error("Attempted to use disposed GPGPUContext.")}throwIfNoProgram(){if(this.program==null)throw new Error("No GPU program is currently set.")}};function Gg(t){let e=0;for(;e<t.length&&t[e]();++e);return e-1}var Ai={};it(Ai,{addImpl:()=>ai,bincountImpl:()=>wu,bincountReduceImpl:()=>yu,bitwiseAndImpl:()=>li,castImpl:()=>ii,ceilImpl:()=>ci,concatImpl:()=>Eu,equalImpl:()=>ui,expImpl:()=>pi,expm1Impl:()=>fi,floorDivImpl:()=>mi,floorImpl:()=>hi,gatherNdImpl:()=>bu,gatherV2Impl:()=>Tu,greaterEqualImpl:()=>gi,greaterImpl:()=>di,lessEqualImpl:()=>wi,lessImpl:()=>xi,linSpaceImpl:()=>vu,logImpl:()=>yi,maxImpl:()=>Su,maximumImpl:()=>Ei,minimumImpl:()=>bi,multiplyImpl:()=>co,negImpl:()=>Iu,notEqualImpl:()=>Ti,prodImpl:()=>$u,raggedGatherImpl:()=>Au,raggedRangeImpl:()=>_u,raggedTensorToTensorImpl:()=>Du,rangeImpl:()=>Ou,rsqrtImpl:()=>Si,scatterImpl:()=>Lu,sigmoidImpl:()=>Pu,simpleAbsImpl:()=>gu,sliceImpl:()=>Bu,sparseFillEmptyRowsImpl:()=>Mu,sparseReshapeImpl:()=>Uu,sparseSegmentReductionImpl:()=>Gu,sqrtImpl:()=>Wu,squaredDifferenceImpl:()=>Ii,staticRegexReplaceImpl:()=>Ci,stridedSliceImpl:()=>Vu,stringNGramsImpl:()=>zu,stringSplitImpl:()=>Hu,stringToHashBucketFastImpl:()=>qu,subImpl:()=>Ri,tileImpl:()=>Xu,topKImpl:()=>ju,transposeImpl:()=>Cu,uniqueImpl:()=>Yu});function gn(t,e){Array.isArray(t)||(t=[t]),t.forEach(r=>{r!=null&&y.assert(r.dtype!=="complex64",()=>`${e} does not support complex64 tensors in the CPU backend.`)})}function gu(t){let e=new Float32Array(t.length);for(let r=0;r<t.length;++r)e[r]=Math.abs(t[r]);return e}function z(t){return(e,r,o,n,s)=>{let i=C.assertAndGetBroadcastShape(e,r),a=i.length,l=y.computeStrides(i),c=y.sizeFromShape(i),u=y.getTypedArrayFromDType(s,c),p=e.length,f=r.length,h=y.computeStrides(e),m=y.computeStrides(r),x=C.getBroadcastDims(e,i),d=C.getBroadcastDims(r,i);if(x.length+d.length===0)for(let g=0;g<u.length;++g)u[g]=t(o[g%o.length],n[g%n.length]);else for(let g=0;g<u.length;++g){let w=y.indexToLoc(g,a,l),E=w.slice(-p);x.forEach(R=>E[R]=0);let T=y.locToIndex(E,p,h),I=w.slice(-f);d.forEach(R=>I[R]=0);let $=y.locToIndex(I,f,m);u[g]=t(o[T],n[$])}return[u,i]}}function br(t){let{inputs:e,backend:r}=t,{real:o,imag:n}=e,s=r.data.get(o.dataId).values,i=r.data.get(n.dataId).values,a=r.makeTensorInfo(o.shape,"complex64"),l=r.data.get(a.dataId);return l.complexTensorInfos={real:r.makeTensorInfo(o.shape,"float32",s),imag:r.makeTensorInfo(n.shape,"float32",i)},a}function xn(t,e,r="float32"){if(r==="complex64"){let n=xn(t,e,"float32"),s=xn(t,e,"float32");return br({inputs:{real:n,imag:s},backend:t})}let o=y.makeZerosTypedArray(y.sizeFromShape(e),r);return t.makeTensorInfo(e,r,o)}function si(t){let{inputs:e,backend:r}=t,{x:o}=e;return r.incRef(o.dataId),{dataId:o.dataId,shape:o.shape,dtype:o.dtype}}function xu(t){let{inputs:e,backend:r}=t,{input:o}=e,n=r.data.get(o.dataId).complexTensorInfos.real,s=r.data.get(n.dataId).values;return r.makeTensorInfo(n.shape,n.dtype,s)}function ii(t,e,r,o){if(o==="int32"){let n=Int32Array.from(t);return[e,"int32",n]}if(o==="bool"){let n=y.toTypedArray([0],r),[s,i]=z((a,l)=>a!==l?1:0)(e,[],t,n,"bool");return[i,"bool",s]}throw new Error(`Error in Cast: failed to cast ${r} to ${o}`)}function lo(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{dtype:s}=o;if(s==="complex64"){if(n.dtype==="complex64")return si({inputs:{x:n},backend:r});let u=xn(r,n.shape,n.dtype),p=lo({inputs:{x:n},backend:r,attrs:{dtype:"float32"}}),f=br({inputs:{real:p,imag:u},backend:r});return r.disposeIntermediateTensorInfo(u),r.disposeIntermediateTensorInfo(p),f}if(n.dtype==="complex64"){let u=xu({inputs:{input:n},backend:r}),p=lo({inputs:{x:u},backend:r,attrs:{dtype:s}});return r.disposeIntermediateTensorInfo(u),p}if(!y.hasEncodingLoss(n.dtype,s)){let u=si({inputs:{x:n},backend:r});return{dataId:u.dataId,shape:u.shape,dtype:s}}let i=r.data.get(n.dataId).values,[a,l,c]=ii(i,n.shape,n.dtype,s);return r.makeTensorInfo(a,l,c)}function q(t,e,r,o){return r==null?({inputs:n,backend:s})=>{let{a:i,b:a}=n,l=s;gn([i,a],t);let c=l.data.get(i.dataId).values,u=l.data.get(a.dataId).values,p=i.dtype==="string"?C.fromUint8ToStringArray(c):c,f=i.dtype==="string"?C.fromUint8ToStringArray(u):u,h=o||i.dtype,[m,x]=e(i.shape,a.shape,p,f,h);return l.makeTensorInfo(x,h,m)}:({inputs:n,backend:s})=>{let{a:i,b:a}=n,l=s;if(i.dtype==="complex64"||a.dtype==="complex64"){let c=lo({inputs:{x:i},backend:l,attrs:{dtype:"complex64"}}),u=l.data.get(c.dataId),p=u.complexTensorInfos.real,f=u.complexTensorInfos.imag,h=l.data.get(p.dataId).values,m=l.data.get(f.dataId).values,x=lo({inputs:{x:a},backend:l,attrs:{dtype:"complex64"}}),d=l.data.get(x.dataId),g=d.complexTensorInfos.real,w=d.complexTensorInfos.imag,E=l.data.get(g.dataId).values,T=l.data.get(w.dataId).values,[I,$,R]=r(i.shape,a.shape,h,m,E,T),A=l.makeTensorInfo(R,"float32",I),D=l.makeTensorInfo(R,"float32",$),L=br({inputs:{real:A,imag:D},backend:l});return l.disposeIntermediateTensorInfo(c),l.disposeIntermediateTensorInfo(x),l.disposeIntermediateTensorInfo(A),l.disposeIntermediateTensorInfo(D),L}else{let c=l.data.get(i.dataId).values,u=l.data.get(a.dataId).values,p=o||i.dtype,[f,h]=e(i.shape,a.shape,c,u,p);return l.makeTensorInfo(h,p,f)}}}function Tr(t){return(e,r,o,n,s,i)=>{let a=C.assertAndGetBroadcastShape(e,r),l=y.sizeFromShape(a),c=a.length,u=y.computeStrides(a),p=y.getTypedArrayFromDType("float32",l),f=y.getTypedArrayFromDType("float32",l),h=C.getBroadcastDims(e,a),m=C.getBroadcastDims(r,a),x=C.mergeRealAndImagArrays(o,n),d=C.mergeRealAndImagArrays(s,i),g=e.length,w=y.computeStrides(e),E=r.length,T=y.computeStrides(r);if(h.length+m.length===0)for(let I=0;I<p.length;I++){let $=I%x.length,R=I%d.length,A=t(x[$*2],x[$*2+1],d[R*2],d[R*2+1]);p[I]=A.real,f[I]=A.imag}else for(let I=0;I<p.length;I++){let $=y.indexToLoc(I,c,u),R=$.slice(-g);h.forEach(X=>R[X]=0);let A=y.locToIndex(R,g,w),D=$.slice(-E);m.forEach(X=>D[X]=0);let L=y.locToIndex(D,E,T),M=t(x[A*2],x[A*2+1],d[L*2],d[L*2+1]);p[I]=M.real,f[I]=M.imag}return[p,f,a]}}var ai=z(((t,e)=>t+e)),Vg=Tr(((t,e,r,o)=>({real:t+r,imag:e+o}))),G2=q("Add",ai,Vg);function wu(t,e,r,o,n){let s=y.sizeFromShape(o),i=y.makeZerosTypedArray(n,r);for(let a=0;a<t.length;a++){let l=t[a];if(l<0)throw new Error("Input x must be non-negative!");l>=n||(s>0?i[l]+=e[a]:i[l]+=1)}return i}function yu(t,e,r,o=!1){let n=t.shape[0],s=t.shape[1],i=H([n,r],e.dtype);for(let a=0;a<n;a++)for(let l=0;l<s;l++){let c=t.get(a,l);if(c<0)throw new Error("Input x must be non-negative!");c>=r||(o?i.set(1,a,c):e.size>0?i.set(i.get(a,c)+e.get(a,l),a,c):i.set(i.get(a,c)+1,a,c))}return i}var li=z(((t,e)=>t&e)),K2=q(ji,li);function ee(t){return(e,r,o)=>{let n=y.getArrayFromDType(r,e.length);for(let s=0;s<e.length;++s)n[s]=t(e[s],o);return n}}function wn(t,e,r){let o=ee(e);return me(t,o,r)}function me(t,e,r){return({inputs:o,attrs:n,backend:s})=>{let{x:i}=o;gn(i,t);let a=s,l=a.data.get(i.dataId).values,c;if(i.dtype==="string"){if(!Array.isArray(l))throw new Error("String tensor's value was not an instance of Array");c=C.fromUint8ToStringArray(l)}else c=l;let u=r||i.dtype,p=e(c,u,n);return a.makeTensorInfo(i.shape,u,p)}}var ci=ee(t=>Math.ceil(t)),s$=me(Yi,ci);function Eu(t,e,r,o){let n=y.getArrayFromDType(r,y.sizeFromShape(e));if(o&&r!=="string"){let s=0;t.forEach(i=>{let a=y.sizeFromShape(i.shape);n.set(i.vals,s),s+=a})}else{let s=0;t.forEach(i=>{let a=r==="string"?C.fromUint8ToStringArray(i.vals):i.vals,l=0;for(let c=0;c<i.shape[0];++c){let u=c*e[1]+s;for(let p=0;p<i.shape[1];++p)n[u+p]=a[l++]}s+=i.shape[1]})}return n}var ui=z((t,e)=>t===e?1:0),f$=q(sa,ui,null,"bool");var pi=ee(t=>Math.exp(t)),x$=me("Exp",pi,"float32");var fi=ee(t=>Math.expm1(t)),T$=me(ia,fi);var hi=ee(t=>Math.floor(t)),$$=me(la,hi);var mi=z((t,e)=>Math.floor(t/e)),k$=q(vo,mi,null,"int32");function bu(t,e,r,o,n,s,i,a,l){let c=H([o,s],r);for(let u=0;u<o;u++){let p=[],f=0;for(let h=0;h<n;h++){let m=t[u*n+h];f+=m*i[h],p.push(m)}if(f<0||f>=l/s)throw new Error(`Invalid indices: ${p} does not index into ${a}`);for(let h=0;h<s;h++)c.values[u*s+h]=e.get(...e.indexToLoc(f*s+h))}return c}function Tu(t,e,r){let o=H(r,t.dtype);for(let n=0;n<o.size;++n){let i=o.indexToLoc(n).slice(),a=i[0],l=i[2],c=e.locToIndex([a,l]);i[2]=e.values[c];let u=t.locToIndex(i);0<=u&&u<t.values.length&&(o.values[n]=t.values[u])}return o}var di=z((t,e)=>t>e?1:0),G$=q(ca,di,null,"bool");var gi=z((t,e)=>t>=e?1:0),q$=q(ua,gi,null,"bool");var xi=z((t,e)=>t<e?1:0),Q$=q(pa,xi,null,"bool");var wi=z((t,e)=>t<=e?1:0),rR=q(fa,wi,null,"bool");function vu(t,e,r){let o=(e-t)/(r-1),n=y.makeZerosTypedArray(r,"float32");n[0]=t;for(let s=1;s<n.length;s++)n[s]=n[s-1]+o;return n}var yi=ee(t=>Math.log(t)),cR=me("Log",yi);function Su(t,e,r,o){let n=y.getTypedArrayFromDType(o,y.sizeFromShape(r));for(let s=0;s<n.length;++s){let i=s*e,a=t[i];for(let l=0;l<e;++l){let c=t[i+l];(Number.isNaN(c)||c>a)&&(a=c)}n[s]=a}return n}var Ei=z(((t,e)=>Math.max(t,e))),gR=q(So,Ei);var bi=z(((t,e)=>Math.min(t,e))),bR=q(ha,bi);var co=z(((t,e)=>t*e)),qg=Tr(((t,e,r,o)=>({real:t*r-e*o,imag:t*o+e*r}))),CR=q(Qt,co,qg);function Iu(t,e,r){let o=y.createScalarValue(-1,r);return co([],e,o,t,r)}var Ti=z(((t,e)=>t!==e?1:0)),OR=q(rs,Ti,null,"bool");function Cu(t,e,r,o,n){let s=e.length,i=y.sizeFromShape(e),a=y.computeStrides(e),l=y.computeStrides(n),c=y.getTypedArrayFromDType(r,y.sizeFromShape(n));for(let u=0;u<i;++u){let p=y.indexToLoc(u,s,a),f=new Array(p.length);for(let m=0;m<f.length;m++)f[m]=p[o[m]];let h=y.locToIndex(f,s,l);c[h]=t[u]}return c}function $u(t,e,r,o){let[n,s]=C.computeOutAndReduceShapes(t,o),i=Ce(e,"int32"),a=y.makeZerosTypedArray(y.sizeFromShape(n),i),l=y.sizeFromShape(s);for(let c=0;c<a.length;++c){let u=c*l,p=1;for(let f=0;f<l;++f)p*=r[u+f];a[c]=p}return{outVals:a,outShape:n,outDtype:i}}function Xg(t,e,r){t.forEach((o,n)=>{if(o<0||o>=r){let s=y.indexToLoc(n,e.length,y.computeStrides(e)).join(",");throw new Error(`indices[${s}] = ${o} is not in [0, ${r})`)}})}function Kg(t,e){for(let r=0;r<t.length;++r){let o=t[r],n=r===t.length-1?e:t[r+1].length;if(o.length===0)throw new Error("Ragged splits may not be empty");if(o[0]<0)throw new Error("Ragged splits must be non-negative");if(o[o.length-1]>n)throw new Error("Ragged splits must not point past values");for(let s=1;s<o.length;++s)if(o[s-1]>o[s])throw new Error("Ragged splits must be sorted in ascending order")}}function jg(t,e,r,o){let n=[],s=0,i=e.length-1+r.length,a=new Array(i).fill(null).map(()=>[0]);Kg(r,o);let l=1;for(let c=0;c<e.length-1;++c){l*=e[c];let u=e[c+1];for(let p=1;p<l+1;++p)a[c].push(p*u)}for(let c=0;c<t.length;++c){let u=t[c],p=t[c]+1;for(let f=0;f<r.length;++f){let h=r[f],m=f+e.length-1;if(m>=0){let x=a[m],d=x[x.length-1]-h[u];for(let g=u;g<p;++g)a[m].push(h[g+1]+d)}u=h[u],p=h[p]}p!==u&&(n.push([u,p]),s+=p-u)}return{outSplits:a,valueSlices:n,numValues:s}}function Yg(t){let e=[];for(let r=0;r<t.length;++r){let o=t[r].length,n=y.getArrayFromDType("int32",o);e.push(n),t[r].forEach((s,i)=>n[i]=s)}return e}function Ru(t,e){let r=t.slice(0,e);for(;r.length<e;)r.push(1);for(let o=e;o<t.length;o++)r[e-1]*=t[o];return r}function Qg(t,e,r,o,n,s){let i=Ru(e,2)[1],a=Ru(s,2)[1],l=0;for(let c of r)for(let u=c[0];u<c[1];++u){for(let p=0;p<o;++p)n[l*a+p]=t[u*i+p];++l}}function Zg(t,e,r,o,n){let s=e.slice();s[0]=n;let i=y.getArrayFromDType(r,y.sizeFromShape(s)),a=t.length,l=a===0?0:a/e[0];return Qg(t,e,o,l,i,s),[i,s]}function Au(t,e,r,o,n,s,i,a){if(t.length===0)throw new Error("paramsNestedSplits must be non empty");if(e[0].length===0)throw new Error("Split tensors must not be scalars");let l=e[0][0]-1;if(Xg(s,i,l),o.length===0)throw new Error("params.rank must be nonzero");let c=o[0],{outSplits:u,valueSlices:p,numValues:f}=jg(s,i,t,c),h=Yg(u),m=Zg(r,o,n,p,f);return[h,m[0],m[1]]}var Fu=2147483647;function _u(t,e,r,o,n,s,i){if(e.length>1)throw new Error("starts must be a scalar or vector");if(n.length>1)throw new Error("limits must be a scalar or vector");if(i.length>1)throw new Error("deltas must be a scalar or vector");let a=e.length===0,l=n.length===0,c=i.length===0,u=[];a||u.push(e[0]),l||u.push(n[0]),c||u.push(i[0]);for(let d=1;d<u.length;++d)if(u[d]!==u[d-1])throw new Error("starts, limits, and deltas must have the same shape");let p=u.length===0?1:u[0],f=y.getArrayFromDType("int32",p+1);f[0]=0;for(let d=0;d<p;++d){let g=a?t[0]:t[d],w=l?o[0]:o[d],E=c?s[0]:s[d];if(E===0)throw new Error("Requires delta != 0");let T;if(E>0&&w<g||E<0&&w>g)T=0;else if(T=Math.ceil(Math.abs((w-g)/E)),T>Fu)throw new Error(`Requires ((limit - start) / delta) <= ${Fu}`);f[d+1]=f[d]+T}let h=f[p],m=y.getArrayFromDType(r,h),x=0;for(let d=0;d<p;++d){let g=f[d+1]-f[d],w=a?t[0]:t[d],E=c?s[0]:s[d];for(let T=0;T<g;++T)m[x++]=w,w+=E}return[f,m]}var Ne=C.RowPartitionType,vi=class t{constructor(e,r,o,n,s,i,a,l,c,u){this.shape=e,this.shapeShape=r,this.values=o,this.valuesShape=n,this.valuesDType=s,this.defaultValue=i,this.defaultValueShape=a,this.rowPartitionValues=l,this.rowPartitionValuesShapes=c,this.rowPartitionTypes=C.getRowPartitionTypesHelper(u),this.raggedRank=C.getRaggedRank(this.rowPartitionTypes)}getRowPartitionTypeByDimension(e){return this.rowPartitionTypes[0]===Ne.FIRST_DIM_SIZE?this.rowPartitionTypes[e+1]:this.rowPartitionTypes[e]}getRowPartitionTensor(e){return this.rowPartitionTypes[0]===Ne.FIRST_DIM_SIZE?this.rowPartitionValues[e+1]:this.rowPartitionValues[e]}getMaxWidth(e){let r=this.getRowPartitionTensor(e-1);switch(this.getRowPartitionTypeByDimension(e-1)){case Ne.VALUE_ROWIDS:return t.getMaxWidthValueRowID(r);case Ne.ROW_SPLITS:return t.getMaxWidthRowSplit(r);default:throw new Error(`Cannot handle partition type ${Ne[this.getRowPartitionTypeByDimension(e-1)]}`)}}static getMaxWidthRowSplit(e){let r=e.length;if(r===0||r===1)return 0;let o=0;for(let n=0;n<r-1;++n){let s=e[n+1]-e[n];s>o&&(o=s)}return o}static getMaxWidthValueRowID(e){let r=e.length;if(r===0)return 0;let o=0,n=e[0],s=0;for(let i=1;i<r;++i){let a=e[i];a!==n&&(n=a,s=Math.max(i-o,s),o=i)}return Math.max(r-o,s)}tensorShapeFromTensor(e,r,o=!0){if(r.length===0){if(e[0]===-1)return[];throw new Error("The only valid scalar shape tensor is the fully unknown shape specified as -1.")}return Nu(e,o)}calculateOutputSize(e){let r=this.valuesShape,o=this.defaultValueShape;C.validateDefaultValueShape(o,r);let n=this.tensorShapeFromTensor(this.shape,this.shapeShape),i=C.combineRaggedTensorToTensorShapes(this.raggedRank,n,r);i[0]<0&&(i[0]=e);for(let a=1;a<=this.raggedRank;++a)i[a]<0&&(i[a]=this.getMaxWidth(a));return i}calculateFirstParentOutputIndex(e,r,o){let n=Math.min(e,o),s=[],i=0;for(let a=0;a<n;++a,i+=r)s.push(i);for(let a=n;a<e;++a)s.push(-1);return y.assert(s.length===e,()=>"Final length of result must be equal to firstDimension."),s}calculateOutputIndexRowSplit(e,r,o,n){let s=e.length,i=[];for(let a=0;a<s-1;++a){let l=e[a+1]-e[a],c=Math.min(n,l),u=r[a];u===-1&&(c=0);for(let p=0;p<c;++p)i.push(u),u+=o;for(let p=0;p<l-c;++p)i.push(-1)}if(s>0&&i.length!==e[s-1])throw new Error("Invalid row split size.");return i}calculateOutputIndexValueRowID(e,r,o,n){let s=e.length,i=[];if(s===0)return[];let a=0,l=e[0];if(l>=r.length)throw new Error(`Got currentValueRowId=${l}, which is not less than ${r.length}`);let c=r[l];i.push(c);for(let u=1;u<s;++u){let p=e[u];if(p===l)c>=0&&(++a,a<n?c+=o:c=-1);else{if(a=0,l=p,p>=r.length)throw new Error(`Got nextValueRowId=${p} which is not less than ${r.length}`);c=r[p]}i.push(c)}if(i.length!==e.length)throw new Error("Invalid row ids.");return i}calculateOutputIndex(e,r,o,n){let s=this.getRowPartitionTensor(e),i=this.getRowPartitionTypeByDimension(e);switch(i){case Ne.VALUE_ROWIDS:return this.calculateOutputIndexValueRowID(s,r,o,n);case Ne.ROW_SPLITS:if(s.length-1>r.length)throw new Error(`Row partition size is greater than output size: ${s.length-1} > ${r.length}`);return this.calculateOutputIndexRowSplit(s,r,o,n);default:throw new Error(`Unsupported partition type: ${Ne[i]}`)}}getFirstDimensionSize(){let e=this.rowPartitionValues[0];if(this.rowPartitionTypes.length===0)throw new Error("No row_partition_types given.");let r=this.rowPartitionTypes[0];switch(r){case Ne.FIRST_DIM_SIZE:return e[0];case Ne.VALUE_ROWIDS:throw new Error("Cannot handle VALUE_ROWIDS in first dimension.");case Ne.ROW_SPLITS:return this.rowPartitionValuesShapes[0][0]-1;default:throw new Error(`Cannot handle type ${Ne[r]}`)}}compute(){if(this.rowPartitionValues[0].length<=0)throw new Error("Invalid first partition input. Tensor requires at least one element.");let r=this.getFirstDimensionSize(),o=this.calculateOutputSize(r),n=new Array(this.raggedRank+1);n[n.length-1]=1;for(let l=n.length-2;l>=0;--l)n[l]=n[l+1]*o[l+1];let s=Nu(o,!1),i=y.getArrayFromDType(this.valuesDType,y.sizeFromShape(s));if(n[0]*o[0]>0){let l=this.calculateFirstParentOutputIndex(r,n[0],o[0]);for(let c=1;c<=this.raggedRank;++c)l=this.calculateOutputIndex(c-1,l,n[c],o[c]);this.setOutput(this.raggedRank,l,i,s)}return[s,i]}setOutput(e,r,o,n){if(o.length===0)return;let s=this.values,i=o,a=n.slice();a=a.slice(e+1);let l=y.sizeFromShape(a),c=r.length,u=this.defaultValue;if(u.length!==l&&u.length!==1){let m=this.defaultValueShape;W(()=>{let x=U(u,m);u=Ps(x,a).dataSync()})}let p=0,f=0,h=0;for(let m=0;m<=c;++m){let x=m<c?r[m]:-1;if(x===h){++h;continue}if(f<h){let d=s.subarray(p*l),g=i.subarray(f*l),w=(h-f)*l;ku(g,d,w)}if(m>=c){let d=o.length;x=Math.floor(d/l)}if(x>h)if(this.defaultValue.length===1)i.subarray(h*l,x*l).fill(this.defaultValue[0]),h=x;else for(;x>h;){let d=i.slice(h*l);ku(d,u,l),++h}x<0?(p=m+1,f=h):(p=m,f=h,h=f+1)}}};function ku(t,e,r){for(let o=0;o<r;o++)t[o]=e[o]}function Nu(t,e){let r=[];for(let o of t){if(o<0){if(!e)throw new Error(`Dimension ${o} must be >= 0`);if(o<-1)throw new Error(`Dimension ${o} must be >= -1`);o=-1}r.push(o)}return r}function Du(t,e,r,o,n,s,i,a,l,c){return new vi(t,e,r,o,n,s,i,a,l,c).compute()}function Ou(t,e,r,o){let n=t===e,s=t<e&&r<0,i=e<t&&r>1;if(n||s||i)return y.makeZerosTypedArray(0,o);let a=Math.abs(Math.ceil((e-t)/r)),l=y.makeZerosTypedArray(a,o);e<t&&r===1&&(r=-1),l[0]=t;for(let c=1;c<l.length;c++)l[c]=l[c-1]+r;return l}var Si=ee(t=>1/Math.sqrt(t)),JR=me(xa,Si);function Lu(t,e,r,o,n,s,i,a,l,c){let u=[o/n,n],p=t.values,f=e.values;if(o===0)return H(r,e.dtype);let h=l instanceof Ve?l:H(u,e.dtype);typeof l=="string"||typeof l=="number"?h.values.fill(l):typeof l=="boolean"&&h.values.fill(+l);for(let m=0;m<s;m++){let x=[],d=0;for(let g=0;g<i;g++){let w=p[m*i+g];x.push(w),d+=w*a[g]}if(d<0||d>=o/n)throw new Error(`Invalid indices: ${x} does not index into ${r}`);for(let g=0;g<n;g++)c?h.values[d*n+g]+=f[m*n+g]:h.values[d*n+g]=e.rank===0?f[0]:f[m*n+g]}return h}var Pu=ee(t=>1/(1+Math.exp(-t))),iA=wn(Ro,t=>1/(1+Math.exp(-t)));function Bu(t,e,r,o,n){let s=Ft.isSliceContinous(o,e,r),i=y.sizeFromShape(r),a=y.computeStrides(o);if(s){let p=Ft.computeFlatOffset(e,a);return n==="string"?t.slice(p,p+i):t.subarray(p,p+i)}let l=n==="string"?C.fromUint8ToStringArray(t):t,c=H(o,n,l),u=H(r,n);for(let p=0;p<u.size;++p){let f=u.indexToLoc(p),h=f.map((m,x)=>m+e[x]);u.set(c.get(...h),...f)}return n==="string"?C.fromStringArrayToUint8(u.values):u.values}function Mu(t,e,r,o,n,s,i){let a=e[0],l=s[0],c=new Array(l),u=new Array(a),p=e[1];if(l===0){if(a!==0)throw new Error(C.getSparseFillEmptyRowsIndicesDenseShapeMismatch(a));let d=y.getArrayFromDType(r,0),g=y.getArrayFromDType(n,0);return[d,[0,p],g,c,u]}let f=!0,h=0,m=new Array(l).fill(0);for(let d=0;d<a;++d){let g=t[d*p];if(g<0)throw new Error(C.getSparseFillEmptyRowsNegativeIndexErrorMessage(d,g));if(g>=l)throw new Error(C.getSparseFillEmptyRowsOutOfRangeIndexErrorMessage(d,g,l));++m[g],f=f&&g>=h,h=g}let x=!0;for(let d=0;d<l;++d){let g=m[d]===0;c[d]=g,x=x&&!g,m[d]=Math.max(m[d],1),d>0&&(m[d]+=m[d-1])}if(x&&f){let d=t,g=o;for(let w=0;w<a;++w)u[w]=w;return[d,[a,p],g,c,u]}else{let d=m[l-1],g=y.getArrayFromDType(r,d*p),w=y.getArrayFromDType(n,d),E=new Array(l).fill(0);for(let T=0;T<a;++T){let I=t[T*p],$=E[I],R=(I===0?0:m[I-1])+$;E[I]++;for(let A=0;A<p;++A)g[R*p+A]=t[T*p+A];w[R]=o[T],u[T]=R}for(let T=0;T<l;++T)if(E[T]===0){let $=T===0?0:m[T-1];g[$*p+0]=T;for(let R=1;R<p;++R)g[$*p+R]=0;w[$]=i}return[g,[d,p],w,c,u]}}function Uu(t,e,r,o,n){let s=y.sizeFromShape(o),i=e[0],a=n.length,l=[],c=1,u=-1;for(let d=0;d<a;++d){let g=n[d];if(g===-1){if(u!==-1)throw new Error(C.getSparseReshapeMultipleNegativeOneOutputDimErrorMessage(u,d));u=d,l.push(1)}else{if(g<0)throw new Error(C.getSparseReshapeNegativeOutputDimErrorMessage(d,g));c*=g,l.push(g)}}if(u!==-1){if(c<=0)throw new Error(C.getSparseReshapeEmptyTensorZeroOutputDimErrorMessage());let d=Math.trunc(s/c);if(c*d!==s)throw new Error(C.getSparseReshapeInputOutputMultipleErrorMessage(o,l));l[u]=d}if(y.sizeFromShape(l)!==s)throw new Error(C.getSparseReshapeInputOutputMismatchErrorMessage(o,l));let f=o.length,h=[];if(f>0){h[f-1]=1;for(let d=f-2;d>=0;--d)h[d]=h[d+1]*o[d+1]}let m=[];if(a>0){m[a-1]=1;for(let d=a-2;d>=0;--d)m[d]=m[d+1]*l[d+1]}let x=y.getArrayFromDType(r,i*a);for(let d=0;d<i;++d){let g=0;for(let w=0;w<f;++w)g+=t[d*f+w]*h[w];for(let w=0;w<a;++w)x[d*a+w]=Math.trunc(g/m[w]),g%=m[w]}return[x,[i,a],l]}function Gu(t,e,r,o,n,s=!1,i=0){let a=o.length,l=[e[0],t.length/e[0]],c=l[1],p=a>0?n[a-1]+1:0;if(p<0)throw new Error(C.getSparseSegmentReductionNegativeSegmentIdsErrorMessage());let f=e.slice();f[0]=p;let h=f.reduce((E,T)=>E*T,1),m=y.getArrayFromDType(r,h);if(a===0)return p>0&&m.fill(i),[m,f];if(p<=0)throw new Error(C.getSparseSegmentReductionNegativeSegmentIdsErrorMessage());let x=0,d=1,g=0,w=n[x];for(;;){let E=0;if(d<a){if(E=n[d],w===E){++d;continue}if(w>=E)throw new Error(C.getSparseSegmentReductionNonIncreasingSegmentIdsErrorMessage())}if(w<0||w>=p)throw new Error(C.getSparseSegmentReductionSegmentIdOutOfRangeErrorMessage(w,p));w>g&&m.fill(i,g*c,w*c);for(let T=x;T<d;++T){let I=o[T];if(I<0||I>=l[0])throw new Error(C.getSparseSegmentReductionIndicesOutOfRangeErrorMessage(T,o[T],l[0]));for(let $=0;$<c;$++)m[w*c+$]+=t[I*c+$]}if(s)for(let T=0;T<c;T++)m[w*c+T]/=d-x;if(x=d,++d,g=w+1,w=E,d>a)break}return g<p&&m.fill(i,g*c,p*c),[m,f]}var Wu=ee(t=>Math.sqrt(t)),EA=wn(Ao,t=>Math.sqrt(t));var Ii=z(((t,e)=>{let r=t-e;return r*r})),IA=q(wa,Ii);var Ci=ee((t,e)=>{let{pattern:r,replaceGlobal:o,rewrite:n}=e;return t.replace(new RegExp(r,o?"g":""),n)}),FA=me(ya,Ci);function Vu(t,e,r,o){let n=H(t,e.dtype);for(let s=0;s<n.size;s++){let i=n.indexToLoc(s),a=new Array(i.length);for(let l=0;l<a.length;l++)a[l]=i[l]*r[l]+o[l];n.set(e.get(...a),...i)}return n}var $i=class{constructor(e,r,o,n,s,i){this.separator=y.encodeString(e),this.nGramWidths=r,this.leftPad=y.encodeString(o),this.rightPad=y.encodeString(n),this.padWidth=s,this.preserveShort=i}getPadWidth(e){return Math.min(this.padWidth<0?e-1:this.padWidth,e-1)}getNumNGrams(e,r){let o=this.getPadWidth(r);return Math.max(0,e+2*o-r+1)}createNGrams(e,r,o,n,s,i){for(let a=0;a<s;++a){let l=this.getPadWidth(i),c=Math.max(0,l-a),u=Math.max(0,l-(s-(a+1))),p=i-(c+u),f=r+(c>0?0:a-l),h=0;h+=c*this.leftPad.length;for(let w=0;w<p;++w)h+=e[f+w].length;h+=u*this.rightPad.length;let m=c+u+p-1;h+=m*this.separator.length,o[n+a]=new Uint8Array(h);let x=o[n+a],d=0,g=w=>w.forEach(E=>x[d++]=E);for(let w=0;w<c;++w)g(this.leftPad),g(this.separator);for(let w=0;w<p-1;++w)g(e[f+w]),g(this.separator);if(p>0){g(e[f+p-1]);for(let w=0;w<u;++w)g(this.separator),g(this.rightPad)}else{for(let w=0;w<u-1;++w)g(this.rightPad),g(this.separator);g(this.rightPad)}}}compute(e,r){let o=e.length,n=r.length;if(n>0){let l=r[0];if(l!==0)throw new Error(`First split value must be 0, got ${l}`);for(let c=1;c<n;++c){let u=r[c]>=l;if(u=u&&r[c]<=o,!u)throw new Error(`Invalid split value ${r[c]}, must be in [${l}, ${o}]`);l=r[c]}if(l!==o)throw new Error(`Last split value must be data size. Expected ${o}, got ${l}`)}let s=n-1,i=y.getArrayFromDType("int32",n);if(o===0||n===0){let l=new Array(o);for(let c=0;c<=s;++c)i[c]=0;return[l,i]}i[0]=0;for(let l=1;l<=s;++l){let c=r[l]-r[l-1],u=0;this.nGramWidths.forEach(p=>{u+=this.getNumNGrams(c,p)}),this.preserveShort&&c>0&&u===0&&(u=1),i[l]=i[l-1]+u}let a=new Array(i[s]);for(let l=0;l<s;++l){let c=r[l],u=i[l];if(this.nGramWidths.forEach(p=>{let f=r[l+1]-r[l],h=this.getNumNGrams(f,p);this.createNGrams(e,c,a,u,h,p),u+=h}),this.preserveShort&&u===i[l]){let p=r[l+1]-r[l];if(p===0)continue;let f=p+2*this.padWidth;this.createNGrams(e,c,a,u,1,f)}}return[a,i]}};function zu(t,e,r,o,n,s,i,a){return new $i(r,o,n,s,i,a).compute(t,e)}function Jg(t,e,r,o){if(!t.length)return;if(e.length===0){for(let s=0;s<t.length;++s)o.push(t.subarray(s,s+1));return}if(e.length===1){let s=e[0],i=t.indexOf(s);for(;i!==-1;){let a=t.subarray(0,i);(!r||a.length!==0)&&o.push(a),t=t.subarray(i+1),i=t.indexOf(s)}(!r||t.length!==0)&&o.push(t);return}let n=0;for(let s=0;s<t.length+1;s++)if(s===t.length||e.indexOf(t[s])!==-1){let i=t.subarray(n,s);(!r||i.length!==0)&&o.push(i),n=s+1}}function Hu(t,e,r){let o=t.length,n=[],s=0,i=0,a=new Array(o);for(let f=0;f<o;++f){let h=n.length;Jg(t[f],e,r,n);let m=n.length-h;a[f]=m,s+=m,i=Math.max(i,m)}let l=y.getArrayFromDType("int32",s*2),c=new Array(s),u=[o,i],p=0;for(let f=0;f<o;++f)for(let h=0;h<a[f];++h)l[p*2]=f,l[p*2+1]=h,c[p]=n[p],++p;return[l,c,u]}function qu(t,e){let r=y.getArrayFromDType("int32",t.length);for(let o=0;o<t.length;++o)r[o]=y.fingerPrint64(t[o]).modulo(e).getLowBitsUnsigned();return r}var Ri=z(((t,e)=>t-e)),ex=Tr(((t,e,r,o)=>({real:t-r,imag:e-o}))),VA=q("Sub",Ri,ex);function Xu(t,e){let r=new Array(t.rank);for(let n=0;n<r.length;n++)r[n]=t.shape[n]*e[n];let o=H(r,t.dtype);for(let n=0;n<o.values.length;++n){let s=o.indexToLoc(n),i=new Array(t.rank);for(let l=0;l<i.length;l++)i[l]=s[l]%t.shape[l];let a=t.locToIndex(i);o.values[n]=t.values[a]}return o}var uo=(t,e)=>{let r=e.value-t.value;return r===0?t.index-e.index:r};function Ku(t,e,r=0,o=t.length-1){for(;o>r;){if(o-r>600){let a=o-r+1,l=e-r+1,c=Math.log(a),u=.5*Math.exp(2*c/3),p=.5*Math.sqrt(c*u*(a-u)/a)*Math.sign(l-a/2),f=Math.max(r,Math.floor(e-l*u/a+p)),h=Math.min(o,Math.floor(e+(a-l)*u/a+p));Ku(t,e,f,h)}let n=t[e],s=r,i=o;for(y.swap(t,r,e),uo(t[o],n)>0&&y.swap(t,r,o);s<i;){for(y.swap(t,s,i),s++,i--;uo(t[s],n)<0;)s=s+1;for(;uo(t[i],n)>0;)i=i-1}uo(t[r],n)===0?y.swap(t,r,i):(i=i+1,y.swap(t,i,o)),i<=e&&(r=i+1),e<=i&&(o=i-1)}}function ju(t,e,r,o,n){let s=e[e.length-1],[i,a]=[t.length/s,s],l=y.getTypedArrayFromDType(r,i*o),c=y.getTypedArrayFromDType("int32",i*o);for(let p=0;p<i;p++){let f=p*a,h=t.subarray(f,f+a),m=new Array(h.length);h.forEach((w,E)=>m[E]={value:w,index:E}),o<m.length&&(Ku(m,o),m=m.slice(0,o)),n&&m.sort(uo);let x=p*o,d=l.subarray(x,x+o),g=c.subarray(x,x+o);for(let w=0;w<o;w++)d[w]=m[w].value,g[w]=m[w].index}let u=e.slice();return u[u.length-1]=o,[H(u,r,l),H(u,"int32",c)]}function Yu(t,e,r,o){let n=y.parseAxisParam(e,r)[0],s=[1,r[0],1];for(let m=0;m<n;m++)s[0]*=r[m];s[1]=r[n];for(let m=n+1;m<r.length;m++)s[2]*=r[m];let i=new Map,a=new Int32Array(r[n]),l=new Ve(s,o,t),c=[],u=s[0]===1&&s[2]===1;for(let m=0;m<r[n];m++){let x;if(u)x=t[m].toString();else{let g=[];for(let w=0;w<s[0];w++)for(let E=0;E<s[2];E++)g.push(l.get(w,m,E));x=g.join(",")}let d=i.get(x);if(d!=null)a[m]=d;else{let g=i.size;i.set(x,g),a[m]=g,c.push(m)}}let p=s.slice();p[1]=i.size;let f=new Ve(p,o);c.forEach((m,x)=>{for(let d=0;d<s[0];d++)for(let g=0;g<s[2];g++)f.set(l.get(d,m,g),d,x,g)});let h=r.slice();return h[n]=p[1],{outputValues:f.values,outputShape:h,indices:a}}var{addImpl:Qu,bincountImpl:XF,bincountReduceImpl:KF,bitwiseAndImpl:jF,castImpl:Zu,ceilImpl:YF,concatImpl:Ju,equalImpl:QF,expImpl:ZF,expm1Impl:JF,floorImpl:e_,gatherNdImpl:t_,gatherV2Impl:r_,greaterImpl:o_,greaterEqualImpl:n_,lessImpl:s_,lessEqualImpl:i_,linSpaceImpl:a_,logImpl:l_,maxImpl:c_,maximumImpl:u_,minimumImpl:p_,multiplyImpl:ep,negImpl:f_,notEqualImpl:tp,prodImpl:h_,raggedGatherImpl:m_,raggedRangeImpl:d_,raggedTensorToTensorImpl:g_,rangeImpl:x_,rsqrtImpl:w_,scatterImpl:y_,sigmoidImpl:E_,simpleAbsImpl:rp,sliceImpl:b_,sparseFillEmptyRowsImpl:T_,sparseReshapeImpl:v_,sparseSegmentReductionImpl:S_,sqrtImpl:I_,staticRegexReplaceImpl:C_,stridedSliceImpl:$_,stringNGramsImpl:R_,stringSplitImpl:A_,stringToHashBucketFastImpl:F_,subImpl:op,tileImpl:__,topKImpl:k_,transposeImpl:po,uniqueImpl:N_}=Ai;function Fi(t,e){return["x","y","z","w","u","v"].slice(0,e).map(r=>`${t}.${r}`)}function Se(t,e){return e===1?[t]:Fi(t,e)}function np(t,e){if(t===1)return"rc";let r="";for(let o=0;o<t;o++)r+=e[o],o<t-1&&(r+=",");return r}var yn=class{constructor(e){if(this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0,this.outputShape=e,this.rank=e.length,this.enableShapeUniforms=V(this.outputShape.length),this.rank===0)this.userCode=`
        void main() {
          setOutput(vec4(getA(), 0., 0., 0.));
        }
      `;else{let r=Se("rc",this.rank),o=ae(this.rank),n=this.getOutOfBoundsCondition(r),s=this.getSetup(r),i=this.getOutput(r);this.userCode=`
        void main() {
          ${o} rc = getOutputCoords();

          if(${n}) {
            setOutput(vec4(0));
          } else {
            ${s}

            setOutput(vec4(${i}));
          }
        }
      `}}getSourceCoordsArr(e){let r=[];for(let o=0;o<=1;o++)for(let n=0;n<=1;n++){let s=`${o===0?"r":"rp1"}, ${n===0?"c":"cp1"}`;for(let i=2;i<this.rank;i++)s=`${e[e.length-1-i]},`+s;r.push(s)}return r}getOutOfBoundsCondition(e){if(this.rank===1)return`rc > ${this.enableShapeUniforms?"outShape":this.outputShape[0]}`;let r="";for(let o=this.rank-2;o<this.rank;o++)r+=`${e[o]} >= ${this.enableShapeUniforms?`outShape[${o}]`:this.outputShape[o]}`,o<this.rank-1&&(r+="||");return r}getSetup(e){if(this.rank===1)return"";let r=e.slice(-2),o=this.enableShapeUniforms?`outShape[${this.rank} - 1]`:this.outputShape[this.rank-1],n=this.enableShapeUniforms?`outShape[${this.rank} - 2]`:this.outputShape[this.rank-2];return`
      int r = ${r[0]};
      int c = ${r[1]};
      int rp1 = r + 1;
      int cp1 = c + 1;

      bool cEdge = cp1 >= ${o};
      bool rEdge = rp1 >= ${n};
    `}getOutput(e){let r=this.getSourceCoordsArr(e);return this.rank===1?`getA(rc), (rc + 1 >= ${this.enableShapeUniforms?"outShape":this.outputShape[0]} ? 0. : getA(rc + 1)), 0, 0`:`getA(${r[0]}),
            cEdge ? 0. : getA(${r[1]}),
            rEdge ? 0. : getA(${r[2]}),
            rEdge || cEdge ? 0. : getA(${r[3]})`}};var vr=class{constructor(e,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec3"}],this.outputShape=e,this.enableShapeUniforms=V(this.outputShape.length);let o="";for(let n=0;n<4;n++){let s="thisRC = rc;";n%2===1&&(s+="thisRC.z += 1;"),n>1&&(s+="thisRC.y += 1;"),o+=`
        ${s}
        ${n>0?"if(thisRC.y < rows && thisRC.z < cols){":""}
          int flatIndex = getFlatIndex(thisRC);

          ivec3 inputRC = inputCoordsFromReshapedOutCoords(flatIndex);
          vec2 inputRCInnerDims = vec2(float(inputRC.y),float(inputRC.z));

          result[${n}] =
            getChannel(getA(inputRC.x, inputRC.y, inputRC.z), inputRCInnerDims);
        ${n>0?"}":""}
      `}this.userCode=`
      ${tx(r,this.enableShapeUniforms)}
      ${this.enableShapeUniforms?mr():hr(e)}

      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0.);

        ivec3 thisRC;
        int rows = ${this.enableShapeUniforms?"outShape[1]":e[1]};
        int cols = ${this.enableShapeUniforms?"outShape[2]":e[2]};

        ${o}

        setOutput(result);
      }
    `}};function tx(t,e){return`
    ivec3 inputCoordsFromReshapedOutCoords(int index) {
      ${e?Hc(["r","c","d"],"inputShape"):Ue(["r","c","d"],t)}
      return ivec3(r, c, d);
    }
  `}var En=class{constructor(e){this.gpgpu=e,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0,this.freeTextures={},this.usedTextures={},this.logEnabled=!1}acquireTexture(e,r,o){let n=ip(r,o),s=ap(e,n,o);s in this.freeTextures||(this.freeTextures[s]=[]),s in this.usedTextures||(this.usedTextures[s]=[]);let i=sp(e,n,this.gpgpu.gl,this.gpgpu.textureConfig,o);if(this.freeTextures[s].length>0){this.numFreeTextures--,this.numUsedTextures++,this._numBytesFree-=i,this.log();let l=this.freeTextures[s].pop();return this.usedTextures[s].push(l),l}let a;return n===re.PACKED_2X2_FLOAT32?a=this.gpgpu.createPackedMatrixTexture(e[0],e[1]):n===re.PACKED_2X2_FLOAT16?a=this.gpgpu.createFloat16PackedMatrixTexture(e[0],e[1]):n===re.UNPACKED_FLOAT32?a=this.gpgpu.createFloat32MatrixTexture(e[0],e[1]):n===re.UNPACKED_FLOAT16?a=this.gpgpu.createFloat16MatrixTexture(e[0],e[1]):n===re.PACKED_4X1_UNSIGNED_BYTE&&(a=this.gpgpu.createUnsignedBytesMatrixTexture(e[0],e[1])),this.usedTextures[s].push(a),this.numUsedTextures++,this._numBytesAllocated+=i,this.log(),a}releaseTexture(e,r,o,n){if(this.freeTextures==null)return;let s=ip(o,n),i=ap(r,s,n);i in this.freeTextures||(this.freeTextures[i]=[]);let a=sp(r,s,this.gpgpu.gl,this.gpgpu.textureConfig,n),l=b().getNumber("WEBGL_DELETE_TEXTURE_THRESHOLD");l!==-1&&this._numBytesAllocated>l?(this.gpgpu.deleteMatrixTexture(e.texture),this._numBytesAllocated-=a):(this.freeTextures[i].push(e),this.numFreeTextures++,this._numBytesFree+=a),this.numUsedTextures--;let c=this.usedTextures[i],u=c&&c.indexOf(e);if(u==null||u<0)throw new Error("Cannot release a texture that was never provided by this texture manager");c[u]=c[c.length-1],c.pop(),this.log()}log(){if(!this.logEnabled)return;let e=this.numFreeTextures+this.numUsedTextures;console.log("Free/Used",`${this.numFreeTextures} / ${this.numUsedTextures}`,`(${e})`);let r=this._numBytesFree/this._numBytesAllocated;console.log(`Bytes allocated: ${this._numBytesAllocated}`),console.log(`Bytes unused: ${this._numBytesFree} (${Math.round(100*r)}%)`)}get numBytesAllocated(){return this._numBytesAllocated}get numBytesFree(){return this._numBytesFree}getNumUsedTextures(){return this.numUsedTextures}getNumFreeTextures(){return this.numFreeTextures}dispose(){if(this.freeTextures!=null){for(let e in this.freeTextures)this.freeTextures[e].forEach(r=>{this.gpgpu.deleteMatrixTexture(r.texture)});for(let e in this.usedTextures)this.usedTextures[e].forEach(r=>{this.gpgpu.deleteMatrixTexture(r.texture)});this.freeTextures=null,this.usedTextures=null,this.numUsedTextures=0,this.numFreeTextures=0,this._numBytesAllocated=0,this._numBytesFree=0}}};function rx(t,e){let r=t;if(e===r.R32F)return 4;if(e===r.R16F)return 2;if(e===r.RGBA32F)return 16;if(e===t.RGBA)return 16;if(e===r.RGBA16F)return 8;if(e===r.RGBA8)return 4;throw new Error(`Unknown internal format ${e}`)}function sp(t,e,r,o,n){let s=ox(e,o),i;if(n){let[l,c]=Xe(t[0],t[1]);i=l*c}else{let[l,c]=Ot(t[0],t[1]);i=l*c}let a=rx(r,s);return i*a}function ox(t,e){switch(t){case re.PACKED_2X2_FLOAT32:return oi(e);case re.PACKED_2X2_FLOAT16:return ni(e);case re.UNPACKED_FLOAT32:return ei(e);case re.UNPACKED_FLOAT16:return ti(e);case re.PACKED_4X1_UNSIGNED_BYTE:return ri(e);default:throw new Error(`Unknown physical texture type ${t}`)}}function nx(t){return b().getBool("WEBGL_RENDER_FLOAT32_ENABLED")?t?re.PACKED_2X2_FLOAT32:re.UNPACKED_FLOAT32:t?re.PACKED_2X2_FLOAT16:re.UNPACKED_FLOAT16}function ip(t,e){if(t===se.UPLOAD)return re.PACKED_2X2_FLOAT32;if(t===se.RENDER||t==null)return nx(e);if(t===se.DOWNLOAD||t===se.PIXELS)return re.PACKED_4X1_UNSIGNED_BYTE;throw new Error(`Unknown logical texture type ${t}`)}function ap(t,e,r){return`${t[0]}_${t[1]}_${e}_${r}`}var Ge=class{constructor(e,r){this.variableNames=["A"],this.outputShape=e,this.enableShapeUniforms=V(this.outputShape.length),this.userCode=`
      float unaryOperation(float x) {
        ${r}
      }

      void main() {
        float x = getAAtOutCoords();
        float y = unaryOperation(x);

        setOutput(y);
      }
    `}},lp="if (isnan(x)) return x;",cp="return x;",_i="return abs(x);";var up="return (x >= 0.0) ? x : (exp(x) - 1.0);",pp=lp+`
  return (x < 0.0) ? 0.0 : x;
`,fp=lp+`
  return (x < 0.0) ? 0.0 : min(6.0, x);
`,Ke="return x;",hp="return 1.0 / (1.0 + exp(-1.0 * x));";var dp="return x;",gp=`
  vec4 result;

  result.r = (x.r >= 0.0) ? x.r : (exp(x.r) - 1.0);
  result.g = (x.g >= 0.0) ? x.g : (exp(x.g) - 1.0);
  result.b = (x.b >= 0.0) ? x.b : (exp(x.b) - 1.0);
  result.a = (x.a >= 0.0) ? x.a : (exp(x.a) - 1.0);

  return result;
`,xp=`
  vec4 result = x * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,wp=`
  vec4 result = min(x, vec4(6.)) * vec4(greaterThanEqual(x, vec4(0.0)));
  bvec4 isNaN = isnan(x);

  result.r = isNaN.r ? x.r : result.r;
  result.g = isNaN.g ? x.g : result.g;
  result.b = isNaN.b ? x.b : result.b;
  result.a = isNaN.a ? x.a : result.a;

  return result;
`,yp="return 1.0 / (1.0 + exp(-1.0 * x));",ot=class{constructor(e,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=e,this.enableShapeUniforms=V(this.outputShape.length),this.userCode=`
      vec4 unaryOperation(vec4 x) {
        ${r}
      }

      void main() {
        vec4 x = getAAtOutCoords();
        vec4 y = unaryOperation(x);

        setOutput(y);
      }
    `}};var bn=class{constructor(e){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!1,this.outputShape=e,this.enableShapeUniforms=V(this.outputShape.length);let r=e.length,o=Se("rc",r),n=ae(r),s=np(r,o),i=o.slice(-2),a=r<=1?"rc":`vec2(${i.join(",")})`;this.userCode=`
      void main() {
        ${n} rc = getOutputCoords();
        vec4 packedInput = getA(${s});

        setOutput(getChannel(packedInput, ${a}));
      }
    `}};var ix=rn.whereImpl,ax=1e-7,lx=1e-4,Tn={};function cx(t){return t in Tn||(Tn[t]={}),Tn[t]}var ux=b().getNumber("CPU_HANDOFF_SIZE_THRESHOLD"),px=600;function fx(){return b().global.screen==null?1024:b().global.screen.height*b().global.screen.width*window.devicePixelRatio*px/1024/1024}var fo=class t extends gt{nextDataId(){return t.nextDataId++}constructor(e){if(super(),this.pendingRead=new WeakMap,this.pendingDisposal=new WeakSet,this.dataRefCount=new WeakMap,this.numBytesInGPU=0,this.uploadWaitMs=0,this.downloadWaitMs=0,this.lastGlFlushTime=0,this.warnedAboutMemory=!1,this.pendingDeletes=0,this.disposed=!1,!b().getBool("HAS_WEBGL"))throw new Error("WebGL is not supported on this device");let r;if(e!=null){if(e instanceof Er)r=e;else{let o=ve(b().getNumber("WEBGL_VERSION"),e);r=new Er(o)}this.binaryCache={},this.gpgpuCreatedLocally=!1}else{let o=ve(b().getNumber("WEBGL_VERSION"));r=new Er(o),this.binaryCache=cx(b().getNumber("WEBGL_VERSION")),this.gpgpuCreatedLocally=!0}this.gpgpu=r,this.canvas=this.gpgpu.gl.canvas,this.textureManager=new En(this.gpgpu),this.numMBBeforeWarning=fx(),this.texData=new kr(this,Qe())}numDataIds(){return this.texData.numDataIds()-this.pendingDeletes}writeTexture(e,r,o,n,s,i){let a=this.makeTensorInfo(r,o),l=this.texData.get(a.dataId);l.isPacked=!1,l.texture={texture:e,texShape:[n,s]},l.texShape=[n,s];let c=so(r),u=new io(c,!1,i),p=this.runWebGLProgram(u,[a],o,[[n,s]]);return p.shape=r,l.texture=null,this.disposeIntermediateTensorInfo(a),p.dataId}write(e,r,o){if((b().getBool("WEBGL_CHECK_NUMERICAL_PROBLEMS")||b().getBool("DEBUG"))&&this.checkNumericalProblems(e),o==="complex64"&&e!=null)throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");let n={id:this.nextDataId()};return this.texData.set(n,{shape:r,dtype:o,values:e,usage:se.UPLOAD,refCount:1}),n}refCount(e){return this.texData.has(e)?this.texData.get(e).refCount:0}incRef(e){let r=this.texData.get(e);r.refCount++}decRef(e){if(this.texData.has(e)){let r=this.texData.get(e);r.refCount--}}move(e,r,o,n,s){if(b().getBool("DEBUG")&&this.checkNumericalProblems(r),n==="complex64")throw new Error("Cannot write to a complex64 dtype. Please use tf.complex(real, imag).");this.texData.set(e,{shape:o,dtype:n,values:r,usage:se.UPLOAD,refCount:s})}disposeIntermediateTensorInfo(e){this.disposeData(e.dataId)}readSync(e){let r=this.texData.get(e),{values:o,dtype:n,complexTensorInfos:s,slice:i,shape:a,isPacked:l}=r;if(i!=null){let f;l?f=new ot(a,Ke):f=new Ge(a,Ke);let h=this.runWebGLProgram(f,[{dataId:e,shape:a,dtype:n}],n),m=this.readSync(h.dataId);return this.disposeIntermediateTensorInfo(h),m}if(o!=null)return this.convertAndCacheOnCPU(e);if(n==="string")return o;let c=this.activeTimers!=null,u;c&&(u=y.now());let p;if(n==="complex64"){let f=this.readSync(s.real.dataId),h=this.readSync(s.imag.dataId);p=C.mergeRealAndImagArrays(f,h)}else p=this.getValuesFromTexture(e);return c&&(this.downloadWaitMs+=y.now()-u),this.convertAndCacheOnCPU(e,p)}async read(e){if(this.pendingRead.has(e)){let m=this.pendingRead.get(e);return new Promise(x=>m.push(x))}let r=this.texData.get(e),{values:o,shape:n,slice:s,dtype:i,complexTensorInfos:a,isPacked:l}=r;if(s!=null){let m;l?m=new ot(n,Ke):m=new Ge(n,Ke);let x=this.runWebGLProgram(m,[{dataId:e,shape:n,dtype:i}],i),d=this.read(x.dataId);return this.disposeIntermediateTensorInfo(x),d}if(o!=null)return this.convertAndCacheOnCPU(e);if(b().getBool("DEBUG")&&!b().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")&&b().getNumber("WEBGL_VERSION")===2)throw new Error("tensor.data() with WEBGL_DOWNLOAD_FLOAT_ENABLED=false and WEBGL_VERSION=2 not yet supported.");let c=null,u;if(i!=="complex64"&&b().get("WEBGL_BUFFER_SUPPORTED")){u=this.decode(e);let m=this.texData.get(u.dataId);c=this.gpgpu.createBufferFromTexture(m.texture.texture,...to(n))}this.pendingRead.set(e,[]),i!=="complex64"&&await this.gpgpu.createAndWaitForFence();let p;if(i==="complex64"){let m=await Promise.all([this.read(a.real.dataId),this.read(a.imag.dataId)]),x=m[0],d=m[1];p=C.mergeRealAndImagArrays(x,d)}else if(c==null)p=this.getValuesFromTexture(e);else{let m=y.sizeFromShape(n);p=this.gpgpu.downloadFloat32MatrixFromBuffer(c,m)}if(u!=null&&this.disposeIntermediateTensorInfo(u),c!=null){let m=this.gpgpu.gl;k(m,()=>m.deleteBuffer(c))}let f=this.convertAndCacheOnCPU(e,p),h=this.pendingRead.get(e);return this.pendingRead.delete(e),h.forEach(m=>m(f)),this.pendingDisposal.has(e)&&(this.pendingDisposal.delete(e),this.disposeData(e)&&Qe().removeDataId(e,this),this.pendingDeletes--),f}readToGPU(e,r={}){let o=this.texData.get(e),{values:n,shape:s,slice:i,dtype:a,isPacked:l,texture:c}=o;if(a==="complex64")throw new Error("Does not support reading texture for complex64 dtype.");if(i!=null){let h;l?h=new ot(s,Ke):h=new Ge(s,Ke);let m=this.runWebGLProgram(h,[{dataId:e,shape:s,dtype:a}],a),x=this.readToGPU(m,r);return this.disposeIntermediateTensorInfo(m),x}if(c==null)throw n!=null?new Error("Data is not on GPU but on CPU."):new Error("There is no data on GPU or CPU.");let u=this.decode(e,r.customTexShape),p=Qe().makeTensorFromTensorInfo(u),f=this.texData.get(u.dataId);return Object.assign({tensorRef:p},f.texture)}bufferSync(e){let r=this.readSync(e.dataId);if(e.dtype==="string")try{let o=r.map(n=>y.decodeString(n));return H(e.shape,e.dtype,o)}catch{throw new Error("Failed to decode encoded string bytes into utf-8")}return H(e.shape,e.dtype,r)}checkNumericalProblems(e){if(e!=null)for(let r=0;r<e.length;r++){let o=e[r];if(!Ic(o))throw b().getBool("WEBGL_RENDER_FLOAT32_CAPABLE")?Error(`The value ${o} cannot be represented with your current settings. Consider enabling float32 rendering: 'tf.env().set('WEBGL_RENDER_FLOAT32_ENABLED', true);'`):Error(`The value ${o} cannot be represented on this device.`)}}getValuesFromTexture(e){let{shape:r,dtype:o,isPacked:n}=this.texData.get(e),s=y.sizeFromShape(r);if(b().getBool("WEBGL_DOWNLOAD_FLOAT_ENABLED")){let f=this.decode(e),h=this.texData.get(f.dataId),m=this.gpgpu.downloadMatrixFromPackedTexture(h.texture.texture,...to(r)).subarray(0,s);return this.disposeIntermediateTensorInfo(f),m}let i=b().getBool("WEBGL_PACK")&&n===!0,a=i?so(r):r,l=i?new mn(a):new hn(a),c=this.runWebGLProgram(l,[{shape:a,dtype:o,dataId:e}],"float32"),u=this.texData.get(c.dataId),p=this.gpgpu.downloadByteEncodedFloatMatrixFromOutputTexture(u.texture.texture,u.texShape[0],u.texShape[1]).subarray(0,s);return this.disposeIntermediateTensorInfo(c),p}timerAvailable(){return b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0}time(e){let r=this.activeTimers,o=[],n=!1;this.programTimersStack==null?(this.programTimersStack=o,n=!0):this.activeTimers.push(o),this.activeTimers=o,e();let s=y.flatten(this.activeTimers.map(l=>l.query)).filter(l=>l!=null),i=y.flatten(this.activeTimers.map(l=>l.name)).filter(l=>l!=null);this.activeTimers=r,n&&(this.programTimersStack=null);let a={uploadWaitMs:this.uploadWaitMs,downloadWaitMs:this.downloadWaitMs,kernelMs:null,wallMs:null};return(async()=>{if(b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0){let l=await Promise.all(s);a.kernelMs=y.sum(l),a.getExtraProfileInfo=()=>l.map((c,u)=>({name:i[u],ms:c})).map(c=>`${c.name}: ${c.ms}`).join(", ")}else a.kernelMs={error:"WebGL query timers are not supported in this environment."};return this.uploadWaitMs=0,this.downloadWaitMs=0,a})()}memory(){return{unreliable:!1,numBytesInGPU:this.numBytesInGPU,numBytesInGPUAllocated:this.textureManager.numBytesAllocated,numBytesInGPUFree:this.textureManager.numBytesFree}}startTimer(){return b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?this.gpgpu.beginQuery():{startMs:y.now(),endMs:null}}endTimer(e){return b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0?(this.gpgpu.endQuery(),e):(e.endMs=y.now(),e)}async getQueryTime(e){if(b().getNumber("WEBGL_DISJOINT_QUERY_TIMER_EXTENSION_RELIABLE")>0)return this.gpgpu.waitForQueryAndGetTime(e);let r=e;return r.endMs-r.startMs}disposeData(e,r=!1){if(this.pendingDisposal.has(e))return!1;if(!this.texData.has(e))return!0;if(r?this.texData.get(e).refCount=0:this.texData.get(e).refCount--,!r&&this.texData.get(e).refCount>0)return!1;if(this.pendingRead.has(e))return this.pendingDisposal.add(e),this.pendingDeletes++,!1;this.releaseGPUData(e);let{complexTensorInfos:o}=this.texData.get(e);return o!=null&&(this.disposeData(o.real.dataId,r),this.disposeData(o.imag.dataId,r)),this.texData.delete(e),!0}releaseGPUData(e){let{texture:r,dtype:o,texShape:n,usage:s,isPacked:i,slice:a}=this.texData.get(e),l=a&&a.origDataId||e,c=this.dataRefCount.get(l);c>1?this.dataRefCount.set(l,c-1):(this.dataRefCount.delete(l),r!=null&&(this.numBytesInGPU-=this.computeBytes(n,o),this.textureManager.releaseTexture(r,n,s,i)));let u=this.texData.get(e);u.texture=null,u.texShape=null,u.isPacked=!1,u.slice=null}getTexture(e){return this.uploadToGPU(e),this.texData.get(e).texture.texture}getDataInfo(e){return this.texData.get(e)}shouldExecuteOnCPU(e,r=ux){return b().getBool("WEBGL_CPU_FORWARD")&&e.every(o=>this.texData.get(o.dataId).texture==null&&y.sizeFromShape(o.shape)<r)}getGPGPUContext(){return this.gpgpu}where(e){C.warn("tf.where() in webgl locks the UI thread. Call tf.whereAsync() instead");let r=e.dataSync();return ix(e.shape,r)}packedUnaryOp(e,r,o){let n=new ot(e.shape,r),s=this.compileAndRun(n,[e],o);return Qe().makeTensorFromTensorInfo(s)}abs(e){if(this.shouldExecuteOnCPU([e])&&e.dtype!=="complex64"){let n=rp(this.texData.get(e.dataId).values);return this.makeOutput(e.shape,e.dtype,n)}if(b().getBool("WEBGL_PACK_UNARY_OPERATIONS"))return this.packedUnaryOp(e,_i,e.dtype);let r=new Ge(e.shape,_i),o=this.compileAndRun(r,[e]);return Qe().makeTensorFromTensorInfo(o)}makeTensorInfo(e,r,o){let n;if(r==="string"&&o!=null&&o.length>0&&y.isString(o[0])){let s=o.map(i=>y.encodeString(i));n=this.write(s,e,r)}else n=this.write(o,e,r);return this.texData.get(n).usage=null,{dataId:n,shape:e,dtype:r}}makeOutput(e,r,o){return Qe().makeTensorFromTensorInfo(this.makeTensorInfo(e,r,o),this)}unpackTensor(e){let r=new bn(e.shape);return this.runWebGLProgram(r,[e],e.dtype)}packTensor(e){let r=new yn(e.shape);return this.runWebGLProgram(r,[e],e.dtype,null,!0)}packedReshape(e,r){let o=[ht(e.shape),...mt(e.shape)],n={dtype:e.dtype,shape:o,dataId:e.dataId},s=[ht(r),...mt(r)],i=new vr(s,o),a=!0,l=[o],c=this.runWebGLProgram(i,[n],e.dtype,l,a);return{dataId:c.dataId,shape:r,dtype:c.dtype}}decode(e,r){let o=this.texData.get(e),{isPacked:n,shape:s,dtype:i}=o;if(r!=null){let f=y.sizeFromShape(s),h=r[0]*r[1]*4;y.assert(f<=h,()=>"customTexShape is too small. Row * Column * 4 should be equal or larger than the size of the tensor data.")}let a=so(s),l;n?l=new fn(a):l=new pn(a);let c=!0,u=[r??to(a)],p=this.runWebGLProgram(l,[{shape:a,dtype:i,dataId:e}],i,u,c,r);return{dtype:i,shape:s,dataId:p.dataId}}runWebGLProgram(e,r,o,n,s=!1,i){let a=this.makeTensorInfo(e.outputShape,o),l=this.texData.get(a.dataId);if(e.packedOutput&&(l.isPacked=!0),e.outPackingScheme===ft.DENSE){let g=i??to(e.outputShape);l.texShape=g.map(w=>w*2)}if(e.outTexUsage!=null&&(l.usage=e.outTexUsage),y.sizeFromShape(a.shape)===0)return l.values=y.getTypedArrayFromDType(a.dtype,0),a;let c=[],u=r.map(g=>{if(g.dtype==="complex64")throw new Error("GPGPUProgram does not support complex64 input. For complex64 dtypes, please separate the program into real and imaginary parts.");let w=this.texData.get(g.dataId);if(w.texture==null){if(!e.packedInputs&&y.sizeFromShape(g.shape)<=b().getNumber("WEBGL_SIZE_UPLOAD_UNIFORM"))return{shape:g.shape,texData:null,isUniform:!0,uniformValues:w.values};e.packedInputs&&(w.isPacked=!0,w.shape=g.shape)}if(this.uploadToGPU(g.dataId),!!w.isPacked!=!!e.packedInputs)g=w.isPacked?this.unpackTensor(g):this.packTensor(g),c.push(g),w=this.texData.get(g.dataId);else if(w.isPacked&&!Lt(w.shape,g.shape)){let E=g,T=g.shape;g.shape=w.shape,g=this.packedReshape(g,T),c.push(g),w=this.texData.get(g.dataId),E.shape=T}return{shape:g.shape,texData:w,isUniform:!1}});this.uploadToGPU(a.dataId);let p={shape:a.shape,texData:l,isUniform:!1},f=Jc(e,u,p),h=this.getAndSaveBinary(f,()=>Qc(this.gpgpu,e,u,p)),m=this.activeTimers!=null,x;m&&(x=this.startTimer()),b().get("ENGINE_COMPILE_ONLY")||Zc(this.gpgpu,h,u,p,n),c.forEach(g=>this.disposeIntermediateTensorInfo(g)),m&&(x=this.endTimer(x),this.activeTimers.push({name:e.constructor.name,query:this.getQueryTime(x)}));let d=b().getNumber("WEBGL_FLUSH_THRESHOLD");if(d>0){let g=y.now();g-this.lastGlFlushTime>d&&(this.gpgpu.gl.flush(),this.lastGlFlushTime=g)}if(!b().getBool("WEBGL_LAZILY_UNPACK")&&l.isPacked&&s===!1){let g=this.unpackTensor(a);return this.disposeIntermediateTensorInfo(a),g}return a}compileAndRun(e,r,o,n,s=!1){return o=o||r[0].dtype,this.runWebGLProgram(e,r,o,n,s)}getAndSaveBinary(e,r){return e in this.binaryCache||(this.binaryCache[e]=r()),this.binaryCache[e]}getTextureManager(){return this.textureManager}dispose(){this.disposed||(b().getBool("IS_TEST")||Object.keys(this.binaryCache).forEach(r=>{this.gpgpu.deleteProgram(this.binaryCache[r].webGLProgram),delete this.binaryCache[r]}),this.textureManager.dispose(),this.canvas!=null&&typeof HTMLCanvasElement<"u"&&this.canvas instanceof HTMLCanvasElement?this.canvas.remove():this.canvas=null,this.gpgpuCreatedLocally&&(this.gpgpu.program=null,this.gpgpu.dispose()),this.disposed=!0)}floatPrecision(){return this.floatPrecisionValue==null&&(this.floatPrecisionValue=W(()=>{if(!b().get("WEBGL_RENDER_FLOAT32_ENABLED")){let e=b().getBool("DEBUG");b().set("DEBUG",!1);let r=this.abs(fe(1e-8)).dataSync()[0];if(b().set("DEBUG",e),r>0)return 32}return 16})),this.floatPrecisionValue}epsilon(){return this.floatPrecision()===32?ax:lx}uploadToGPU(e){let r=this.texData.get(e),{shape:o,dtype:n,values:s,texture:i,usage:a,isPacked:l}=r;if(i!=null)return;let c=this.activeTimers!=null,u;c&&(u=y.now());let p=r.texShape;if(p==null&&(p=Bc(o,l),r.texShape=p),s!=null){let f=so(o),h,m=p[1],x=p[0],d=s instanceof Uint8Array||s instanceof Uint8ClampedArray;(l||!d)&&([m,x]=Xe(p[0],p[1])),l?h=new dn(f,d):h=new io(f,d);let g=d?[x,m]:p,w=this.makeTensorInfo(g,n),E=this.texData.get(w.dataId);d?E.usage=se.PIXELS:E.usage=se.UPLOAD,E.texShape=g,this.gpgpu.uploadDenseMatrixToTexture(this.getTexture(w.dataId),m,x,s);let T=[[x,m]],$=this.runWebGLProgram(h,[w],n,T,!0),R=this.texData.get($.dataId);r.texShape=R.texShape,r.isPacked=R.isPacked,r.usage=R.usage,b().get("ENGINE_COMPILE_ONLY")?this.disposeData($.dataId):(r.texture=R.texture,r.values=null,this.texData.delete($.dataId)),this.disposeIntermediateTensorInfo(w),c&&(this.uploadWaitMs+=y.now()-u)}else{let f=this.acquireTexture(p,a,n,l);r.texture=f}}convertAndCacheOnCPU(e,r){let o=this.texData.get(e),{dtype:n}=o;return r!=null&&(o.values=hx(r,n)),o.values}acquireTexture(e,r,o,n){if(this.numBytesInGPU+=this.computeBytes(e,o),!this.warnedAboutMemory&&this.numBytesInGPU>this.numMBBeforeWarning*1024*1024){let s=(this.numBytesInGPU/1024/1024).toFixed(2);this.warnedAboutMemory=!0,console.warn(`High memory usage in GPU: ${s} MB, most likely due to a memory leak`)}return this.textureManager.acquireTexture(e,r,n)}computeBytes(e,r){return e[0]*e[1]*y.bytesPerElement(r)}checkCompileCompletion(){for(let[,e]of Object.entries(this.binaryCache))this.checkCompletion_(e)}async checkCompileCompletionAsync(){let e=[];if(this.gpgpu.parallelCompilationExtension){for(let[,r]of Object.entries(this.binaryCache))e.push(this.checkCompletionAsync_(r));return Promise.all(e)}else{for(let[,r]of Object.entries(this.binaryCache)){let o=new Promise(n=>{try{this.checkCompletion_(r),n(!0)}catch(s){throw s}});e.push(o)}return Promise.all(e)}}async checkCompletionAsync_(e){return this.gpgpu.gl.getProgramParameter(e.webGLProgram,this.gpgpu.parallelCompilationExtension.COMPLETION_STATUS_KHR)?this.checkCompletion_(e):(await Ws(),this.checkCompletionAsync_(e))}checkCompletion_(e){if(this.gpgpu.gl.getProgramParameter(e.webGLProgram,this.gpgpu.gl.LINK_STATUS)===!1)throw console.log(this.gpgpu.gl.getProgramInfoLog(e.webGLProgram)),this.gpgpu.gl.getShaderParameter(e.fragmentShader,this.gpgpu.gl.COMPILE_STATUS)===!1?(js(e.source,this.gpgpu.gl.getShaderInfoLog(e.fragmentShader)),new Error("Failed to compile fragment shader.")):new Error("Failed to link vertex and fragment shaders.");return!0}getUniformLocations(){for(let e of Object.values(this.binaryCache)){this.gpgpu.buildVao(e.webGLProgram);let{variablesLocations:r,customUniformLocations:o,infLoc:n,nanLoc:s,outShapeLocation:i,outShapeStridesLocation:a,outTexShapeLocation:l}=Js(this.gpgpu,e.program,e.webGLProgram);e.variablesLocations=r,e.customUniformLocations=o,e.infLoc=n,e.nanLoc=s,e.outShapeLocation=i,e.outShapeStridesLocation=a,e.outTexShapeLocation=l}}createTensorFromGPUData(e,r,o){e.channels=e.channels||"RGBA";let{texture:n,height:s,width:i,channels:a}=e,l=Qe().backend;if(!l.gpgpu.gl.isTexture(n))throw new Error("The texture is invalid. Also, please make sure the texture and the TFJS WebGL backend are using the same canvas. If you want to use your own custom canvas, you have to create and use the custom TFJS WebGL backend created from the canvas through 'new tf.MathBackendWebGL(customCanvas)'.");let c=l.writeTexture(n,r,o,s,i,a);return Qe().makeTensorFromDataId(c,r,o,l)}};fo.nextDataId=0;function hx(t,e){if(e==="float32"||e==="complex64")return t;if(e==="int32"||e==="bool"){let r=e==="int32"?new Int32Array(t.length):new Uint8Array(t.length);for(let o=0;o<r.length;++o)r[o]=Math.round(t[o]);return r}else throw new Error(`Unknown dtype ${e}`)}ut.isBrowser()&&ol("webgl",()=>new fo,2);var Mt=class{constructor(e,r,o){this.variableNames=["A","B"],this.outputShape=C.assertAndGetBroadcastShape(r,o),this.enableShapeUniforms=V(this.outputShape.length),this.userCode=`
      float binaryOperation(float a, float b) {
        ${e}
      }

      void main() {
        float a = getAAtOutCoords();
        float b = getBAtOutCoords();
        setOutput(binaryOperation(a, b));
      }
    `}};var Sr=class{constructor(e,r,o,n=!1){this.variableNames=["A","B"],this.supportsBroadcasting=!0,this.packedInputs=!0,this.packedOutput=!0,this.outputShape=C.assertAndGetBroadcastShape(r,o);let s=this.outputShape.length;this.enableShapeUniforms=V(s);let i="";if(n)if(s===0||y.sizeFromShape(this.outputShape)===1)i=`
          result.y = 0.;
          result.z = 0.;
          result.w = 0.;
        `;else if(i=`
          ${ae(s)} coords = getOutputCoords();
        `,s===1)this.enableShapeUniforms?i+=`
            result.y = (coords + 1) >= outShape ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `:i+=`
            result.y = (coords + 1) >= ${this.outputShape[0]} ? 0. : result.y;
            result.z = 0.;
            result.w = 0.;
          `;else{let l=Se("coords",s);this.enableShapeUniforms?i+=`
            bool nextRowOutOfBounds =
              (${l[s-2]} + 1) >= outShape[${s} - 2];
            bool nextColOutOfBounds =
              (${l[s-1]} + 1) >= outShape[${s} - 1];
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `:i+=`
            bool nextRowOutOfBounds =
              (${l[s-2]} + 1) >= ${this.outputShape[s-2]};
            bool nextColOutOfBounds =
              (${l[s-1]} + 1) >= ${this.outputShape[s-1]};
            result.y = nextColOutOfBounds ? 0. : result.y;
            result.z = nextRowOutOfBounds ? 0. : result.z;
            result.w = nextColOutOfBounds || nextRowOutOfBounds ? 0. : result.w;
          `}this.userCode=`
      vec4 binaryOperation(vec4 a, vec4 b) {
        ${e}
      }

      void main() {
        vec4 a = getAAtOutCoords();
        vec4 b = getBAtOutCoords();

        vec4 result = binaryOperation(a, b);
        ${i}

        setOutput(result);
      }
    `}};function de(t){let{inputs:e,backend:r}=t,{x:o}=e;return r.incRef(o.dataId),{dataId:o.dataId,shape:o.shape,dtype:o.dtype}}var Ep={kernelName:bt,backendName:"webgl",kernelFunc:de};function dt(t){let{inputs:e,backend:r}=t,{real:o,imag:n}=e,s=r.makeTensorInfo(o.shape,"complex64"),i=r.texData.get(s.dataId),a=de({inputs:{x:o},backend:r}),l=de({inputs:{x:n},backend:r});return i.complexTensorInfos={real:a,imag:l},s}var bp="return (a < 0.) ? b * a : a;",Tp=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;var vp="return (a < 0.) ? b * a : a;",Sp=`
  vec4 aLessThanZero = vec4(lessThan(a, vec4(0.)));
  return (aLessThanZero * (b * a)) + ((vec4(1.0) - aLessThanZero) * a);
`;function Ir({opSnippet:t,packedOpSnippet:e,checkOutOfBounds:r=!1,supportsComplex:o=!1,cpuKernelImpl:n,dtype:s}){return({inputs:i,backend:a})=>{let{a:l,b:c}=i,u=a;if(o&&l.dtype==="complex64"){let m=u.texData.get(l.dataId),x=u.texData.get(c.dataId),[d,g]=[[m.complexTensorInfos.real,x.complexTensorInfos.real],[m.complexTensorInfos.imag,x.complexTensorInfos.imag]].map(E=>{let[T,I]=E,$={dataId:T.dataId,dtype:T.dtype,shape:l.shape},R={dataId:I.dataId,dtype:I.dtype,shape:c.shape},A=new Mt(t,l.shape,c.shape);return u.runWebGLProgram(A,[$,R],Ce(T.dtype,I.dtype))}),w=dt({inputs:{real:d,imag:g},backend:u});return u.disposeIntermediateTensorInfo(d),u.disposeIntermediateTensorInfo(g),w}let p=s||Ce(l.dtype,c.dtype);if((l.dtype==="string"||c.dtype==="string"||u.shouldExecuteOnCPU([l,c]))&&n!=null){let m=u.texData.get(l.dataId).values,x=u.texData.get(c.dataId).values,d=l.dtype==="string"?C.fromUint8ToStringArray(m):m,g=l.dtype==="string"?C.fromUint8ToStringArray(x):x,[w,E]=n(l.shape,c.shape,d,g,p),T=u.makeTensorInfo(E,p),I=u.texData.get(T.dataId);return I.values=w,T}let f=b().getBool("WEBGL_PACK_BINARY_OPERATIONS")&&e!=null,h;return f?h=new Sr(e,l.shape,c.shape,r):h=new Mt(t,l.shape,c.shape),u.runWebGLProgram(h,[l,c],p)}}function nt(t,e=!1){if(t==="linear")return e?dp:cp;if(t==="relu")return e?xp:pp;if(t==="elu")return e?gp:up;if(t==="relu6")return e?wp:fp;if(t==="prelu")return e?Sp:vp;if(t==="leakyrelu")return e?Tp:bp;if(t==="sigmoid")return e?yp:hp;throw new Error(`Activation ${t} has not been implemented for the WebGL backend.`)}var Ip="return a + b;",mx=Ir({opSnippet:Ip,packedOpSnippet:Ip,supportsComplex:!0,cpuKernelImpl:Qu}),Cp={kernelName:"Add",backendName:"webgl",kernelFunc:mx};var vn=class{constructor(e,r,o){this.variableNames=["A"];let{windowSize:n,batchSize:s,outSize:i}=e;o||this.variableNames.push("bestIndicesA"),this.outputShape=[s,i];let a=r==="max"?">":"<",l=o?"inOffset + i;":"round(getBestIndicesA(batch, inOffset + i));";this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${n};

        int bestIndex = inOffset;
        float bestValue = getA(batch, bestIndex);

        for (int i = 0; i < ${n}; i++) {
          int inIdx = ${l};
          float candidate = getA(batch, inIdx);
          if (candidate ${a} bestValue) {
            bestValue = candidate;
            bestIndex = inIdx;
          }
        }
        setOutput(float(bestIndex));
      }
    `}};var Sn=class{constructor(e,r,o,n){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,y.assert(e.length>2,()=>`Packed arg${o.charAt(0).toUpperCase()+o.slice(1)} supports only inputs with rank above 2.`);let s=e[e.length-1],i=Math.ceil(s/r);this.outputShape=e.slice(0,-1),i>1&&this.outputShape.push(i),n||this.variableNames.push("bestIndicesA");let a=this.outputShape,l=a.length,c=ae(l),u=Se("coords",l),p,f;if(i===1){f=l+1;let A=ae(f);p=`
        ${A} sourceLocR = ${A}(${u.join()}, 0);
        ++${u[l-1]};
        ${A} sourceLocG = ${A}(${u.join()}, 0);
        ++${u[l-2]};
        ${A} sourceLocA = ${A}(${u.join()}, 0);
        --${u[l-1]};
        ${A} sourceLocB = ${A}(${u.join()}, 0);
        --${u[l-2]};`}else f=l,p=`
        ${c} sourceLocR = coords;
        ++${u[l-1]};
        ${c} sourceLocG = coords;
        ++${u[l-2]};
        ${c} sourceLocA = coords;
        --${u[l-1]};
        ${c} sourceLocB = coords;
        --${u[l-2]};`;let h=["x","y","z","w","u","v"].slice(0,f),m="."+h[f-1],x=h.map(A=>"int "+A),d=Se("sourceLocR",f-1).concat("inIdx.r"),g=Se("sourceLocG",f-1).concat("inIdx.g"),w=Se("sourceLocB",f-1).concat("inIdx.b"),E=Se("sourceLocA",f-1).concat("inIdx.a"),T=o==="max"?"greaterThan":"lessThan",I=n?"":`
          inIdx = round(vec4(getBestIndicesAChannel(${d.join()}),
                             getBestIndicesAChannel(${g.join()}),
                             getBestIndicesAChannel(${w.join()}),
                             getBestIndicesAChannel(${E.join()})));`,$=`vec4(
            getAChannel(${d.join()}),
            hasNextCol ? getAChannel(${g.join()}) : 0.,
            hasNextRow ? getAChannel(${w.join()}) : 0.,
            hasNextRow && hasNextCol ? getAChannel(${E.join()}) : 0.)`,R=n?"":`
      float getBestIndicesAChannel(${x.join()}) {
        return getChannel(getBestIndicesA(${h.join()}),
                                          vec2(${h.slice(-2).join()}));
      }`;this.userCode=`
      float getAChannel(${x.join()}) {
        return getChannel(getA(${h.join()}),
                               vec2(${h.slice(-2).join()}));
      }
      ${R}
      void main() {
        ${c} coords = getOutputCoords();
        bool hasNextCol = ${u[l-1]} < ${a[l-1]-1};
        bool hasNextRow = ${u[l-2]} < ${a[l-2]-1};
        ${p}
        ivec4 srcIdx = ivec4(sourceLocR${m}, sourceLocG${m},
          sourceLocB${m}, sourceLocA${m}) * ${r};
        ivec4 inIdx = srcIdx;
        vec4 bestIndex = vec4(inIdx);
        vec4 bestValue = ${$};

        for (int i = 0; i < ${r}; i++) {
          inIdx = srcIdx;
          ${I}
          vec4 candidate = ${$};
          bvec4 nan = isnan(candidate);
          bvec4 replace = bvec4(
            vec4(${T}(candidate, bestValue)) * (vec4(1.0) - vec4(nan)));

          bestValue = vec4(replace.x  ? candidate.x : bestValue.x,
                           replace.y  ? candidate.y : bestValue.y,
                           replace.z  ? candidate.z : bestValue.z,
                           replace.w  ? candidate.w : bestValue.w);
          bestIndex = mix(bestIndex, vec4(inIdx), vec4(replace));
          srcIdx++;
        }
        setOutput(bestIndex);
      }
    `}};function $p(t,e,r){let o=[ht(t.shape),...mt(t.shape)],n={dtype:t.dtype,shape:o,dataId:t.dataId},s=[ht(e),...mt(e)],i=new vr(s,o),a=!0,l=[o],c=r.runWebGLProgram(i,[n],t.dtype,l,a);return{dataId:c.dataId,shape:e,dtype:c.dtype}}function G(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{shape:s}=o,i=r,a=y.sizeFromShape(n.shape),l=y.inferFromImplicitShape(s,a),c=y.sizeFromShape(l);y.assert(a===c,()=>`The new shape (${l}) has ${c} elements and the old shape (${n.shape}) has ${a} elements. The new shape and old shape must have the same number of elements.`);let u=i.texData.get(n.dataId);return u.isPacked&&!Lt(n.shape,l)&&!(u.texture!==null&&Lt(u.shape,l))?$p(n,l,i):(i.incRef(n.dataId),{dataId:n.dataId,shape:l,dtype:n.dtype})}var Rp={kernelName:Co,backendName:"webgl",kernelFunc:G};function Ap(t,e,r,o=null){let n=e.shape[0],s=e.shape[1];o!=null&&(n=o.shape[0],s=o.shape[1]);let i=C.computeOptimalWindowSize(s),a={windowSize:i,inSize:s,batchSize:n,outSize:Math.ceil(s/i)},l=new vn(a,r,o==null),c=[e];o!=null&&c.push(o);let u=t.runWebGLProgram(l,c,"int32");if(u.shape[1]===1)return u;let p=Ap(t,e,r,u);return t.disposeIntermediateTensorInfo(u),p}function Fp(t,e,r,o=null){let n=o!=null?o.shape:e.shape,s=n[n.length-1],i=C.computeOptimalWindowSize(s),a=new Sn(n,i,r,o==null),l=o==null?[e]:[e,o],c=t.runWebGLProgram(a,l,"int32");if(c.shape.length===e.shape.length){let u=Fp(t,e,r,c);return t.disposeIntermediateTensorInfo(c),u}return c}function _p(t,e,r,o){let n=[r];if(C.assertAxesAreInnerMostDims("arg"+o.charAt(0).toUpperCase()+o.slice(1),n,e.shape.length),!b().getBool("WEBGL_PACK_REDUCE")||e.shape.length<=2){let s=[],i=t.texData.get(e.dataId),a=i!==null&&i.isPacked,l=e;a&&(l=t.unpackTensor(e),s.push(l));let[c,u]=C.computeOutAndReduceShapes(l.shape,n),p=y.sizeFromShape(u),f=G({inputs:{x:l},backend:t,attrs:{shape:[-1,p]}});s.push(f);let h=Ap(t,f,o);s.push(h);let m=G({inputs:{x:h},backend:t,attrs:{shape:c}});return s.forEach(x=>t.disposeIntermediateTensorInfo(x)),m}return Fp(t,e,o)}var In=class{constructor(e,r){this.variableNames=["A"];let o=new Array(e.length);for(let i=0;i<o.length;i++)o[i]=e[r[i]];this.outputShape=o,this.rank=o.length;let n=ae(this.rank),s=dx(r);this.userCode=`
    void main() {
      ${n} resRC = getOutputCoords();
      setOutput(getA(${s}));
    }
    `}};function dx(t){let e=t.length;if(e>6)throw Error(`Transpose for rank ${e} is not yet supported`);let r=["resRC.x","resRC.y","resRC.z","resRC.w","resRC.u","resRC.v"],o=new Array(e);for(let n=0;n<t.length;n++)o[t[n]]=r[n];return o.join()}var Cn=class{constructor(e,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0;let o=new Array(e.length);for(let u=0;u<o.length;u++)o[u]=e[r[u]];if(this.outputShape=o,this.rank=o.length,this.rank>6)throw Error(`Packed transpose for rank ${this.rank} is not yet supported.`);let n=ae(this.rank),s=Fi("rc",this.rank),i=new Array(this.rank);for(let u=0;u<r.length;u++)i[r[u]]=s[u];let a=`vec2(${i.slice(-2).join()})`,l=`++${s[this.rank-1]} < ${o[this.rank-1]}`,c=`getChannel(getA(${i.join()}), ${a})`;this.userCode=`
    void main() {
      ${n} rc = getOutputCoords();
      vec4 result = vec4(0.);
      result[0] = ${c};
      if(${l}) {
        result[1] = ${c};
      }
      --${s[this.rank-1]};
      if(++${s[this.rank-2]} < ${o[this.rank-2]}) {
        result[2] = ${c};
        if(${l}) {
          result[3] = ${c};
        }
      }
      setOutput(result);
    }
    `}};function Cr(t,e,r){let o=b().getBool("WEBGL_PACK_ARRAY_OPERATIONS")?new Cn(t.shape,e):new In(t.shape,e);return r.runWebGLProgram(o,[t],t.dtype)}function $r(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{perm:s}=o,i=r,a=n.shape.length,l=new Array(a);for(let u=0;u<l.length;u++)l[u]=n.shape[s[u]];let c;if(i.shouldExecuteOnCPU([n])){let p=i.texData.get(n.dataId).values,f=po(p,n.shape,n.dtype,s,l);c=i.makeTensorInfo(l,n.dtype);let h=i.texData.get(c.dataId);h.values=f}else c=Cr(n,s,i);return c}var kp={kernelName:ba,backendName:"webgl",kernelFunc:$r};function gx(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{axis:s}=o,i=y.parseAxisParam(s,n.shape),a=C.getAxesPermutation(i,n.shape.length),l=n,c=[];a!=null&&(l=$r({inputs:{x:n},backend:r,attrs:{perm:a}}),c.push(l),i=C.getInnerMostAxes(i.length,l.shape.length)),C.assertAxesAreInnerMostDims("argMax",[i[0]],l.shape.length);let u=_p(r,l,i[0],"max");return c.forEach(p=>r.disposeIntermediateTensorInfo(p)),u}var Np={kernelName:Eo,backendName:"webgl",kernelFunc:gx};var xx="return float(a != b);",Dp=Ir({opSnippet:xx,cpuKernelImpl:tp,dtype:"bool"});function $n(t){let{inputs:e,backend:r}=t,{input:o}=e,n=r.texData.get(o.dataId);return de({inputs:{x:n.complexTensorInfos.real},backend:r})}var wx="return float(int(x));";function Op(t,e){let r=new Ge(t.shape,wx),o=e.runWebGLProgram(r,[t],"int32");return{dataId:o.dataId,shape:o.shape,dtype:o.dtype}}function ki(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{dtype:s}=o;if(s==="complex64"){if(n.dtype==="complex64")return de({inputs:{x:n},backend:r});let i=Yr(n.shape),a=ki({inputs:{x:n},backend:r,attrs:{dtype:"float32"}}),l=dt({inputs:{real:a,imag:i},backend:r});return i.dispose(),r.disposeIntermediateTensorInfo(a),l}if(n.dtype==="complex64"){let i=$n({inputs:{input:n},backend:r}),a=ki({inputs:{x:i},backend:r,attrs:{dtype:s}});return r.disposeIntermediateTensorInfo(i),a}if(!y.hasEncodingLoss(n.dtype,s)){let i=de({inputs:{x:n},backend:r});return{dataId:i.dataId,shape:i.shape,dtype:s}}if(r.shouldExecuteOnCPU([n])){let i=r.texData.get(n.dataId).values,[a,l,c]=Zu(i,n.shape,n.dtype,s);return r.makeTensorInfo(a,l,c)}if(s==="int32")return Op(n,r);if(s==="bool"){let i=r.makeTensorInfo([],"bool",y.getTypedArrayFromDType("bool",1)),l=Dp({inputs:{a:n,b:i},backend:r});return r.disposeIntermediateTensorInfo(i),l}throw new Error(`Error in Cast: failed to cast ${n.dtype} to ${s}`)}var Lp={kernelName:Et,backendName:"webgl",kernelFunc:ki};var Rn=class{constructor(e){this.outputShape=[],this.outputShape=C.computeOutShape(e,1),this.variableNames=e.map((i,a)=>`T${a}`);let r=new Array(e.length-1);r[0]=e[0][1];for(let i=1;i<r.length;i++)r[i]=r[i-1]+e[i][1];let o=[`if (yC < ${r[0]}) setOutput(getT0(yR, yC));`];for(let i=1;i<r.length;i++){let a=r[i-1];o.push(`else if (yC < ${r[i]}) setOutput(getT${i}(yR, yC-${a}));`)}let n=r.length,s=r[r.length-1];o.push(`else setOutput(getT${n}(yR, yC-${s}));`),this.userCode=`
      void main() {
        ivec2 coords = getOutputCoords();
        int yR = coords.x;
        int yC = coords.y;

        ${o.join(`
        `)}
      }
    `}};var Fn=class{constructor(e,r){this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[],this.outputShape=C.computeOutShape(e,r);let o=this.outputShape,n=o.length,s=ae(n),i=Se("coords",n),a=["x","y","z","w","u","v"].slice(0,n);this.variableNames=e.map((x,d)=>`T${d}`);let l=new Array(e.length-1);l[0]=e[0][r];for(let x=1;x<l.length;x++)l[x]=l[x-1]+e[x][r];let c=a[r],u=a.slice(-2),p=a.join(),f=`if (${c} < ${l[0]}) {
        return getChannel(
            getT0(${p}), vec2(${u.join()}));
        }`;for(let x=1;x<l.length;x++){let d=l[x-1];f+=`
        if (${c} < ${l[x]}  && ${c} >= ${l[x-1]}) {
          return getChannel(
            getT${x}(${An(a,c,d)}),
            vec2(${An(u,c,d)}));
        }`}let h=l.length,m=l[l.length-1];f+=`
        return getChannel(
          getT${h}(${An(a,c,m)}),
          vec2(${An(u,c,m)}));`,this.userCode=`
      float getValue(${a.map(x=>"int "+x)}) {
        ${f}
      }

      void main() {
        ${s} coords = getOutputCoords();
        vec4 result = vec4(getValue(${i}), 0., 0., 0.);

        ${i[n-1]} = ${i[n-1]} + 1;
        if (${i[n-1]} < ${o[n-1]}) {
          result.g = getValue(${i});
        }

        ${i[n-2]} = ${i[n-2]} + 1;
        if (${i[n-2]} < ${o[n-2]}) {
          result.a = getValue(${i});
        }

        ${i[n-1]} = ${i[n-1]} - 1;
        if (${i[n-2]} < ${o[n-2]} &&
            ${i[n-1]} < ${o[n-1]}) {
          result.b = getValue(${i});
        }
        setOutput(result);
      }
    `}};function An(t,e,r){let o=t.indexOf(e);return t.map((s,i)=>i===o?`${s} - ${r}`:s).join()}function Pp(t){let{inputs:e,backend:r}=t,{input:o}=e,n=r.texData.get(o.dataId);return de({inputs:{x:n.complexTensorInfos.imag},backend:r})}function Rr(t,e,r){let o=t[0].dtype;if(o==="complex64"){let h=t.map(w=>$n({inputs:{input:w},backend:r})),m=t.map(w=>Pp({inputs:{input:w},backend:r})),x=Rr(h,e,r),d=Rr(m,e,r),g=dt({inputs:{real:x,imag:d},backend:r});return h.forEach(w=>r.disposeIntermediateTensorInfo(w)),m.forEach(w=>r.disposeIntermediateTensorInfo(w)),r.disposeIntermediateTensorInfo(x),r.disposeIntermediateTensorInfo(d),g}let n=r.shouldExecuteOnCPU(t);if(o==="string"&&(n=!0),n){let h=t.map(T=>{let $=[-1,y.sizeFromShape(T.shape.slice(e))];return G({inputs:{x:T},backend:r,attrs:{shape:$}})}),m=h.map(T=>({vals:r.readSync(T.dataId),shape:T.shape})),x=C.computeOutShape(h.map(T=>T.shape),1),d=h[0].shape[0]===1,g=Ju(m,x,o,d),w=C.computeOutShape(t.map(T=>T.shape),e),E=r.makeTensorInfo(w,o,g);return h.forEach(T=>r.disposeIntermediateTensorInfo(T)),E}let s=t.filter(h=>y.sizeFromShape(h.shape)>0),i=b().getBool("WEBGL_PACK_ARRAY_OPERATIONS")&&s[0].shape.length>1;if(s.length===1){let h=i?new Ge(t[0].shape,Ke):new ot(t[0].shape,Ke);return r.runWebGLProgram(h,t,o)}let a=b().getNumber("WEBGL_MAX_TEXTURES_IN_SHADER");if(s.length>a){let h=[];for(let x=0;x<s.length;x+=a){let d=s.slice(x,x+a);h.push(Rr(d,e,r))}let m=Rr(h,e,r);for(let x of h)r.disposeIntermediateTensorInfo(x);return m}if(i){let h=new Fn(s.map(m=>m.shape),e);return r.runWebGLProgram(h,s,o)}let{tensors2D:l,outShape:c}=yx(s,e,r),u=new Rn(l.map(h=>h.shape)),p=r.runWebGLProgram(u,l,o);l.forEach(h=>r.disposeIntermediateTensorInfo(h));let f=G({inputs:{x:p},attrs:{shape:c},backend:r});return r.disposeIntermediateTensorInfo(p),f}function yx(t,e,r){let o=C.computeOutShape(t.map(s=>s.shape),e);return{tensors2D:t.map(s=>G({inputs:{x:s},attrs:{shape:[-1,y.sizeFromShape(s.shape.slice(e))]},backend:r})),outShape:o}}function Ni(t){let{inputs:e,backend:r,attrs:o}=t,{axis:n}=o,s=y.parseAxisParam(n,e[0].shape)[0],i=e.map(c=>c.shape);C.assertParamsConsistent(i,s);let a=C.computeOutShape(e.map(c=>c.shape),s);if(y.sizeFromShape(a)===0)return r.makeTensorInfo(a,e[0].dtype,[]);let l=e.filter(c=>y.sizeFromShape(c.shape)>0);return l.length===1?de({inputs:{x:l[0]},backend:r}):Rr(l,s,r)}var Bp={kernelName:To,backendName:"webgl",kernelFunc:Ni};var _n=class{constructor(e){this.variableNames=["A"];let r=j(),[o,n]=e;this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];
        vec2 uv = (vec2(texC, texR) + halfCR) / vec2(${n}.0, ${o}.0);

        vec4 values = ${r.texture2D}(A, uv);
        float value;
        if (depth == 0) {
          value = values.r;
        } else if (depth == 1) {
          value = values.g;
        } else if (depth == 2) {
          value = values.b;
        } else if (depth == 3) {
          value = values.a;
        }

        setOutput(floor(value * 255.0 + 0.5));
      }
    `}};var kn=class{constructor(e){this.variableNames=["A"],this.packedInputs=!1,this.packedOutput=!0;let r=j(),[o,n]=e;this.outputShape=e,this.userCode=`
      void main() {
        ivec3 coords = getOutputCoords();
        int texR = coords[0];
        int texC = coords[1];
        int depth = coords[2];

        vec4 result = vec4(0.);

        for(int row=0; row<=1; row++) {
          for(int col=0; col<=1; col++) {
            texC = coords[1] + row;
            depth = coords[2] + col;

            vec2 uv = (vec2(texC, texR) + halfCR) /
                       vec2(${n}.0, ${o}.0);
            vec4 values = ${r.texture2D}(A, uv);
            float value;
            if (depth == 0) {
              value = values.r;
            } else if (depth == 1) {
              value = values.g;
            } else if (depth == 2) {
              value = values.b;
            } else if (depth == 3) {
              value = values.a;
            }

            result[row * 2 + col] = floor(value * 255.0 + 0.5);
          }
        }

        ${r.output} = result;
      }
    `}};var Mp={kernelName:Lr,backendName:"webgl",kernelFunc:Ex},Ar,Di=b().getBool("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU");function Ex(t){let{inputs:e,backend:r,attrs:o}=t,{pixels:n}=e,{numChannels:s}=o,i=typeof HTMLVideoElement<"u"&&n instanceof HTMLVideoElement,a=typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement,[l,c]=i?[n.videoWidth,n.videoHeight]:[n.width,n.height],u=[c,l],p=[c,l,s];if(a||i){let x=b().getBool("CANVAS2D_WILL_READ_FREQUENTLY_FOR_GPU");(Ar==null||x!==Di)&&(Di=x,Ar=document.createElement("canvas").getContext("2d",{willReadFrequently:Di})),Ar.canvas.width=l,Ar.canvas.height=c,Ar.drawImage(n,0,0,l,c),n=Ar.canvas}let f=r.makeTensorInfo(u,"int32");r.texData.get(f.dataId).usage=se.PIXELS,r.gpgpu.uploadPixelDataToTexture(r.getTexture(f.dataId),n);let h=b().getBool("WEBGL_PACK")?new kn(p):new _n(p),m=r.runWebGLProgram(h,[f],"int32");return r.disposeData(f.dataId),m}var Nn=class{constructor(e,r=!1,o=null,n=!1,s=!1){this.variableNames=["x","W"],this.outputShape=e.outShape;let i=e.padInfo.top,a=e.padInfo.left,l=e.strideHeight,c=e.strideWidth,u=e.dilationHeight,p=e.dilationWidth,f=e.filterHeight,h=e.filterWidth,m=Math.floor(e.inChannels/4)*4,x=e.inChannels%4,d=e.dataFormat==="channelsLast",g=d?1:2,w=d?2:3,E=d?3:1,T="",I="";o&&(n?T=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${o}
        }`:s?T=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${o}
        }`:T=`
          float activation(float x) {
            ${o}
          }
        `,I="result = activation(result);");let $=r?"result += getBiasAtOutCoords();":"";r&&this.variableNames.push("bias"),n&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${T}

      const ivec2 strides = ivec2(${l}, ${c});
      const ivec2 pads = ivec2(${i}, ${a});

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords[0];
        int d2 = coords[${E}];

        ivec2 xRCCorner =
            ivec2(coords[${g}], coords[${w}]) * strides - pads;
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, d2) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        for (int wR = 0; wR < ${f}; wR++) {
          int xR = xRCorner + wR * ${u};

          if (xR < 0 || xR >= ${e.inHeight}) {
            continue;
          }

          for (int wC = 0; wC < ${h}; wC++) {
            int xC = xCCorner + wC * ${p};

            if (xC < 0 || xC >= ${e.inWidth}) {
              continue;
            }

            for (int d1 = 0; d1 < ${m}; d1 += 4) {
              vec4 wValues = vec4(
                getW(wR, wC, d1, d2),
                getW(wR, wC, d1 + 1, d2),
                getW(wR, wC, d1 + 2, d2),
                getW(wR, wC, d1 + 3, d2)
              );

              if (${d}) {
                vec4 xValues = vec4(
                  getX(batch, xR, xC, d1),
                  getX(batch, xR, xC, d1 + 1),
                  getX(batch, xR, xC, d1 + 2),
                  getX(batch, xR, xC, d1 + 3)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec4 xValues = vec4(
                  getX(batch, d1, xR, xC),
                  getX(batch, d1 + 1, xR, xC),
                  getX(batch, d1 + 2, xR, xC),
                  getX(batch, d1 + 3, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }
            }

            if (${x===1}) {

              if (${d}) {
                dotProd +=
                    getX(batch, xR, xC, ${m}) *
                    getW(wR, wC, ${m}, d2);
              } else {
                dotProd +=
                    getX(batch, ${m}, xR, xC) *
                    getW(wR, wC, ${m}, d2);
              }

            } else if (${x===2}) {
              vec2 wValues = vec2(
                getW(wR, wC, ${m}, d2),
                getW(wR, wC, ${m} + 1, d2)
              );

              if (${d}) {
                vec2 xValues = vec2(
                  getX(batch, xR, xC, ${m}),
                  getX(batch, xR, xC, ${m} + 1)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec2 xValues = vec2(
                  getX(batch, ${m}, xR, xC),
                  getX(batch, ${m} + 1, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            } else if (${x===3}) {
              vec3 wValues = vec3(
                getW(wR, wC, ${m}, d2),
                getW(wR, wC, ${m} + 1, d2),
                getW(wR, wC, ${m} + 2, d2)
              );

              if (${d}) {
                vec3 xValues = vec3(
                  getX(batch, xR, xC, ${m}),
                  getX(batch, xR, xC, ${m} + 1),
                  getX(batch, xR, xC, ${m} + 2)
                );
                dotProd += dot(xValues, wValues);
              } else {
                vec3 xValues = vec3(
                  getX(batch, ${m}, xR, xC),
                  getX(batch, ${m} + 1, xR, xC),
                  getX(batch, ${m} + 2, xR, xC)
                );
                dotProd += dot(xValues, wValues);
              }

            }
          }
        }

        float result = dotProd;
        ${$}
        ${I}
        setOutput(result);
      }
    `}};var Dn=class{constructor(e,r=!1,o=null,n=!1,s=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=V(this.outputShape.length);let i=e.padInfo.left,a=e.strideWidth,l=e.dilationWidth,c=e.filterHeight,u=e.filterWidth,p=u,f=`
       int xR; int xC; int xCOffset;
       vec4 wTexel; vec4 previous; vec4 final;`;for(let d=0;d<u;d++)f+=`
           vec4 xTexelC${d*2};
           int xTexelC${d*2}Ready;
           vec4 xTexelC${d*2+1};
           int xTexelC${d*2+1}Ready;
           vec4 xC${d};`;f+=`
     for (int r = 0; r < ${c}; r++) {
      for (int d1 = 0; d1 < ${e.inChannels}; d1 += 2) {
       `;for(let d=0;d<u;d++)f+=`
           xTexelC${d*2} = vec4(0.0);
           xTexelC${d*2}Ready = 0;
           xTexelC${d*2+1} = vec4(0.0);
           xTexelC${d*2+1}Ready = 0;
           xC${d} = vec4(0.0);`;f+=`
         xR = xRCorner + r * dilations[0];
         if (xR >=0 && xR < inDims[0]) {
       `;for(let d=0;d<(p+1)/2;d++){let g=d*2;if(f+=`
           xC = xCCorner + ${g*l};
           `,a===1){if(g<u&&(i%2===1?(f+=`
                 xCOffset = xC + 1;
                 if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${g}Ready == 0) {
                   xTexelC${g} = getX(batch, xR, xCOffset, d1);

                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${g}.zw = vec2(0.0);
                   }
                   xTexelC${g}Ready = 1;
                 }
               `,l===1&&g>0?f+=`
                 xC${g} = vec4(xTexelC${g-2}.zw, xTexelC${g}.xy);
                 `:f+=`
                   xCOffset = xC + 1 - 2;

                   if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       previous.zw = vec2(0.0);
                     }

                     xC${g} = vec4(previous.zw, xTexelC${g}.xy);
                   } else {
                     xC${g} = vec4(0.0, 0.0, xTexelC${g}.xy);
                   }
                   `):f+=`
                 if (xC >= 0 && xC < inDims[1] && xTexelC${g}Ready == 0) {
                   xTexelC${g} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${g}.zw = vec2(0.0);
                   }
                   xTexelC${g}Ready = 1;
                 }

                 xC${g} = xTexelC${g};
                 `,g+1<u)){let w=i%2===0?y.nearestLargerEven(l):l;l%2===0&&i%2===1||l%2!==0&&i%2!==1?(f+=`
                   xCOffset = xC + imod(pads[1], 2) + ${w};

                   if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${g+1}Ready == 0) {
                     xTexelC${g+1} = getX(batch, xR, xCOffset, d1);

                     // Need to manually clear unused channels in case
                     // we're reading from recycled texture.
                     if (xCOffset + 1 >= inDims[1]) {
                       xTexelC${g+1}.zw = vec2(0.0);
                     }
                     xTexelC${g+1}Ready = 1;
                   }
                   `,l>1?f+=`
                     xCOffset -= 2;
                     if (xCOffset >= 0 && xCOffset < inDims[1]) {
                      previous = getX(batch, xR, xCOffset, d1);
                      xC${g+1} = vec4(previous.zw, xTexelC${g+1}.xy);
                     } else {
                      xC${g+1} = vec4(0.0, 0.0, xTexelC${g+1}.xy);
                     }
                     `:f+=`
                     xC${g+1} = vec4(xTexelC${g}.zw, xTexelC${g+1}.xy);
                     `):w===1?f+=`
                     xC${g+1} = xTexelC${g};
                     `:f+=`
                     xCOffset = xC + ${w};

                     if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${g+1}Ready == 0) {
                       xTexelC${g+1} = getX(batch, xR, xCOffset, d1);
                       if (xCOffset + 1 >= inDims[1]) {
                         xTexelC${g+1}.zw = vec2(0.0);
                       }
                       xTexelC${g+1}Ready = 1;
                     }

                     xC${g+1} = xTexelC${g+1};
                     `}}else g<u&&(i%2===1?(f+=`
                 xCOffset = xC + 1 - strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${g}Ready == 0) {
                   xTexelC${g} = getX(batch, xR, xCOffset, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${g}.zw = vec2(0.0);
                   }
                   xTexelC${g}Ready = 1;
                 }

                 if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${g+1}Ready == 0) {
                   xTexelC${g+1} = getX(batch, xR, xC + 1, d1);
                   // Need to manually clear unused channels in case
                   // we're reading from recycled texture.
                   if (xC + 2 >= inDims[1]) {
                     xTexelC${g+1}.zw = vec2(0.0);
                   }
                   xTexelC${g+1}Ready = 1;
                 }

                 xC${g} = vec4(xTexelC${g}.zw, xTexelC${g+1}.zw);
               `,g+1<u&&(f+=`
                   final = vec4(0.0);
                   xCOffset = xC + 1 + strides[1];
                   if(xCOffset >= 0 && xCOffset < inDims[1]) {
                     final = getX(batch, xR, xCOffset, d1);
                   }
                   xC${g+1} = vec4(xTexelC${g+1}.xy, final.xy);
                 `)):(f+=`
                 if(xC >= 0 && xC < inDims[1] && xTexelC${g}Ready == 0) {
                   xTexelC${g} = getX(batch, xR, xC, d1);
                   if (xC + 1 >= inDims[1]) {
                     xTexelC${g}.zw = vec2(0.0);
                   }
                   xTexelC${g}Ready = 1;
                 }

                 xCOffset = xC + strides[1];
                 if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${g+1}Ready == 0) {
                   xTexelC${g+1} = getX(batch, xR, xCOffset, d1);
                   if (xCOffset + 1 >= inDims[1]) {
                     xTexelC${g+1}.zw = vec2(0.);
                   }
                   xTexelC${g+1}Ready = 1;
                 }

                 xC${g} = vec4(
                   xTexelC${g}.xy, xTexelC${g+1}.xy);
               `,g+1<u&&(f+=`
                   xC${g+1} = vec4(xTexelC${g}.zw, xTexelC${g+1}.zw);
                 `)));g<u&&(f+=`
             wTexel = getW(r, ${g}, d1, d2);
             dotProd += xC${g}.xxzz * vec4(wTexel.xy, wTexel.xy);
             if(d1 + 1 < ${e.inChannels}) {
               dotProd += xC${g}.yyww * vec4(wTexel.zw, wTexel.zw);
             }
           `,g+1<u&&(f+=`
               wTexel = getW(r, ${g+1}, d1, d2);
               dotProd += xC${g+1}.xxzz * vec4(wTexel.xy, wTexel.xy);
               if(d1 + 1 < ${e.inChannels}) {
                 dotProd += xC${g+1}.yyww * vec4(wTexel.zw, wTexel.zw);
               }
             `))}f+=`
     }
   `,f+=`
     }
   `,f+=`
     }
   `;let h="",m="";o&&(n?h=`vec4 activation(vec4 a) {
           vec4 b = getPreluActivationWeightsAtOutCoords();
           ${o}
         }`:s?h=`vec4 activation(vec4 a) {
           vec4 b = getLeakyreluAlphaAtOutCoords();
           ${o}
         }`:h=`vec4 activation(vec4 x) {
           ${o}
         }`,m="result = activation(result);");let x=r?"result += getBiasAtOutCoords();":"";r&&this.variableNames.push("bias"),n&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
       ${h}

       void main() {
         ivec4 coords = getOutputCoords();
         int batch = coords.x;
         ivec2 xRCCorner = coords.yz * strides - pads;
         int d2 = coords.w;
         int xRCorner = xRCCorner.x;
         int xCCorner = xRCCorner.y;

         //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
         vec4 dotProd = vec4(0.000000000000001);

         ${f}

         vec4 result = dotProd - vec4(0.000000000000001);
         ${x}
         ${m}
         setOutput(result);
       }
     `}};var On=class{constructor(e,r){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"inputShape",type:"ivec4"},{name:"pad",type:"ivec2"},{name:"stride",type:"ivec2"},{name:"dilation",type:"ivec2"},{name:"inChannels",type:"int"},{name:"itemsPerBlockRow",type:"int"},{name:"outWidth",type:"int"}],this.outputShape=e,this.enableShapeUniforms=V(this.outputShape.length);let{dataFormat:o}=r,n=j(),s=o==="channelsLast",i=s?1:2,a=s?2:3,l=this.enableShapeUniforms?"if(blockIndex < outShape[2] && pos < outShape[1]) {":`if(blockIndex < ${e[2]} && pos < ${e[1]}) {`,c="";for(let u=0;u<=1;u++)for(let p=0;p<=1;p++)c+=`
          blockIndex = rc.z + ${p};
          pos = rc.y + ${u};

          ${l}
            offsetY = int(blockIndex / outWidth) * stride[0] - pad[0];
            d0 = offsetY + dilation[0] * (pos / itemsPerBlockRow);

            if(d0 < inputShape[${i}] && d0 >= 0) {
              // Use custom imod instead mod. On Intel GPU, mod may generate
              // unexpected value.
              // https://github.com/tensorflow/tfjs/issues/5447
              offsetX = imod(blockIndex, outWidth) * stride[1] - pad[1];
              d1 = offsetX + dilation[1] * (imod(pos, itemsPerBlockRow) /
                  inChannels);

              if(d1 < inputShape[${a}] && d1 >= 0) {

                ch = imod(pos, inChannels);

                if (${s}) {
                  innerDims = vec2(d1, ch);
                  result[${u*2+p}] = getChannel(
                    getA(rc.x, d0, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                } else {
                  innerDims = vec2(d0, d1);
                  result[${u*2+p}] = getChannel(
                    getA(rc.x, ch, int(innerDims.x),
                    int(innerDims.y)), innerDims);
                }
              }
            }
          }
        `;this.userCode=`
      void main() {
        ivec3 rc = getOutputCoords();

        vec4 result = vec4(0);

        int blockIndex, pos, offsetY, d0, offsetX, d1, ch;
        vec2 innerDims;

        ${c}

        ${n.output} = result;
      }
    `}};var Fr=class{constructor(e,r,o,n=!1,s=!1,i=!1,a=null,l=!1,c=!1){this.variableNames=["matrixA","matrixB"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=o,this.enableShapeUniforms=V(this.outputShape.length);let u=n?e[1]:e[2],p=Math.ceil(u/2),f=n?"i * 2, rc.y":"rc.y, i * 2",h=s?"rc.z, i * 2":"i * 2, rc.z",m=n?["a.xxyy","a.zzww"]:["a.xxzz","a.yyww"],x=s?["b.xzxz","b.ywyw"]:["b.xyxy","b.zwzw"],d="",g="";a&&(l?d=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${a}
        }`:c?d=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${a}
        }`:d=`vec4 activation(vec4 x) {
          ${a}
        }`,g="result = activation(result);");let w=i?"result += getBiasAtOutCoords();":"";i&&this.variableNames.push("bias"),l&&this.variableNames.push("preluActivationWeights"),c&&this.variableNames.push("leakyreluAlpha");let E="rc.x",T="rc.x";e[0]<r[0]?E=`imod(rc.x, ${e[0]})`:r[0]<e[0]&&(T=`imod(rc.x, ${r[0]})`),this.userCode=`
      ${d}
      // Don't use uniform for sharedDimensionPacked for performance.
      const float sharedDimension = ${p}.0;

      vec4 dot2x2ARowBCol(ivec3 rc) {
        vec4 result = vec4(0);
        int batchA = ${E};
        int batchB = ${T};
        for (int i = 0; i < ${p}; i++) {
          vec4 a = getMatrixA(batchA, ${f});
          vec4 b = getMatrixB(batchB, ${h});

          // These swizzled products need to be separately added.
          // See: https://github.com/tensorflow/tfjs/issues/1735
          result += (${m[0]} * ${x[0]});
          result += (${m[1]} * ${x[1]});
        }
        return result;
      }

      void main() {
        ivec3 rc = getOutputCoords();
        vec4 result = dot2x2ARowBCol(rc);

        ${w}

        ${g}

        setOutput(result);
      }
    `}};var Oi={REAL:"return areal * breal - aimag * bimag;",IMAG:"return areal * bimag + aimag * breal;"},ho=class{constructor(e,r,o){this.variableNames=["AReal","AImag","BReal","BImag"],this.outputShape=C.assertAndGetBroadcastShape(r,o),this.userCode=`
      float binaryOpComplex(
          float areal, float aimag, float breal, float bimag) {
        ${e}
      }

      void main() {
        float areal = getARealAtOutCoords();
        float aimag = getAImagAtOutCoords();
        float breal = getBRealAtOutCoords();
        float bimag = getBImagAtOutCoords();
        setOutput(binaryOpComplex(areal, aimag, breal, bimag));
      }
    `}};var Up="return a * b;";function Li(t){let{inputs:e,backend:r}=t,{a:o,b:n}=e,s=C.upcastType(o.dtype,n.dtype);if(o.dtype==="complex64"){let a=r.texData.get(o.dataId),l=r.texData.get(n.dataId),c=new ho(Oi.REAL,o.shape,n.shape),u=new ho(Oi.IMAG,o.shape,n.shape),p=[{dataId:a.complexTensorInfos.real.dataId,dtype:a.complexTensorInfos.real.dtype,shape:o.shape},{dataId:a.complexTensorInfos.imag.dataId,dtype:a.complexTensorInfos.imag.dtype,shape:o.shape},{dataId:l.complexTensorInfos.real.dataId,dtype:l.complexTensorInfos.real.dtype,shape:n.shape},{dataId:l.complexTensorInfos.imag.dataId,dtype:l.complexTensorInfos.imag.dtype,shape:n.shape}],f=r.runWebGLProgram(c,p,"float32"),h=r.runWebGLProgram(u,p,"float32"),m=dt({inputs:{real:f,imag:h},backend:r});return r.disposeIntermediateTensorInfo(f),r.disposeIntermediateTensorInfo(h),m}if(r.shouldExecuteOnCPU([o,n])){let a=r.texData.get(o.dataId),l=r.texData.get(n.dataId),[c,u]=ep(o.shape,n.shape,a.values,l.values,s),p=r.makeTensorInfo(u,s),f=r.texData.get(p.dataId);return f.values=c,p}let i;return b().getBool("WEBGL_PACK_BINARY_OPERATIONS")?i=new Sr(Up,o.shape,n.shape):i=new Mt(Up,o.shape,n.shape),r.runWebGLProgram(i,[o,n],s)}var Gp={kernelName:Qt,backendName:"webgl",kernelFunc:Li};var mo=class{constructor(e,r){this.variableNames=["x"];let{windowSize:o,batchSize:n,inSize:s,outSize:i}=e;this.outputShape=[n,i];let a=Math.floor(o/4)*4,l=o%4,c="sumValue += dot(values, ones);";if(r!=null){let p=1/r;c=`sumValue += dot(values * ${y.isInt(p)?p.toPrecision(2):p}, ones);`}let u="";s%o>0&&(u=`
        if (inIdx < 0 || inIdx >= ${s}) {
          return 0.0;
        }
      `),this.userCode=`
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${u}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${o};

        float sumValue = 0.0;

        for (int i = 0; i < ${a}; i += 4) {
          int inIdx = inOffset + i;
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${c}
        }

        int inIdx = inOffset + ${a};
        if (${l===1}) {
          vec4 values = vec4(getValue(batch, inIdx), 0.0, 0.0, 0.0);

          ${c}
        } else if (${l===2}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1), 0.0, 0.0);

          ${c}
        } else if (${l===3}) {
          vec4 values = vec4(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2), 0.0);

          ${c}
        }
        setOutput(sumValue);
      }
    `}};var Ln=class{constructor(e,r){this.variableNames=["x"];let{windowSize:o,batchSize:n,inSize:s,outSize:i}=e;this.outputShape=[n,i];let a="0.0",l="";r==="prod"?a="1.0":r==="min"?(a="1.0 / 1e-20",l="min"):r==="max"&&(a="-1.0 / 1e-20",l="max");let c=`${r}(${r}(${r}(minMaxValue[0], minMaxValue[1]), minMaxValue[2]), minMaxValue[3])`;r==="sum"?c="sumValue":r==="prod"?c="prodValue":r==="all"?c="allValue":r==="any"&&(c="anyValue");let u=Math.floor(o/4)*4,p=o%4,f=`
      if (${r==="sum"}) {
        sumValue += dot(values, ones);
      } else if (${r==="prod"}) {
        vec2 tmp = vec2(values[0], values[1]) * vec2(values[2], values[3]);
        prodValue *= tmp[0] * tmp[1];
      } else {
        minMaxValue = ${l}(values, minMaxValue);
        if (${r==="min"} || ${r==="max"}) {
          minMaxValue = ${l}(values, minMaxValue);
          bvec4 isNaN = isnan(values);
          if (isNaN.r || isNaN.g || isNaN.b || isNaN.a) {
            minMaxValue = vec4(NAN);
          }
        }
      }
    `,h="vec4";r==="all"?(a="1.0",f=`
        bool reducedAllValue = all(values);
        float floatedReducedAllValue = float(reducedAllValue);
        allValue = float(allValue >= 1.0 && floatedReducedAllValue >= 1.0);
      `,h="bvec4"):r==="any"&&(a="0.0",f=`
        bool reducedAnyValue = any(values);
        float floatedReducedAnyValue = float(reducedAnyValue);
        anyValue = float(anyValue >= 1.0 || floatedReducedAnyValue >= 1.0);
      `,h="bvec4");let m="";s%o>0&&(m=`
        if (inIdx < 0 || inIdx >= ${s}) {
          return initializationValue;
        }
      `),this.userCode=`
      const float initializationValue = ${a};
      const vec4 ones = vec4(1.0, 1.0, 1.0, 1.0);

      float getValue(int batch, int inIdx) {
        ${m}
        return getX(batch, inIdx);
      }

      void main() {
        ivec2 coords = getOutputCoords();
        int batch = coords[0];
        int outIdx = coords[1];
        int inOffset = outIdx * ${o};

        vec4 minMaxValue = vec4(${a});
        float prodValue = 1.0;
        float sumValue = 0.0;
        float allValue = 1.0;
        float anyValue = 0.0;

        for (int i = 0; i < ${u}; i += 4) {
          int inIdx = inOffset + i;
          ${h} values = ${h}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            getValue(batch, inIdx + 3)
          );

          ${f}
        }

        int inIdx = inOffset + ${u};
        if (${p===1}) {
          ${h} values = ${h}(
            getValue(batch, inIdx),
            initializationValue,
            initializationValue,
            initializationValue
          );

          ${f}
        } else if (${p===2}) {
          ${h} values = ${h}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            initializationValue,
            initializationValue
          );

          ${f}
        } else if (${p===3}) {
          ${h} values = ${h}(
            getValue(batch, inIdx),
            getValue(batch, inIdx + 1),
            getValue(batch, inIdx + 2),
            initializationValue
          );

          ${f}
        }
        setOutput(${c});
      }
    `}};function Tx(t){let e=[];for(;e.length===0||e[e.length-1].outSize!==1;){let r=e.length?e[e.length-1].outSize:t[1],o=C.computeOptimalWindowSize(r);e.push({inSize:r,windowSize:o,outSize:Math.ceil(r/o)})}return e}function Pn(t,e,r,o){let n=Tx(t.shape),s=t;for(let i=0;i<n.length;i++){let{inSize:a,windowSize:l,outSize:c}=n[i],u,p;r==="mean"?u=i===0?new mo({windowSize:l,inSize:a,batchSize:t.shape[0],outSize:c},a):new mo({windowSize:l,inSize:a,batchSize:t.shape[0],outSize:c}):u=new Ln({windowSize:l,inSize:a,batchSize:t.shape[0],outSize:c},r),p=s,s=o.runWebGLProgram(u,[s],e),p.dataId!==t.dataId&&o.disposeIntermediateTensorInfo(p)}return s}function Wp(t,e,r,o){let n=e,s=t.shape.length,i=y.parseAxisParam(n,t.shape),a=i,l=C.getAxesPermutation(a,s),c=l!=null,u=t;c&&(u=Cr(t,l,o),a=C.getInnerMostAxes(a.length,s)),C.assertAxesAreInnerMostDims("sum",a,s);let[p,f]=C.computeOutAndReduceShapes(u.shape,a),h=p;r&&(h=C.expandShapeToKeepDim(p,i));let m=y.sizeFromShape(f),d=y.sizeFromShape(t.shape)/m,g=G({inputs:{x:u},attrs:{shape:[d,m]},backend:o}),w=ws(t.dtype),E=Pn(g,w,"sum",o),T=G({inputs:{x:E},attrs:{shape:h},backend:o});return o.disposeIntermediateTensorInfo(g),o.disposeIntermediateTensorInfo(E),c&&o.disposeIntermediateTensorInfo(u),T}function Pi(t){let{inputs:e,backend:r,attrs:o}=t,{x:n}=e,{axis:s,keepDims:i}=o;return Wp(n,s,i,r)}var Vp={kernelName:"Sum",backendName:"webgl",kernelFunc:Pi};var Bi=1e3;function Mi({a:t,b:e,transposeA:r,transposeB:o,backend:n,bias:s=null,preluActivationWeights:i=null,leakyreluAlpha:a=0,activation:l=null}){let c=t.shape.length,u=e.shape.length,p=r?t.shape[c-2]:t.shape[c-1],f=o?e.shape[u-1]:e.shape[u-2],h=r?t.shape[c-1]:t.shape[c-2],m=o?e.shape[u-2]:e.shape[u-1],x=t.shape.slice(0,-2),d=e.shape.slice(0,-2),g=y.sizeFromShape(x),w=y.sizeFromShape(d),T=Rt.assertAndGetBroadcastShape(t.shape.slice(0,-2),e.shape.slice(0,-2)).concat([h,m]);y.assert(p===f,()=>`Error in matMul: inner shapes (${p}) and (${f}) of Tensors with shapes ${t.shape} and ${e.shape} and transposeA=${r} and transposeB=${o} must match.`);let I=r?[g,p,h]:[g,h,p],$=o?[w,m,f]:[w,f,m],R=G({inputs:{x:t},backend:n,attrs:{shape:I}}),A=G({inputs:{x:e},backend:n,attrs:{shape:$}}),D=[R,A],L=Math.max(g,w),M=r?R.shape[1]:R.shape[2],X=s!=null,ge=i!=null,Ie=l==="leakyrelu",xe=l!=null?nt(l,!0):null,Ut=X||ge||Ie||xe!=null,Gt;if((h===1||m===1)&&M>Bi&&Ut===!1){let st=R,Wt=A;r&&(st=$r({inputs:{x:R},backend:n,attrs:{perm:[0,2,1]}}),D.push(st)),o&&(Wt=$r({inputs:{x:A},backend:n,attrs:{perm:[0,2,1]}}),D.push(Wt));let Vt=m!==1,go=m===1,Vn=st;Vt&&(Vn=G({inputs:{x:st},backend:n,attrs:{shape:[L,M,1]}}),D.push(Vn));let ef=m===1?2:1,zn=Wt;go&&(zn=G({inputs:{x:Wt},backend:n,attrs:{shape:[L,1,M]}}),D.push(zn));let Gi=Li({inputs:{a:Vn,b:zn},backend:n});Gt=Pi({inputs:{x:Gi},backend:n,attrs:{axis:ef,keepDims:!0}}),D.push(Gi)}else{let st=Ce(t.dtype,e.dtype),Wt=new Fr(I,$,[L,h,m],r,o,X,xe,ge,Ie),Vt=[R,A];if(s!=null&&Vt.push(s),ge&&Vt.push(i),Ie){let go=n.makeTensorInfo([],"float32",y.createScalarValue(a,"float32"));Vt.push(go),D.push(go)}Gt=n.runWebGLProgram(Wt,Vt,st)}let Ae=G({inputs:{x:Gt},backend:n,attrs:{shape:T}});D.push(Gt);for(let st of D)n.disposeIntermediateTensorInfo(st);return Ae}function Bn(t,e){let r=t.length;return r>=3?e?[...t.slice(0,-3),t[r-3]*t[r-2],t[r-1]]:[...t.slice(0,-3),t[r-3],t[r-2]*t[r-1]]:!e&&r===1&&t[0]>1?[t[0],1]:null}function zp({x:t,filter:e,convInfo:r,backend:o,bias:n=null,preluActivationWeights:s=null,leakyreluAlpha:i=0,activation:a=null}){let l=t.shape,c=o.texData.get(t.dataId),u=r.inChannels,p=l[0]*l[1]*l[2],f=r.outChannels,h=r.dataFormat==="channelsLast",m=!1,x=!1,d,g=[];if(s!=null){let T=Bn(s.shape,h);T!=null&&(s=G({inputs:{x:s},backend:o,attrs:{shape:T}}),g.push(s))}if(n!=null){let T=Bn(n.shape,h);T!=null&&(n=G({inputs:{x:n},backend:o,attrs:{shape:T}}),g.push(n))}if(!((p===1||f===1)&&u>Bi)&&c.isPacked&&h&&c.texture!=null&&l[2]%2!==0&&y.arraysEqual(c.shape.slice(-3),l.slice(-3))){let T=l[0]*l[1]*(l[2]+1),I={dataId:t.dataId,shape:[1,T,r.inChannels],dtype:t.dtype},$=c.shape;c.shape=c.shape.slice(),c.shape[c.shape.length-2]++,y.assert(Lt(c.shape,I.shape),()=>`packed reshape ${c.shape} to ${I.shape} isn't free`);let R=G({inputs:{x:e},backend:o,attrs:{shape:[1,r.inChannels,r.outChannels]}});g.push(R);let A=Mi({a:I,b:R,backend:o,transposeA:m,transposeB:x,bias:n,activation:a,preluActivationWeights:s,leakyreluAlpha:i}),D=o.texData.get(A.dataId);y.assert(D.isPacked,()=>"batchMatMul result is expected to be packed"),c.shape=$,D.shape=r.outShape,d=de({inputs:{x:A},backend:o}),d.shape=r.outShape,g.push(A)}else{let T=r.outHeight*r.outWidth,I=G({inputs:{x:t},backend:o,attrs:{shape:h?[r.batchSize,T,r.inChannels]:[r.batchSize,r.inChannels,T]}}),$=G({inputs:{x:e},backend:o,attrs:{shape:[1,r.inChannels,r.outChannels]}}),R=Mi({a:h?I:$,b:h?$:I,transposeA:!h,transposeB:x,backend:o,bias:n,activation:a,preluActivationWeights:s,leakyreluAlpha:i});d=G({inputs:{x:R},backend:o,attrs:{shape:r.outShape}}),g.push(I),g.push($),g.push(R)}for(let T of g)o.disposeIntermediateTensorInfo(T);return d}function Hp({x:t,filter:e,convInfo:r,backend:o,bias:n=null,preluActivationWeights:s=null,leakyreluAlpha:i=0,activation:a=null}){let{filterWidth:l,filterHeight:c,inChannels:u,outWidth:p,outHeight:f,dataFormat:h}=r,m=h==="channelsLast",x=l*c*u,d=f*p,g=[r.batchSize,x,d],w=!0,E=!1,T=[];if(s!=null){let Ae=Bn(s.shape,m);Ae!=null&&(s=G({inputs:{x:s},backend:o,attrs:{shape:Ae}}),T.push(s))}if(n!=null){let Ae=Bn(n.shape,m);Ae!=null&&(n=G({inputs:{x:n},backend:o,attrs:{shape:Ae}}),T.push(n))}let I=G({inputs:{x:e},backend:o,attrs:{shape:[1,x,y.sizeFromShape(e.shape)/x]}});T.push(I);let $=new On(g,r),R=[t.shape,[r.padInfo.top,r.padInfo.left],[r.strideHeight,r.strideWidth],[r.dilationHeight,r.dilationWidth],[r.inChannels],[r.filterWidth*r.inChannels],[r.outWidth]],A=o.runWebGLProgram($,[t],"float32",R),D=G({inputs:{x:A},backend:o,attrs:{shape:g}});T.push(A),T.push(D);let L=n!=null,M=s!=null,X=a==="leakyrelu",ge=a?nt(a,!0):null,Ie=new Fr(m?D.shape:I.shape,m?I.shape:D.shape,m?[r.batchSize,d,r.outChannels]:[r.batchSize,r.outChannels,d],w,E,L,ge,M,X),xe=m?[D,I]:[I,D];if(n&&xe.push(n),M&&xe.push(s),X){let Ae=o.makeTensorInfo([],"float32",y.createScalarValue(i,"float32"));xe.push(Ae),T.push(Ae)}let Ut=o.runWebGLProgram(Ie,xe,"float32"),Gt=G({inputs:{x:Ut},backend:o,attrs:{shape:r.outShape}});T.push(Ut);for(let Ae of T)o.disposeIntermediateTensorInfo(Ae);return Gt}function vx(t){let{inputs:e,backend:r,attrs:o}=t,{x:n,filter:s,bias:i,preluActivationWeights:a}=e,{strides:l,pad:c,dataFormat:u,dilations:p,dimRoundingMode:f,activation:h,leakyreluAlpha:m}=o,x=C.convertConv2DDataFormat(u),d=C.computeConv2DInfo(n.shape,s.shape,l,p,c,f,!1,x),g,w=[],E=i!=null,T=a!=null,I=h==="leakyrelu",$=()=>{let A=[n,s],D=(L,M)=>{if(M==="NCHW"&&L.shape.length===1&&L.shape[0]!==1){let X=G({inputs:{x:L},backend:r,attrs:{shape:[L.shape[0],1,1]}});return w.push(X),X}return L};if(E&&A.push(D(i,u)),T&&A.push(D(a,u)),I){let L=r.makeTensorInfo([],"float32",y.createScalarValue(m,"float32"));A.push(L),w.push(L)}return A};if(d.filterHeight===1&&d.filterWidth===1&&d.dilationHeight===1&&d.dilationWidth===1&&d.strideHeight===1&&d.strideWidth===1&&(d.padInfo.type==="SAME"||d.padInfo.type==="VALID"))g=zp({x:n,filter:s,convInfo:d,backend:r,bias:i,activation:h,preluActivationWeights:a,leakyreluAlpha:m});else if(d.strideWidth<=2&&x==="channelsLast"&&b().getBool("WEBGL_EXP_CONV")){let A=h?nt(h,!0):null,D=new Dn(d,E,A,T,I),L=[[d.padInfo.top,d.padInfo.left],[d.strideHeight,d.strideWidth],[d.dilationHeight,d.dilationWidth],[d.inHeight,d.inWidth]],M=$();g=r.runWebGLProgram(D,M,"float32",L)}else if(b().getBool("WEBGL_CONV_IM2COL"))g=Hp({x:n,filter:s,convInfo:d,backend:r,bias:i,activation:h,preluActivationWeights:a,leakyreluAlpha:m});else{let A=h?nt(h,!1):null,D=new Nn(d,E,A,T,I),L=$();g=r.runWebGLProgram(D,L,"float32")}let R=G({inputs:{x:g},backend:r,attrs:{shape:d.outShape}});return w.push(g),w.forEach(A=>r.disposeIntermediateTensorInfo(A)),R}var qp={kernelName:Pr,backendName:"webgl",kernelFunc:vx};var Mn=class{constructor(e,r=!1,o=null,n=!1,s=!1){this.variableNames=["x","W"],this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=V(this.outputShape.length);let i=e.filterHeight,a=e.filterWidth,l=e.outChannels/e.inChannels,c="",u="";o&&(n?c=`float activation(float a) {
          float b = getPreluActivationWeightsAtOutCoords();
          ${o}
        }`:s?c=`float activation(float a) {
          float b = getLeakyreluAlphaAtOutCoords();
          ${o}
        }`:c=`
          float activation(float x) {
            ${o}
          }
        `,u="result = activation(result);");let p=r?"result += getBiasAtOutCoords();":"";r&&this.variableNames.push("bias"),n&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${c}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${l};
        int q = d2 - d1 * ${l};

        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        // Convolve x(?, ?, d1) with w(:, :, d1, q) to get y(yR, yC, d2).
        // ? = to be determined. : = across all values in that axis.
        float dotProd = 0.0;
        // TO DO(dsmilkov): Flatten the two for loops and vec4 the operations.
        for (int wR = 0; wR < ${i}; wR++) {
          int xR = xRCorner + wR * dilations[0];

          if (xR < 0 || xR >= inDims[0]) {
            continue;
          }

          for (int wC = 0; wC < ${a}; wC++) {
            int xC = xCCorner + wC * dilations[1];

            if (xC < 0 || xC >= inDims[1]) {
              continue;
            }

            float xVal = getX(batch, xR, xC, d1);
            float wVal = getW(wR, wC, d1, q);
            dotProd += xVal * wVal;
          }
        }

        float result = dotProd;
        ${p}
        ${u}
        setOutput(result);
      }
    `}};var Un=class{constructor(e,r=!1,o=null,n=!1,s=!1){this.variableNames=["x","W"],this.packedInputs=!0,this.packedOutput=!0,this.customUniforms=[{name:"pads",type:"ivec2"},{name:"strides",type:"ivec2"},{name:"dilations",type:"ivec2"},{name:"inDims",type:"ivec2"}],this.outputShape=e.outShape,this.enableShapeUniforms=V(this.outputShape.length);let i=e.outChannels/e.inChannels,a=e.padInfo.left,l=e.strideWidth,c=e.dilationWidth,u=e.filterHeight,p=e.filterWidth,f=p,h=`
      int xR; int xC; int xCOffset;
      vec4 wTexel; vec4 previous; vec4 final;`;for(let g=0;g<p;g++)h+=`
          vec4 xTexelC${g*2};
          int xTexelC${g*2}Ready;
          vec4 xTexelC${g*2+1};
          int xTexelC${g*2+1}Ready;
          vec4 xC${g};`;h+=`
    for (int r = 0; r < ${u}; r++) {
      `;for(let g=0;g<p;g++)h+=`
          xTexelC${g*2} = vec4(0.0);
          xTexelC${g*2}Ready = 0;
          xTexelC${g*2+1} = vec4(0.0);
          xTexelC${g*2+1}Ready = 0;
          xC${g} = vec4(0.0);`;h+=`
        xR = xRCorner + r * dilations[0];
        if (xR >=0 && xR < inDims[0]) {
      `;for(let g=0;g<(f+1)/2;g++){let w=g*2;if(h+=`
          xC = xCCorner + ${w*c};
          `,l===1){if(w<p&&(a%2===1?(h+=`
                xCOffset = xC + 1;
                if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w}Ready == 0) {
                  xTexelC${w} = getX(batch, xR, xCOffset, d1);

                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${w}.zw = vec2(0.0);
                  }
                  xTexelC${w}Ready = 1;
                }
              `,c===1&&w>0?h+=`
                xC${w} = vec4(xTexelC${w-2}.zw, xTexelC${w}.xy);
                `:h+=`
                  xCOffset = xC + 1 - 2;

                  if (xCOffset >= 0 && xCOffset < inDims[1]) {
                    previous = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      previous.zw = vec2(0.0);
                    }

                    xC${w} = vec4(previous.zw, xTexelC${w}.xy);
                  } else {
                    xC${w} = vec4(0.0, 0.0, xTexelC${w}.xy);
                  }
                  `):h+=`
                if (xC >= 0 && xC < inDims[1] && xTexelC${w}Ready == 0) {
                  xTexelC${w} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${w}.zw = vec2(0.0);
                  }
                  xTexelC${w}Ready = 1;
                }

                xC${w} = xTexelC${w};
                `,w+1<p)){let E=a%2===0?y.nearestLargerEven(c):c;c%2===0&&a%2===1||c%2!==0&&a%2!==1?(h+=`
                  xCOffset = xC + imod(pads[1], 2) + ${E};

                  if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w+1}Ready == 0) {
                    xTexelC${w+1} = getX(batch, xR, xCOffset, d1);

                    // Need to manually clear unused channels in case
                    // we're reading from recycled texture.
                    if (xCOffset + 1 >= inDims[1]) {
                      xTexelC${w+1}.zw = vec2(0.0);
                    }
                    xTexelC${w+1}Ready = 1;
                  }
                  `,c>1?h+=`
                    xCOffset -= 2;
                    if (xCOffset >= 0 && xCOffset < inDims[1]) {
                     previous = getX(batch, xR, xCOffset, d1);
                     xC${w+1} = vec4(previous.zw, xTexelC${w+1}.xy);
                    } else {
                     xC${w+1} = vec4(0.0, 0.0, xTexelC${w+1}.xy);
                    }
                    `:h+=`
                    xC${w+1} = vec4(xTexelC${w}.zw, xTexelC${w+1}.xy);
                    `):E===1?h+=`
                    xC${w+1} = xTexelC${w};
                    `:h+=`
                    xCOffset = xC + ${E};

                    if (xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w+1}Ready == 0) {
                      xTexelC${w+1} = getX(batch, xR, xCOffset, d1);
                      if (xCOffset + 1 >= inDims[1]) {
                        xTexelC${w+1}.zw = vec2(0.0);
                      }
                      xTexelC${w+1}Ready = 1;
                    }

                    xC${w+1} = xTexelC${w+1};
                    `}}else w<p&&(a%2===1?(h+=`
                xCOffset = xC + 1 - strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w}Ready == 0) {
                  xTexelC${w} = getX(batch, xR, xCOffset, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${w}.zw = vec2(0.0);
                  }
                  xTexelC${w}Ready = 1;
                }

                if(xC + 1 >= 0 && xC + 1 < inDims[1] && xTexelC${w+1}Ready == 0) {
                  xTexelC${w+1} = getX(batch, xR, xC + 1, d1);
                  // Need to manually clear unused channels in case
                  // we're reading from recycled texture.
                  if (xC + 2 >= inDims[1]) {
                    xTexelC${w+1}.zw = vec2(0.0);
                  }
                  xTexelC${w+1}Ready = 1;
                }

                xC${w} = vec4(xTexelC${w}.zw, xTexelC${w+1}.zw);
              `,w+1<p&&(h+=`
                  final = vec4(0.0);
                  xCOffset = xC + 1 + strides[1];
                  if(xCOffset >= 0 && xCOffset < inDims[1]) {
                    final = getX(batch, xR, xCOffset, d1);
                  }
                  xC${w+1} = vec4(xTexelC${w+1}.xy, final.xy);
                `)):(h+=`
                if(xC >= 0 && xC < inDims[1] && xTexelC${w}Ready == 0) {
                  xTexelC${w} = getX(batch, xR, xC, d1);
                  if (xC + 1 >= inDims[1]) {
                    xTexelC${w}.zw = vec2(0.0);
                  }
                  xTexelC${w}Ready = 1;
                }

                xCOffset = xC + strides[1];
                if(xCOffset >= 0 && xCOffset < inDims[1] && xTexelC${w+1}Ready == 0) {
                  xTexelC${w+1} = getX(batch, xR, xCOffset, d1);
                  if (xCOffset + 1 >= inDims[1]) {
                    xTexelC${w+1}.zw = vec2(0.);
                  }
                  xTexelC${w+1}Ready = 1;
                }

                xC${w} = vec4(
                  xTexelC${w}.xy, xTexelC${w+1}.xy);
              `,w+1<p&&(h+=`
                  xC${w+1} = vec4(xTexelC${w}.zw, xTexelC${w+1}.zw);
                `)));w<p&&(h+=`
            wTexel = getW(r, ${w}, d1, q);
            dotProd += xC${w} * vec4(wTexel.xz, wTexel.xz);
          `,w+1<p&&(h+=`
              wTexel = getW(r, ${w+1}, d1, q);
              dotProd += xC${w+1} * vec4(wTexel.xz, wTexel.xz);
            `))}h+=`
    }
  `,h+=`
      }
    `;let m="",x="";o&&(n?m=`vec4 activation(vec4 a) {
          vec4 b = getPreluActivationWeightsAtOutCoords();
          ${o}
        }`:s?m=`vec4 activation(vec4 a) {
          vec4 b = getLeakyreluAlphaAtOutCoords();
          ${o}
        }`:m=`vec4 activation(vec4 x) {
          ${o}
        }`,x="result = activation(result);");let d=r?"result += getBiasAtOutCoords();":"";r&&this.variableNames.push("bias"),n&&this.variableNames.push("preluActivationWeights"),s&&this.variableNames.push("leakyreluAlpha"),this.userCode=`
      ${m}

      void main() {
        ivec4 coords = getOutputCoords();
        int batch = coords.x;
        ivec2 xRCCorner = coords.yz * strides - pads;
        int d2 = coords.w;
        int d1 = d2 / ${i};
        int q = d2 - d1 * ${i};
        int xRCorner = xRCCorner.x;
        int xCCorner = xRCCorner.y;

        //intialize dotProd with a small epsilon seems to reduce GPU accuracy loss.
        vec4 dotProd = vec4(0.000000000000001);

        ${h}

        vec4 result = dotProd - vec4(0.000000000000001);
        ${d}
        ${x}
        setOutput(result);
      }
    `}};function Sx(t){let{inputs:e,backend:r,attrs:o}=t,{x:n,filter:s,bias:i,preluActivationWeights:a}=e,{strides:l,pad:c,dilations:u,dimRoundingMode:p,activation:f,leakyreluAlpha:h}=o,m=[],x=u;x==null&&(x=[1,1]),y.assert(C.eitherStridesOrDilationsAreOne(l,x),()=>`Error in depthwiseConv2d: Either strides or dilations must be 1. Got strides ${l} and dilations '${x}'`);let d=C.computeConv2DInfo(n.shape,s.shape,l,x,c,p,!0),g=b().getBool("WEBGL_PACK_DEPTHWISECONV")&&d.strideWidth<=2&&d.outChannels/d.inChannels===1,w=f?nt(f,g):null,E=[n,s],T=i!=null,I=a!=null,$=f==="leakyrelu";if(T&&E.push(i),I&&E.push(a),$){let L=r.makeTensorInfo([],"float32",y.createScalarValue(h,"float32"));E.push(L),m.push(L)}let R;g?R=new Un(d,T,w,I,$):R=new Mn(d,T,w,I,$);let A=[[d.padInfo.top,d.padInfo.left],[d.strideHeight,d.strideWidth],[d.dilationHeight,d.dilationWidth],[d.inHeight,d.inWidth]],D=r.runWebGLProgram(R,E,"float32",A);return m.forEach(L=>r.disposeIntermediateTensorInfo(L)),D}var Xp={kernelName:Br,backendName:"webgl",kernelFunc:Sx};function Kp(t,e,r,o){let n=y.sizeFromShape(e),i=y.sizeFromShape(t.shape)/n,a=G({inputs:{x:t},attrs:{shape:[i,n]},backend:o}),l=Pn(a,"float32","mean",o),c=G({inputs:{x:l},attrs:{shape:r},backend:o});return o.disposeIntermediateTensorInfo(a),o.disposeIntermediateTensorInfo(l),c}var jp={kernelName:Io,backendName:"webgl",kernelFunc:({inputs:t,attrs:e,backend:r})=>{let{x:o}=t,{keepDims:n,axis:s}=e,i=r,a=o.shape.length,l=y.parseAxisParam(s,o.shape),c=l,u=C.getAxesPermutation(c,a),p=u!=null,f=i.shouldExecuteOnCPU([o]),h=[],m=o;if(p){if(f){let T=i.texData.get(m.dataId).values,I=new Array(a);for(let A=0;A<I.length;A++)I[A]=o.shape[u[A]];let $=po(T,o.shape,o.dtype,u,I);m=i.makeTensorInfo(I,o.dtype);let R=i.texData.get(m.dataId);R.values=$}else m=Cr(o,u,i);h.push(m),c=C.getInnerMostAxes(c.length,a)}C.assertAxesAreInnerMostDims("sum",c,a);let[x,d]=C.computeOutAndReduceShapes(m.shape,c),g=x;n&&(g=C.expandShapeToKeepDim(x,l));let w=Kp(m,d,g,i);for(let E of h)i.disposeIntermediateTensorInfo(E);return w}};function Ui(t){let{inputs:e,attrs:r,backend:o}=t,{dim:n}=r,{input:s}=e,i=s.shape.length,a=s.shape.slice(),l=n;return n<0&&(y.assert(-(i+1)<=n,()=>`Axis must be in the interval [${-(i+1)}, ${i}]`),l=i+n+1),a.splice(l,0,1),G({inputs:{x:s},backend:o,attrs:{shape:a}})}function Ix(t){let{inputs:e,backend:r,attrs:o}=t,{axis:n}=o;if(e.length===1)return Ui({inputs:{input:e[0]},backend:r,attrs:{dim:n}});let s=e[0].shape,i=e[0].dtype;e.forEach(u=>{y.assertShapesMatch(s,u.shape,"All tensors passed to stack must have matching shapes"),y.assert(i===u.dtype,()=>"All tensors passed to stack must have matching dtypes")});let a=[],l=e.map(u=>{let p=Ui({inputs:{input:u},backend:r,attrs:{dim:n}});return a.push(p),p}),c=Ni({inputs:l,backend:r,attrs:{axis:n}});return a.forEach(u=>r.disposeIntermediateTensorInfo(u)),c}var Yp={kernelName:ma,backendName:"webgl",kernelFunc:Ix};var Gn=class{constructor(e,r,o,n,s){this.variableNames=["A"],this.outputShape=[];let[i,a,l,c]=e;this.outputShape=[i,r,o,c];let u=[n&&r>1?a-1:a,n&&o>1?l-1:l],p=[n&&r>1?r-1:r,n&&o>1?o-1:o],f;s?f="(vec2(yRC) + vec2(0.5)) * effectiveInputOverOutputRatioRC - vec2(0.5)":f="vec2(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec2 effectiveInputOverOutputRatioRC = vec2(
          ${u[0]/p[0]},
          ${u[1]/p[1]});
      const vec2 inputShapeRC = vec2(${a}.0, ${l}.0);

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        ivec2 yRC = coords.yz;

        // Fractional source index.
        vec2 sourceFracIndexRC = ${f};

        // Compute the four integer indices.
        ivec2 sourceFloorRC = ivec2(max(sourceFracIndexRC, vec2(0.0)));
        ivec2 sourceCeilRC = ivec2(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        float topLeft = getA(b, sourceFloorRC.x, sourceFloorRC.y, d);
        float bottomLeft = getA(b, sourceCeilRC.x, sourceFloorRC.y, d);
        float topRight = getA(b, sourceFloorRC.x, sourceCeilRC.y, d);
        float bottomRight = getA(b, sourceCeilRC.x, sourceCeilRC.y, d);

        vec2 fracRC = sourceFracIndexRC - vec2(sourceFloorRC);

        float top = topLeft + (topRight - topLeft) * fracRC.y;
        float bottom = bottomLeft + (bottomRight - bottomLeft) * fracRC.y;
        float newValue = top + (bottom - top) * fracRC.x;

        setOutput(newValue);
      }
    `}};var Wn=class{constructor(e,r,o,n,s){this.variableNames=["A"],this.packedInputs=!0,this.packedOutput=!0,this.outputShape=[];let[i,a,l,c]=e;this.outputShape=[i,r,o,c];let u=[n&&r>1?a-1:a,n&&o>1?l-1:l],p=[n&&r>1?r-1:r,n&&o>1?o-1:o],f;s?f="(vec3(yRC) + vec3(0.5)) * effectiveInputOverOutputRatioRC - vec3(0.5)":f="vec3(yRC) * effectiveInputOverOutputRatioRC",this.userCode=`
      const vec3 effectiveInputOverOutputRatioRC = vec3(
          ${u[0]/p[0]},
          ${u[1]/p[1]},
          ${u[1]/p[1]});
      const vec3 inputShapeRC = vec3(${a}.0, ${l}.0,
                                     ${l}.0);

      float getAValue(int b, int r, int c, int d) {
        return getChannel(getA(b, r, c, d), vec2(c, d));
      }

      void main() {
        ivec4 coords = getOutputCoords();
        int b = coords[0];
        int d = coords[3];
        // Calculate values for next column in yRC.z.
        ivec3 yRC = coords.yzz + ivec3(0, 0, 1);

        // Fractional source index.
        vec3 sourceFracIndexRC = ${f};

        // Compute the four integer indices.
        ivec3 sourceFloorRC = ivec3(max(sourceFracIndexRC, vec3(0.0)));
        ivec3 sourceCeilRC = ivec3(
          min(inputShapeRC - 1.0, ceil(sourceFracIndexRC)));

        // Should we calculate next column and row elements in 2x2 packed cell.
        bool hasNextCol = d < ${c-1};
        bool hasNextRow = coords.z < ${o-1};

        // In parallel, construct four corners for all four components in
        // packed 2x2 cell.
        vec4 topLeft = vec4(
          getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 bottomLeft = vec4(
          getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceFloorRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceFloorRC.z, d + 1) : 0.0);

        vec4 topRight = vec4(
          getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceFloorRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceFloorRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec4 bottomRight = vec4(
          getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d),
          hasNextCol ? getAValue(b, sourceCeilRC.x, sourceCeilRC.y, d + 1)
                     : 0.0,
          hasNextRow ? getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d)
                     : 0.0,
          (hasNextRow && hasNextCol) ?
            getAValue(b, sourceCeilRC.x, sourceCeilRC.z, d + 1) : 0.0);

        vec3 fracRC = sourceFracIndexRC - vec3(sourceFloorRC);

        vec4 top = mix(topLeft, topRight, fracRC.yyzz);
        vec4 bottom = mix(bottomLeft, bottomRight, fracRC.yyzz);
        vec4 newValue = mix(top, bottom, fracRC.x);

        setOutput(newValue);
      }
    `}};function Cx(t){let{inputs:e,backend:r,attrs:o}=t,{images:n}=e,{alignCorners:s,halfPixelCenters:i,size:a}=o,[l,c]=a,u=b().getBool("WEBGL_PACK_IMAGE_OPERATIONS")?new Wn(n.shape,l,c,s,i):new Gn(n.shape,l,c,s,i);return r.runWebGLProgram(u,[n],"float32")}var Qp={kernelName:$o,backendName:"webgl",kernelFunc:Cx};var Zp="return a - b;",$x=Ir({opSnippet:Zp,packedOpSnippet:Zp,supportsComplex:!0,cpuKernelImpl:op}),Jp={kernelName:"Sub",backendName:"webgl",kernelFunc:$x};var _r=[{op:"conv",a:-1,s:2,d:1,act:6,k:[3,3,3,32]},{op:"dw",a:0,s:1,d:1,act:6,k:[3,3,32,1]},{op:"conv",a:1,s:1,d:1,act:0,k:[1,1,32,16]},{op:"conv",a:2,s:1,d:1,act:6,k:[1,1,16,96]},{op:"dw",a:3,s:2,d:1,act:6,k:[3,3,96,1]},{op:"conv",a:4,s:1,d:1,act:0,k:[1,1,96,24]},{op:"conv",a:5,s:1,d:1,act:6,k:[1,1,24,144]},{op:"dw",a:6,s:1,d:1,act:6,k:[3,3,144,1]},{op:"conv",a:7,s:1,d:1,act:0,k:[1,1,144,24]},{op:"add",a:8,c:5,act:0},{op:"conv",a:9,s:1,d:1,act:6,k:[1,1,24,144]},{op:"dw",a:10,s:2,d:1,act:6,k:[3,3,144,1]},{op:"conv",a:11,s:1,d:1,act:0,k:[1,1,144,32]},{op:"conv",a:12,s:1,d:1,act:6,k:[1,1,32,192]},{op:"dw",a:13,s:1,d:1,act:6,k:[3,3,192,1]},{op:"conv",a:14,s:1,d:1,act:0,k:[1,1,192,32]},{op:"add",a:15,c:12,act:0},{op:"conv",a:16,s:1,d:1,act:6,k:[1,1,32,192]},{op:"dw",a:17,s:1,d:1,act:6,k:[3,3,192,1]},{op:"conv",a:18,s:1,d:1,act:0,k:[1,1,192,32]},{op:"add",a:19,c:16,act:0},{op:"conv",a:20,s:1,d:1,act:6,k:[1,1,32,192]},{op:"dw",a:21,s:1,d:1,act:6,k:[3,3,192,1]},{op:"conv",a:22,s:1,d:1,act:0,k:[1,1,192,64]},{op:"conv",a:23,s:1,d:1,act:6,k:[1,1,64,384]},{op:"dw",a:24,s:1,d:2,act:6,k:[3,3,384,1]},{op:"conv",a:25,s:1,d:1,act:0,k:[1,1,384,64]},{op:"add",a:26,c:23,act:0},{op:"conv",a:27,s:1,d:1,act:6,k:[1,1,64,384]},{op:"dw",a:28,s:1,d:2,act:6,k:[3,3,384,1]},{op:"conv",a:29,s:1,d:1,act:0,k:[1,1,384,64]},{op:"add",a:30,c:27,act:0},{op:"conv",a:31,s:1,d:1,act:6,k:[1,1,64,384]},{op:"dw",a:32,s:1,d:2,act:6,k:[3,3,384,1]},{op:"conv",a:33,s:1,d:1,act:0,k:[1,1,384,64]},{op:"add",a:34,c:31,act:0},{op:"conv",a:35,s:1,d:1,act:6,k:[1,1,64,384]},{op:"dw",a:36,s:1,d:2,act:6,k:[3,3,384,1]},{op:"conv",a:37,s:1,d:1,act:0,k:[1,1,384,96]},{op:"conv",a:38,s:1,d:1,act:6,k:[1,1,96,576]},{op:"dw",a:39,s:1,d:2,act:6,k:[3,3,576,1]},{op:"conv",a:40,s:1,d:1,act:0,k:[1,1,576,96]},{op:"add",a:41,c:38,act:0},{op:"conv",a:42,s:1,d:1,act:6,k:[1,1,96,576]},{op:"dw",a:43,s:1,d:2,act:6,k:[3,3,576,1]},{op:"conv",a:44,s:1,d:1,act:0,k:[1,1,576,96]},{op:"add",a:45,c:42,act:0},{op:"conv",a:46,s:1,d:1,act:6,k:[1,1,96,576]},{op:"dw",a:47,s:1,d:2,act:6,k:[3,3,576,1]},{op:"conv",a:48,s:1,d:1,act:0,k:[1,1,576,160]},{op:"conv",a:49,s:1,d:1,act:6,k:[1,1,160,960]},{op:"dw",a:50,s:1,d:4,act:6,k:[3,3,960,1]},{op:"conv",a:51,s:1,d:1,act:0,k:[1,1,960,160]},{op:"add",a:52,c:49,act:0},{op:"conv",a:53,s:1,d:1,act:6,k:[1,1,160,960]},{op:"dw",a:54,s:1,d:4,act:6,k:[3,3,960,1]},{op:"conv",a:55,s:1,d:1,act:0,k:[1,1,960,160]},{op:"add",a:56,c:53,act:0},{op:"conv",a:57,s:1,d:1,act:6,k:[1,1,160,960]},{op:"dw",a:58,s:1,d:4,act:6,k:[3,3,960,1]},{op:"conv",a:59,s:1,d:1,act:0,k:[1,1,960,320]},{op:"mean",a:60,act:0},{op:"conv",a:61,s:1,d:1,act:1,k:[1,1,320,256]},{op:"up",a:62,act:0,like:60},{op:"conv",a:60,s:1,d:1,act:1,k:[1,1,320,256]},{op:"cat",a:63,c:64,act:0},{op:"conv",a:65,s:1,d:1,act:1,k:[1,1,512,256]},{op:"up",a:66,act:0,like:7},{op:"conv",a:7,s:1,d:1,act:1,k:[1,1,144,48]},{op:"up",a:68,act:0,like:7},{op:"cat",a:67,c:69,act:0},{op:"dw",a:70,s:1,d:1,act:1,k:[3,3,304,1]},{op:"conv",a:71,s:1,d:1,act:1,k:[1,1,304,256]},{op:"dw",a:72,s:1,d:1,act:1,k:[3,3,256,1]},{op:"conv",a:73,s:1,d:1,act:1,k:[1,1,256,256]},{op:"conv",a:74,s:1,d:1,act:0,k:[1,1,256,151]}];for(let t of[Cp,Np,Lp,Bp,Mp,qp,Xp,Ep,jp,Gp,Yp,Rp,Qp,Jp,Vp,kp])Ia(t);var Ax={0:"linear",1:"relu",6:"relu6"};async function XL(t){b().set("WEBGL_USE_SHAPES_UNIFORMS",!0),await tl("webgl"),await rl();let e=0,r=_r.map(i=>{if(!i.k)return null;let a=i.op==="dw",l=i.k.reduce((x,d)=>x*d,1),c=a?i.k[2]:i.k[3],u=(x,d)=>{e=e+3&-4;let g=new x(t.slice(e,e+d*x.BYTES_PER_ELEMENT));return e+=d*x.BYTES_PER_ELEMENT,g},p=u(Float32Array,c),f=u(Float32Array,c),h=u(a?Int16Array:Int8Array,l),m=new Float32Array(l);for(let x=0;x<l;x++)m[x]=h[x]*p[x%c];return{w:vs(m,i.k),b:vs(f,[c])}}),o=_r.map((i,a)=>Math.max(a,..._r.map((l,c)=>l.a===a||l.c===a||l.like===a?c:-1))),n=(i,a,l,c)=>{let u=Ax[i.act],p=r[a];return i.op==="conv"?uc({x:l,filter:p.w,strides:i.s,pad:"same",dilations:i.d,bias:p.b,activation:u}):i.op==="dw"?hc({x:l,filter:p.w,strides:i.s,pad:"same",dilations:i.d,bias:p.b,activation:u}):i.op==="add"?B(l,c[i.c]):i.op==="mean"?oc(l,[1,2],!0):i.op==="up"?Gs(l,c[i.like].shape.slice(1,3),!0):zl([l,c[i.c]],3)},s=async(i,a,l,{long:c=321,breath:u=null,only:p=!1}={})=>{let f=c/Math.max(a,l),h=d=>Math.round(d*f/8)*8+1,m=W(()=>{let d=et(Cl(i),"float32");return Me(P(Gs(U(d,[1,...d.shape]),[h(l),h(a)]),1/127.5),1)}),x=[];try{for(let T=0;T<_r.length;T++){let I=_r[T],$=I.a<0?m:x[I.a];x[T]=W(()=>n(I,T,$,x));for(let R=0;R<T;R++)o[R]===T&&!x[R].isDisposed&&x[R].dispose();T===0&&m.dispose(),u&&T%13===12&&await u()}let d=W(()=>Gl(x.at(-1),3)),[,g,w]=d.shape;if(p)return d.dispose(),null;let E=Uint8Array.from(await d.data());return d.dispose(),{w,h:g,labels:E}}finally{for(let d of x)d&&!d.isDisposed&&d.dispose();m.isDisposed||m.dispose()}};return s.warm=async(i,a)=>{let l=document.createElement("canvas"),c=nl(),u=()=>new Promise(p=>setTimeout(p,0));l.width=i,l.height=a,l.getContext("2d").fillRect(0,0,i,a);try{b().set("ENGINE_COMPILE_ONLY",!0),await s(l,i,a,{only:!0}),await c.checkCompileCompletionAsync(),c.getUniformLocations()}catch{}finally{b().set("ENGINE_COMPILE_ONLY",!1)}await s(l,i,a,{breath:u})},s}export{XL as load};
