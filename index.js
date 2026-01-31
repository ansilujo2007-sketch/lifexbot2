const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  REST,
  Routes
} = require('discord.js');

// 🔴 HIER DEIN BOT TOKEN EINTRAGEN
const TOKEN = process.env.TOKEN;


// 🔴 HIER DEINE SERVER (GUILD) ID EINTRAGEN
const GUILD_ID = '1466177362646536318';

// 🔴 HIER DEINE TEAM-ROLLEN EINTRAGEN
const TEAM_ROLES = [
  { name: 'Team Toilettentaucher', id: '1467115933008134264' },
  { name: 'Team Bravo', id: 'ROLLEN_ID_2' },
  { name: 'Team Charlie', id: 'ROLLEN_ID_3' }
];

/* =========================
   🔴 LEBENSSTATUS-ROLLEN
========================= */
const ROLE_LEBENDIG = '1466178511067676804'; // 🔴 HIER EINSETZEN
const ROLE_TOT = '1466178450795790392';           // 🔴 HIER EINSETZEN

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

client.once('ready', async () => {
  console.log(`✅ Bot online als ${client.user.tag}`);

  const commands = [
    {
      name: 'teams',
      description: 'Zeigt alle Teams und deren Mitglieder'
    },
    {
      name: 'lebensstatus',
      description: 'Zeigt wer lebendig und wer tot ist'
    }
  ];

  const rest = new REST({ version: '10' }).setToken(TOKEN);

  try {
    await rest.put(
      Routes.applicationGuildCommands(client.user.id, GUILD_ID),
      { body: commands }
    );
    console.log('✅ Slash Commands registriert');
  } catch (err) {
    console.error(err);
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  /* =========================
     /teams
  ========================= */
  if (interaction.commandName === 'teams') {
    await interaction.guild.members.fetch();

    const embed = new EmbedBuilder()
      .setTitle('📋 Team-Übersicht')
      .setColor(0x5865F2)
      .setFooter({ text: 'LifeX' })
      .setTimestamp();

    for (const team of TEAM_ROLES) {
      const role = interaction.guild.roles.cache.get(team.id);
      if (!role) continue;

      const members = role.members.map(m => `• ${m.user.username}`);

      embed.addFields({
        name: `${team.name} (${members.length})`,
        value: members.length ? members.join('\n') : '—',
        inline: false
      });
    }

    return interaction.reply({ embeds: [embed] });
  }

  /* =========================
     /lebensstatus
  ========================= */
  if (interaction.commandName === 'lebensstatus') {
    await interaction.guild.members.fetch();

    const roleLebendig = interaction.guild.roles.cache.get(ROLE_LEBENDIG);
    const roleTot = interaction.guild.roles.cache.get(ROLE_TOT);

    const lebendigMembers = roleLebendig
      ? roleLebendig.members.map(m => `• ${m.user.username}`)
      : [];

    const totMembers = roleTot
      ? roleTot.members.map(m => `• ${m.user.username}`)
      : [];

    const embed = new EmbedBuilder()
      .setTitle('❤️ Lebensstatus')
      .setColor(0x2ecc71)
      .addFields(
        {
          name: `🟢 Lebendig (${lebendigMembers.length})`,
          value: lebendigMembers.length ? lebendigMembers.join('\n') : '—',
          inline: false
        },
        {
          name: `⚫ Tot (${totMembers.length})`,
          value: totMembers.length ? totMembers.join('\n') : '—',
          inline: false
        }
      )
      .setFooter({ text: 'LifeX' })
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  }
});

client.login(TOKEN);