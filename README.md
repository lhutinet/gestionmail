# Monmail

Client de messagerie Windows indépendant, orienté stockage local et simplicité.

## État actuel

Le premier socle comprend :

- une application Electron sécurisée (`contextIsolation`, sandbox et CSP) ;
- l'interface principale de la boîte mail ;
- l'ajout de comptes IMAP ou POP3 et du serveur SMTP ;
- la validation des paramètres essentiels ;
- le stockage local des comptes ;
- le chiffrement du mot de passe par la protection native de la session Windows.

La version actuelle permet également :

- de tester réellement les connexions IMAP ou POP3 et SMTP avant l'enregistrement ;
- de synchroniser jusqu'aux 50 messages les plus récents de la boîte de réception ;
- d'afficher et de synchroniser séparément les dossiers d'un compte IMAP ;
- d'enregistrer les messages complets dans une base SQLite locale ;
- de lire et rechercher les messages hors connexion ;
- d'envoyer un message texte par SMTP.
- d'enregistrer les pièces jointes reçues et d'ajouter des fichiers aux messages envoyés (25 Mo maximum au total).
- d’afficher les messages HTML assainis, avec le chargement automatique des images distantes réglable dans les paramètres de messagerie ;
- de répondre à un message ou de le transférer.
- de modifier les paramètres d'un compte sans ressaisir son mot de passe ;
- de supprimer un compte et ses copies locales sans toucher au serveur.
- de synchroniser l'état lu/non lu avec un serveur IMAP ;
- d'archiver un message ou de le déplacer vers la corbeille IMAP détectée.
- d'actualiser automatiquement le dossier ouvert toutes les 1, 5, 15 ou 30 minutes ;
- d'afficher une notification Windows lorsqu'un nouveau message est téléchargé.
- d'organiser les dossiers IMAP sous forme d'arborescence repliable ;
- d'épingler des dossiers serveur dans une zone Favoris propre à chaque compte ;
- de créer des dossiers locaux et d'y copier indépendamment messages et pièces jointes.
- de choisir, dans chaque fiche de compte, un dossier Windows distinct pour son arborescence locale ;
- d'afficher les dossiers locaux dans une bande verticale séparée, à gauche des dossiers serveur ;
- de glisser-déposer un message directement sur un dossier local pour le conserver.
- d'ouvrir les paramètres depuis la roue dentée en bas à gauche ;
- de gérer l'ajout, la modification et la suppression des comptes dans Paramètres, avec un sélecteur compact dans la navigation ;
- de choisir l'emplacement de la base locale sans supprimer automatiquement l'ancienne copie de sécurité.
- de copier récursivement un dossier serveur et toute son arborescence vers les dossiers locaux, avec progression et annulation ;
- de déplacer les dossiers locaux comme des dossiers Windows, de compter leur contenu récursivement et de supprimer une arborescence complète ;
- d'effectuer une recherche globale, de sélectionner plusieurs messages et de leur appliquer une action groupée ;
- d'enregistrer automatiquement les brouillons et de conserver une copie locale des messages envoyés ; après l'acceptation SMTP, Monmail ouvre le dossier `Envoyés` du fournisseur lorsque la copie IMAP a été chargée, ou le dossier local lorsque seule la copie locale est disponible. Les destinataires refusés et les échecs de copie sont signalés séparément ;
- d'ajouter une copie dans le dossier `Envoyés` du fournisseur pour un compte IMAP, en activant **Conserver une copie dans le dossier Envoyés du fournisseur** dans les paramètres du compte. Cette option est destinée aux fournisseurs qui ne classent pas déjà les envois SMTP.
- de classer automatiquement les nouveaux messages avec des règles par expéditeur, destinataire, objet ou contenu ;
- de gérer des contacts et des groupes, avec import/export CSV ou vCard et fusion des doublons ;
- de rédiger en HTML avec modèles, signature par compte, images intégrées et vérification orthographique ;
- de conserver une liste TODO locale depuis le bouton discret en bas à gauche et d’y voir les idées partagées à traiter ;
- de proposer anonymement des idées à une API PostgreSQL auto-hébergée et de retrouver localement ses propres propositions jusqu’à leur suppression ; la connexion administrateur, placée à la fin des paramètres, permet de consulter, terminer ou supprimer l’ensemble des idées ;
- de rouvrir automatiquement le dernier compte et le dernier dossier consultés ;
- de redimensionner les colonnes principales.
- de choisir la taille générale du texte et la couleur principale de l’interface depuis les paramètres ;
- d’adapter automatiquement les contrastes du thème, y compris dans les fenêtres de message séparées ;
- de réduire l’application dans la zone de notification Windows et de la piloter depuis son petit menu.
- de mesurer le démarrage, d’indexer les fichiers `.eml` en arrière-plan et de différer la connexion IMAP en affichant d’abord les données locales ;
- de regrouper les messages par conversation avec dépliage, et d’effectuer une recherche avancée par date, expéditeur, pièces jointes et état de lecture ;
- de renommer, dupliquer et déplacer les dossiers locaux depuis leur menu contextuel ;
- de créer et restaurer une sauvegarde complète des comptes, réglages, contacts, règles, messages et dossiers locaux ;
- d’afficher le nombre de messages non lus dans l’icône de notification et sur l’icône de la barre des tâches ;
- de connecter Gmail et Microsoft en OAuth2 avec PKCE et stockage chiffré des jetons ;
- de rechercher, télécharger puis installer explicitement les versions publiées sur le dépôt GitHub officiel.

