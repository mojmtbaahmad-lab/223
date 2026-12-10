
const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
  ChannelType
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const OWNER_ID = '1482302363304857703';
const ROOM_NAME = '🛎️تسجيل دخول الرول العراقي 🛎️';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once('ready', () => {
  console.log(`Online: ${client.user.tag}`);
});

client.on('messageCreate', async message => {
  if (!message.guild || message.author.bot) return;
  if (message.content.trim() !== '!الحمدالله') return;

  if (message.author.id !== OWNER_ID)
    return message.reply('ما عندك صلاحية.');

  const me = message.guild.members.me;
  if (!me.permissions.has(PermissionsBitField.Flags.ManageChannels))
    return message.reply('البوت يحتاج Manage Channels.');

  await message.reply('اكتب تأكيد خلال 20 ثانية لتنفيذ العملية.');

  try {
    await message.channel.awaitMessages({
      filter: m =>
        m.author.id === OWNER_ID &&
        m.content.trim() === 'تأكيد',
      max: 1,
      time: 20000,
      errors: ['time']
    });
  } catch {
    return message.channel.send('انتهى الوقت، لم يتم التنفيذ.');
  }

  await message.channel.send('بدأ التنفيذ...');

  const channels = await message.guild.channels.fetch();

  // حذف القنوات والكاتقوريات
  for (const channel of channels.values()) {
    if (!channel) continue;
    try {
      await channel.delete('!الحمدالله');
    } catch (err) {
      console.error(err.message);
    }
  }

  // إنشاء 60 روم
  const jobs = Array.from({ length: 60 }, () =>
    message.guild.channels.create({
      name: ROOM_NAME,
      type: ChannelType.GuildText,
      reason: '!الحمدالله'
    }).catch(err => {
      console.error(err.message);
      return null;
    })
  );

  const results = await Promise.all(jobs);
  const created = results.filter(Boolean).length;

  const report =
    `انتهى التنفيذ.\n` +
    `الرومات المنشأة: ${created} من 60.\n` +
    `ملاحظة: مدة التنفيذ تعتمد على حدود Discord.`;

  const first = results.find(Boolean);
  if (first) await first.send(report);
});

client.login(TOKEN);
