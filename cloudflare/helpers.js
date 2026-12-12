export const contentTypes = ['addon', 'kit', 'weapon', 'update', 'guide', 'gamemode'];

const iso = (value = new Date()) => (value instanceof Date ? value : new Date(value)).toISOString();
const safeCount = (value) => Number.isInteger(value) && value >= 0 ? value : null;

export function normalizeMinecraftStatus(payload, source = 'mcsrvstat.us', checkedAt = new Date()) {
  const timestamp = iso(checkedAt);
  if (payload?.online === false) {
    return {
      state: 'offline', players: null, maxPlayers: null, motd: null, version: null,
      note: 'The server is not responding to the status check.', source,
      checkedAt: timestamp, lastSuccessAt: timestamp,
    };
  }
  if (payload?.online !== true) {
    return {
      state: 'unknown', players: null, maxPlayers: null, motd: null, version: null,
      note: 'The status provider returned an unrecognized response.', source,
      checkedAt: timestamp, lastSuccessAt: null,
    };
  }

  const cleanMotd = payload.motd?.clean;
  const motd = Array.isArray(cleanMotd)
    ? cleanMotd.join(' ').trim()
    : typeof cleanMotd === 'string' ? cleanMotd.trim() : null;

  return {
    state: 'online',
    players: safeCount(payload.players?.online),
    maxPlayers: safeCount(payload.players?.max),
    motd: motd || null,
    version: typeof payload.version === 'string' ? payload.version : null,
    note: null,
    source,
    checkedAt: timestamp,
    lastSuccessAt: timestamp,
  };
}

export function extractDiscordInviteCode(value) {
  if (typeof value !== 'string') return null;
  const input = value.trim();
  if (!input || /\s/.test(input)) return null;

  let candidate = input;
  try {
    if (/^https?:\/\//i.test(input)) {
      const url = new URL(input);
      const hostname = url.hostname.toLowerCase();
      if (!['discord.gg', 'www.discord.gg', 'discord.com', 'www.discord.com', 'discordapp.com', 'www.discordapp.com'].includes(hostname)) return null;
      const parts = url.pathname.split('/').filter(Boolean);
      candidate = hostname.includes('discord.gg') ? parts[0] : parts[0] === 'invite' ? parts[1] : null;
    } else if (input.includes('/')) {
      return null;
    }
  } catch {
    return null;
  }

  return typeof candidate === 'string' && /^[A-Za-z0-9_-]{2,32}$/.test(candidate) ? candidate : null;
}

export function normalizeDiscordStats(payload, source = 'discord-invite', checkedAt = new Date()) {
  const timestamp = iso(checkedAt);
  const total = safeCount(payload?.approximate_member_count ?? payload?.member_count);
  const online = safeCount(payload?.approximate_presence_count ?? payload?.presence_count);
  return {
    totalMembers: total,
    onlineMembers: online,
    widgetEnabled: null,
    widgetOnline: null,
    source: total !== null || online !== null ? source : null,
    notes: total === null && online === null ? ['Discord did not return member counts for this invite.'] : [],
    checkedAt: timestamp,
    lastSuccessAt: total !== null || online !== null ? timestamp : null,
  };
}

export function publicSettings(settings = {}) {
  const { discordBotToken, adminPassword, passwordHash, ...publicValues } = settings;
  return { ...publicValues, discordBotConfigured: Boolean(discordBotToken) };
}

export function mergeDiscordStats(inviteStats, widgetPayload, checkedAt = new Date()) {
  const timestamp = iso(checkedAt);
  const result = { ...inviteStats };
  if (widgetPayload && Number.isInteger(widgetPayload.presence_count) && widgetPayload.presence_count >= 0) {
    result.widgetEnabled = true;
    result.widgetOnline = widgetPayload.presence_count;
    if (result.onlineMembers === null) result.onlineMembers = widgetPayload.presence_count;
    if (!result.source) result.source = 'discord-widget';
    result.lastSuccessAt ||= timestamp;
  } else if (widgetPayload === false) {
    result.widgetEnabled = false;
    result.widgetOnline = null;
  }
  return result;
}

export function unknownMinecraftStatus(note = 'Status not available.', checkedAt = new Date()) {
  return {
    state: 'unknown', players: null, maxPlayers: null, motd: null, version: null,
    note, source: null, checkedAt: iso(checkedAt), lastSuccessAt: null,
  };
}
