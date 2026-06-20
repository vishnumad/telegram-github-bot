import TelegramBot from "node-telegram-bot-api";

const TOKEN = process.env.TELEGRAM_TOKEN;

const bot = new TelegramBot(TOKEN, { polling: true });
const botUsername = (await bot.getMe()).username;

/**
 * @typedef {object} GithubRepo
 * @prop {number} id
 * @prop {string} html_url
 * @prop {string} full_name
 * @prop {string} [description]
 * @prop {string} [language]
 * @prop {number} [stargazers_count]
 */

/**
 * Fetches a list of GitHub repositories matching the search query
 *
 * @param {string} query
 * @returns {Promise<GithubRepo[]>} A list of GitHub repositories
 */
async function searchGithub(query) {
  const searchQuery = query.replaceAll(" ", "+");

  const response = await fetch(
    `https://api.github.com/search/repositories?q=${searchQuery}&sort=stars&order=desc`,
  );

  if (!(response.status >= 200 && response.status < 300)) {
    throw new Error(`http error: ${response.statusText}`);
  }

  const result = await response.json();
  return result.items ?? [];
}

bot.onText(/\/ping/, async (message) => {
  await bot.sendMessage(message.chat.id, "It's stuffy in this server! 😓");
});

bot.onText(/\/start/, async (message) => {
  await bot.sendMessage(message.chat.id, `Use @${botUsername} <query>`);
});

bot.onText(/\/help/, async (message) => {
  await bot.sendMessage(message.chat.id, `Use @${botUsername} <query>`);
});

bot.on("inline_query", async (event) => {
  if (event.query.length == 0) return;

  try {
    const repos = await searchGithub(event.query);
    const results = repos.slice(0, 10).map((repo) => {
      const description = repo.description?.substring(0, 100) ?? "";
      const language = repo.language ? `[${repo.language}]` : "";
      const stars = repo.stargazers_count ? `[${repo.stargazers_count} ★]` : "";

      return {
        type: "article",
        id: repo.id.toString(),
        title: `${repo.full_name} ${stars}`,
        description: `${description}\n${language}`,
        message_text: `${repo.html_url}\n${description}\n${stars}${language}`,
        url: repo.html_url,
      };
    });

    await bot.answerInlineQuery(event.id, results);
  } catch (error) {
    console.error(error);
  }
});
