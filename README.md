# ApplyMCP
A backend that helps people apply for job by connecting your profile to LLM using MCP protocol.

## Descritpion

Nowadays, when you want to apply for a job, you ask LLM to help you redact your Cover Letter of CV. The goal of this app is to allow LLM to connect to your useful informations (Professionnal experiences, degrees, project, last apply...) MCP protocol. 

These information are stored locally in a database. With the magic of the MCP protocol, you are free to choose the model you want to use to preserve your personal informations.

## Développement

L'environnement de développement ajoute Mongo Express pour consulter les données locales :

```bash
docker compose -f docker-compose.yml -f docker-compose-dev.yml up -d
```

Ouvrir ensuite `http://localhost:8082` et utiliser `MONGO_EXPRESS_USER` / `MONGO_EXPRESS_PASSWORD` définis dans `.env`.

Mongo Express est défini uniquement dans `docker-compose-dev.yml` et son port est lié à `127.0.0.1` : il n'est donc pas exposé par la configuration de production ni accessible depuis le réseau.
