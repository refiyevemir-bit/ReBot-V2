
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  Events,
  ActivityType
} = require("discord.js");

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error("Bot environment variables are missing!");
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// SLASH COMMANDS
const commands = [
  new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Botun ping məlumatını göstərir"),

  new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription("Server haqqında məlumat göstərir"),

  new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("İstifadəçi haqqında məlumat göstərir")
    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("Məlumatını görmək istədiyin istifadəçi")
        .setRequired(false)
    )
].map(command => command.toJSON());

// BOT READY
client.once(Events.ClientReady, async (bot) => {
  console.log(`${bot.user.tag} aktivdir!`);

  bot.user.setPresence({
    activities: [{
      name: "ReBot V2 | /help",
      type: ActivityType.Watching
    }],
    status: "online"
  });

  try {
    const rest = new REST({ version: "10" }).setToken(TOKEN);

    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands }
    );

    console.log("Slash komandaları yükləndi!");
  } catch (error) {
    console.error("Komanda xətası:", error);
  }
});

// COMMAND HANDLER
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  try {
    // PING
    if (interaction.commandName === "ping") {
      const embed = new EmbedBuilder()
        .setColor("#8B5CF6")
        .setTitle("🏓 ReBot V2 | Pong!")
        .setDescription(
          `Bot gecikməsi: **${client.ws.ping}ms**`
        )
        .setFooter({ text: "ReBot V2 System" })
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

    // SERVER INFO
    if (interaction.commandName === "serverinfo") {
      const guild = interaction.guild;

      const embed = new EmbedBuilder()
        .setColor("#8B5CF6")
        .setTitle("📊 Server məlumatları")
        .setThumbnail(guild.iconURL({ size: 1024 }))
        .addFields(
          {
            name: "🏷️ Server adı",
            value: guild.name,
            inline: true
          },
          {
            name: "👥 Üzvlər",
            value: `${guild.memberCount}`,
            inline: true
          },
          {
            name: "🆔 Server ID",
            value: guild.id
          },
          {
            name: "📅 Yaradılma tarixi",
            value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`
          }
        )
        .setFooter({ text: "ReBot V2 | Server System" })
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

    // USER INFO
    if (interaction.commandName === "userinfo") {
      const user =
        interaction.options.getUser("user") || interaction.user;

      const embed = new EmbedBuilder()
        .setColor("#8B5CF6")
        .setTitle("👤 İstifadəçi məlumatları")
        .setThumbnail(user.displayAvatarURL({ size: 1024 }))
        .addFields(
          {
            name: "İstifadəçi",
            value: `${user}`,
            inline: true
          },
          {
            name: "İstifadəçi adı",
            value: user.username,
            inline: true
          },
          {
            name: "ID",
            value: user.id
          },
          {
            name: "Discord-a qoşulub",
            value: `<t:${Math.floor(user.createdTimestamp / 1000)}:D>`
          }
        )
        .setFooter({ text: "ReBot V2 | User System" })
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

  } catch (error) {
    console.error(error);

    const reply = {
      content: "❌ Komanda icra edilərkən xəta baş verdi.",
      ephemeral: true
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply);
    } else {
      await interaction.reply(reply);
    }
  }
});

// LOGIN
client.login(TOKEN);
