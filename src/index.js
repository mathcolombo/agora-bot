import { Client, Events, GatewayIntentBits, MessageFlags } from 'discord.js';
import { lerAmbiente } from './ambiente.js';
import { carregarComandos } from './carregar-comandos.js';
import { iniciarServidorDeSaude } from './saude.js';

const { DISCORD_TOKEN } = lerAmbiente('DISCORD_TOKEN');
const comandos = await carregarComandos();
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, ({ user }) => {
  console.log(`Ágora online como ${user.tag}, com ${comandos.size} comando(s).`);
});

client.on(Events.Error, (erro) => console.error('Erro no cliente do Discord:', erro));

client.on(Events.InteractionCreate, async (interaction) => {
  const comando = comandos.get(interaction.commandName);
  if (!comando) return;

  try {
    if (interaction.isAutocomplete()) {
      await comando.autocomplete?.(interaction);
    } else if (interaction.isCommand()) {
      // Vale para comandos de barra e de menu de contexto.
      await comando.execute(interaction);
    }
  } catch (erro) {
    console.error(`Erro em "${interaction.commandName}":`, erro);
    if (interaction.isCommand()) await avisarErro(interaction);
  }
});

async function avisarErro(interaction) {
  const content = 'Algo deu errado por aqui. Tente de novo daqui a pouco.';
  try {
    if (interaction.deferred || interaction.replied) await interaction.editReply({ content });
    else await interaction.reply({ content, flags: MessageFlags.Ephemeral });
  } catch (erro) {
    console.error('Também não deu para avisar do erro:', erro);
  }
}

const servidor = iniciarServidorDeSaude(client);

// O Render manda SIGTERM antes de trocar de versão ou desligar o serviço.
for (const sinal of ['SIGTERM', 'SIGINT']) {
  process.once(sinal, async () => {
    console.log(`Recebi ${sinal}, desligando.`);
    servidor?.close();
    await client.destroy();
    process.exit(0);
  });
}

await client.login(DISCORD_TOKEN);