Certains fournisseurs, notamment Gmail et Microsoft, peuvent exiger OAuth2 ou un mot de passe d’application. Monmail prend désormais en charge OAuth2 pour leurs connexions IMAP et SMTP.
Pour OAuth2, créez une application de type bureau chez Google Cloud ou Microsoft Entra, puis saisissez son identifiant client dans la fiche du compte. Le retour OAuth utilise une adresse locale temporaire `127.0.0.1` et les jetons sont chiffrés par la protection native de Windows.

## Sauvegardes

La page Paramètres permet de créer une sauvegarde dans un nouveau dossier et de la restaurer. La restauration redémarre l’application et conserve automatiquement les données remplacées dans un dossier `avant-restauration-*`.

## Signatures, PDF et transfert de messages

- Dans le rédacteur, le sélecteur Signatures permet de choisir une signature parmi celles enregistrées pour le compte. Le bouton de gestion permet de créer, modifier et supprimer les signatures, ainsi que de désigner une signature automatique.
- Le bouton Aperçu PDF ouvre la pièce jointe dans le lecteur PDF intégré à Monmail.
- Le bouton à deux flèches dans la barre de messagerie ouvre deux listes indépendantes. Sélectionnez les comptes ou dossiers locaux et utilisez Copier, Déplacer ou le glisser-déposer (Maj pour déplacer). Les destinations serveur utilisent IMAP. La suppression de la source intervient après acceptation de la copie par le serveur.

## Correction et traduction

Dans Paramètres > Messagerie, indiquez les adresses des services de langue. Le correcteur utilise LanguageTool (par défaut son API publique, à déclenchement manuel). Il propose des corrections dans le rédacteur. Une vérification locale peut utiliser `http://127.0.0.1:8081/v2/check` si LanguageTool est installé.

Pour la traduction, configurez une instance LibreTranslate compatible, par défaut `http://127.0.0.1:5000/translate`. Une instance HTTPS et sa clé API facultative sont également acceptées. L'utilisateur doit disposer d'une instance active ou d'un accès au service de son choix. La clé est chiffrée dans le profil Windows. Les commandes Corriger et Traduire demandent confirmation avant de transmettre le texte au service choisi.

## Google Agenda et Contacts

Ouvrez Google Agenda ou Google Contacts dans Monmail. Pour la première connexion, cliquez sur « Comment obtenir le fichier JSON ? ». Dans Google Cloud, activez Google Calendar API pour Agenda et People API pour Contacts selon vos besoins. Configurez le consentement, créez un client OAuth de type « Application de bureau » et téléchargez son fichier JSON. Gardez-le confidentiel.

Cliquez sur « Importer le fichier JSON et continuer », puis autorisez les services choisis dans le navigateur. La saisie manuelle reste disponible. Dans Paramètres > Comptes > Services Google, vous pouvez renouveler la connexion sans ressaisir les identifiants. Une déconnexion explicite efface la configuration Google locale.

Dans la vue « Mois », cliquez sur une case libre pour créer un rendez-vous avec rappel, ou sur un événement pour consulter ses horaires et ouvrir le mail associé. Le mini-calendrier permet de sélectionner un jour. Les flèches changent de mois et « Aujourd’hui » ramène à la date courante. La vue « Planning » regroupe les rendez-vous par jour. Depuis un mail, le bouton « Rendez-vous » reprend son sujet dans le formulaire.

Dans le carnet d'adresses, le bouton Google permet de récupérer les contacts compatibles avec les adresses e-mail Monmail ou de synchroniser les nouveautés et modifications dans les deux sens. Les conflits et suppressions sont conservés pour décision manuelle, ainsi que les contacts locaux sans équivalent Google. Les jetons sont chiffrés sur le poste.

## Mises à jour

Les mises à jour utilisent les versions publiques du dépôt GitHub `lhutinet/gestionmail`. La recherche peut être automatique, mais le téléchargement et l’installation restent des actions explicites. Seule la version NSIS installée est actualisable ; la version portable doit être remplacée manuellement.

## Démarrage

```powershell
npm.cmd install
npm.cmd start
```

## Distribution Windows

```powershell
npm.cmd run dist:win
```

Les exécutables x64 sont générés dans `dist` : un assistant d'installation NSIS et une version portable.
Ils ne sont pas signés numériquement tant qu'aucun certificat de signature de code n'est configuré.

## Organisation

- `src/main` : processus principal Electron, accès au système et données locales ;
- `src/renderer` : interface utilisateur isolée ;
- les données utilisateur sont enregistrées dans le dossier applicatif Windows d'Electron, jamais dans le dépôt.

