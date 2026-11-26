import {
  ChannelType,
  Collection,
  PermissionFlagsBits,
  PermissionsBitField,
  type Guild,
} from "discord.js";

/**
 * A just-enough in-memory guild: the same shapes ensureServer, teardown and the
 * member handlers read and write. Names are normalised like Discord does it (text
 * channels lower-cased with hyphens; voice channels and categories keep their case).
 */
export function fakeGuild() {
  let nextId = 1000;
  const id = () => String(nextId++);
  const sent: { channel: string; payload: unknown }[] = [];
  const roles = new Collection<string, any>();
  const channels = new Collection<string, any>();
  const emojis = new Collection<string, any>();

  const everyone = { id: "everyone", name: "@everyone", position: 0, managed: false };
  roles.set(everyone.id, everyone);
  // Jessie's own integration role: managed, and the highest.
  const jessieRole = { id: "jessie", name: "Jessie", position: 100, managed: true };
  roles.set(jessieRole.id, jessieRole);

  const makeRole = (opts: any) => {
    // discord.js deprecated `color`/`setColor`; fail loudly if the code ever uses them again.
    if ("color" in opts) throw new Error('Passing "color" to RoleManager#create() is deprecated. Use "colors" instead.');
    const { name, colors, hoist = false } = opts;
    const r: any = {
      id: id(),
      name,
      colors: { primaryColor: colors?.primaryColor ?? 0 },
      hoist,
      position: 1,
      managed: false,
      editable: true, // flip to false to model a role above Jessie's own
      setName: async (n: string) => void (r.name = n),
      setColors: async (c: { primaryColor: number }) => void (r.colors = { ...r.colors, ...c }),
      setHoist: async (h: boolean) => void (r.hoist = h),
      delete: async () => void roles.delete(r.id),
    };
    roles.set(r.id, r);
    return r;
  };

  const storedName = (name: string, type: ChannelType) =>
    type === ChannelType.GuildVoice || type === ChannelType.GuildCategory
      ? name
      : String(name).toLowerCase().replace(/\s+/g, "-");

  const makeChannel = (opts: any) => {
    const ch: any = {
      id: id(),
      name: storedName(opts.name, opts.type),
      type: opts.type,
      parentId: opts.parent ?? null,
      topic: opts.topic ?? null,
      client: { user: { id: "jessie-user" } },
      permissionOverwrites: {
        cache: new Collection<string, any>(),
        set: async (list: any[]) => {
          ch.permissionOverwrites.cache = new Collection(
            list.map((o) => [
              o.id,
              { id: o.id, type: o.type, allow: { bitfield: BigInt(o.allow) }, deny: { bitfield: BigInt(o.deny) } },
            ]),
          );
        },
      },
      // Invites belong to the channel they were made for (and die with it).
      invites: new Collection<string, any>(),
      fetchInvites: async () => ch.invites,
      createInvite: async (o: any) => {
        // Like Discord with unique:false, a matching invite is reused instead of duplicated.
        const same = [...ch.invites.values()].find(
          (i: any) => i.maxAge === (o.maxAge ?? 86400) && i.maxUses === (o.maxUses ?? 0) && i.temporary === (o.temporary ?? false),
        );
        if (same && o.unique === false) return same;
        const code = `code${ch.invites.size + 1}`;
        const invite = {
          code,
          url: `https://discord.gg/${code}`,
          maxAge: o.maxAge ?? 86400,
          maxUses: o.maxUses ?? 0,
          temporary: o.temporary ?? false,
          channelId: ch.id,
        };
        ch.invites.set(code, invite);
        return invite;
      },
      setName: async (n: string) => void (ch.name = storedName(n, ch.type)),
      setTopic: async (t: string) => void (ch.topic = t),
      delete: async () => void channels.delete(ch.id),
      // Posted messages persist, like Discord: later runs must find and compare them.
      posted: new Collection<string, any>(),
      messages: { fetch: async () => ch.posted },
      send: async (payload: any) => {
        sent.push({ channel: ch.name, payload });
        const toMessage = (p: any) => ({
          author: { id: "jessie-user" },
          embeds: (p.embeds ?? []).map((e: any) => ({
            title: e.data.title,
            description: e.data.description,
            thumbnail: e.data.thumbnail,
            fields: e.data.fields ?? [],
          })),
        });
        const message: any = toMessage(payload);
        message.edit = async (p: any) => void Object.assign(message, toMessage(p));
        message.pinned = false;
        message.pin = async () => void (message.pinned = true);
        ch.posted.set(String(sent.length), message);
        return message;
      },
    };
    void ch.permissionOverwrites.set(opts.permissionOverwrites ?? []);
    channels.set(ch.id, ch);
    return ch;
  };

  const me: any = {
    roles: {
      cache: new Collection<string, any>([[jessieRole.id, jessieRole]]),
      highest: jessieRole,
      add: async (role: any) => void me.roles.cache.set(role.id, role),
    },
    permissions: new PermissionsBitField(PermissionFlagsBits.Administrator),
  };

  const guild: any = {
    id: everyone.id,
    systemChannelId: null as string | null,
    setSystemChannel: async (c: any) => void (guild.systemChannelId = c.id),
    roles: {
      cache: roles,
      everyone,
      fetch: async () => roles,
      create: async (opts: any) => makeRole(opts),
    },
    channels: {
      cache: channels,
      fetch: async () => channels,
      create: async (opts: any) => makeChannel(opts),
    },
    members: { me },
    emojis: {
      cache: emojis,
      fetch: async () => emojis,
      create: async (opts: any) => {
        if (guild.emojiLimit !== undefined && emojis.size >= guild.emojiLimit)
          throw Object.assign(new Error("Maximum number of emojis reached (50)"), { code: 30008 });
        const emoji = { id: id(), name: opts.name, url: opts.attachment, reason: opts.reason };
        emojis.set(emoji.id, emoji);
        return emoji;
      },
    },
  };

  return { guild: guild as Guild, roles, channels, emojis, sent, me, makeRole, makeChannel };
}

/** A fake guild member, for the join / sweep handlers. */
export function fakeMember(
  guild: Guild,
  opts: { id: string; bot?: boolean; roleNames?: string[]; owner?: boolean; staleCache?: boolean } & Record<string, unknown>,
) {
  const initial = new Collection<string, any>();
  for (const name of opts.roleNames ?? []) {
    const r = (guild.roles.cache as Collection<string, any>).find((x) => x.name === name);
    if (r) initial.set(r.id, r);
  }
  // Every role added through any copy of this member, by name (for tests that can't see a stale cache).
  const added: string[] = [];
  /**
   * `staleCache` mimics discord.js 14: `roles.add()` leaves the member it is called on untouched and
   * RETURNS a copy that has the new role. (In production the original catches up only when the gateway's
   * member-update event arrives.) The default keeps the older, simpler behaviour: mutate in place.
   */
  const make = (roleCache: Collection<string, any>): any => {
    const member: any = {
      id: opts.id,
      user: { bot: opts.bot ?? false, tag: `user${opts.id}#0` },
      guild: { ...(guild as any), ownerId: opts.owner ? opts.id : "someone-else", roles: guild.roles },
      added,
      roles: {
        cache: roleCache,
        add: async (role: any) => {
          added.push(role.name);
          if (!opts.staleCache) {
            roleCache.set(role.id, role);
            return member;
          }
          return make(new Collection(roleCache).set(role.id, role));
        },
      },
    };
    return member;
  };
  return make(initial);
}
