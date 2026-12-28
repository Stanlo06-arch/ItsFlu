const {
    EmbedBuilder
} = require("discord.js");

const config = require("../../config/ids");

module.exports = async (member) => {
    try {
        // Welcome-Channel finden
        const welcomeChannel = await member.guild.channels.fetch(
            config.channels.welcome
        );

        if (!welcomeChannel) {
            console.error("❌ Welcome-Channel wurde nicht gefunden.");
            return;
        }

        // Server- und Benutzerbilder
        const serverIcon = member.guild.iconURL({
            extension: "png",
            size: 256
        });

        const userAvatar = member.user.displayAvatarURL({
            extension: "png",
            size: 256
        });

        // Datum und Uhrzeit
        const date = new Date().toLocaleString("de-DE", {
            timeZone: "Europe/Berlin",
            dateStyle: "short",
            timeStyle: "short"
        });

        // Welcome Embed
        const welcomeEmbed = new EmbedBuilder()
            .setColor(0x35BFFF)
            .setAuthor({
                name: `${member.guild.name}`,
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
            .setFooter({
                text: `Hosted by itsFlu • Erstellt von itsFlu Bot`,
                iconURL: serverIcon || undefined
            })
            .setTimestamp();

        // Nachricht senden
        await welcomeChannel.send({
            content: `💙 Herzlich willkommen ${member}!`,
            embeds: [welcomeEmbed]
        });

        console.log(`💙 Willkommen gesendet: ${member.user.tag}`);

    } catch (error) {
        console.error("❌ Fehler beim Welcome-System:", error);
    }
};
