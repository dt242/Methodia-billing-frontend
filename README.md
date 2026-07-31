# Methodia Billing UI

React + TypeScript + Material UI frontend за предоставения Spring Boot API.

## Стартиране

```bash
pnpm install
pnpm dev
```

По подразбиране Vite препраща `/api` към `http://localhost:8080`. За production може да се зададе:

```bash
copy .env.example .env
```

и променете `VITE_API_BASE_URL`.

## Реализирани потоци

- JWT вход и ролево маршрутизиране (`ADMIN` / `CLIENT`)
- импортиране на users, readings и prices CSV
- преглед, одобряване и отхвърляне на чакащи самоотчети
- подаване на клиентски самоотчет
- стартиране и пауза на Billing Run
- списък, търсене и PDF изтегляне на фактури (paged admin API и клиентски portal API)
- start, pause, resume и restart на Billing Run
- видимо предупреждение при `requiresManualCheck: true`
- оперативни dashboard статистики от backend-а
- клиентска история на потреблението
- автоматичен logout при изтекъл JWT
- CSV и XLSX избор при импорт
- адаптивна навигация, loading/empty/error/success състояния

## Backend бележка

Frontend-ът е синхронизиран с реалните Spring контролери. Документацията включва и допълнителни административни модули (reports, audit logs, user management и tariffs), за които backend endpoints съществуват, но не са част от първоначално заявените основни екрани.
