# MEP — Checklist de mise en production / lancement local

> Actions **manuelles** à réaliser pour qu'un compte puisse faire tourner Flowcraft
> (les accès Firestore / GCS / Vertex AI sont gouvernés par l'**IAM**, pas par les
> règles de sécurité Firebase — le SDK serveur `@google-cloud/firestore` contourne
> les rules).

## Contexte

- **Projet GCP cible** : `prodrc01-ai-extern-flowcraft`
- **Base Firestore** : `flowcraft02`
- **Compte** : `julien.vincendeau@remy-cointreau.com`

Variables lues par l'app : voir [src/lib/config.ts](../src/lib/config.ts).

## Étapes

### 1. Prérequis — droits admin IAM

- [ ] Obtenir `Owner` ou `roles/resourcemanager.projectIamAdmin` sur `prodrc01-ai-extern-flowcraft`,
      ou identifier l'owner du projet qui exécutera les grants ci-dessous.

### 2. Accorder les rôles IAM au compte

| Service   | Rôle                        | Pourquoi                                               |
| --------- | --------------------------- | ------------------------------------------------------ |
| Firestore | `roles/datastore.user`      | Lecture/écriture des flows, canvases, custom nodes     |
| GCS       | `roles/storage.objectAdmin` | Stockage des médias générés (bucket `GCS_STORAGE_URI`) |
| Vertex AI | `roles/aiplatform.user`     | Appels Gemini / Veo / Imagen                           |

```bash
PROJ=prodrc01-ai-extern-flowcraft
ACCOUNT=user:julien.vincendeau@remy-cointreau.com

gcloud projects add-iam-policy-binding $PROJ --member="$ACCOUNT" --role="roles/datastore.user"
gcloud projects add-iam-policy-binding $PROJ --member="$ACCOUNT" --role="roles/storage.objectAdmin"
gcloud projects add-iam-policy-binding $PROJ --member="$ACCOUNT" --role="roles/aiplatform.user"
```

- [ ] `roles/datastore.user` accordé
- [ ] `roles/storage.objectAdmin` accordé
- [ ] `roles/aiplatform.user` accordé

### 3. Vérifications post-grant

```bash
# Firestore accessible ?
gcloud firestore databases list --project=prodrc01-ai-extern-flowcraft

# Bucket accessible ? (remplacer par le bucket réel de GCS_STORAGE_URI)
gcloud storage ls gs://<ton-bucket>/
```

- [ ] `firestore databases list` ne renvoie plus _"caller does not have permission"_
- [ ] Listing du bucket GCS OK

### 4. Validation applicative

- [ ] `bun run dev` lancé
- [ ] Login Google OK (OAuth)
- [ ] Le fetch des canvases ne renvoie plus `7 PERMISSION_DENIED`
- [ ] Une génération de test (image/texte) aboutit

## Notes

- Les **règles de sécurité Firestore** (`allow read, write: if false`) n'impactent
  **pas** l'app : elles ne concernent que les SDK clients. Ne pas chercher là.
- L'ADC est fournie par `gcloud auth application-default login`. Le compte authentifié
  doit être celui qui reçoit les rôles ci-dessus.
