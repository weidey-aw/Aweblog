/**
 * 主题数据（纯数据，无 Nuxt 运行时依赖，nuxt.config 也可以安全 import）。
 *
 * 4 位 AI 娘 = 4 套配色（取色自 docs/参考素材/参考主题色，立绘本身不随站点发布），
 * 每套主题自带明/暗属性，不再提供独立的亮暗开关。
 * 具体 CSS 变量在 assets/css/main.css 中按 [data-theme="..."] 定义。
 */
export type ThemeId = 'deepseek' | 'gpt' | 'gemini' | 'claude'
export type ThemeMode = 'light' | 'dark'

export interface ThemeMeta {
  id: ThemeId
  /** 主题名（中文） */
  name: string
  /** 对应的 AI 娘 */
  persona: string
  /** 一句话描述，用于设置面板 */
  tagline: string
  /** 主题自带的明暗模式 */
  mode: ThemeMode
  /** 色卡：主色 / 辅色 / 底色，用于选择器预览 */
  swatch: readonly [string, string, string]
  /** 移动端浏览器地址栏颜色 */
  metaColor: string
}

export const THEMES: Record<ThemeId, ThemeMeta> = {
  deepseek: {
    id: 'deepseek',
    name: '深海蓝白',
    persona: 'DeepSeek',
    tagline: '鲸鱼女仆 · 默认的清爽蓝白',
    mode: 'light',
    swatch: ['#4A86E0', '#9CC7F7', '#EEF6FF'],
    metaColor: '#EAF3FF',
  },
  gpt: {
    id: 'gpt',
    name: '清新薄荷',
    persona: 'GPT',
    tagline: '书卷少女 · 安静耐看的薄荷绿',
    mode: 'light',
    swatch: ['#12A37F', '#7FD9BF', '#EFF9F4'],
    metaColor: '#ECF8F2',
  },
  gemini: {
    id: 'gemini',
    name: '星夜紫彩',
    persona: 'Gemini',
    tagline: '星光猫娘 · 夜间的紫彩渐变',
    mode: 'dark',
    swatch: ['#A78BFA', '#F472B6', '#1C1B33'],
    metaColor: '#1A1930',
  },
  claude: {
    id: 'claude',
    name: '暖阳橙',
    persona: 'Claude',
    tagline: '花与纸笺 · 暖橙配奶油白',
    mode: 'light',
    swatch: ['#D9693A', '#F2B48A', '#FBF4EC'],
    metaColor: '#FBF3EA',
  },
}

export const THEME_ORDER: ThemeId[] = ['deepseek', 'gpt', 'gemini', 'claude']
export const DEFAULT_THEME: ThemeId = 'deepseek'
export const THEME_STORAGE_KEY = 'aweblog:theme'
/** 外观设置（配色模式 / 自动组合 / 强调色 / 壁纸）的存储键，见 composables/useAppearance */
export const APPEARANCE_STORAGE_KEY = 'aweblog:appearance'
/** @nuxtjs/color-mode（Nuxt UI 内置）的存储键，boot 脚本会让它与主题明暗保持一致 */
export const COLOR_MODE_STORAGE_KEY = 'nuxt-color-mode'

/** 按时间自动切换的默认时刻 */
export const DEFAULT_DAY_START = '07:00'
export const DEFAULT_NIGHT_START = '19:00'

export interface SchedulePair {
  id: string
  day: ThemeId
  night: ThemeId
}

export const FALLBACK_PAIR: SchedulePair = { id: 'deepseek-gemini', day: 'deepseek', night: 'gemini' }

/** 「自动组合」预设：白天主题 ⇄ 夜间主题 */
export const SCHEDULE_PAIRS: readonly SchedulePair[] = [
  FALLBACK_PAIR,
  { id: 'gpt-gemini', day: 'gpt', night: 'gemini' },
  { id: 'claude-gemini', day: 'claude', night: 'gemini' },
]

/** 「自动」模式：跟随系统亮暗时使用的主题 */
export const SYSTEM_LIGHT: ThemeId = DEFAULT_THEME
export const SYSTEM_DARK: ThemeId = 'gemini'

export const THEME_LABELS = Object.fromEntries(
  THEME_ORDER.map(id => [id, THEMES[id].persona]),
) as Record<ThemeId, string>

/** 旧版配色 id → 新主题，保证老访客的本地设置不丢 */
const LEGACY_MAP: Record<string, ThemeId> = {
  blue: 'deepseek',
  cyan: 'gpt',
  purple: 'gemini',
}

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && (THEME_ORDER as string[]).includes(value)
}

export function resolveThemeId(raw: string | null | undefined): ThemeId {
  if (isThemeId(raw)) return raw
  if (raw && LEGACY_MAP[raw]) return LEGACY_MAP[raw]
  return DEFAULT_THEME
}

