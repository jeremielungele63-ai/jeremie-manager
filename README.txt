JÉRÉMIE MANAGER — DOSSIER DU PROJET
===================================

Contenu :
- index.html : interface de l'application
- css/style.css : mise en forme
- js/app.js : revenus, dépenses, tâches, notes et sauvegarde locale
- manifest.json : identité PWA
- sw.js : cache hors connexion
- icons/ : icônes de l'application

UTILISATION DANS TERMUX
1. Décompresser le dossier dans le répertoire de ton choix.
2. Ouvrir Termux et entrer dans le dossier :
   cd ~/Jeremie-Manager
3. Lancer le serveur :
   python -m http.server 8080 --bind 127.0.0.1
4. Ouvrir dans Chrome :
   http://127.0.0.1:8080

TRANSFORMATION EN APK
Cette archive contient le site web complet et prêt à être chargé dans une application
Android de type WebView / Web-to-APK. Dans ton convertisseur, sélectionne le dossier
décompressé ou indique index.html comme page d'accueil, selon les options proposées.
Si le convertisseur demande une URL, utilise une adresse HTTPS publique ou son mode
local/asset. L'adresse 127.0.0.1 ne fonctionnera pas dans une application installée
si le serveur Termux n'est pas lancé.

DONNÉES
Les données sont enregistrées dans le stockage local du navigateur/WebView. Elles ne
sont pas automatiquement synchronisées entre appareils. Utilise le bouton ⇩ pour
exporter une sauvegarde JSON.

NOTE
Une application WebView peut nécessiter une configuration de stockage local et de
fichiers locaux dans le convertisseur. Le fonctionnement exact dépend de l'application
de conversion utilisée.
