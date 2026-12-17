# ConnectCare · Serveur local de démonstration

Ce serveur Socket.IO permet de tester le chemin complet entre le [client React](https://github.com/Devil-506/ai_chatbot_frontend) et un service local, même lorsque le serveur distant est indisponible. Il utilise des réponses prédéfinies, sans modèle médical, clé API ni base de données.

1. Avec Node.js 22, exécuter `npm ci`, `npm test` puis `npm start`.
2. Vérifier [la disponibilité du serveur](http://127.0.0.1:3100/api/health).
3. Dans le dépôt du client, créer un fichier `.env.local` contenant `VITE_API_URL=http://127.0.0.1:3100`.
4. Lancer le client avec `npm ci` puis `npm run dev -- --host 127.0.0.1`. Ouvrir http://127.0.0.1:5173 sans le paramètre `?demo`, qui contourne le serveur.
5. Choisir « Vocabulaire » ou saisir « Que signifie ECG ? ».

Le serveur répond uniquement à la connexion émettrice et ne journalise pas les conversations. Les messages hors scénario reçoivent une réponse fixe. Utiliser uniquement des exemples fictifs.
