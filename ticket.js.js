const {
    Client,
    GatewayIntentBits,
    REST,
    Routes,
    SlashCommandBuilder,
    Events,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    PermissionsBitField
} = require('discord.js');

const TOKEN = "MTQ4MzY3MzM5MDIyMDA1NDU3OA.GkG7vG.3OgMuGhrhncN03uJ_YPDYiZEnHDEXA_Vvlzjgc"; // ⚠️ 换成新token
const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

const ticketPrefix = "ticket-";

// 启动
client.once(Events.ClientReady, async () => {
    console.log(`Logged in as ${client.user.tag}`);

    const commands = [
        new SlashCommandBuilder()
            .setName('实力测试表单')
            .setDescription('创建实力测试表单面板')
    ];

    const rest = new REST({ version: '10' }).setToken(TOKEN);
    await rest.put(
        Routes.applicationCommands(client.user.id,"1431869490387488810"),
        { body: commands }
    );

    console.log("指令注册成功");
});

// 交互处理
client.on(Events.InteractionCreate, async (interaction) => {

    // /开单 指令
    if (interaction.isChatInputCommand() && interaction.commandName === '实力测试表单') {

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('create_ticket')
                .setLabel('创建测试表单')
                .setStyle(ButtonStyle.Primary)
        );

        await interaction.reply({
            content: "实力测试开单",
            components: [row]
        });
    }

    // 点击按钮创建 ticket
    if (interaction.isButton() && interaction.customId === 'create_ticket') {

        const existing = interaction.guild.channels.cache.find(c =>
            c.name === `${ticketPrefix}${interaction.user.id}`
        );

        if (existing) {
            return interaction.reply({
                content: "你已经有一个 ticket 了！",
                ephemeral: true
            });
        }

        const channel = await interaction.guild.channels.create({
    name: `${ticketPrefix}${interaction.user.id}`,
    type: ChannelType.GuildText,
    permissionOverwrites: [
        {
            id: interaction.guild.id,
            deny: [PermissionsBitField.Flags.ViewChannel],
        },
        {
            id: interaction.user.id,
            allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
            ],
        },
        {
            id: "1483653525887254589",
            allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
            ],
        },
        {
            id: "1431919662001815553",
            allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
            ],
        },
    ],
}); // ✅ channel.create() 括号正确
        const closeRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('close_ticket')
                .setLabel('🔒 关闭 Ticket')
                .setStyle(ButtonStyle.Danger)
        );

        await channel.send({
            content: `欢迎 ${interaction.user}，请选择你要测试的模式`,
            components: [closeRow]
        });

        await interaction.reply({
            content: `✅ Ticket 已创建：${channel}`,
            ephemeral: true
        });
    }

    // 关闭 ticket
    if (interaction.isButton() && interaction.customId === 'close_ticket') {

        await interaction.reply({
            content: "Ticket 将在 3 秒后关闭...",
            ephemeral: true
        });

        setTimeout(() => {
            interaction.channel.delete().catch(console.error);
        }, 3000);
    }
});

client.login(TOKEN);