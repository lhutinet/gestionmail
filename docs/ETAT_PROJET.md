# État du projet Monmail

État constaté par découverte ciblée le 9 novembre 2026 sur la branche `master`, au commit `c2a2d7c`. Le code et l'historique Git ont été privilégiés par rapport aux affirmations documentaires.

## Ce qui fonctionne actuellement

Les éléments suivants sont présents dans l'implémentation et couverts totalement ou partiellement par le smoke test intégré :

- démarrage d'une application Electron isolée avec fenêtre principale, fenêtres de message et tray Windows ;
- ajout, modification, test et suppression locale de comptes IMAP ou POP3 avec SMTP ;
- chiffrement Windows des mots de passe et jetons OAuth2 ;
- OAuth2 PKCE pour Google et Microsoft ;
- synchronisation des messages et dossiers IMAP, récupération POP3 et envoi SMTP ;
- stockage hors connexion dans SQLite et fichiers EML locaux ;
- lecture texte/HTML avec assainissement, affichage automatique des images distantes réglable dans Messagerie, pièces jointes, réponses et transferts ;
- état lu/non lu, copie, déplacement, archivage et suppression distante en IMAP ;
- recherche globale et avancée, conversations et actions groupées ;
- confirmation d’envoi fondée sur les destinataires acceptés par SMTP, signalement des refus et accès à la copie disponible dans les « Envoyés » du compte ou sur cet ordinateur ;
- contacts, groupes, import/export CSV ou vCard avec conservation des appartenances aux groupes et fusion des doublons ;
- brouillons automatiques, messages envoyés, signatures, modèles et rédaction HTML avec fenêtre déplaçable, redimensionnable et ajout de pièces jointes par glisser-déposer ;
- règles de tri, favoris, dossiers locaux et copie d'arborescences serveur ;
- TODO locale enrichie des idées OVH partagées à traiter, avec copie administrateur d’une idée vers la TODO locale et synchronisation de son état ;
- barre de raccourcis de messagerie personnalisable, apparence personnalisable, notifications et synchronisation périodique ;
- menus au clic droit sur les commandes principales, messages, dossiers, contacts, brouillons, règles, tâches, idées et pièces jointes, y compris dans la fenêtre de lecture séparée ;
- interface de boîte à idées anonyme : chaque poste retrouve localement ses propres propositions, tandis que la liste complète et son traitement exigent la connexion administrateur placée à la fin des paramètres ;
- sauvegarde complète, validation et restauration avec copie de récupération ;
- recherche des mises à jour publiées sur GitHub puis installation NSIS silencieuse et redémarrage automatique après téléchargement accepté.

Le 9 novembre 2026, `npm.cmd run check` et `npm.cmd run smoke` ont réussi avec Node.js 22.18.0. Le smoke test s'est terminé avec un code 0 ; Chromium a seulement affiché des avertissements GPU lors de sa fermeture.

## Travail terminé ou intégré

- La version `1.0.11` simplifie la navigation, la rédaction et la lecture. Elle ajoute notamment le repère des pièces jointes dans la liste des mails, limite à une rangée l’aperçu des destinataires et des pièces jointes, affiche les images distantes par défaut et propose l’annulation de la mise à la corbeille IMAP lorsque le serveur le permet.
- Les 18 tâches de simplification de la TODO du 31 décembre 2026 couvrent les dossiers essentiels du compte, les commandes de lecture et de rédaction, la recherche, la sélection, la visibilité de l’actualisation, la gestion des pièces jointes et le retour à la liste sur petite fenêtre. Les réglages techniques sont repliés sous « Options avancées ». La mise à la corbeille IMAP propose une annulation de quinze secondes lorsque le serveur fournit les références nécessaires.
- Les dossiers essentiels donnent accès aux « Envoyés du compte ». Les envois locaux se retrouvent dans le stockage local. Une étoile jaune marque les favoris dans l’arborescence du compte, quelle que soit la palette.
- Un trombone à droite signale les pièces jointes dans la liste des messages des deux dispositions. Une conversation repliée affiche le trombone si l’un de ses messages contient une pièce jointe.
- Dans les deux lecteurs, les destinataires et les pièces jointes occupent au maximum une rangée par bloc à l’ouverture. Un bouton affiche les éléments restants ou replie le bloc.
- La version `1.0.10` ajoute le classement des envois dans les « Envoyés » du fournisseur, activable par compte IMAP. Le propriétaire a confirmé la présence de la copie chez Free et Bbox. Le smoke test simule l’acceptation SMTP, la présence d’une copie existante, le refus SMTP et l’échec du classement.

