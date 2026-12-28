/* Resolve Field sources once. A recording can validate its own resolved map
   without consulting the current source catalog. */
(() => {
  'use strict';
  const A = globalThis.Arena;
  const stage = globalThis.Stage;
  const playerRadius = 8, targetRadius = 10, limit = 64;

  // Offline snapshot of Field/Maps, Field/Enemies and Field/Encounters.
  const dummy = (id, x, y) => ({id, enemyId: 'training-dummy', x, y});
  const fallback = {
    maps: [
      {schema: 'street-map/1', id: 'city-07', name: '临江 07 · 训练街区',
        group: 'numbered', number: '07', geometry: 'city-original'},
      {schema: 'street-map/1', id: 'open-lane', name: '开阔直道 · 实验场', group: 'experiment',
        geometry: {
          bounds: {x: 36, y: 46, w: 728, h: 378}, spawn: {x: 210, y: 232},
          props: [
            {id: 'north-west', kind: 'crate', x: 140, y: 122, w: 36, h: 27},
            {id: 'north-gate', kind: 'barrier', x: 360, y: 140, w: 80, h: 14},
            {id: 'north-east', kind: 'crate', x: 624, y: 122, w: 36, h: 27},
            {id: 'south-west', kind: 'crate', x: 140, y: 315, w: 36, h: 27},
            {id: 'south-gate', kind: 'barrier', x: 360, y: 310, w: 80, h: 14},
            {id: 'south-east', kind: 'crate', x: 624, y: 315, w: 36, h: 27}
          ]
        }}
    ],
    enemies: [{schema: 'street-enemy/1', id: 'training-dummy', name: '训练人偶',
      visualId: 'city-target', radius: targetRadius}],
    encounters: [
      {schema: 'street-encounter/1', id: 'city-07-targets', mapId: 'city-07', entities: [
        dummy('center', 470, 232), dummy('south', 491, 298), dummy('near', 387, 261),
        dummy('north', 421, 162), dummy('east-north', 623, 183), dummy('east-south', 623, 281)
      ]},
      {schema: 'street-encounter/1', id: 'open-lane-targets', mapId: 'open-lane', entities: [
        dummy('first', 330, 232), dummy('middle', 460, 232), dummy('last', 590, 232)
      ]}
    ]
  };

  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const validId = id => typeof id === 'string' && /^[a-z][a-z0-9_-]{0,47}$/.test(id);
  const validName = name => typeof name === 'string' && name.trim() && name.length <= 64 && !/[\x00-\x1f]/.test(name);
  const finite = Number.isFinite;
  function check(ok, message) {
    if (!ok) throw new Error('场地数据错误 · ' + message);
  }
  function register(ids, row) {
    check(record(row) && validId(row.id), '标识无效');
    check(!ids.has(row.id), '重复标识 ' + row.id);
    ids.add(row.id);
  }
  function list(rows, label) {
    check(Array.isArray(rows) && rows.length <= limit, label + '须为列表，最多 64 项');
  }
  function tagsFor(role, overrides = {}) {
    check(record(overrides), '标签须为对象');
    const tags = Object.fromEntries(A.catalog.tags.map(tag => [tag.id, tag[role] ?? tag.default]));
    for (const [key, value] of Object.entries(overrides)) {
      check(Object.hasOwn(tags, key) && (value === 0 || value === 1), '未知标签或取值有误 ' + key);
      tags[key] = value;
    }
    return tags;
  }
  function checkPrototype(name, visualId, radius) {
    check(validName(name), '人偶名称无效');
    check(visualId === 'city-target' && radius === targetRadius, '人偶须使用 city-target 外观和半径 10');
  }

  function clearGround({bounds: b, props}, x, y, r) {
    if (!finite(x) || !finite(y) || !finite(r) || r <= 0 ||
        x - r < b.x || x + r > b.x + b.w || y - r < b.y || y + r > b.y + b.h) return false;
    // Circle to rectangle distance keeps the space around rounded corners usable.
    return props.every(p => Math.hypot(Math.max(p.x - x, 0, x - p.x - p.w),
      Math.max(p.y - y, 0, y - p.y - p.h)) >= r);
  }
  function canPlace(state, x, y, r = targetRadius) {
    if (state.targets.length >= limit || !clearGround(state.map, x, y, r)) return false;
    // Field reserves 20 px between centers, including the smaller player body.
    const apart = body => Math.hypot(body.x - x, body.y - y) >= Math.max(20, r + body.r);
    return apart(state.player) && state.targets.every(apart);
  }

  function validateMap(map) {
    check(record(map) && validId(map.id) && validName(map.name), '地图标识或名称无效');
    const {id, name, group, number, bounds: b, spawn, props, targets} = map;
    check(group === 'experiment' || (group === 'numbered' && typeof number === 'string' &&
      /^\d{2}$/.test(number)), '地图须为实验场或使用两位数字编号');
    check(record(b) && Object.keys(stage.bounds).every(key => b[key] === stage.bounds[key]), '地图边界与街区不符');
    check(record(spawn), '缺少出生点');
    list(props, '障碍物');
    list(targets, '人偶');
    const result = {id, name, group, bounds: {...stage.bounds}, spawn: {x: spawn.x, y: spawn.y}, props: [], targets: []};
    if (group === 'numbered') result.number = number;
    const ids = new Set(), prototypeNames = new Map();
    for (const prop of props) {
      register(ids, prop);
      const {id, kind, x, y, w, h} = prop;
      check(typeof kind === 'string' && Object.hasOwn(stage.sizes, kind), '未知障碍物 ' + id);
      const [width, height] = stage.sizes[kind];
      check(w === width && h === height && finite(x) && finite(y) && x >= b.x && y >= b.y &&
        x + w <= b.x + b.w && y + h <= b.y + b.h, '障碍物越界或尺寸有误 ' + id);
      check(result.props.every(p => p.x >= x + w || x >= p.x + p.w || p.y >= y + h || y >= p.y + p.h),
        '障碍物重叠 ' + id);
      result.props.push({id, kind, x, y, w, h});
    }
    check(clearGround(result, spawn.x, spawn.y, playerRadius), '出生点越界或与障碍物重叠 ' + id);
    const initial = {map: result, player: {...result.spawn, r: playerRadius}, targets: result.targets};
    for (const target of targets) {
      register(ids, target);
      const {id, enemyId, name, visualId, x, y, r} = target;
      check(validId(enemyId), '人偶原型标识无效 ' + id);
      checkPrototype(name, visualId, r);
      check(!prototypeNames.has(enemyId) || prototypeNames.get(enemyId) === name, '人偶原型名称不一致 ' + enemyId);
      prototypeNames.set(enemyId, name);
      check(canPlace(initial, x, y, r), '人偶越界或与其他物体重叠 ' + id);
      result.targets.push({id, enemyId, name, visualId, x, y, r, tags: tagsFor('target', target.tags)});
    }
    return result;
  }

  // The desktop scanner supplies filenames in the same order as the rows.
  // For a bare data import only the five built-in source paths are known.
  function fieldSources(raw) {
    const sources = new Map(), seen = new Set();
    check(raw.sources === undefined || record(raw.sources), '场地来源须为对象');
    for (const folder of ['Maps', 'Enemies', 'Encounters']) {
      const group = folder.toLowerCase(), prefix = 'Field/' + folder + '/';
      const rows = raw[group], paths = raw.sources?.[group];
      check(raw.sources === undefined || (Array.isArray(paths) && paths.length === rows.length),
        '场地来源与文件数量不符 ' + folder);
      for (const [i, row] of rows.entries()) {
        const id = row?.id;
        let source = null;
        if (paths) {
          source = paths[i];
          check(typeof source === 'string' && source.startsWith(prefix) &&
            /^[^./\\:*?"<>|\x00-\x1f][^/\\:*?"<>|\x00-\x1f]*\.json$/iu.test(source.slice(prefix.length)),
            '请使用项目内的场地文件 ' + prefix);
          check(!seen.has(source), '场地来源重复 ' + source);
          seen.add(source);
        } else if (fallback[group].some(item => item.id === id)) {
          source = prefix + id + '.json';
        }
        sources.set(id, source);
      }
    }
    return id => ({id, source: sources.get(id)});
  }

  function loadField(raw) {
    check(record(raw) && Array.isArray(raw.maps) && Array.isArray(raw.enemies) && Array.isArray(raw.encounters),
      '需要地图、人偶原型和初始布置三个列表');
    check(raw.maps.length > 0, '缺少地图');
    check(raw.maps.length + raw.enemies.length + raw.encounters.length <= 256, '场地文件最多 256 份');
    const origin = fieldSources(raw), origins = Object.create(null);
    const ids = new Set(), numbers = new Set(), enemies = new Map(), encounters = new Map();
    for (const enemy of raw.enemies) {
      register(ids, enemy);
      check(enemy.schema === 'street-enemy/1', '人偶版本不匹配 ' + enemy.id);
      checkPrototype(enemy.name, enemy.visualId, enemy.radius);
      enemies.set(enemy.id, {...enemy, tags: tagsFor('target', enemy.tags)});
    }
    for (const encounter of raw.encounters) {
      register(ids, encounter);
      check(encounter.schema === 'street-encounter/1' && validId(encounter.mapId), '初始布置无效 ' + encounter.id);
      check(!encounters.has(encounter.mapId), '地图有多份初始布置 ' + encounter.mapId);
      list(encounter.entities, '人偶');
      encounters.set(encounter.mapId, encounter);
    }
    const maps = [];
    for (const map of raw.maps) {
      register(ids, map);
      check(map.schema === 'street-map/1', '地图版本不匹配 ' + map.id);
      const encounter = encounters.get(map.id);
      check(encounter, '地图缺少初始布置 ' + map.id);
      encounters.delete(map.id);
      const geometry = map.geometry === 'city-original'
        ? {bounds: stage.bounds, spawn: stage.spawn, props: stage.layout()} : map.geometry;
      check(record(geometry), '地图几何数据无效 ' + map.id);
      const targets = Array.from(encounter.entities, placement => {
        check(record(placement) && enemies.has(placement.enemyId), '找不到人偶原型 ' + encounter.id);
        const {id, enemyId, x, y, tags = {}} = placement;
        const enemy = enemies.get(enemyId);
        check(record(tags), '布置标签须为对象');
        return {id, enemyId, x, y, r: enemy.radius, name: enemy.name, visualId: enemy.visualId,
          tags: {...enemy.tags, ...tags}};
      });
      const {bounds, spawn, props} = geometry;
      const resolved = validateMap({...map, bounds, spawn, props, targets});
      if (resolved.group === 'numbered') {
        check(!numbers.has(resolved.number), '地图编号重复 ' + resolved.number);
        numbers.add(resolved.number);
      }
      maps.push(resolved);
      origins[map.id] = {
        offline: raw === fallback,
        map: origin(map.id),
        encounter: origin(encounter.id),
        enemies: Array.from(new Set(targets.map(t => t.enemyId)), origin)
      };
    }
    check(!encounters.size, '初始布置中存在未登记的地图');
    const previousMaps = A.maps, previousOrigins = A.fieldOrigins;
    A.maps = maps;
    A.fieldOrigins = origins;
    try {
      A.shelf?.refresh();
    } catch (error) {
      A.maps = previousMaps;
      A.fieldOrigins = previousOrigins;
      throw error;
    }
    A.fieldError = '';
    return maps;
  }

  function entity(id, x, y, r, role, tags = {}) {
    return {id, x, y, z: 0, r, role, fx: 1, fy: 0, bodyId: 'BODY-001',
      visualId: role === 'player' ? 'mannequin' : 'city-target', tags: tagsFor(role, tags),
      vx: 0, vy: 0, vz: 0, stun: 0, flash: 0, recover: 0, walk: 0, turn: 0};
  }
  function spawn(map) {
    const player = entity('player', map.spawn.x, map.spawn.y, playerRadius, 'player');
    const targets = map.targets.map((t, i) => ({
      ...entity('target-' + (i + 1), t.x, t.y, t.r, 'target', t.tags),
      placementId: t.id, enemyId: t.enemyId, visualId: t.visualId
    }));
    return {player, targets};
  }

  Object.assign(A, {loadField, validateMap, entity, spawn, canPlace, targetRadius});
  if (globalThis.ARENA_FIELD === undefined) loadField(fallback);
  else {
    try { loadField(globalThis.ARENA_FIELD); }
    catch (error) {
      loadField(fallback);
      A.fieldError = '已使用内置街区。' + error.message;
    }
  }
})();
