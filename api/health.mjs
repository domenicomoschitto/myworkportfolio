import { productionHandler } from '../recruiter-fit/production.mjs';
const handler = productionHandler();
export default async function health(req, res) { return (await handler)(req, res); }
