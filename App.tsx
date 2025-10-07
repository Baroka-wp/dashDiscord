import React, { useState, useCallback, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import BotView from './components/BotView';
import { Member, Category, Command, AutoMessage, Channel } from './types';
import { PlusIcon, TrashIcon, HashtagIcon, VolumeIcon } from './components/icons';
import { discordApi } from './services/discordApi';


const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`bg-gray-800 rounded-lg shadow-lg p-6 ${className}`}>{children}</div>
);

// VIEW COMPONENTS DEFINED INSIDE App.tsx TO REDUCE FILE COUNT
const DashboardView = ({ members, categories }: { members: Member[], categories: Category[] }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
            <h3 className="text-lg font-semibold text-gray-400">Total des Membres</h3>
            <p className="text-4xl font-bold text-white mt-2">{members.length}</p>
        </Card>
        <Card>
            <h3 className="text-lg font-semibold text-gray-400">Membres en ligne</h3>
            <p className="text-4xl font-bold text-green-400 mt-2">{members.filter(m => m.status === 'online').length}</p>
        </Card>
        <Card>
            <h3 className="text-lg font-semibold text-gray-400">Total des Salons</h3>
            <p className="text-4xl font-bold text-white mt-2">{categories.reduce((acc, cat) => acc + cat.channels.length, 0)}</p>
        </Card>
    </div>
);

interface ServerViewProps {
    categories: Category[];
    onCategoryCreate: (name: string) => Promise<void>;
    onCategoryDelete: (id: string) => Promise<void>;
    onChannelCreate: (categoryId: string, name: string, type: 'text' | 'voice') => Promise<void>;
    onChannelDelete: (categoryId: string, channelId: string) => Promise<void>;
}

