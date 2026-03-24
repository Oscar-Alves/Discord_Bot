require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const { 
    joinVoiceChannel, 
    createAudioResource, 
    createAudioPlayer, 
    AudioPlayerStatus, 
    VoiceConnectionStatus 
} = require('@discordjs/voice');
const path = require('path');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildVoiceStates
    ]
});

client.on('ready', () => {
    console.log(`✅ Bot online como ${client.user.tag}`);
});

client.on('voiceStateUpdate', async (oldState, newState) => {
    // Regra: Alguém entrou em um canal (estava fora e agora tem channelId)
    // E não é um bot entrando
    if (!oldState.channelId && newState.channelId && !newState.member.user.bot) {
        
        console.log(`${newState.member.user.tag} entrou no canal ${newState.channel.name}`);

        const connection = joinVoiceChannel({
            channelId: newState.channelId,
            guildId: newState.guild.id,
            adapterCreator: newState.guild.voiceAdapterCreator,
        });

        const player = createAudioPlayer();
        const resource = createAudioResource(path.join(__dirname, 'recuperamo.mp3'));

        player.play(resource);
        connection.subscribe(player);

        // Quando o áudio terminar (ficar ocioso), o bot desconecta
        player.on(AudioPlayerStatus.Idle, () => {
            connection.destroy();
        });

        // Caso o bot seja desconectado a força, limpa o player
        connection.on(VoiceConnectionStatus.Disconnected, () => {
            player.stop();
        });
    }
});

client.login(process.env.TOKEN);