const DARK_IDS = THEME_ORDER.filter(id => THEMES[id].mode === 'dark')

/** boot 脚本用到的全部数据（与 useAppearance 的计算规则保持一致） */
const BOOT_DATA = {
  themeKey: THEME_STORAGE_KEY,
  appearanceKey: APPEARANCE_STORAGE_KEY,
  colorModeKey: COLOR_MODE_STORAGE_KEY,
  ids: THEME_ORDER,
  legacy: LEGACY_MAP,
  dark: DARK_IDS,
  def: DEFAULT_THEME,
  sysLight: SYSTEM_LIGHT,
  sysDark: SYSTEM_DARK,
  pairs: Object.fromEntries(SCHEDULE_PAIRS.map(p => [p.id, [p.day, p.night]])),
  fallbackPair: FALLBACK_PAIR.id,
  dayStart: DEFAULT_DAY_START,
  nightStart: DEFAULT_NIGHT_START,
  meta: Object.fromEntries(THEME_ORDER.map(id => [id, THEMES[id].metaColor])),
}

/**
 * 首屏防闪色脚本：在 CSS 生效、Vue hydration 之前，按本地外观设置把「最终」主题写到 <html>。
 *
 * 规则与 useAppearance 完全一致：
 *   1. 有 aweblog:appearance → 按模式算主题（手动 / 跟随系统 / 按时间自动组合），
 *      并提前写好自定义强调色、壁纸与液态玻璃开关
 *   2. 只有旧版 aweblog:theme → 用它（兼容 blue / purple / cyan）
 *   3. 都没有 → 默认深海蓝白
 * 同时把明暗写进 @nuxtjs/color-mode 的存储，避免它的 head 脚本加上相反的 dark/light class。
 *
 * 由 nuxt.config 的 app.head.script 注入（tagPosition: 'head'，tagPriority: 'critical'）。
 * 用 String.raw 书写：正则里的反斜杠原样输出。
 */
export const THEME_BOOT_SCRIPT = String.raw`(function(){try{
var C=${JSON.stringify(BOOT_DATA)},h=document.documentElement,st=h.style,ls=window.localStorage;
var has=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)};
var ok=function(v){return C.ids.indexOf(v)>-1};
var mins=function(t){var m=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(typeof t==='string'?t:'');return m?Number(m[1])*60+Number(m[2]):null};
var a=null;try{a=JSON.parse(ls.getItem(C.appearanceKey)||'null')}catch(e){}
if(!a||typeof a!=='object')a=null;
var v;
if(!a){v=ls.getItem(C.themeKey);if(v&&has(C.legacy,v))v=C.legacy[v];if(!ok(v))v=C.def}
else if(a.mode==='system'){v=window.matchMedia('(prefers-color-scheme: dark)').matches?C.sysDark:C.sysLight}
else if(a.mode==='schedule'){
var p=has(C.pairs,a.pairId)?C.pairs[a.pairId]:C.pairs[C.fallbackPair],ds=mins(a.dayStart),ns=mins(a.nightStart);
if(ds===null)ds=mins(C.dayStart);if(ns===null)ns=mins(C.nightStart);
var n=new Date(),c=n.getHours()*60+n.getMinutes();
v=ds!==ns&&(ds<ns?(c<ds||c>=ns):(c>=ns&&c<ds))?p[1]:p[0]}
else{v=ok(a.manualTheme)?a.manualTheme:C.def}
var dk=C.dark.indexOf(v)>-1;
h.setAttribute('data-theme',v);h.classList.toggle('dark',dk);h.classList.toggle('light',!dk);st.colorScheme=dk?'dark':'light';
try{ls.setItem(C.colorModeKey,dk?'dark':'light')}catch(e){}
var glass='off';
if(a){
var acc=a.customAccent;
if(typeof acc==='string'&&/^#[0-9a-f]{6}$/i.test(acc)){st.setProperty('--accent',acc.toLowerCase());h.setAttribute('data-custom-accent','')}
var w=a.wallpaper&&typeof a.wallpaper==='object'?a.wallpaper:{},src=w.kind==='custom'?w.src:null;
if(typeof src==='string'&&(/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(src)||/^https:\/\/[^\s"'()\\]+$/i.test(src))){
var num=function(x,d,lo,hi){return typeof x==='number'&&isFinite(x)?Math.min(hi,Math.max(lo,x)):d};
st.setProperty('--wallpaper-image','url("'+src+'")');
st.setProperty('--wallpaper-blur',num(w.blur,0,0,24)+'px');
st.setProperty('--wallpaper-dim',String(num(w.dim,0.15,0,0.7)));
h.setAttribute('data-wallpaper','custom');
if(a.liquidGlass!==false)glass='on'}
}
h.setAttribute('data-glass',glass);
var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',C.meta[v]);
}catch(e){}})();`
