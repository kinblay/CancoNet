# CançoNet · Represa v63

Branca de proves. No cal instal·lar res al joc. Les eines següents només serveixen per mantenir els reptes i preparar continguts fora del navegador.

## Comprova la versió

Des de l’arrel del repositori, executa `python tools/prepara_represa.py --check` i `node tools/test_represa.cjs`. Aquestes proves no envien dades a Supabase i no reprodueixen cançons.

Per fer una prova visual, obre la web de proves amb `/?repte=express&utm_source=instagram`. Respon tres preguntes sense registrar-te. Comprova el resultat, repeteix el repte, entra al menú i verifica els filtres. En un domini de proves, comprova també el registre i la memòria cau abans de publicar. No reutilitzis comptes de jugadors per a les proves.

## Prepara els reptes

1. Afegeix grups de tres a `social/reptes.json` amb número correlatiu, pregunta, tres opcions, índex de la correcta (0, 1 o 2), pista, peu, etiqueta i font contrastada. Si hi ha un ID del joc, comprova que segueix actiu.
2. Executa `python tools/prepara_represa.py`. Actualitza sols els dos blocs generats de l’index.html complet. Incrementa la versió de sw.js quan canviïs la versió pública. Torna a executar les dues comprovacions.
3. Per generar vídeos calen Node.js 20 o posterior, FFmpeg amb libx264 al PATH i les fonts Inter, Barlow Condensed i Montserrat en negreta. Instal·la el paquet amb `npm install --no-save --no-package-lock @napi-rs/canvas@0.1.100`. Les fonts també es poden posar localment a social/fonts amb el nom de família i l’extensió .ttf.
4. `node social/genera.cjs sortida 1` crea el primer vídeo. `node social/genera.cjs sortida` crea tot el lot. Tria una carpeta buida. Revisa el vídeo i copia només el text del canal corresponent. No copiïs la nota interna. Els MP4 duren 12 segons, són verticals i sense àudio. El generador no publica res.

## Enllaços i mesura

Deixa `CN_PERFILS` buit fins que el titular hagi verificat els comptes. Escriu els usuaris sense arrova i comprova els dos enllaços. El paràmetre `utm_source` admet instagram, tiktok i compartit. Amb el consentiment vigent, els inicis de partida poden incloure l’origen i el pas pel repte en el camp extra. El repte exprés per si sol no crea un inici de partida.

`social/inicis_per_canal.sql` és una consulta opcional de lectura. Comprova primer l’esquema i el fus horari de created_at (s’espera timestamptz). No cal desplegar cap migració. Els inicis no equivalen a usuaris únics ni a conversions.

## Catàleg

Les correccions de `revisio-ca.json` són reversibles. Es comproven l’ID del joc, l’ID de Deezer, el títol i l’artista amb les còpies CSV. Les reserves i el límit de deu per artista s’apliquen a la partida lliure i al repte diari. Alguns discos encara no estan identificats. No es pot garantir el límit global de dues peces per disc. Les altres modalitats conserven les seleccions originals per compatibilitat. No editis els arrays mestres a mà. Concilia els canvis amb el mestre quan estigui disponible i conserva els ID històrics.
