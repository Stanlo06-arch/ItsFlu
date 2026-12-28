const { EmbedBuilder } = require("discord.js");
const config = require("../../config/ids");

const WELCOME_BANNER =
    "https://cdn.discordapp.com/attachments/1510626895627288676/1587052550665011381/standard.gif?ex=6b33895e&is=6b3237de&hm=4fcee51fb73ff49e10fedee60c54d6203f29aa8419106a055836cd58be386a77";

module.exports = async (member) => {
    try {
        const channel = await member.guild.channels.fetch(
            config.channels.welcome
        );

        if (!channel) return;

        const serverIcon = member.guild.iconURL({
            extension: "png",
            size: 256
        });

        const userAvatar = member.user.displayAvatarURL({
            extension: "png",
            size: 256
        });

        const welcomeEmbed = new EmbedBuilder()
            .setColor(0x35BFFF)
            .setAuthor({
                name: "itsFlu",
                iconURL: serverIcon || undefined
            })
            .setTitle("💙 Willkommen bei itsFlu!")
            .setDescription(
                `Hey ${member} 👋\n\n` +
                `Schön, dass du den Weg zu uns gefunden hast!\n\n` +
                `Mach es dir gemütlich, lern unsere Community kennen ` +
                `und hab viel Spaß bei uns! 🎮\n\n` +
                `Du bist unser **${member.guild.memberCount}. Mitglied**!`
            )
            .setThumbnail(userAvatar)
            .setImage(WELCOME_BANNER)
            .setFooter({
                text: "Hosted by itsFlu • Erstellt von itsFlu Bot",
                iconURL: serverIcon || undefined
            })
            .setTimestamp();

        await channel.send({
            embeds: [welcomeEmbed]
        });

        console.log(`💙 Willkommen gesendet: ${member.user.tag}`);

    } catch (error) {
        console.error("❌ Welcome-System Fehler:", error);
    }
};
