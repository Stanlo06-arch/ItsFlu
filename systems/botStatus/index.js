const {
    EmbedBuilder
} = require("discord.js");

const { channels } = require("../../config/ids");

const GITHUB_REPO = "Stanlo06-arch/ItsFlu";

const UPDATE_INTERVAL = 30 * 1000;
const GITHUB_INTERVAL = 5 * 60 * 1000;

let statusMessage = null;
let lastCommit = null;
let lastGithubCheck = 0;
let updating = false;

function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    return `${days} Tage, ${hours} Std. ${minutes} Min.`;
}

function formatDate(date) {
    return new Date(date).toLocaleString("de-DE", {
        timeZone: "Europe/Berlin",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}

async function fetchGithubCommit() {
    const now = Date.now();

    if (
        lastCommit &&
        now - lastGithubCheck < GITHUB_INTERVAL
    ) {
        return lastCommit;
    }

    try {
        const response = await fetch(
            `https://api.github.com/repos/${GITHUB_REPO}/commits/main`,
            {
                headers: {
                    "Accept": "application/vnd.github+json",
                    "User-Agent": "itsFlu-Discord-Bot"
                },
                signal: AbortSignal.timeout(10000)
            }
        );

        if (!response.ok) {
            throw new Error(`GitHub HTTP ${response.status}`);
        }

        const data = await response.json();

        lastCommit = {
            message: data.commit.message.split("\n")[0],
            date: data.commit.committer.date,
            sha: data.sha.substring(0, 7),
            url: data.html_url
        };

        lastGithubCheck = now;

    } catch (error) {
        console.error("❌ GitHub-Status Fehler:", error);
    }

    return lastCommit;
}

async function updateBotStatus(client) {
    if (updating) return;

    updating = true;

    try {
        const channel = await client.channels.fetch(
            channels.status
        );

        if (!channel || !channel.isTextBased()) {
            throw new Error("Status-Kanal nicht gefunden.");
        }

        const commit = await fetchGithubCommit();

        const embed = new EmbedBuilder()
            .setColor(0x35BFFF)
            .setTitle("📊 itsFlu – Bot Status")
            .setDescription(
                "Hier findest du den aktuellen Status unseres Bots. 💙"
            )
            .addFields(
                {
                    name: "🟢 Bot Status",
                    value: "Online",
                    inline: true
                },
                {
                    name: "📶 Ping",
                    value: `${Math.round(client.ws.ping)} ms`,
                    inline: true
                },
                {
                    name: "⏱️ Uptime",
                    value: formatUptime(process.uptime()),
                    inline: false
                },
                {
                    name: "🐙 Letzter GitHub-Commit",
                    value: commit
                        ? `[${commit.message}](${commit.url})\n` +
                          `\`${commit.sha}\` • ${formatDate(commit.date)}`
                        : "GitHub-Daten momentan nicht verfügbar.",
                    inline: false
                },
                {
                    name: "🔄 Letzte Status-Aktualisierung",
                    value: formatDate(Date.now()),
                    inline: false
                }
            )
            .setFooter({
                text: "itsFlu • Automatische Status-Aktualisierung"
            })
            .setTimestamp();

        if (!statusMessage) {
            const messages = await channel.messages.fetch({
                limit: 50
            });

            statusMessage = messages.find(message =>
                message.author.id === client.user.id &&
                message.embeds.some(embed =>
                    embed.title === "📊 itsFlu – Bot Status"
                )
            );
        }

        if (statusMessage) {
            await statusMessage.edit({
                embeds: [embed]
            });
        } else {
            statusMessage = await channel.send({
                embeds: [embed]
            });
        }

    } catch (error) {
        console.error("❌ Bot-Status Fehler:", error);
    } finally {
        updating = false;
    }
}

module.exports = (client) => {
    updateBotStatus(client);

    setInterval(() => {
        updateBotStatus(client);
    }, UPDATE_INTERVAL);

    console.log("💙 Live-Bot-Status aktiviert.");
};