const ServerView = ({ categories, onCategoryCreate, onCategoryDelete, onChannelCreate, onChannelDelete }: ServerViewProps) => {
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newChannelName, setNewChannelName] = useState('');
    const [newChannelType, setNewChannelType] = useState<'text' | 'voice'>('text');
    const [addingChannelTo, setAddingChannelTo] = useState<string | null>(null);

    const handleAddCategory = async () => {
        if (newCategoryName.trim() === '') return;
        await onCategoryCreate(newCategoryName);
        setNewCategoryName('');
    };
    
    const handleAddChannel = async (categoryId: string) => {
        if (newChannelName.trim() === '') return;
        await onChannelCreate(categoryId, newChannelName, newChannelType);
        setNewChannelName('');
        setNewChannelType('text');
        setAddingChannelTo(null);
    };

    return (
        <div className="space-y-8">
            <Card>
                <h3 className="text-xl font-bold mb-4">Créer une catégorie</h3>
                <div className="flex gap-4">
                    <input type="text" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} placeholder="Nom de la catégorie" className="flex-1 bg-gray-700 p-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    <button onClick={handleAddCategory} className="px-4 py-2 bg-indigo-600 rounded hover:bg-indigo-500 font-semibold">Créer</button>
                </div>
            </Card>

            <div className="space-y-6">
                {categories.map(category => (
                    <Card key={category.id}>
                       <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-indigo-400">{category.name}</h3>
                            <div>
                              <button onClick={() => setAddingChannelTo(category.id)} className="p-1 text-gray-400 hover:text-white mr-2"><PlusIcon /></button>
                              <button onClick={() => onCategoryDelete(category.id)} className="p-1 text-gray-400 hover:text-red-500"><TrashIcon /></button>
                            </div>
                       </div>
                        <div className="space-y-2">
                            {category.channels.map(channel => (
                                <div key={channel.id} className="flex items-center justify-between bg-gray-700/50 p-3 rounded-md">
                                  <div className="flex items-center gap-2">
                                    {channel.type === 'text' ? <HashtagIcon className="text-gray-400"/> : <VolumeIcon className="text-gray-400"/>}
                                    <span>{channel.name}</span>
                                  </div>
                                  <button onClick={() => onChannelDelete(category.id, channel.id)} className="p-1 text-gray-400 hover:text-red-500"><TrashIcon /></button>
                                </div>
                            ))}
                            {addingChannelTo === category.id && (
                                <div className="p-3 bg-gray-700/50 rounded-md mt-2 space-y-2">
                                    <input type="text" value={newChannelName} onChange={e => setNewChannelName(e.target.value)} placeholder="Nom du salon" className="w-full bg-gray-600 p-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                    <select value={newChannelType} onChange={e => setNewChannelType(e.target.value as 'text' | 'voice')} className="w-full bg-gray-600 p-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                        <option value="text">Texte</option>
                                        <option value="voice">Vocal</option>
                                    </select>
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => setAddingChannelTo(null)} className="px-3 py-1 bg-gray-600 rounded hover:bg-gray-500">Annuler</button>
                                        <button onClick={() => handleAddChannel(category.id)} className="px-3 py-1 bg-indigo-600 rounded hover:bg-indigo-500">Ajouter</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

const MembersView = ({ members, onKickMember }: { members: Member[], onKickMember: (id: string) => Promise<void> }) => {
    const statusColor = { online: 'bg-green-500', idle: 'bg-yellow-500', dnd: 'bg-red-500', offline: 'bg-gray-500' };
    return (
        <Card>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-gray-700">
                            <th className="p-4">Utilisateur</th>
                            <th className="p-4">Rôle</th>
                            <th className="p-4">Statut</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {members.map(member => (
                            <tr key={member.id} className="border-b border-gray-700 last:border-b-0 hover:bg-gray-700/50">
                                <td className="p-4 flex items-center gap-3">
                                    <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-full" />
                                    <span className="font-medium">{member.name}</span>
                                </td>
                                <td className="p-4">{member.role}</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-3 h-3 rounded-full ${statusColor[member.status]}`}></span>
                                        <span className="capitalize">{member.status}</span>
                                    </div>
                                </td>
                                <td className="p-4">
                                    {member.role !== 'Admin' && <button onClick={() => onKickMember(member.id)} className="text-red-500 hover:text-red-400 font-semibold">Expulser</button>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

interface AutomationViewProps {
    autoMessages: AutoMessage[];
    onAutoMessageCreate: (trigger: string, response: string) => Promise<void>;
    onAutoMessageDelete: (id: string) => Promise<void>;
}

const AutomationView = ({ autoMessages, onAutoMessageCreate, onAutoMessageDelete }: AutomationViewProps) => {
    const [trigger, setTrigger] = useState('');
    const [response, setResponse] = useState('');

    const handleAddAutoMessage = async () => {
        if (!trigger.trim() || !response.trim()) return;
        await onAutoMessageCreate(trigger, response);
        setTrigger('');
        setResponse('');
    };

    return (
        <div className="space-y-6">
            <Card>
                <h3 className="text-xl font-bold mb-4">Nouveau Message Automatique</h3>
                <div className="space-y-4">
                    <input type="text" value={trigger} onChange={e => setTrigger(e.target.value)} placeholder="Déclencheur (mot-clé)" className="w-full bg-gray-700 p-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    <textarea value={response} onChange={e => setResponse(e.target.value)} placeholder="Réponse du bot" className="w-full bg-gray-700 p-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24" />
                    <button onClick={handleAddAutoMessage} className="px-4 py-2 bg-indigo-600 rounded hover:bg-indigo-500 font-semibold">Ajouter</button>
                </div>
            </Card>
            <Card>
                <h3 className="text-xl font-bold mb-4">Messages Existants</h3>
                <div className="space-y-3">
                    {autoMessages.map(msg => (
                        <div key={msg.id} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-md">
                            <div>
                                <p className="font-semibold text-indigo-400">Déclencheur: <span className="text-gray-200 font-mono">{msg.trigger}</span></p>
                                <p className="font-semibold text-indigo-400">Réponse: <span className="text-gray-200">{msg.response}</span></p>
                            </div>
                             <button onClick={() => onAutoMessageDelete(msg.id)} className="p-1 text-gray-400 hover:text-red-500"><TrashIcon /></button>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

const CommandsView = ({ commands }: { commands: Command[] }) => (
    <Card>
        <h3 className="text-xl font-bold mb-4">Liste des commandes du Bot</h3>
         <div className="space-y-3">
            {commands.map(cmd => (
                <div key={cmd.id} className="bg-gray-700/50 p-4 rounded-md">
                    <p className="font-bold text-indigo-400 font-mono text-lg">{cmd.name}</p>
                    <p className="text-gray-300 mt-1">{cmd.description}</p>
                    <p className="text-gray-400 mt-2 text-sm">Usage: <span className="font-mono">{cmd.usage}</span></p>
                </div>
            ))}
        </div>
    </Card>
);

const SettingsView = ({ setIsConnected, setActiveView }: { setIsConnected: React.Dispatch<React.SetStateAction<boolean>>, setActiveView: (view: string) => void }) => {
    const [serverId, setServerId] = useState('');
    const [botToken, setBotToken] = useState('');

    const handleConnect = () => {
        if (serverId.trim() && botToken.trim()) {
            setIsConnected(true);
            setActiveView('dashboard');
        } else {
            alert('Veuillez entrer un ID de serveur et un jeton de bot.');
        }
    };
    
    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <Card>
                <h3 className="text-xl font-bold mb-4">Connecter à Discord</h3>
                <p className="text-gray-400 mb-6">
                    Pour connecter ce tableau de bord à un serveur Discord réel, vous avez besoin d'un Bot et de son jeton (token). Vous pouvez en créer un sur le <a href="https://discord.com/developers/applications" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">Portail des Développeurs Discord</a>.
                </p>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="server-id" className="block text-sm font-medium text-gray-300 mb-1">ID du Serveur (Server ID)</label>
                        <input 
                            type="text" 
                            id="server-id"
                            value={serverId}
                            onChange={e => setServerId(e.target.value)}
                            placeholder="Entrez l'ID de votre serveur" 
                            className="w-full bg-gray-700 p-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                        />
                    </div>
                    <div>
                        <label htmlFor="bot-token" className="block text-sm font-medium text-gray-300 mb-1">Jeton du Bot (Bot Token)</label>
                        <input 
                            type="password" 
                            id="bot-token"
                            value={botToken}
                            onChange={e => setBotToken(e.target.value)}
                            placeholder="Entrez le jeton de votre bot" 
                            className="w-full bg-gray-700 p-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                        />
                    </div>
                    <div className="pt-2">
                        <button onClick={handleConnect} className="w-full px-4 py-3 bg-indigo-600 rounded hover:bg-indigo-500 font-semibold transition-colors">
                            Sauvegarder & Connecter
                        </button>
                    </div>
                </div>
            </Card>
            
            <div className="bg-yellow-900/30 border border-yellow-700 text-yellow-300 px-4 py-3 rounded-lg" role="alert">
              <h4 className="font-bold">Avertissement de sécurité important</h4>
              <p className="text-sm mt-1">
                Cette interface est une **démonstration**. Dans une application de production, **ne stockez et ne manipulez jamais un jeton de bot directement dans le navigateur (frontend)**. Il doit être géré sur un serveur backend sécurisé pour protéger votre serveur Discord contre tout accès non autorisé.
              </p>
            </div>
        </div>
    );
};

const LoadingSpinner = () => (
    <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
    </div>
)

function App() {
    const [activeView, setActiveView] = useState('settings');
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const [members, setMembers] = useState<Member[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [commands, setCommands] = useState<Command[]>([]);
    const [autoMessages, setAutoMessages] = useState<AutoMessage[]>([]);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await discordApi.fetchServerData();
            setMembers(data.members);
            setCategories(data.categories);
            setCommands(data.commands);
            setAutoMessages(data.autoMessages);
        } catch (error) {
            console.error("Failed to fetch server data:", error);
            // Here you could show an error message to the user
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isConnected) {
            loadData();
        }
    }, [isConnected, loadData]);

    const viewTitles: { [key: string]: string } = {
        dashboard: 'Dashboard',
        server: 'Structure du Serveur',
        members: 'Gestion des Membres',
        automations: 'Messages Automatiques',
        commands: 'Commandes du Bot',
        bot: 'Discuter avec Dia',
        settings: 'Paramètres de Connexion',
    };
    
    // --- API HANDLERS ---
    
    const handleCategoryCreate = async (name: string) => {
        const newCategory = await discordApi.createCategory(name);
        setCategories(prev => [...prev, newCategory]);
    };
    const handleCategoryDelete = async (id: string) => {
        await discordApi.deleteCategory(id);
        setCategories(prev => prev.filter(c => c.id !== id));
    };
    const handleChannelCreate = async (categoryId: string, name: string, type: 'text' | 'voice') => {
        const newChannel = await discordApi.createChannel(categoryId, name, type);
        setCategories(prev => prev.map(cat => cat.id === categoryId ? {...cat, channels: [...cat.channels, newChannel]} : cat));
    };
    const handleChannelDelete = async (categoryId: string, channelId: string) => {
        await discordApi.deleteChannel(categoryId, channelId);
        setCategories(prev => prev.map(cat => cat.id === categoryId ? {...cat, channels: cat.channels.filter(ch => ch.id !== channelId)} : cat));
    };
    const handleKickMember = async (id: string) => {
        await discordApi.kickMember(id);
        setMembers(prev => prev.filter(m => m.id !== id));
    };
    const handleAutoMessageCreate = async (trigger: string, response: string) => {
        const newMsg = await discordApi.createAutoMessage(trigger, response);
        setAutoMessages(prev => [...prev, newMsg]);
    };
    const handleAutoMessageDelete = async (id: string) => {
        await discordApi.deleteAutoMessage(id);
        setAutoMessages(prev => prev.filter(msg => msg.id !== id));
    };
    

    const renderView = useCallback(() => {
        if (!isConnected && activeView !== 'settings') {
            return (
                <div className="flex flex-col items-center justify-center h-full text-center">
                    <Card className="max-w-md">
                        <h2 className="text-2xl font-bold text-white mb-2">Non Connecté</h2>
                        <p className="text-gray-400 mb-6">
                            Veuillez vous connecter à un serveur Discord dans les paramètres pour commencer à gérer votre serveur.
                        </p>
                        <button 
                            onClick={() => setActiveView('settings')}
                            className="px-6 py-2 bg-indigo-600 rounded hover:bg-indigo-500 font-semibold"
                        >
                            Aller aux Paramètres
                        </button>
                    </Card>
                </div>
            )
        }
        
        if (isLoading && isConnected && activeView !== 'settings') {
            return <LoadingSpinner />;
        }

        switch (activeView) {
            case 'dashboard':
                return <DashboardView members={members} categories={categories} />;
            case 'server':
                return <ServerView categories={categories} onCategoryCreate={handleCategoryCreate} onCategoryDelete={handleCategoryDelete} onChannelCreate={handleChannelCreate} onChannelDelete={handleChannelDelete} />;
            case 'members':
                return <MembersView members={members} onKickMember={handleKickMember} />;
            case 'automations':
                return <AutomationView autoMessages={autoMessages} onAutoMessageCreate={handleAutoMessageCreate} onAutoMessageDelete={handleAutoMessageDelete} />;
            case 'commands':
                return <CommandsView commands={commands} />;
            case 'bot':
                return <BotView />;
            case 'settings':
                return <SettingsView setIsConnected={setIsConnected} setActiveView={setActiveView} />;
            default:
                if (isConnected) {
                    setActiveView('dashboard');
                    return <LoadingSpinner />;
                }
                return <SettingsView setIsConnected={setIsConnected} setActiveView={setActiveView} />;
        }
    }, [activeView, members, categories, autoMessages, commands, isConnected, isLoading]);

    return (
        <div className="flex h-screen font-sans">
            <Sidebar activeView={activeView} setActiveView={setActiveView} isConnected={isConnected} />
            <main className="flex-1 ml-64 flex flex-col h-screen">
                <Header title={viewTitles[activeView] || 'Discord Dash'} />
                <div className="flex-1 p-6 overflow-y-auto bg-gray-900">
                    {renderView()}
                </div>
            </main>
        </div>
    );
}

export default App;