- La version `1.0.9` simplifie la connexion Google par import JSON, sépare les autorisations Agenda et Contacts et ajoute les vues Mois et Planning au calendrier.
- La TODO du 18 décembre 2026 contient trois tâches terminées et aucune tâche ouverte. Elle couvre le vidage complet de la corbeille IMAP, la sélection de tous les messages d’un dossier et la commande Répondre à tous dans les deux lecteurs. Le smoke test avec profil temporaire vérifie la suppression simulée de 501 messages, la sélection de 105 messages et la prise en compte de Reply-To, À et Cc.
- Le compteur Windows affiche le nombre de messages non lus des boîtes de réception synchronisées. Les tests vérifient les nombres à plusieurs chiffres, l’exclusion des copies locales et de la corbeille, ainsi que la conservation de l’état lu en POP3.
- Les paramètres sont répartis en six onglets (Comptes, Apparence, Messagerie, Sauvegardes, Mises à jour et Administration). L’apparence propose deux dispositions, Monmail et Compact, combinables avec les huit palettes de couleurs, dont Bleu acier. Compact propose une navigation par onglets, une colonne commune pour les dossiers serveur et locaux, une liste de messages sur deux lignes et des commandes de lecture dans la barre de messagerie. Les séparations horizontales permettent d’ajuster les hauteurs des favoris, des dossiers du compte et du stockage local. Le menu Affichage propose également la lecture sous la liste des messages avec une séparation réglable en hauteur. Les dimensions sont mémorisées par disposition, et la fenêtre de lecture détachée reprend les choix d’apparence.
- Les dossiers du compte et leurs favoris peuvent être colorés par clic droit. Les choix sont conservés localement par compte, suivent les renommages et déplacements effectués dans Monmail et utilisent la même palette que les dossiers locaux, enrichie du turquoise et du rose.
- Une palette initiale personnelle peut être chargée depuis le fichier optionnel `folder-colors-preset.json` du profil. Monmail l’applique une seule fois aux comptes dont l’arborescence correspond, conserve les couleurs déjà choisies et laisse chaque couleur modifiable ou réinitialisable par clic droit.
- Les derniers commits intègrent notamment la publication 1.0.x, la TODO locale, la sécurité IMAP, la lecture HTML, les liens de courriels et les apparences personnalisables.
- Le workflow de Release Windows est en place pour les tags `v*`.
- L'installateur NSIS et la version portable x64 sont configurés dans `package.json`.
- Le dépôt local `master` était aligné sur `origin/master` et propre avant la création de cette mémoire.

## Ce qui reste à faire ou à décider

Les sept évolutions du 20 décembre 2026 couvrent les signatures multiples, le lecteur PDF intégré, le transfert entre comptes et dossiers locaux, la correction LanguageTool, la traduction LibreTranslate, Google Agenda et Google Contacts. Le rendu PDF a été vérifié visuellement. Les échanges IMAP et les API externes ont été simulés avec des données de test. Le propriétaire a confirmé le fonctionnement de Google Agenda et Contacts. La nouvelle grille du calendrier a été vérifiée sur des événements fictifs. L’activation de LibreTranslate reste à confirmer.

- décider si une suite de tests séparée et un lint doivent compléter le smoke test monolithique ;
- décider si les gros fichiers `main.js`, `message-store.js` et `renderer/app.js` doivent être découpés ; une telle refactorisation doit rester progressive ;
- traiter les alertes de dépendances après analyse de compatibilité : `npm install` a signalé six vulnérabilités modérées le 9 novembre 2026 ;
- configurer éventuellement une signature de code Windows si la distribution publique doit éviter les avertissements liés aux exécutables non signés ;
- maintenir la documentation lors des prochaines fonctions, car la liste du README est longue et le TODO actuel est entièrement clôturé.
- maintenir le déploiement `server/ideas-api` sur le VPS OVH ; `https://idees.digitalh.fr` est intégré par défaut dans Monmail et `ideasApiUrl` ne sert plus que de remplacement local facultatif.

## Problèmes connus et points incertains

- Le lancement interactif complet n'a pas pu être observé depuis l'identité isolée de Codex : cette identité n'avait pas accès au cache du profil Windows réel. Le smoke test isolé réussit. Il ne s'agit donc pas d'un défaut applicatif confirmé.
- Le diagnostic réel n'a pas été exécuté : les connexions IMAP/POP3/SMTP, les fournisseurs OAuth et les données réelles n'ont pas été testés pendant cette découverte.
- L'API d'idées est déployée sur le VPS OVH, reliée à sa base PostgreSQL dédiée et publiée sur `https://idees.digitalh.fr`. La liste globale refuse désormais les accès anonymes ; une preuve locale incorrecte ne restitue aucune idée et l’accès administrateur continue de fonctionner. Le propriétaire doit encore définir le premier mot de passe depuis le poste d’amorçage ; aucun test de charge n'a été effectué.
- La construction `dist:win` et le workflow GitHub Actions n'ont pas été exécutés pendant cette tâche.
- Les fichiers affichés dans le terminal ont parfois présenté des caractères français mal décodés. La cause probable est l'encodage d'affichage de la console, mais l'intégrité d'encodage de chaque ancien fichier n'a pas été auditée.
- Les identifiants clients OAuth, les autorisations des applications Google/Microsoft et la configuration des serveurs mail sont externes au dépôt et restent à fournir par l'utilisateur.
- La disponibilité de `node:sqlite` lie le projet à une version de Node/Electron suffisamment récente. Le workflow fixe Node 22, mais `package.json` ne déclare pas de champ `engines`.

## Limitations actuelles

- L'application cible Windows x64 ; aucune cible macOS ou Linux n'est configurée.
- Les données sont locales à la session Windows et ne sont pas synchronisées entre plusieurs ordinateurs par Monmail.
- Les capacités de classement distant exigent IMAP ; POP3 ne permet pas les mêmes opérations serveur.
- La sécurité des connexions et l'authentification dépendent des serveurs mail et des applications OAuth configurés par l'utilisateur.
- Le smoke test est intégré au point d'entrée principal plutôt que réparti en tests unitaires ou d'intégration dédiés.
- Aucun script de lint n'est déclaré.
- Les exécutables ne sont pas signés numériquement dans la configuration suivie.
- La version portable doit être remplacée manuellement pour une mise à jour.

## État Git observé

- Branche active : `master`.
- Suivi : `origin/master`.
- Dépôt distant : `https://github.com/lhutinet/gestionmail.git`.
- Commit observé avant cette mémoire : `c2a2d7c` du 7 novembre 2026.
- L’API de la boîte à idées a été déployée sur OVH le 9 novembre 2026. La version applicative `1.0.3` regroupe son intégration et sa mémoire durable. Le tag `v1.0.3` a produit avec succès la Release Windows contenant `latest.yml`, l’installateur NSIS et la version portable.
