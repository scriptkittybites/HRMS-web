# The Daffodil Inn

A hotel reservation app set in Dhaka. Guests explore rooms through an interactive hotel corridor, while staff manage reservations from dashboards tailored to their roles.

**[Explore the live demo](https://the-daffodil-inn.vercel.app)** · [Original C project](https://github.com/scriptkittybites/hotel-reservation-management-system)

## From a console to a hotel corridor

My first-year university capstone began as a C program for the front desk. In the web edition, I wanted to answer a different question. What would booking a room feel like if you could walk through the hotel first?

Guests can search by date, switch floors and see which rooms are available. Once they choose a room, they can book it and look up their reservation with a digital key. Staff have separate views for reception, management, administration and auditing.

## Inside the project

| Area | Approach |
| --- | --- |
| Guest experience | [Interactive corridor](src/components/corridor) built with React and Motion |
| Reservations | [Next.js server actions](src/app/actions) written in TypeScript, with Supabase for data and authentication |
| Hotel operations | [Staff dashboards](src/components/dashboard), charts with Recharts and printable invoices |

## Run locally

1. Clone the repository and run `npm ci`.
2. Create a separate Supabase project for development. Review [the database schema](DB_SCHEMA.sql) and apply it to your development database.
3. Copy [.env.example](.env.example) to `.env.local` and fill in your own configuration. Keep private keys out of Git.
4. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

The [live demo](https://the-daffodil-inn.vercel.app) runs on Vercel. This is a student project. Please use fictional guest details when exploring it.
