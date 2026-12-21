import { productionHandler } from '../recruiter-fit/production.mjs';
const handler = productionHandler();
export default async function fit(req, res) { return (await handler)(req, res); }
