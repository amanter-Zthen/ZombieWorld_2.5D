/* Inserted by the local host only. The clock here is independent of game
   pause, replay and the animation loop. No file change restarts a run. */
(() => {
  'use strict';
  const element = document.getElementById('arena-bootstrap');
  const initial = JSON.parse(element.textContent);
  element.remove();
  // The handoff lives only in this tab, for one confirmed navigation to this
  // host and revision. A normal launch always discards an abandoned transfer.
  const handoffKey = 'zw.arena.reload.v1';
  function takeLoadout() {
    try {
      const raw = sessionStorage.getItem(handoffKey);
      if (!raw) return;
      sessionStorage.removeItem(handoffKey);
      if (!initial.confirmed || !initial.hostSession || initial.routeError ||
          window.location.search !== '?routes=' + initial.routeTag) return;
      const saved = JSON.parse(raw), age = Date.now() - saved.time;
      if (saved.hostSession === initial.hostSession && saved.revision === initial.routeTag &&
          age >= 0 && age < 30000) return saved;
    } catch { /* Private browsing or a malformed transfer leaves normal startup intact. */ }
  }
  const saved = takeLoadout();
  if (saved) document.addEventListener('DOMContentLoaded', () => restoreLoadout(saved), {once:true});
  if (window.location?.search?.startsWith('?routes=')) history.replaceState(null, '', '/');
  if (initial.field) window.ARENA_FIELD = initial.field;
  if (initial.routes) {
    window.ARENA_ROUTES = initial.routes;
    window.ARENA_ROUTE_SOURCES = initial.sources;
  }
  const listeners = new Set();
  let tag = initial.tag, fieldError = initial.fieldError;
  let revision = initial.routeTag, routeError = initial.routeError || '', summary = '', confirmed = '';
  let timer, closed = false, polling = false, replacing = '';
  const headers = {'X-City': initial.token};
  const emit = event => { for (const listener of listeners) listener(event); };
  const schedule = () => { if (!closed) timer = setTimeout(() => refresh(false), 3000); };
  const routeEvent = () => ({
    type: 'routes', changed: !routeError && revision !== initial.routeTag, revision, summary, message: routeError
  });

  function saveLoadout(requested) {
    const ui = window.ArenaUI, shown = ui?.game?.config;
    if (!shown) return true;
    if (ui.watching || ui.game.state?.replaying || !shown.guided) return false;
    // Trial revisions can reuse approved IDs. Take the untouched live
    // profile, never infer its bindings from the temporary game's slots.
    const config = shown.trialId || ui.trial ? ui.reloadConfig : shown;
    if (!config?.guided || config.trialId || !['free','growth'].includes(config.mode)) {
      observeRoutes('error:' + encodeURIComponent('未能读取原配招，已保留本轮。请先退出试招，再重新载入。'));
      return false;
    }
    const {mode, tier, slots, learnedRoutes} = config;
    const handoff = {hostSession:initial.hostSession, revision:requested, time:Date.now(), mode};
    // Rule-mode trial settings reset as advertised. No progression or combat
    // state crosses the reload, and the shell still owns ordinary kit storage.
    if (mode === 'free') Object.assign(handoff, {tier, slots, learnedRoutes,
      active:window.Arena.learnedCombos(config).map(row => row.id)});
    try {
      sessionStorage.setItem(handoffKey, JSON.stringify(handoff));
      return true;
    } catch {
      observeRoutes('error:' + encodeURIComponent('无法暂存当前配招，已保留本轮。请允许此窗口使用会话存储后重试。'));
      return false;
    }
  }

  function restoreLoadout({mode, tier, slots, learnedRoutes, active}) {
    const ui = window.ArenaUI, A = window.Arena;
    if (!ui || ui.watching || ui.trial || ui.game.state?.replaying || !ui.game.config.guided || ui.game.config.trialId) return;
    if (mode === 'growth') {
      ui.switchMode('growth');
      if (ui.game.config.mode !== mode) ui.notify('未能恢复规则模式，请检查当前模式。');
      return;
    }
    if (mode !== 'free' || ui.game.config.mode !== mode ||
        !Number.isInteger(tier) || tier < 0 || tier > 5 || !Array.isArray(slots) || slots.length !== 3 ||
        !Array.isArray(active) || !learnedRoutes || typeof learnedRoutes !== 'object') return;
    const library = A.skillLibrary, lost = new Set();
    const idOk = id => typeof id === 'string' && /^[a-z][a-z0-9-]*$/.test(id);
    const compatible = slots.map((id,i) => {
      if (id === null) return null;
      const item = library?.ability(id) || A.catalog.abilities.find(a => a.id === id);
      if (idOk(id) && item && slots.indexOf(id) === i && tier >= (item.tier ?? 0)) return id;
      lost.add('第 ' + (i+1) + ' 键');
      return null;
    });
    const switches = {};
    for (const [id,on] of Object.entries(learnedRoutes)) {
      if (!idOk(id) || typeof on !== 'boolean') continue;
      if (library?.combo(id)) switches[id] = on;
      // Every available recipe defaults to on. Only a disabled switch or
      // a previously active path (checked below) belongs to this loadout.
      else if (!on) lost.add(id);
    }
    ui.configure({tier, slots:compatible, learnedRoutes:switches});
    const result = ui.game.config;
    compatible.forEach((id,i) => { if (id !== result.slots[i]) lost.add('第 ' + (i+1) + ' 键'); });
    for (const [id,on] of Object.entries(switches)) if (result.learnedRoutes?.[id] !== on) lost.add(id);
    const ready = new Set(A.learnedCombos(result).map(r => r.id));
    for (const id of active) if (idOk(id) && !ready.has(id)) lost.add(id);
    if (lost.size) ui.notify('部分配招暂不可用，请核对阶位和招式 · ' + [...lost].slice(0,5).join('、'));
  }

  function observeRoutes(value, detail) {
    if (!value) return false;
    const before = revision;
    let message = value.startsWith('error:') ? decodeURIComponent(value.slice(6)) : '';
    if (!message && !/^[a-f0-9]{64}$/.test(value)) return false;
    // A 204 navigation keeps this document alive. Only the window that
    // attempted it should report a failure. Prefer a specific scan error.
    if (replacing) {
      try { sessionStorage.removeItem(handoffKey); } catch { /* No transfer available. */ }
      if (!message && value === replacing)
        message = '新页面未能载入，已保留本轮。请检查 Arena/index.html、脚本、样式和场地文件后重试。';
      else if (!message && value === initial.routeTag)
        message = '招式文件已还原，已保留本轮。请核对本次修改。';
    }
    replacing = '';
    const next = message ? initial.routeTag : value;
    if (next !== revision || message !== routeError) {
      revision = next;
      routeError = message;
      confirmed = '';
      summary = !message && next !== initial.routeTag && detail ? decodeURIComponent(detail) : '';
      emit(routeEvent());
    }
    // A confirmation can only apply the same validated batch the user saw.
    return !message && revision !== initial.routeTag && revision === before;
  }

  async function refresh(manual = true) {
    if (closed || polling) return false;
    clearTimeout(timer);
    polling = true;
    confirmed = '';
    try {
      const request = {...headers};
      if (tag) request['If-None-Match'] = tag;
      if (manual) request['X-Arena-Check'] = '1';
      const response = await fetch('/api/field-files', {
        cache: 'no-store', signal: AbortSignal.timeout(8000),
        headers: request
      });
      if (closed) return false;
      const same = observeRoutes(response.headers.get('x-arena-routes'), response.headers.get('x-arena-route-summary'));
      if (response.status === 304) {
        if (fieldError) emit({type: 'ready'});
        fieldError = '';
      } else {
        const data = await response.json();
        if (closed) return false;
        if (response.ok) {
          tag = response.headers.get('etag');
          fieldError = '';
          emit({type: 'field', field: data});
        } else {
          fieldError = data.error || '场地文件暂时不可用';
          emit({type: 'error', message: fieldError});
        }
      }
      const valid = same && (response.ok || response.status === 304);
      if (valid && manual) confirmed = revision;
      return valid;
    } catch {
      if (!closed) {
        const message = '场地同步中断，当前训练保留。请重新打开技能开发区以恢复同步。';
        if (fieldError !== message) emit({type: 'error', message});
        fieldError = message;
      }
      return false;
    } finally {
      polling = false;
      schedule();
    }
  }

  window.ArenaDesktop = Object.freeze({
    get routeError() { return routeError; },
    listen(listener) {
      listeners.add(listener);
      if (routeError || revision !== initial.routeTag) listener(routeEvent());
      if (fieldError) listener({type: 'error', message: fieldError});
      return () => listeners.delete(listener);
    },
    refresh,
    apply(requested) {
      if (closed || polling || !confirmed || requested !== confirmed || revision !== requested) return false;
      confirmed = '';
      if (!saveLoadout(requested)) return false;
      replacing = requested;
      try { location.replace('/?routes=' + requested); }
      catch {
        observeRoutes('error:' + encodeURIComponent('未能打开新页面，已保留本轮。请允许此窗口重新载入后重试。'));
        return false;
      }
      return true;
    }
  });
  window.addEventListener('pagehide', event => {
    if (event.persisted || closed) return;
    closed = true;
    clearTimeout(timer);
    fetch('/api/detach', {headers, keepalive: true, cache: 'no-store'}).catch(() => {});
  });
  schedule();
})();
