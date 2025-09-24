
// === Météo Draguignan via OpenWeather ===
// Mets ici ta propre clé API OpenWeather (gratuite à créer sur openweathermap.org)
const apiKey = "a98b748d666d3943fe39fb54ad882d9e"; 
const city = "Fréjus,FR";

async function fetchWeather() {
  try {
    const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=fr&appid=${apiKey}`);
    const data = await response.json();
    const temp = Math.round(data.main.temp);
    const condition = data.weather[0].description;
    document.getElementById("weather").textContent = `🌡️ ${temp}°C | ${condition}`;
  } catch (error) {
    document.getElementById("weather").textContent = "❌ Météo indisponible";
  }
}
fetchWeather();
setInterval(fetchWeather, 5 * 60 * 1000); // mise à jour toutes les 5 minutes

// === Date + Heure en direct (format français) ===
function updateDateTime() {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    hour: '2-digit', minute: '2-digit', second: '2-digit' };
  const now = new Date().toLocaleDateString('fr-FR', options);
  document.getElementById("dateTime").textContent = now;
}
setInterval(updateDateTime, 1000);
updateDateTime();
// === Météo Draguignan via OpenWeather ===//




// === Variables globales ===

// "let" sert à créer une variable dont la valeur pourra changer plus tard.
// "products" est le nom de la variable : 
//  elle représentera la liste de tous les produits du stock.
//  Le signe "=" affecte (donne) une valeur à la variable au moment où on la crée.
//  Les crochets [] créent un "tableau" vide : 
//  un tableau est une liste ordonnée d'éléments (ici, des produits).
//  On part donc d'une liste vide et on ajoutera des produits plus tard 
// (ex. sous forme d'objets { id, nom, stock }).
let products = [];

// "let" crée une variable modifiable.
// "nextId" stockera le prochain identifiant unique à attribuer au nouveau produit ajouté.
// On commence à 1 (nombre entier). À chaque produit ajouté, 
// on augmentera cette valeur (1, 2, 3, …).
// Les identifiants uniques servent à retrouver, modifier ou supprimer précisément un produit.
let nextId = 1;

// "let" crée une variable modifiable.
// "editingId" servira à mémoriser l'identifiant (le numéro) 
//  du produit qu'on est en train de modifier.
//  La valeur "null" signifie "aucune valeur pour le moment" (rien n'est sélectionné/édité).
//  Plus tard, quand on cliquera sur "Modifier" un produit, 
//  on remplacera null par l'id réel de ce produit.
let editingId = null;

// "let" crée une variable modifiable.
// "alertSound" servira à stocker un objet lié au son 
// (par exemple un "AudioContext") pour jouer un bip d'alerte.
// On l'initialise à "null" (aucun son prêt au départ). 
// On la remplira plus tard, au premier clic utilisateur,
// car certains navigateurs exigent une interaction de l'utilisateur avant d'autoriser le son.
let alertSound = null;

// ==========Initialisation du contexte audio au premier clic utilisateur==============
        
// "function" permet de déclarer une fonction, 
// c'est-à-dire un bloc de code qu'on peut exécuter à la demande.
// "initAudio" est le nom de la fonction, choisi par le programmeur.
// Les parenthèses () sont vides car cette fonction ne reçoit 
// pas d'information particulière quand on l'appelle.
// Les accolades { } encadrent le code qui sera exécuté quand on appelle initAudio().
function initAudio() {

    // "if" signifie "si la condition est vraie, alors exécute le code qui suit".
    // Ici la condition est : "!alertSound"
    // Le point d'exclamation "!" veut dire "non". 
    // Donc "!alertSound" veut dire "si alertSound n'existe pas encore".
    // En clair : si alertSound n'a pas encore été initialisé (il est encore null ou vide), 
    // alors on exécute le bloc.
    if (!alertSound) {

        // Ici on donne une valeur à la variable "alertSound".
        // "new" sert à créer un nouvel objet à partir d'un "constructeur".
        // "window.AudioContext" est une classe qui permet de manipuler 
        // et générer du son dans le navigateur.
        // Mais comme tous les navigateurs n'utilisent pas le même nom, 
        // on prévoit aussi "window.webkitAudioContext"
        // (webkit = ancien moteur utilisé par Safari, Chrome).
        // L'opérateur "||" signifie "ou bien". Donc on utilise AudioContext si disponible, 
        // sinon webkitAudioContext.
        // Cela garantit que notre code fonctionne sur plusieurs navigateurs différents.
        alertSound = new (window.AudioContext || window.webkitAudioContext)();
    }

// Fin de la fonction : tout le code à l'intérieur des accolades 
// sera exécuté seulement quand initAudio() est appelée.
}

// ============Fonction pour sauvegarder dans le localStorage===========

// On crée une fonction appelée "saveData". 
// Une fonction est un bloc de code qu'on peut réutiliser plusieurs fois en l'appelant par son nom.
// Le rôle de cette fonction est de sauvegarder les informations de notre inventaire 
// (les produits et l'identifiant suivant)
// directement dans le navigateur, grâce au "localStorage".
function saveData() {

    // On utilise "try" pour dire : "essaie d'exécuter ce qui est dans ce bloc".
    // S'il y a une erreur (par exemple problème d'espace mémoire ou autre),
    // l'exécution saute automatiquement dans le bloc "catch" plus bas.
    try {

        // On crée une constante (variable qui ne changera pas) appelée "data".
        // Avec les accolades { }, on crée un "objet" contenant deux propriétés :
        // - "products" qui prend la valeur de la variable globale products (la liste des produits)
        // - "nextId" qui prend la valeur de la variable globale nextId 
        // (le prochain identifiant unique à attribuer).
        // Cela nous permet de regrouper toutes les infos importantes à sauvegarder 
        // en un seul objet.
        const data = {
            products: products,
            nextId: nextId
        };

        // On utilise "localStorage" qui est une mémoire intégrée au navigateur.
        // "setItem" permet d'enregistrer une donnée avec une "clé" (ici 'stockData') 
        // et une "valeur".
        // Problème : localStorage ne peut stocker que des chaînes de texte, 
        // pas directement des objets.
        // Pour résoudre cela, on transforme notre objet "data" en texte JSON grâce à 
        // "JSON.stringify(data)".
        // JSON (JavaScript Object Notation) est un format universel pour 
        // représenter des objets en texte.
        localStorage.setItem('stockData', JSON.stringify(data));

    // Si une erreur se produit dans le bloc "try", le programme exécute 
    // ce qui se trouve dans "catch".
    } catch (error) {

        // "console.warn" affiche un message d'avertissement dans la console du navigateur 
        // (outil pour développeurs).
        // Ici, on affiche le texte 'Erreur de sauvegarde :' suivi du détail de l'erreur.
        // Cela permet de comprendre ce qui a mal fonctionné si la sauvegarde échoue.
        console.warn('Erreur de sauvegarde :', error);
    }

// Fin de la fonction saveData.
}

// ================Fonction pour charger depuis le localStorage==================

        // On déclare une nouvelle fonction appelée "loadData".
        // Cette fonction va récupérer les données sauvegardées précédemment 
        // dans le localStorage du navigateur et les recharger dans nos variables.
        function loadData() {

            // On utilise "try" pour tenter d'exécuter le code qui suit.
            // Si quelque chose se passe mal, on basculera dans le bloc "catch".
            try {

                // "localStorage.getItem()" permet de récupérer une donnée stockée 
                // dans la mémoire du navigateur.
                // On cherche la clé 'stockData' (la même qu'on avait utilisée pour sauvegarder).
                // "const" crée une constante (variable qui ne changera pas).
                // "savedData" contiendra soit les données trouvées (sous forme de texte JSON),
                // soit "null" si rien n'a été trouvé.
                const savedData = localStorage.getItem('stockData');

                // "if" vérifie une condition. 
                // Ici on teste si "savedData" contient quelque chose (pas null, pas vide).
                // Si des données ont été trouvées, on exécute le bloc qui suit.
                if (savedData) {

                    // "JSON.parse()" fait l'inverse de "JSON.stringify()".
                    // Il transforme du texte JSON en objet JavaScript utilisable.
                    // "const data" crée une constante qui contiendra l'objet reconstruit 
                    // à partir du texte JSON sauvegardé.
                    const data = JSON.parse(savedData);

                    // On récupère la liste des produits sauvegardés.
                    // "data.products" accède à la propriété "products" de l'objet "data".
                    // "||" signifie "ou bien". Si data.products n'existe pas (undefined), 
                    // on utilise un tableau vide [] comme valeur par défaut.
                    // On affecte le résultat à notre variable globale "products".
                    products = data.products || [];

                    // De la même façon, on récupère le prochain ID à utiliser.
                    // Si data.nextId n'existe pas, on utilise 1 comme valeur par défaut.
                    // On affecte le résultat à notre variable globale "nextId".
                    nextId = data.nextId || 1;

                // "else" s'exécute si la condition du "if" était fausse.
                // Ici, cela signifie qu'aucune donnée n'était sauvegardée 
                // (première visite sur le site par exemple).
                } else {

                    // Données par défaut à la première visite

                    // Comme il n'y a pas de données sauvegardées, on crée une liste 
                    // de produits par défaut pour que l'utilisateur ait déjà du contenu à voir.
                    // On affecte directement un tableau d'objets à notre variable "products".
                    // Chaque objet représente un produit avec trois propriétés : id, nom, stock.
                    products = [

                        // Premier produit : un objet avec id=1, nom="Laptop Dell XPS", stock=12
                        { id: 1, nom: "Laptop Dell XPS", stock: 12 },

                        // Deuxième produit : id=2, nom="Smartphone iPhone", stock=3
                        { id: 2, nom: "Smartphone iPhone", stock: 3 },

                        // Troisième produit : id=3, nom="Casque Audio Sony", stock=25
                        { id: 3, nom: "Casque Audio Sony", stock: 25 },

                        // Quatrième produit : id=4, nom="Tablet Samsung", stock=1
                        { id: 4, nom: "Tablet Samsung", stock: 1 },

                        // Cinquième produit : id=5, nom="Souris Gaming", stock=45
                        { id: 5, nom: "Souris Gaming", stock: 45 }

                    // Fin du tableau de produits par défaut.
                    ];

                    // Le prochain ID à utiliser sera 6, car on a déjà utilisé 1, 2, 3, 4, 5.
                    nextId = 6;

                    // On sauvegarde immédiatement ces données par défaut 
                    // pour qu'elles persistent lors de la prochaine visite.
                    // On appelle notre fonction saveData() définie plus haut.
                    saveData(); // Sauvegarder les données par défaut
                }

            // Si une erreur se produit pendant le chargement (par exemple corruption des données),
            // on exécute le code dans ce bloc "catch".
            } catch (error) {

                // On affiche un avertissement dans la console pour informer du problème.
                console.warn('Erreur de chargement:', error);

                // Utiliser les données par défaut en cas d'erreur

                // En cas d'erreur, on remet les mêmes produits par défaut que plus haut.
                // Cela évite que l'application reste vide si les données sont corrompues.
                products = [
                    { id: 1, nom: "Laptop Dell XPS", stock: 12 },
                    { id: 2, nom: "Smartphone iPhone", stock: 3 },
                    { id: 3, nom: "Casque Audio Sony", stock: 25 },
                    { id: 4, nom: "Tablet Samsung", stock: 1 },
                    { id: 5, nom: "Souris Gaming", stock: 45 }
                ];

                // Et on remet nextId à 6.
                nextId = 6;
            }

        // Fin de la fonction loadData.
        }

// ====================Fonction pour jouer un son d'alerte=======================

        // On déclare une fonction appelée "playAlert" qui ne prend aucun paramètre.
        // Cette fonction va générer un son d'alerte (bip) pour attirer l'attention 
        // de l'utilisateur, par exemple quand le stock est faible.
        function playAlert() {

            // On appelle d'abord notre fonction initAudio() pour s'assurer 
            // que le contexte audio est prêt.
            // Cela initialise "alertSound" si ce n'était pas encore fait.
            initAudio();

            // On vérifie deux conditions avec "&&" (ET logique) :
            // 1. "alertSound" doit exister (ne pas être null)
            // 2. "alertSound.state" ne doit pas être 'closed' 
            //    (le contexte audio doit être actif, pas fermé)
            // Si les deux conditions sont vraies, on exécute le bloc.
            if (alertSound && alertSound.state !== 'closed') {

                // On utilise "try" car la génération de son peut parfois échouer 
                // selon les paramètres du navigateur.
                try {

                    // "createOscillator()" crée un générateur de son (oscillateur).
                    // Un oscillateur peut produire différents types d'ondes sonores 
                    // (sinusoïdale, carrée, triangulaire, etc.).
                    // Par défaut, il produit une onde sinusoïdale (son pur).
                    const oscillator = alertSound.createOscillator();

                    // "createGain()" crée un contrôleur de volume (gain).
                    // Cela permet d'ajuster l'amplitude (le volume) du son.
                    const gainNode = alertSound.createGain();
                    
                    // "connect()" relie les composants audio entre eux.
                    // Ici on connecte l'oscillateur au contrôleur de volume.
                    // Le son passe donc de l'oscillateur vers le gainNode.
                    oscillator.connect(gainNode);

                    // On connecte ensuite le contrôleur de volume à la destination finale 
                    // (les haut-parleurs ou le casque de l'utilisateur).
                    // "alertSound.destination" représente la sortie audio du système.
                    gainNode.connect(alertSound.destination);
                    
                    // "setValueAtTime()" définit la fréquence du son à un moment précis.
                    // 800 = fréquence en Hertz (800 Hz = son assez aigu)
                    // "alertSound.currentTime" = moment présent dans le contexte audio
                    // Donc on commence par un son à 800 Hz.
                    oscillator.frequency.setValueAtTime(800, alertSound.currentTime);

                    // "exponentialRampToValueAtTime()" fait descendre la fréquence progressivement.
                    // On passe de 800 Hz à 400 Hz en 0.3 seconde (300 millisecondes).
                    // Cela crée un effet de "bip descendant" plus naturel qu'un changement brutal.
                    oscillator.frequency.exponentialRampToValueAtTime(400, alertSound.currentTime + 0.3);
                    
                    // On règle le volume initial à 0.3 (30% du maximum).
                    // Cela évite que le son soit trop fort et désagréable.
                    gainNode.gain.setValueAtTime(0.3, alertSound.currentTime);

                    // On fait descendre progressivement le volume vers 0.01 (presque muet) 
                    // en 0.3 seconde.
                    // Cela crée un effet de "fade out" (disparition progressive) du son.
                    gainNode.gain.exponentialRampToValueAtTime(0.01, alertSound.currentTime + 0.3);
                    
                    // "start()" démarre la génération du son au moment actuel.
                    oscillator.start(alertSound.currentTime);

                    // "stop()" arrête la génération du son après 0.3 seconde.
                    // Cela limite la durée de l'alerte pour qu'elle ne soit pas interminable.
                    oscillator.stop(alertSound.currentTime + 0.3);

                // Si la génération de son échoue (permissions, problème technique, etc.),
                // on exécute ce bloc "catch".
                } catch (error) {

                    // On affiche un avertissement dans la console, mais on n'interrompt pas 
                    // le fonctionnement général de l'application.
                    console.warn('Erreur audio:', error);
                }
            }

        // Fin de la fonction playAlert.
        }

// ==========================Afficher une alerte==============================

        // On déclare une fonction "showAlert" qui prend deux paramètres :
        // - "message" : le texte à afficher à l'utilisateur
        // - "type" : le type d'alerte (success, warning, error, etc.) 
        //   avec une valeur par défaut de 'success' si non spécifié
        function showAlert(message, type = 'success') {

            // "document.getElementById()" recherche dans la page HTML un élément 
            // qui a l'attribut id="alert".
            // On stocke cet élément dans la constante "alertEl" pour pouvoir le manipuler.
            const alertEl = document.getElementById('alert');

            // "textContent" permet de changer le texte affiché à l'intérieur de l'élément.
            // On y met le message reçu en paramètre.
            alertEl.textContent = message;

            // "className" permet de changer les classes CSS de l'élément.
            // On construit le nom de la classe en combinant "alert alert-" avec le type.
            // Par exemple : "alert alert-success" ou "alert alert-warning".
            // Ces classes CSS définissent l'apparence (couleur, style) de l'alerte.
            alertEl.className = `alert alert-${type}`;

            // "classList.add()" ajoute une classe CSS supplémentaire à l'élément.
            // La classe "show" va probablement rendre l'alerte visible 
            // (par exemple avec une animation ou en changeant l'opacité).
            alertEl.classList.add('show');
            
            // "setTimeout()" programme l'exécution d'une fonction après un délai.
            // Ici, après 3000 millisecondes (3 secondes), on exécute la fonction anonyme
            // qui suit (définie entre les accolades).
            setTimeout(() => {

                // "classList.remove()" supprime une classe CSS de l'élément.
                // En supprimant la classe "show", l'alerte va probablement disparaître 
                // (animation de sortie ou opacité à 0).
                alertEl.classList.remove('show');

            // Le délai de 3000 millisecondes (3 secondes) après lequel l'alerte disparaîtra.
            }, 3000);

        // Fin de la fonction showAlert.
        }

// ===================Mise à jour de l'état des stocks=================

        // On déclare une fonction "updateStats" sans paramètres.
        // Cette fonction va calculer et afficher des statistiques sur nos produits 
        // (nombre total, stock total, produits en rupture, etc.).
        function updateStats() {

            // On calcule le nombre total de produits.
            // "products.length" retourne la longueur du tableau "products", 
            // c'est-à-dire combien d'éléments (produits) il contient.
            const totalProducts = products.length;

            // On calcule le stock total de tous les produits.
            // "products.reduce()" est une méthode qui parcourt tous les éléments 
            // du tableau et les "réduit" à une seule valeur.
            // Elle prend deux paramètres :
            // 1. Une fonction qui définit comment combiner les éléments
            // 2. La valeur initiale (ici 0)
            // La fonction reçoit :
            // - "sum" : la somme accumulée jusqu'ici
            // - "product" : l'élément actuel du tableau
            // Elle retourne la nouvelle somme (sum + stock du produit actuel).
            // À la fin, totalStock contiendra la somme de tous les stocks.
            const totalStock = products.reduce((sum, product) => sum + product.stock, 0);

            // On calcule combien de produits ont un stock faible (≤ 5).
            // "products.filter()" crée un nouveau tableau contenant seulement 
            // les éléments qui respectent une condition.
            // La condition ici est : "product.stock <= 5" (stock inférieur ou égal à 5).
            // Ensuite on prend la longueur (.length) de ce tableau filtré 
            // pour connaître le nombre de produits en stock faible.
            const lowStockCount = products.filter(product => product.stock <= 5).length;
            
            // On met à jour l'affichage du nombre total de produits.
            // On trouve l'élément HTML avec l'id "totalProducts" et on change son contenu texte.
            document.getElementById('totalProducts').textContent = totalProducts;

            // On met à jour l'affichage du stock total.
            document.getElementById('totalStock').textContent = totalStock;

            // On met à jour l'affichage du nombre de produits en stock faible.
            document.getElementById('lowStockCount').textContent = lowStockCount;

        // Fin de la fonction updateStats.
        }


// ============================Ajouter un produit========================

        // On déclare une fonction "addProduct" sans paramètres.
        // Cette fonction gère l'ajout d'un nouveau produit OU la modification d'un produit existant, 
        // selon le contexte (variable editingId).
        function addProduct() {

            // On appelle initAudio() pour s'assurer que le son est prêt 
            // dès le premier clic de l'utilisateur.
            initAudio(); // Initialiser l'audio au premier clic
            
            // On récupère l'élément HTML du champ de saisie du nom du produit.
            // "document.getElementById()" trouve l'élément avec id="productName".
            const nameInput = document.getElementById('productName');

            // On récupère l'élément HTML du champ de saisie du stock.
            const stockInput = document.getElementById('productStock');
            
            // On récupère la valeur saisie dans le champ nom et on la "nettoie".
            // "nameInput.value" contient le texte tapé par l'utilisateur.
            // ".trim()" supprime les espaces en début et fin de chaîne.
            // Par exemple, "  iPhone  " devient "iPhone".
            const name = nameInput.value.trim();

            // On récupère et convertit la valeur du stock.
            // "parseInt()" convertit une chaîne de caractères en nombre entier.
            // Si la conversion échoue (texte non numérique), parseInt retourne NaN.
            // "|| 0" signifie : si le résultat est NaN (falsy), utiliser 0 à la place.
            // Donc si l'utilisateur tape "abc", on obtiendra 0.
            const stock = parseInt(stockInput.value) || 0;
            
            // On vérifie que le nom n'est pas vide.
            // "name === ''" teste si le nom est une chaîne vide.
            if (name === '') {

                // Si le nom est vide, on affiche un message d'avertissement à l'utilisateur.
                showAlert('Veuillez saisir un nom de produit', 'warning');

                // "return" sort immédiatement de la fonction sans exécuter le reste.
                // Cela arrête le processus d'ajout si les données sont invalides.
                return;
            }
            
            // On vérifie si on est en mode "modification" d'un produit existant.
            // "editingId" contient l'ID du produit à modifier, ou null si on ajoute un nouveau produit.
            if (editingId) {

                // Mode modification

                // On recherche le produit à modifier dans notre tableau.
                // "products.find()" parcourt le tableau et retourne le premier élément 
                // qui respecte la condition.
                // La condition est : "p.id === editingId" (l'ID du produit correspond à editingId).
                // "p" est le nom qu'on donne à chaque produit lors du parcours.
                const product = products.find(p => p.id === editingId);

                // On modifie le nom du produit trouvé avec la nouvelle valeur saisie.
                product.nom = name;

                // On modifie le stock du produit avec la nouvelle valeur saisie.
                product.stock = stock;

                // On remet editingId à null pour sortir du mode modification.
                // La prochaine fois qu'on appellera addProduct(), on sera en mode ajout.
                editingId = null;

                // On affiche un message de confirmation à l'utilisateur.
                showAlert('Produit modifié avec succès!', 'success');

            // "else" s'exécute si editingId était null (mode ajout d'un nouveau produit).
            } else {

                // Mode ajout

                // On crée un objet représentant le nouveau produit.
                // "nextId++" utilise la valeur actuelle de nextId, puis l'incrémente.
                // Par exemple, si nextId valait 6, on utilise 6 pour l'ID, puis nextId devient 7.
                const newProduct = {
                    id: nextId++,
                    nom: name,
                    stock: stock
                };
                
                // "products.push()" ajoute le nouveau produit à la fin du tableau products.
                products.push(newProduct);

                // On affiche un message de confirmation.
                showAlert('Produit ajouté avec succès!', 'success');
                
                // Si le stock du nouveau produit est faible (≤ 5), on déclenche une alerte sonore.
                if (stock <= 5) {
                    playAlert();
                }
            }
            
            // On vide les champs de saisie pour préparer la prochaine saisie.
            // En remettant ".value" à chaîne vide, les champs redeviennent vides à l'écran.
            nameInput.value = '';
            stockInput.value = '';

            // On sauvegarde les modifications dans le localStorage.
            saveData(); // Sauvegarder après modification

            // On met à jour l'affichage de la liste des produits pour voir les changements.
            renderProducts();

        // Fin de la fonction addProduct.
        }

// =================Pré-remplir pour modifier un produit=================

        // On déclare une fonction "editProduct" qui prend un paramètre "id".
        // Cette fonction prépare l'interface pour modifier le produit ayant cet identifiant.
        function editProduct(id) {

            // On recherche le produit correspondant à l'ID donné.
            // "products.find()" retourne le premier produit dont l'ID correspond, 
            // ou undefined s'il n'en trouve pas.
            const product = products.find(p => p.id === id);

            // On vérifie que le produit a été trouvé.
            if (product) {

                // On pré-remplit le champ "nom" avec le nom actuel du produit.
                // Cela évite à l'utilisateur de tout retaper s'il veut juste changer le stock.
                document.getElementById('productName').value = product.nom;

                // On pré-remplit le champ "stock" avec le stock actuel du produit.
                document.getElementById('productStock').value = product.stock;

                // On mémorise l'ID du produit en cours de modification.
                // Quand l'utilisateur validera, addProduct() saura qu'il faut modifier 
                // ce produit au lieu d'en créer un nouveau.
                editingId = id;
                
                // On fait défiler la page pour que le formulaire soit visible.
                // "document.querySelector()" trouve le premier élément ayant la classe CSS "form-section".
                // "scrollIntoView()" fait défiler la page pour rendre cet élément visible.
                // "{ behavior: 'smooth' }" active une animation douce au lieu d'un saut brutal.
                document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
            }

        // Fin de la fonction editProduct.
        }


// ============================Supprimer un produit=========================

        // On déclare une fonction "deleteProduct" qui prend un paramètre "id".
        // Cette fonction supprime définitivement le produit ayant cet identifiant.
        function deleteProduct(id) {

            // "confirm()" affiche une boîte de dialogue avec un message et deux boutons : OK/Annuler.
            // Elle retourne true si l'utilisateur clique OK, false s'il clique Annuler.
            // On ne supprime le produit que si l'utilisateur confirme (clique OK).
            if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {

                // "products.filter()" crée un nouveau tableau contenant seulement 
                // les produits qui respectent une condition.
                // La condition "p.id !== id" signifie : "garde tous les produits 
                // SAUF celui qui a l'ID qu'on veut supprimer".
                // En réaffectant le résultat à "products", on remplace l'ancien tableau 
                // par le nouveau (sans le produit supprimé).
                products = products.filter(p => p.id !== id);

                // On sauvegarde immédiatement la modification dans le localStorage.
                saveData(); // Sauvegarder après suppression

                // On met à jour l'affichage pour que le produit supprimé disparaisse de l'écran.
                renderProducts();

                // On affiche un message de confirmation avec le type "warning" (couleur orange/jaune).
                showAlert('Produit supprimé avec succès!', 'warning');
            }

        // Fin de la fonction deleteProduct.
        }


// ===========================Ajouter du stock===============================

        // On déclare une fonction "addStock" qui prend un paramètre "id".
        // Cette fonction augmente de 1 le stock du produit ayant cet identifiant.
        function addStock(id) {

            // On initialise l'audio car l'utilisateur vient d'interagir avec l'interface.
            initAudio();

            // On recherche le produit correspondant à l'ID donné.
            // "products.find()" parcourt le tableau et retourne le premier produit 
            // dont l'ID correspond à celui recherché.
            const product = products.find(p => p.id === id);

            // On vérifie que le produit a été trouvé.
            if (product) {

                // On augmente le stock de 1 unité.
                // "product.stock++" prend la valeur actuelle, l'utilise, puis l'augmente de 1.
                product.stock++;

                // On sauvegarde immédiatement la modification dans le localStorage.
                saveData(); // Sauvegarder après modification

                // On met à jour l'affichage pour refléter le nouveau stock à l'écran.
                renderProducts();

                // On affiche un message de confirmation personnalisé avec le nom du produit.
                // Les backticks `` permettent d'insérer des variables avec ${}.
                showAlert(`Stock ajouté pour ${product.nom}`, 'success');
            }

        // Fin de la fonction addStock.
        }



// =========================Fonction pour réduire le stock===============================
// On déclare une fonction "reduceStock" qui prend un paramètre "id".
// Cette fonction diminue de 1 le stock du produit ayant cet identifiant,
// avec vérification pour éviter les stocks négatifs.
        function reduceStock(id) {

            // On initialise l'audio car l'utilisateur vient d'interagir.
            initAudio();

            // On recherche le produit correspondant à l'ID donné.
            const product = products.find(p => p.id === id);

            // On vérifie deux conditions avec "&&" (ET logique) :
            // 1. Le produit doit exister (product est truthy)
            // 2. Le stock doit être supérieur à 0 (pour éviter les stocks négatifs)
            // Les deux conditions doivent être vraies pour exécuter le bloc.
            if (product && product.stock > 0) {

                // On diminue le stock de 1 unité.
                // "product.stock--" prend la valeur actuelle, l'utilise, puis la diminue de 1.
                product.stock--;

                // On sauvegarde la modification.
                saveData(); // Sauvegarder après modification

                // On met à jour l'affichage.
                renderProducts();
                
                // On vérifie si le stock est maintenant faible (≤ 5).
                if (product.stock <= 5) {

                    // Si le stock est faible, on déclenche une alerte sonore.
                    playAlert();

                    // On affiche aussi un message d'avertissement visuel avec une icône ⚠️.
                    showAlert(`⚠️ Stock faible pour ${product.nom}!`, 'warning');
                }
            }

        // Fin de la fonction reduceStock.
        }
// =========================Fin de la fonction pour réduire le stock===============================//


//================== Fonction pour afficher la liste des produits ============================//
function renderProducts(){

    const container = document.getElementById('stockContainer');

    const emptyState = document.getElementById('emptyState');

    if (products.length === 0){
        container.style.display = 'none';
        emptyState.style.display = 'block';
    } else {
        container.style.display = 'grid';
        emptyState.style.display = 'none';

        container.innerHTML = products.map(product => {
            const isLowStock = product.stock <= 5;
            return `
              <div class="product-card ${isLowStock ? 'low-stock' : ''}">
                <div class="product-header">
                  <div class="product-name">${product.nom}</div>
                  <div class="stock-badge ${isLowStock ? 'low' : ''}">
                    ${isLowStock ? '⚠️' : '✅'} Stock : ${product.stock}
                  </div>
                </div>

                <div class="stock-controls">
                  <button onclick="reduceStock(${product.id})" class="btn btn-warning btn-sm">
                    ➖ Réduire
                  </button>
                  <div class="stock-display">${product.stock}</div>
                  <button onclick="addStock(${product.id})" class="btn btn-success btn-sm">
                    ➕ Ajouter
                  </button>
                </div>

                <div class="product-actions">
                  <button onclick="editProduct(${product.id})" class="btn btn-edit btn-sm">
                    ✏️ Modifier
                  </button>
                  <button onclick="deleteProduct(${product.id})" class="btn btn-danger btn-sm">
                   🗑️ Supprimer
                  </button>
                </div>
            </div>

            `;
        }).join('');
    }

    updateStats();
}
//================== Fin de la fonction pour afficher la liste des produits ============================//


//================= Fonction pour la gestion des évènements clavier ===============================//
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && (e.target.id === 'productName' || e.target.id === 'productStock')){
        addProduct();
    }
});
//================= Fin de la fonction pour la gestion des évènements clavier ===============================//





//============ Initialisation complète au chargement de la page ==================================//
document.addEventListener('DOMContentLoaded', function () {
    loadData();
    renderProducts();
});
//============ Initialisation complète au chargement de la page ==================================//

// =============== Création du bouton retour haut de page ===============================//
const scrollTopBtn = document.createElement('button');

scrollTopBtn.id = "scrollTopBtn";

scrollTopBtn.innerHTML = '⬆️';

scrollTopBtn.className = 'hidden';

document.body.appendChild(scrollTopBtn);

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth'});
});

window.addEventListener('scroll', () => {
    if (window.scrollY > 300){
        scrollTopBtn.className = 'visible';
    } else {
        scrollTopBtn.className = 'hidden';
    }
});
// =============== Création du bouton retour haut de page ===============================//


// ======== Afficher l'année en cours à côté du h1 =======================================//

document.addEventListener('DOMContentLoaded', function () {

    const yearSpan = document.getElementById('currentYear');
    yearSpan.textContent = new Date().getFullYear();
});
// ======== Afficher l'année en cours à côté du h1 =======================================//

// =====================
//  EXPORT CSV
// =====================

/**
 * Échappe correctement une valeur pour le CSV :
 * - Double les guillemets (") -> ("") selon la norme CSV
 * - Entoure de guillemets si la valeur contient ; " \n \r
 */

// On déclare une fonction appelée "csvEscape" qui prend un paramètre "value".
// Cette fonction sert à "échapper" (protéger) une valeur pour qu'elle soit correctement 
// intégrée dans un fichier CSV sans casser le format.
// Le CSV (Comma-Separated Values) est un format de fichier texte où chaque colonne 
// est séparée par un délimiteur (ici le point-virgule ;).
function csvEscape(value) {

    // "String()" convertit n'importe quelle valeur en chaîne de caractères.
    // "value ?? ''" utilise l'opérateur de coalescence nullish :
    // - Si "value" est null ou undefined, on utilise '' (chaîne vide) à la place
    // - Sinon on utilise la valeur telle quelle
    // Cela évite les erreurs si on essaie d'échapper une valeur null/undefined.
    // "const str" crée une constante qui contient la valeur convertie en texte.
    const str = String(value ?? '');

    // On détermine si cette valeur a besoin d'être entourée de guillemets.
    // "/[;"\n\r]/" est une expression régulière (regex) qui cherche :
    // - ; (point-virgule, notre délimiteur CSV)
    // - " (guillemet double)
    // - \n (retour à la ligne)
    // - \r (retour chariot Windows)
    // ".test(str)" retourne true si la chaîne contient au moins un de ces caractères.
    // Si c'est le cas, on devra entourer la valeur de guillemets pour préserver le format CSV.
    const needsQuotes = /[;"\n\r]/.test(str);

    // On échappe les guillemets doubles selon la norme CSV.
    // ".replace(/"/g, '""')" remplace TOUS les guillemets doubles (") par des doubles guillemets ("").
    // Le "/g" signifie "global" : remplacer toutes les occurrences, pas seulement la première.
    // Exemple : 'Il dit "Bonjour"' devient 'Il dit ""Bonjour""'
    // C'est la façon standard de représenter un guillemet dans un fichier CSV.
    const escaped = str.replace(/"/g, '""');

    // On retourne la valeur finale selon qu'elle a besoin de guillemets ou non.
    // "needsQuotes ?" est un opérateur ternaire (condition ? valeur_si_vrai : valeur_si_faux).
    // Si needsQuotes est true, on retourne la valeur échappée entourée de guillemets.
    // Les backticks `` permettent d'insérer la variable "escaped" avec ${}.
    // Si needsQuotes est false, on retourne juste la valeur échappée sans guillemets.
    return needsQuotes ? `"${escaped}"` : escaped;

// Fin de la fonction csvEscape.
}

/**
 * Exporte l'état actuel des stocks en CSV (UTF-8 avec BOM),
 * séparateur `;`, date et heure en français, et nom de fichier horodaté.
 */

// On déclare une fonction "exportCSV" sans paramètres.
// Cette fonction va créer un fichier CSV contenant tous nos produits 
// et déclencher son téléchargement automatique par le navigateur.
function exportCSV() {

    // On vérifie d'abord s'il y a des produits à exporter.
    // "!products" vérifie si la variable products n'existe pas ou est null/undefined.
    // "products.length === 0" vérifie si le tableau products est vide.
    // "||" signifie "OU" : si l'une OU l'autre condition est vraie, on exécute le bloc.
    if (!products || products.length === 0) {

        // S'il n'y a rien à exporter, on affiche un message d'avertissement.
        showAlert('Aucun produit à exporter', 'warning');

        // "return" sort immédiatement de la fonction sans rien faire d'autre.
        return;
    }

    // Date/heure en français (Europe/Paris via locale)

    // "new Date()" crée un objet représentant la date et l'heure actuelles.
    const now = new Date();

    // "new Intl.DateTimeFormat()" crée un formateur de date internationalisé.
    // 'fr-FR' indique qu'on veut le format français (France).
    // Les options définissent le style d'affichage :
    // - "dateStyle: 'full'" donne la date complète (ex: "mardi 15 octobre 2024")
    // - "timeStyle: 'medium'" donne l'heure avec minutes et secondes (ex: "14:30:25")
    // ".format(now)" applique ce formatage à notre date actuelle.
    const dateHeureFr = new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'full',
        timeStyle: 'medium'
    }).format(now);

  

    // On crée une fonction utilitaire pour ajouter un zéro devant les nombres < 10.
    // "n => ..." est une fonction fléchée (arrow function) équivalente à function(n) { ... }
    // "String(n)" convertit le nombre en texte.
    // ".padStart(2, '0')" ajoute des zéros à gauche jusqu'à avoir 2 caractères minimum.
    // Exemple : pad(5) retourne "05", pad(12) retourne "12".
    const pad = n => String(n).padStart(2, '0');

    // On construit le nom du fichier avec la date et l'heure actuelles.
    // "now.getDate()" = jour du mois (1-31)
    // "now.getMonth()+1" = mois (0-11, donc +1 pour avoir 1-12)
    // "now.getFullYear()" = année complète (ex: 2025)
    // "now.getHours()" = heure (0-23)
    // "now.getMinutes()" = minutes (0-59)
    // "now.getSeconds()" = secondes (0-59)
    // On utilise des tirets pour séparer car certains systèmes n'aiment pas les ":" 
    // dans les noms de fichiers.
    const fileName = `stocks_du_${pad(now.getDate())}-${pad(now.getMonth()+1)}-${now.getFullYear()}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}.csv`;

    const lines = [];

    lines.push(`Généré le;${csvEscape(dateHeureFr)}`);
    lines.push('');

    lines.push('ID;Nom;Stock;Alerte');

    
    products.forEach(p => {
        const alerte = p.stock <= 5 ? 'Oui' : 'Non';
        lines.push([
            csvEscape(p.id), 
            csvEscape(p.nom),
            csvEscape(p.stock),
            csvEscape(p.alerte)
        ].join(';'));
    });

    const totalStock = products.reduce((s, p) => s + p.stock, 0)

    const lowCount = products.filter(p => p.stock <= 5).length;

    lines.push('');

    lines.push(`Total produits;${products.length}`);

    lines.push(`Stock totale;${totalStock}`);

    lines.push(`Produit en alerte;${lowCount}`)

    const csvContent = lines.join('\r\n');

    const BOM = '\uFeFF';

    const blob = new Blob([BOM + csvContent], {type: 'text/csv;charset-utf-8;'});

    // Déclancheur de téléchargement

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.setAttribute('href', url);

    a.setAttribute('download', fileName);

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);

    showAlert('🛡️ Export CSV généré avec succès 🛡️', 'success')


    }


    // ====================== Filtrer et recherché des produits ====================================//

// ============================= Fonction de recherche des produits ============================= //
// Fonction de recherche de produits
document.getElementById("searchInput").addEventListener("input", function(){
    const searchValue = this.value.toLowerCase();

    const filterProducts = products.filter(p => p.nom.toLowerCase().includes(searchValue));

    const container = document.getElementById('stockContainer');
    const emptyState = document.getElementById('emptyState');

    if(filterProducts.length === 0){
        container.style.display = 'none';
        emptyState.style.display = 'block';
        emptyState.innerHTML = `<h3>❌ Aucun produit trouvé</h3> <p>🧻 Essayer un autre mot-clé</p>`;
    } else {
        container.style.display = 'grid';
        emptyState.style.display = 'none';


        container.innerHTML = filterProducts.map(product => {
            const isLowStock = product.stock <= 5;
            
                        return `
              <div class="product-card ${isLowStock ? 'low-stock' : ''}">
                <div class="product-header">
                  <div class="product-name">${product.nom}</div>
                  <div class="stock-badge ${isLowStock ? 'low' : ''}">
                    ${isLowStock ? '⚠️' : '✅'} Stock : ${product.stock}
                  </div>
                </div>

                <div class="stock-controls">
                  <button onclick="reduceStock(${product.id})" class="btn btn-warning btn-sm">
                    ➖ Réduire
                  </button>
                  <div class="stock-display">${product.stock}</div>
                  <button onclick="addStock(${product.id})" class="btn btn-success btn-sm">
                    ➕ Ajouter
                  </button>
                </div>

                <div class="product-actions">
                  <button onclick="editProduct(${product.id})" class="btn btn-edit btn-sm">
                    ✏️ Modifier
                  </button>
                  <button onclick="deleteProduct(${product.id})" class="btn btn-danger btn-sm">
                   🗑️ Supprimer
                  </button>
                </div>
            </div>

            `;
        }).join('');
    }
});
 
// ===================== Fin de la fonction de recherche des produits =====================//

// ===================== Trie par ordre =============================================//

let currentSort = localStorage.getItem("currentSort") || "";
 
 document.getElementById("sortSelect").value = currentSort;
 
 document.getElementById("sortSelect").addEventListener("change", function() {
    // On sauvegarde la valeur du tri actuel
    localStorage.setItem("currentSort", this.value);
    // On met à jour la valeur du tri actuel
 
    currentSort = this.value;
    // On applique le tri
   
    applySort();
    // On affiche les produits
 
    renderProducts();
 
 });
 
 function applySort() {
 
    if (currentSort === "asc") {
        products.sort((a, b) => a.nom.localeCompare(b.nom));
    } else if (currentSort === "desc") {
        products.sort((a, b) => b.nom.localeCompare(a.nom));
    } else if (currentSort === "stockAsc") {
        products.sort((a, b) => a.stock - b.stock);
    } else if (currentSort === "stockDesc") {
        products.sort((a, b) => b.stock - a.stock);
    }
 
 
 }

 const originalRenderProducts = renderProducts;

 renderProducts = function (){
    applySort();
    originalRenderProducts();

};

applySort();