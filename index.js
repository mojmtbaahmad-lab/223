const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
  ChannelType
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const OWNER_ID = '1482302363304857703';
const COMMAND = '!الحمدالله';
const ROOM_NAME = '🛎️تسجيل دخول الرول العراقي 🛎️';
const ROOM_COUNT = 60;

if (!TOKEN) {
  console.error('خطأ: أضف DISCORD_TOKEN في متغيرات الاستضافة.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once('ready', () => {
  console.log(`تم تشغيل البوت: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (!message.guild || message.author.bot) return;
  if (message.content.trim() !== COMMAND) return;

  // السماح لصاحب الآيدي المحدد فقط
  if (message.author.id !== OWNER_ID) {
    await message.reply('ما عندك صلاحية استخدام هذا الأمر.');
    return;
  }

  const me = message.guild.members.me;
  if (!me || !me.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
    await message.reply('البوت يحتاج صلاحية Manage Channels.');
    return;
  }

  await message.reply(
    'تحذير: هذا الأمر سيحذف جميع الرومات والكاتقوريات في هذا السيرفر، ثم ينشئ 60 روم جديداً.\\n' +
    'إذا متأكد، اكتب **تأكيد** خلال 20 ثانية.'
  );

  let confirmation;
  try {
    confirmation = await message.channel.awaitMessages({
      filter: (m) =>
        m.author.id === OWNER_ID &&
        m.content.trim() === 'تأكيد',
      max: 1,
      time: 20000,
      errors: ['time']
    });
  } catch {
    await message.channel.send('انتهى الوقت. لم يتم حذف أي روم.');
    return;
  }

  if (!confirmation.size) return;

  // إعادة فحص الصلاحية قبل بدء العملية
  const refreshedMe = await message.guild.members.fetchMe();
  if (!refreshedMe.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
    await message.channel.send('لا توجد صلاحية Manage Channels.');
    return;
  }

  let deleted = 0;
  let deleteFailed = 0;
  let created = 0;
  let createFailed = 0;

  // حذف كل القنوات، بما فيها الكاتقوريات
  const channels = await message.guild.channels.fetch();
  for (const channel of channels.values()) {
    if (!channel) continue;
    try {
      await channel.delete('تنفيذ أمر !الحمدالله بواسطة المالك المصرح له');
      deleted++;
    } catch (error) {
      deleteFailed++;
      console.error(`تعذر حذف قناة ${channel.id}:`, error.message);
    }
  }

  // إنشاء 60 روم نصي بالاسم المطلوب
  let statusChannel = null;
  for (let i = 0; i < ROOM_COUNT; i++) {
    try {
      const newChannel = await message.guild.channels.create({
        name: ROOM_NAME,
        type: ChannelType.GuildText,
        reason: 'إنشاء رومات تسجيل دخول الرول العراقي'
      });
      created++;
      if (!statusChannel) statusChannel = newChannel;
    } catch (error) {
      createFailed++;
      console.error(`تعذر إنشاء الروم رقم ${i + 1}:`, error.message);
    }
  }

  const report =
    `انتهى التنفيذ.\\n` +
    `الرومات/الكاتقوريات المحذوفة: ${deleted}\\n` +
    `عمليات الحذف الفاشلة: ${deleteFailed}\\n` +
    `الرومات المنشأة: ${created}\\n` +
    `عمليات الإنشاء الفاشلة: ${createFailed}\\n\\n` +
    `ملاحظة: قد يستغرق التنفيذ أكثر من 5 ثوانٍ بسبب حدود Discord.`;

  if (statusChannel) {
    await statusChannel.send(report).catch(console.error);
  } else {
    await message.author.send(report).catch(() => {
      console.error('تعذر إرسال تقرير التنفيذ في الخاص.');
    });
  }
});

client.login(TOKEN).catch((error) => {
  console.error('فشل تسجيل الدخول. تأكد من صحة التوكن:', error.message);
});
