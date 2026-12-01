/* BaseBug | Start: erst ganz am Ende, wenn alle Funktionen und Konstanten aller Dateien bereitstehen */
'use strict';
if (STAND_HINWEIS === 'repariert') melde('Spielstand wiederhergestellt', 'Der gespeicherte Spielstand wurde von außen verändert. Der letzte gültige Stand ist wieder geladen.');
if (STAND_HINWEIS === 'bearbeitet') melde('Spielstand bearbeitet', 'Der gespeicherte Spielstand passt nicht zu seiner Prüfsumme. Er wird weiter geladen und in den Infos als „bearbeitet“ markiert.');
storeDauerAnwenden(); farben(); farbenblindSetzen(); menueZeigen(); requestAnimationFrame(schleife);
tutorialPruefen(); qrEmpfangen();
