/* Inserted by the local host only. The clock here is independent of game
   pause, replay and the animation loop. No file change restarts a run. */
(() => {
  'use strict';
  const element = document.getElementById('arena-bootstrap');
  const initial = JSON.parse(element.textContent);
  element.remove();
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

  function observeRoutes(value, detail) {
    if (!value) return false;
    const before = revision;
    let message = value.startsWith('error:') ? decodeURIComponent(value.slice(6)) : '';
    if (!message && !/^[a-f0-9]{64}$/.test(value)) return false;
    // A 204 navigation keeps this document alive. Only the window that
    // attempted it should report a failure. Prefer a specific scan error.
    if (replacing && !message) {
      if (value === replacing)
        message = '新页面未能载入，已保留本轮。请检查 Arena/index.html、脚本、样式和场地文件后重试。';
      else if (value === initial.routeTag)
        message = '配方已还原，已保留本轮。请核对扩展配方文件。';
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
      replacing = requested;
      location.replace('/?routes=' + requested);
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
